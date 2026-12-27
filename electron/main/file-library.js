import fs from "fs"
import os from "node:os"
import { join, basename } from "path"

import * as jetpack from "fs-jetpack";
import { app, ipcMain, dialog } from "electron"
import * as mimetypes from "mime-types"

import CONFIG from "../config"
import { SCRATCH_FILE_NAME, IMAGE_MIME_TYPES } from "../../src/common/constants"
import { NoteFormat } from "../../src/common/note-format"
import { isDev } from '../detect-platform';
import { initialContent, initialDevContent } from '../initial-content'
import { getImgReferences } from "./ripgrep.js"
import { t } from "./i18n"

export const NOTES_DIR_NAME = isDev ? "notes-dev" : "notes"


/**@type {FileLibrary}*/
let library

const untildify = (pathWithTilde) => {
    const homeDir = os.homedir()
    return homeDir ? pathWithTilde.replace(/^~(?=$|\/|\\)/, homeDir) : pathWithTilde
}

const METADATA_READ_LIMIT = 4001
const METADATA_READ_CONCURRENCY = 32

function parseNoteMetadataFromString(content) {
    if (typeof content !== "string") {
        return null
    }
    const headContent = content.slice(0, METADATA_READ_LIMIT)
    const firstSeparator = headContent.indexOf("\n∞∞∞")
    if (firstSeparator === -1) {
        return null
    }
    try {
        const metadata = JSON.parse(headContent.slice(0, firstSeparator).trim())
        return {"name": metadata.name, "tags": metadata.tags}
    } catch (e) {
        return {}
    }
}

async function readNoteMetadata(filePath) {
    let handle
    try {
        handle = await fs.promises.open(filePath, "r")
        const buffer = Buffer.allocUnsafe(METADATA_READ_LIMIT)
        const { bytesRead } = await handle.read(buffer, 0, METADATA_READ_LIMIT, 0)
        return parseNoteMetadataFromString(buffer.toString("utf8", 0, bytesRead))
    } catch (e) {
        return null
    } finally {
        await handle?.close().catch(() => {})
    }
}

async function mapWithConcurrency(items, limit, mapper) {
    const results = new Array(items.length)
    let nextIndex = 0
    async function worker() {
        while (true) {
            const index = nextIndex++
            if (index >= items.length) {
                return
            }
            results[index] = await mapper(items[index], index)
        }
    }
    const workerCount = Math.min(limit, items.length)
    await Promise.all(Array.from({ length: workerCount }, () => worker()))
    return results
}


export class FileLibrary {
    constructor(basePath, win) {
        this.win = win
        basePath = untildify(basePath)
        if (jetpack.exists(basePath) !== "dir") {
            throw new Error(`Path directory does not exist: ${basePath}`)
        }
        this.basePath = fs.realpathSync(basePath)
        this.imagesBasePath = join(this.basePath, ".images")
        this.jetpack = jetpack.cwd(this.basePath)
        this.files = {};
        this.metadataCache = new Map()
        this.directoryCache = null
        this.directoryListPromise = null
        this.watcher = null;
        this.contentSaved = false
        this.onChangeCallback = null
        this._onWindowFocus = null

        // create scratch.txt if it doesn't exist
        if (!this.jetpack.exists(SCRATCH_FILE_NAME)) {
            this.jetpack.write(SCRATCH_FILE_NAME, isDev ? initialDevContent : initialContent)
        }

        // garbage collect stale images
        this.removeUnreferencedImages().catch((err) => {
            console.error(err)
        })
    }

    async exists(path) {
        return this.jetpack.exists(path) === "file"
    }

    async load(path) {
        if (this.files[path]) {
            return this.files[path].load()
        }
        const fullPath = fs.realpathSync(join(this.basePath, path))
        this.files[path] = new NoteBuffer({fullPath, library:this})
        return await this.files[path].load()
    }

    async save(path, content) {
        if (!this.files[path]) {
            throw new Error(`File not loaded: ${path}`)
        }
        const saveResult = await this.files[path].save(content)
        await this._updateMetadataCache(path, content)
        return saveResult
    }

    async create(path, content) {
        if (await this.exists(path)) {
            throw new Error(`File already exists: ${path}`)
        }
        const fullPath = join(this.basePath, path)
        await this.jetpack.writeAsync(fullPath, content)
        this._invalidateDirectories()
        await this._updateMetadataCache(path, content)
    }

    async createDirectory(path) {
        if (!path) {
            throw new Error("Directory path is empty")
        }
        const fullPath = join(this.basePath, path)
        if (this.jetpack.exists(fullPath) === "file") {
            throw new Error(`A file already exists at path: ${path}`)
        }
        await this.jetpack.dirAsync(fullPath)
        this._invalidateDirectories()
    }

    async move(path, newPath) {
        if (await this.exists(newPath)) {
            throw new Error(`File already exists: ${newPath}`)
        }
        const fullOldPath = join(this.basePath, path)
        const fullNewPath = join(this.basePath, newPath)
        await this.jetpack.moveAsync(fullOldPath, fullNewPath)
        const cached = this.metadataCache.get(path)
        this.metadataCache.delete(path)
        if (cached) {
            this.metadataCache.set(newPath, cached)
        }
        this._invalidateDirectories()
    }

    async delete(path) {
        if (path === SCRATCH_FILE_NAME) {
            throw new Error("Can't delete scratch file")
        }
        const fullPath = join(this.basePath, path)
        await this.jetpack.removeAsync(fullPath)
        this.metadataCache.delete(path)
        this._invalidateDirectories()
    }

    async _updateMetadataCache(path, content) {
        let stat
        try {
            stat = await fs.promises.stat(join(this.basePath, path))
        } catch (e) {
            this.metadataCache.delete(path)
            return
        }
        this.metadataCache.set(path, {
            mtimeMs: stat.mtimeMs,
            size: stat.size,
            metadata: parseNoteMetadataFromString(content),
        })
    }

    _invalidateDirectories() {
        this.directoryCache = null
    }

    async isDirectoryEmpty(path) {
        if (!path) {
            return false
        }
        const fullPath = join(this.basePath, path)
        if (this.jetpack.exists(fullPath) !== "dir") {
            return false
        }
        const entries = await fs.promises.readdir(fullPath)
        return entries.length === 0
    }

    async deleteDirectory(path) {
        if (!path) {
            throw new Error("Can't delete root directory")
        }
        const fullPath = join(this.basePath, path)
        if (this.jetpack.exists(fullPath) !== "dir") {
            throw new Error(`Directory does not exist: ${path}`)
        }
        if (!(await this.isDirectoryEmpty(path))) {
            throw new Error(`Directory is not empty: ${path}`)
        }
        await this.jetpack.removeAsync(fullPath)
    }

    async getList() {
        //console.log("Listing notes")
        const files = await this.jetpack.findAsync(".", {
            matching: "*.txt",
            recursive: true,
        })
        const previousCache = this.metadataCache
        const metadataList = await mapWithConcurrency(
            files,
            METADATA_READ_CONCURRENCY,
            async (file) => {
                const fullPath = join(this.basePath, file)
                let stat
                try {
                    stat = await fs.promises.stat(fullPath)
                } catch (e) {
                    return null
                }
                const cached = previousCache.get(file)
                if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) {
                    return cached
                }
                return {
                    mtimeMs: stat.mtimeMs,
                    size: stat.size,
                    metadata: await readNoteMetadata(fullPath),
                }
            },
        )
        const notes = {}
        const nextCache = new Map()
        metadataList.forEach((entry, i) => {
            const path = files[i]
            if (!entry) {
                notes[path] = null
                return
            }
            notes[path] = entry.metadata
            nextCache.set(path, entry)
        })
        this.metadataCache = nextCache
        return notes
    }

    /**
     * @returns {Array<string>} List of path to all directories, but not the root directory.
     */
    async getDirectoryList() {
        if (this.directoryCache) {
            return [...this.directoryCache]
        }
        if (!this.directoryListPromise) {
            this.directoryListPromise = this.jetpack.findAsync("", {
                files: false,
                directories: true,
                recursive: true,
            }).then((directories) => {
                this.directoryCache = directories
                return directories
            }).finally(() => {
                this.directoryListPromise = null
            })
        }
        return [...await this.directoryListPromise]
    }

    setupWatcher() {
        if (!this.watcher) {
            this.watcher = fs.watch(
                this.basePath, 
                {
                    persistent: true,
                    recursive: true,
                    encoding: "utf8",
                },
                async (eventType, changedPath) => {
                    //console.log("File changed", eventType, changedPath)
                    this._invalidateDirectories()
                    for (const [path, buffer] of Object.entries(this.files)) {
                        if (changedPath === basename(path)) {
                            const content = await buffer.loadIfChanged()
                            if (content !== null) {
                                this.win.webContents.send("buffer:change", path, content)
                            }
                        }
                    }
                }
            )
            
            // fs.watch() is unreliable in some cases, e.g. OneDrive on Windows. Therefor we'll load the open buffer files 
            // and check for changes when the window gets focus.
            this._onWindowFocus = async (event) => {
                for (const [path, buffer] of Object.entries(this.files)) {
                    const content = await buffer.loadIfChanged()
                    if (content !== null) {
                        this.win.webContents.send("buffer:change", path, content)
                    }
                }
            }
            this.win.on("focus", this._onWindowFocus)
        }
    }

    closeFile(path) {
        if (this.files[path]) {
            delete this.files[path]
        }
    }

    close() {
        for (const path of Object.keys(this.files)) {
            this.closeFile(path)
        }
        this.stopWatcher()
    }

    stopWatcher() {
        if (this.watcher) {
            this.watcher.close()
            this.watcher = null
        }
        if (this._onWindowFocus) {
            this.win.off("focus", this._onWindowFocus)
            this._onWindowFocus = null
        }
    }

    async saveImage({mime, data}) {
        if (!IMAGE_MIME_TYPES.includes(mime)) {
            return
        }
        const fileExtension = mimetypes.extension(mime)
        const filename = (new Date()).toISOString().replace(/:/g, ".") + "." + fileExtension

        const u8 = data instanceof Uint8Array ? data : new Uint8Array(data)
        const buf = Buffer.from(u8)
        //console.log("saveImage", filename, mime, buf.length)
        await this.jetpack.writeAsync(join(this.imagesBasePath, filename), buf)
        return filename
    }

    removeImage() {
        
    }

    listImages() {

    }

    async removeUnreferencedImages() {
        if (!jetpack.exists(this.imagesBasePath)) {
            console.log(`${this.imagesBasePath} does not exist, so no cleanup needed`)
            return
        }

        let referencedImages = []
        try {
            referencedImages = await getImgReferences(this.basePath)
        } catch (err) {
            console.error(err)
        }
        
        const jp = jetpack.cwd(this.imagesBasePath)
        if (!jetpack.exists(this.imagesBasePath)) {
            return
        }
        const files = await jp.findAsync("", {
            matching: "*",
            recursive: false,
        })
        let referencedImageFound = false
        const filesToDelete = []
        for (const filename of files) {
            if (referencedImages.includes(filename)) {
                //console.log("File is referenced, skipping:", filename)
                referencedImageFound = true
                continue
            }
            const fileInfo = await jp.inspectAsync(filename, {times: true})
            if (!fileInfo || !fileInfo.modifyTime) {
                continue
            }
            if ((new Date() - fileInfo.modifyTime) > 1000 * 3600 * 24) {
                //console.log("deleting file:", filename)
                filesToDelete.push(filename)
            }
        }

        if (!referencedImageFound) {
            console.log(`No referenced images found, so as a precaution, we won't do any removal of unreferenced images`)
            return
        }

        for (const filename of filesToDelete) {
            await jp.removeAsync(filename)
        }   
        console.log(`Removed ${filesToDelete.length} unreferenced image files`)
    }
}


export class NoteBuffer {
    constructor({fullPath, library}) {
        this.fullPath = fullPath
        this._lastKnownContent = null
        this._lastMtimeMs = null
        this._lastSize = null
        this.library = library
    }

    async _currentStat() {
        try {
            return await fs.promises.stat(this.fullPath)
        } catch (e) {
            return null
        }
    }

    _setStat(stat) {
        if (stat) {
            this._lastMtimeMs = stat.mtimeMs
            this._lastSize = stat.size
        } else {
            this._lastMtimeMs = null
            this._lastSize = null
        }
    }

    async read() {
        return await this.library.jetpack.read(this.fullPath, 'utf8')
    }

    /**
     * load() assumes that the actual note buffer is actually updated with the new content, otherwise 
     * _lastKnownContent will be out of sync. If you just want to read the content, use read() instead.
     */
    async load() {
        const content = await this.read()
        this._lastKnownContent = content
        this._setStat(await this._currentStat())
        return content
    }

    /**
     * loadIfChanged() will only return the content if it has changed since the last time it was loaded.
     * If content is returned, the note buffer must be updated with the new content in order to keep the
     * _lastKnownContent in sync.
     */
    async loadIfChanged() {
        const stat = await this._currentStat()
        if (!stat) {
            return null
        }
        if (this._lastMtimeMs === stat.mtimeMs && this._lastSize === stat.size) {
            return null
        }
        const content = await this.read()
        // if the file was removed (e.g. during an atomic save) the content will be undefined
        if (content === undefined) {
            return null
        }
        this._setStat(await this._currentStat() || stat)
        if (this._lastKnownContent !== content) {
            this._lastKnownContent = content
            return content
        }
        return null
    }

    async save(content) {
        this._lastKnownContent = content
        const saveResult = await this.library.jetpack.writeAsync(this.fullPath, content, {
            atomic: true,
            mode: '600',
        })
        this._setStat(await this._currentStat())
        return saveResult
    }

    exists() {
        return jetpack.exists(this.fullPath) === "file"
    }
}

export function setCurrentFileLibrary(lib) {
    library = lib
}

export function setupFileLibraryEventHandlers() {
    ipcMain.handle('buffer:load', async (event, path) => {
        //console.log("buffer:load", path)
        return await library.load(path)
    });


    ipcMain.handle('buffer:save', async (event, path, content) => {
        return await library.save(path, content)
    });

    ipcMain.handle('buffer:create', async (event, path, content) => {
        return await library.create(path, content)
    });

    ipcMain.handle('buffer:createDirectory', async (event, path) => {
        return await library.createDirectory(path)
    });

    ipcMain.handle('buffer:getList', async (event) => {
        return await library.getList()
    });

    ipcMain.handle('buffer:getDirectoryList', async (event) => {
        return await library.getDirectoryList()
    });

    ipcMain.handle('buffer:exists', async (event, path) => {
        return await library.exists(path)
    });

    ipcMain.handle('buffer:close', async (event, path) => {
        return await library.closeFile(path)
    });

    ipcMain.handle('buffer:saveAndQuit', async (event, contents) => {
        library.stopWatcher()
        for (const [path, content] of contents) {
            await library.save(path, content)
        }
        library.contentSaved = true
        app.quit()
    })

    ipcMain.handle('buffer:move', async (event, path, newPath) => {
        return await library.move(path, newPath)
    });

    ipcMain.handle('buffer:delete', async (event, path) => {
        return await library.delete(path)
    });

    ipcMain.handle('buffer:isDirectoryEmpty', async (event, path) => {
        return await library.isDirectoryEmpty(path)
    });

    ipcMain.handle('buffer:deleteDirectory', async (event, path) => {
        return await library.deleteDirectory(path)
    });

    ipcMain.handle("library:selectLocation", async () => {
        let result = await dialog.showOpenDialog({
            title: t("dialog.selectBufferDirectory"),
            properties: [
                "openDirectory",
                "createDirectory",
                "noResolveAliases",
            ],
        })
        if (result.canceled) {
            return
        }
        const filePath = result.filePaths[0]
        return filePath
    })

    ipcMain.handle("library:saveImage", async (event, blob) => {
        return await library.saveImage(blob)
    })
}


export async function migrateBufferFileToLibrary(app) {
    async function ensureBufferFileMetadata(filePath) {
        const metadata = await readNoteMetadata(filePath)
        //console.log("Metadata", metadata)
        if (!metadata || !metadata.name) {
            console.log("Adding metadata to", filePath)
            const note = NoteFormat.load(jetpack.read(filePath))
            note.metadata.name = "Scratch"
            jetpack.write(filePath, note.serialize())
        } else {
            console.log("Metadata already exists for", filePath)
        }
    }

    function getBackupFile(filePath) {
        // Get a backup file path by adding a .bak suffix. If the file already exists, add a number suffix.
        let backupFile = filePath + ".bak";
        for (let i = 1; i < 1000; i++) {
            if (jetpack.exists(backupFile) !== "file") {
                return backupFile;
            }
            backupFile = `${filePath}.bak.${i}`;
        }
        throw new Error(`Unable to find an available file path after 1000 attempts for base path: ${filePath}`);
    }

    const defaultLibraryPath = join(app.getPath("userData"), NOTES_DIR_NAME)
    const customBufferPath = CONFIG.get("settings.bufferPath")
    const oldBufferFile = isDev ? "buffer-dev.txt" : "buffer.txt"
    if (customBufferPath) {
        // if the new buffer file exists, no need to migrate
        if (jetpack.exists(join(customBufferPath, SCRATCH_FILE_NAME)) === "file") {
            return
        }
        const oldBufferFileFullPath = join(customBufferPath, oldBufferFile)
        const backupFile = getBackupFile(oldBufferFileFullPath)
        if (jetpack.exists(oldBufferFileFullPath) === "file") {
            // make a backup copy of the old buffer file
            console.log(`Taking backup of ${oldBufferFileFullPath} to ${backupFile}`)
            jetpack.copy(oldBufferFileFullPath, backupFile)

            // rename buffer file to scratch.txt
            const newFileFullPath = join(customBufferPath, SCRATCH_FILE_NAME);
            console.log(`Migrating file ${oldBufferFileFullPath} to ${newFileFullPath}`)
            jetpack.move(oldBufferFileFullPath, newFileFullPath)
            // add metadata to scratch.txt (just to be sure, we'll double check that it's needed first)
            await ensureBufferFileMetadata(newFileFullPath)
        }  
    } else {
        // if the new buffer file exists, no need to migrate
        if (jetpack.exists(join(defaultLibraryPath, SCRATCH_FILE_NAME)) === "file") {
            return
        }
        // check if the old buffer file exists, while the default *library* path doesn't exist
        const oldBufferFileFullPath = join(app.getPath("userData"), oldBufferFile)
        const backupFile = getBackupFile(oldBufferFileFullPath)
        if (jetpack.exists(oldBufferFileFullPath) === "file" && jetpack.exists(defaultLibraryPath) !== "dir") {
            // make a backup copy of the old buffer file
            console.log(`Taking backup of ${oldBufferFileFullPath} to ${backupFile}`)
            jetpack.copy(oldBufferFileFullPath, backupFile)

            const newFileFullPath = join(defaultLibraryPath, SCRATCH_FILE_NAME);
            console.log(`Migrating buffer file ${oldBufferFileFullPath} to ${newFileFullPath}`)
            // create the default library path
            jetpack.dir(defaultLibraryPath)
            // move the buffer file to the library path
            jetpack.move(oldBufferFileFullPath, newFileFullPath)
            // add metadata to scratch.txt
            await ensureBufferFileMetadata(newFileFullPath)
        }
    }
}
