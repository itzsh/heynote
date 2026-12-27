import { toRaw, watch } from 'vue';
import { defineStore } from "pinia"
import { NoteFormat } from "../common/note-format"
import { toSafeBrowserLocale } from "../util/locale.js"
import { getInitialContent, getPlatformIdFromHeynotePlatform } from "../common/initial-content.js"
import { useEditorCacheStore } from "./editor-cache"
import { useSettingsStore } from "./settings-store"
import { useErrorStore } from "./error-store"
import { getBlockDelimiter } from "../editor/block/block-parsing"
import { filenameSlug } from "../common/sanitize-filename"
import { t } from "../i18n"
import { 
    SCRATCH_FILE_NAME, WINDOW_FULLSCREEN_STATE, WINDOW_FOCUS_STATE, 
    SAVE_TABS_STATE, LOAD_TABS_STATE, CONTEXT_MENU_CLOSED,
    DEFAULT_LEFT_PANEL_WIDTH, FOCUS_EDITOR_EVENT,
} from "../common/constants"

const pathSep = window.heynote.buffer.pathSeparator
let initialBuffersPromise = null

// New notes are named after the local date and time, e.g. 20261214153045.
function formatTimestampName(date = new Date()) {
    const pad = (value) => String(value).padStart(2, "0")
    return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}` +
        `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
}

function getDirectoryPath(path) {
    return (path || "").split(pathSep).slice(0, -1).join(pathSep)
}


export const useHeynoteStore = defineStore("heynote", {
    state: () => ({
        buffers: {},
        buffersLoaded: false,
        recentBufferPaths: [SCRATCH_FILE_NAME],
        openTabs: [],
        closedTabs: [],

        currentEditor: null,
        currentBufferPath: null,
        // One-shot focus request consumed by Editor.vue when a buffer load actually happens.
        focusEditorOnBufferOpen: true,
        currentBufferName: null,
        currentLanguage: null,
        currentLanguageAuto: null,
        currentCursorLine: null,
        currentSelectionSize: null,
        currentCreatedTime: null,
        libraryId: 0,
        bufferContentSaveId: 0,
        createBufferParams: {
            mode: "new",
            nameSuggestion: "",
            parentPath: "",
        },

        showBufferSelector: false,
        showLanguageSelector: false,
        showCreateBuffer: false,
        showEditBuffer: false,
        showMoveToBufferSelector: false,
        showCommandPalette: false,
        showDrawImageModal: false,
        drawImageUrl: null,
        drawImageId: null,

        showLeftPanel: window.heynote.settings.showLeftPanel ?? true,
        leftPanelWidth: window.heynote.settings.leftPanelWidth ?? DEFAULT_LEFT_PANEL_WIDTH,
        currentLeftPanel: "buffer-tree",
        hideLeftPanelOnLibrarySearchEscape: false,
        librarySearchFocusRequestId: 0,
        bufferTreeFocusRequestId: 0,
        focusBufferTreeOnMount: false,
        isFullscreen: false,
        isFocused: true,
        systemLocale: navigator.language,
    }),

    actions: {
        async updateBuffers() {
            this.setBuffers(await window.heynote.buffer.getList())
        },

        async ensureBuffersLoaded() {
            if (this.buffersLoaded) {
                return
            }
            if (!initialBuffersPromise) {
                initialBuffersPromise = this.updateBuffers().finally(() => {
                    initialBuffersPromise = null
                })
            }
            await initialBuffersPromise
        },

        setBuffers(buffers) {
            this.buffers = buffers
            this.buffersLoaded = true
        },

        focusEditor() {
            if (!this.currentEditor) {
                return
            }
            this.currentEditor.focus()
        },

        setLeftPanelVisible(visible, persist = true) {
            this.showLeftPanel = visible
            if (persist) {
                useSettingsStore().updateSettings({
                    showLeftPanel: this.showLeftPanel,
                })
            }
        },

        toggleLeftPanel() {
            this.setLeftPanelVisible(!this.showLeftPanel, true)
        },

        openBufferExplorer() {
            if (document.activeElement?.closest?.(".buffer-tree")) {
                this.focusEditor()
                return
            }
            this.closeDialog()
            this.focusBufferTreeOnMount = true
            this.setLeftPanelVisible(true, true)
            this.currentLeftPanel = "buffer-tree"
            this.bufferTreeFocusRequestId++
        },

        openLibrarySearch() {
            const wasLeftPanelVisible = this.showLeftPanel
            this.closeDialog()
            this.hideLeftPanelOnLibrarySearchEscape = !wasLeftPanelVisible
            this.setLeftPanelVisible(true, true)
            this.currentLeftPanel = "search"
            this.librarySearchFocusRequestId++
        },

        closeLibrarySearchFromEscape() {
            if (this.hideLeftPanelOnLibrarySearchEscape) {
                this.hideLeftPanelOnLibrarySearchEscape = false
                this.setLeftPanelVisible(false, true)
            } else {
                this.currentLeftPanel = "buffer-tree"
            }
            this.focusEditor()
        },

        consumeFocusBufferTreeOnMount() {
            const focusBufferTree = this.focusBufferTreeOnMount
            this.focusBufferTreeOnMount = false
            return focusBufferTree
        },

        consumeFocusEditorOnBufferOpen() {
            const focusEditor = this.focusEditorOnBufferOpen
            this.focusEditorOnBufferOpen = true
            return focusEditor
        },

        openBuffer(path, options = {}) {
            this.closeDialog()
            const focusEditor = options.focusEditor !== false

            // Same-buffer opens do not trigger Editor.vue to consume this flag.
            if (path === this.currentBufferPath) {
                this.focusEditorOnBufferOpen = true
                if (focusEditor) {
                    this.focusEditor()
                }
            } else {
                this.focusEditorOnBufferOpen = focusEditor
            }
            this.currentBufferPath = path
            this.addRecentBuffer(path)

            // add to tabs if it's not already open
            if (!this.openTabs.includes(path)) {
                this.openTabs.push(path)
            }
        },

        closeTab(path) {
            if (path === SCRATCH_FILE_NAME && this.openTabs.length === 1) {
                // don't close the scratch file if it's the only open tab
                return
            }
            const editorCacheStore = useEditorCacheStore()
            
            // add the tab being closed to the closed tabs stack with its position
            const tabIndex = this.openTabs.indexOf(path)
            this.closedTabs.unshift({ path, index: tabIndex })
            // keep only the last 10 closed tabs
            if (this.closedTabs.length > 10) {
                this.closedTabs = this.closedTabs.slice(0, 10)
            }
            
            this.openTabs = this.openTabs.filter((p) => p !== path)
            if (this.currentBufferPath === path) {
                this.currentEditor = null
                editorCacheStore.freeEditor(path)
                // if the current tab is closed, switch to the most recently used buffer that is open
                const recentBuffers = this.recentBufferPaths.filter((p) => p !== path && this.openTabs.includes(p))
                if (recentBuffers.length > 0) {
                    //console.log("opening:", recentBuffers[0])
                    this.openBuffer(recentBuffers[0])
                } else if (this.openTabs.length > 0) {
                    this.openBuffer(this.openTabs[0])
                } else {
                    this.openBuffer(SCRATCH_FILE_NAME)
                }
            } else {
                // if the current tab is not the one being closed, just free the editor
                editorCacheStore.freeEditor(path)
            }
        },

        closeCurrentTab() {
            this.closeTab(this.currentBufferPath)
        },

        switchToTabIndex(index) {
            if (index < 0 || index >= this.openTabs.length) {
                return
            }
            const path = this.openTabs[index]
            this.openBuffer(path)
        },

        switchToLastTab() {
            if (this.openTabs.length === 0) {
                return
            }
            const path = this.openTabs[this.openTabs.length - 1]
            this.openBuffer(path)
        },

        previousTab() {
            // get current tab index
            const idx = this.openTabs.indexOf(this.currentBufferPath)
            if (idx <= 0) {
                this.switchToTabIndex(this.openTabs.length - 1)
            } else {
                this.switchToTabIndex(idx - 1)
            }
        },

        nextTab() {
            // get current tab index
            const idx = this.openTabs.indexOf(this.currentBufferPath)
            if (idx === this.openTabs.length - 1) {
                this.switchToTabIndex(0)
            } else {
                this.switchToTabIndex(idx + 1)
            }
        },

        reopenLastClosedTab() {
            // find the most recent closed tab that still exists and isn't already open
            while (this.closedTabs.length > 0) {
                const closedTab = this.closedTabs.shift()
                const { path: pathToReopen, index: originalIndex } = closedTab
                if (this.buffers[pathToReopen] && !this.openTabs.includes(pathToReopen)) {
                    // insert the tab at its original position (or as close as possible)
                    const insertIndex = Math.min(originalIndex, this.openTabs.length)
                    this.openTabs.splice(insertIndex, 0, pathToReopen)
                    this.currentBufferPath = pathToReopen
                    this.addRecentBuffer(pathToReopen)
                    return
                }
            }
        },

        // Resolve the name shown in the UI. The built-in scratch buffer keeps
        // "scratch.txt" as its file name and "Scratch" as its default metadata
        // name, so its display name is localized without touching user data.
        displayBufferName(path, name) {
            if (
                path === SCRATCH_FILE_NAME &&
                (!name || name === "Scratch" || name === "scratch" || name === SCRATCH_FILE_NAME)
            ) {
                return t("scratch.name")
            }
            return name || path
        },

        getBufferTitle(path) {
            if (this.buffers[path]) {
                return this.displayBufferName(path, this.buffers[path].name)
            }
            return this.displayBufferName(path)
        },

        addRecentBuffer(path) {
            const recent = this.recentBufferPaths.filter((p) => p !== path)
            recent.unshift(path)
            this.recentBufferPaths = recent.slice(0, 100)
        },

        openLanguageSelector() {
            this.closeDialog()
            this.showLanguageSelector = true
        },
        openBufferSelector() {
            this.closeDialog()
            this.showBufferSelector = true
            
        },
        openCommandPalette() {
            this.closeDialog()
            this.showCommandPalette = true
        },
        openMoveToBufferSelector() {
            this.closeDialog()
            this.showMoveToBufferSelector = true
        },
        async openCreateBuffer(createMode, nameSuggestion, parentPath) {
            createMode = createMode || "new"
            this.closeDialog()
            if (createMode === "new") {
                try {
                    await this.createNewBufferWithTimestamp(parentPath)
                } catch (error) {
                    console.error("Failed to create new buffer:", error)
                    useErrorStore().addError(t("error.generic", {message: error.message}))
                }
                return
            }
            this.createBufferParams = {
                mode: createMode || "new",
                name: nameSuggestion || "",
                parentPath: parentPath || "",
            }
            this.showCreateBuffer = true
        },
        openArchiveScratchDialog() {
            // get date formatted as YYYY-MM-DD
            const now = new Date()
            const archiveDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`
            this.openCreateBuffer("archiveScratch", t("scratch.archivedName", {date: archiveDate}), "")
        },
        openDrawImageModal(imageUrl, imageId) {
            this.closeDialog()
            this.drawImageUrl = imageUrl
            this.drawImageId = imageId
            this.showDrawImageModal = true
        },
        closeDrawImageModal() {
            this.showDrawImageModal = false
            this.drawImageUrl = null
            this.drawImageId = null
        },
        closeDialog() {
            this.showCreateBuffer = false
            this.showBufferSelector = false
            this.showLanguageSelector = false
            this.showEditBuffer = false
            this.showMoveToBufferSelector = false
            this.showCommandPalette = false
            this.showDrawImageModal = false
            this.drawImageUrl = null
            this.drawImageId = null
        },

        closeBufferSelector() {
            this.showBufferSelector = false
            this.showCommandPalette = false
        },

        closeMoveToBufferSelector() {
            this.showMoveToBufferSelector = false
        },

        editBufferMetadata(path) {
            if (path === SCRATCH_FILE_NAME) {
                throw new Error("Can't edit scratch file metadata")
            }
            if (this.currentBufferPath !== path) {
                this.openBuffer(path)
            }
            this.closeDialog()
            this.showEditBuffer = true
        },


        executeCommand(command) {
            if (this.currentEditor) {
                toRaw(this.currentEditor).executeCommand(command)
            }
        },

        /**
         * Create a new note file at `path` with name `name` from the current block of the current open editor, 
         * and switch to it
         */
        async createNewBufferFromActiveBlock(path, name) {
            await toRaw(this.currentEditor).createNewBufferFromActiveBlock(path, name)
        },

        /**
         * Create a new empty note file at `path` with name `name`, and switch to it
         */
        async createNewBuffer(path, name) {
            await toRaw(this.currentEditor).createNewBuffer(path, name)
        },

        async archiveScratchBuffer(path, name) {
            if (!path || path === SCRATCH_FILE_NAME) {
                throw new Error(`Invalid archive path: ${path}`)
            }
            if (this.buffers[path]) {
                throw new Error(`Note already exists: ${path}`)
            }

            const archiveDirectory = path.split(window.heynote.buffer.pathSeparator).slice(0, -1).join(window.heynote.buffer.pathSeparator)
            if (archiveDirectory) {
                await window.heynote.buffer.createDirectory(archiveDirectory)
            }

            const editorCacheStore = useEditorCacheStore()
            const scratchEditor = toRaw(editorCacheStore.cache[SCRATCH_FILE_NAME])

            let archivedNote
            if (scratchEditor) {
                await scratchEditor.contentLoadedPromise
                await scratchEditor.save()
                archivedNote = NoteFormat.load(scratchEditor.getContent())
            } else {
                archivedNote = NoteFormat.load(await window.heynote.buffer.load(SCRATCH_FILE_NAME))
            }
            archivedNote.metadata.name = name
            await window.heynote.buffer.create(path, archivedNote.serialize())

            const initialScratchContent = getInitialContent(
                getPlatformIdFromHeynotePlatform(window.heynote.platform),
                window.heynote.isDev,
            )

            await window.heynote.buffer.save(SCRATCH_FILE_NAME, initialScratchContent)

            if (scratchEditor) {
                editorCacheStore.freeEditor(SCRATCH_FILE_NAME, false)
                if (this.currentBufferPath === SCRATCH_FILE_NAME) {
                    this.currentEditor = null
                    this.libraryId++
                }
            }

            await this.updateBuffers()
        },

        /**
         * Create a new note file at path, with name `name`, and content content
         * @param {*} path: File path relative to Heynote root 
         * @param {*} name Name of the note
         * @param {*} content Contents (without metadata)
         */
        async saveNewBuffer(path, name, content) {
            if (this.buffers[path]) {
                throw new Error(`Note already exists: ${path}`)
            }
            
            const note = new NoteFormat()
            note.content = content
            note.metadata.name = name
            //console.log("saving", path, note.serialize())
            await window.heynote.buffer.create(path, note.serialize())
            await this.updateBuffers()
        },

        /**
         * Create and open a new note named after the current date and time.
         * Without an explicit parentPath the note is created next to the current note.
         * An empty parentPath means the library root.
         */
        async createNewBufferWithTimestamp(parentPath) {
            const targetDirectory = (parentPath === undefined || parentPath === null)
                ? getDirectoryPath(this.currentBufferPath)
                : parentPath
            const baseName = formatTimestampName()
            const buildPath = (name) => targetDirectory ? targetDirectory + pathSep + name + ".txt" : name + ".txt"

            let name = baseName
            let path = buildPath(name)
            for (let i = 1; i < 1000; i++) {
                if (!this.buffers[path] && !(await window.heynote.buffer.exists(path))) {
                    break
                }
                name = `${baseName}-${i}`
                path = buildPath(name)
            }
            if (this.buffers[path] || await window.heynote.buffer.exists(path)) {
                throw new Error(`Unable to find an available note name for ${baseName}`)
            }

            const settingsStore = useSettingsStore()
            const defaultBlockToken = settingsStore.settings.defaultBlockLanguage || "text"
            const defaultBlockAutoDetect = settingsStore.settings.defaultBlockLanguageAutoDetect === undefined
                ? true
                : settingsStore.settings.defaultBlockLanguageAutoDetect
            const data = getBlockDelimiter(defaultBlockToken, defaultBlockAutoDetect)

            await this.saveNewBuffer(path, name, data)
            this.openBuffer(path)
            return path
        },

        /**
         * Rename a note and move its file to the matching path within the same directory.
         * Returns the (possibly unchanged) note path.
         */
        async renameBuffer(path, name) {
            if (path === SCRATCH_FILE_NAME) {
                throw new Error("Can't rename scratch file")
            }
            const slug = await filenameSlug(name)
            if (!slug) {
                throw new Error(t("error.invalidName"))
            }
            const targetDirectory = getDirectoryPath(path)
            const newPath = targetDirectory ? targetDirectory + pathSep + slug + ".txt" : slug + ".txt"
            if (newPath !== path && this.buffers[newPath]) {
                throw new Error(t("error.bufferNameExists", {name}))
            }

            const editorCacheStore = useEditorCacheStore()
            const sourceEditor = toRaw(editorCacheStore.cache[path])
            if (sourceEditor) {
                await sourceEditor.contentLoadedPromise
                sourceEditor.setName(name)
                await sourceEditor.save()
            } else {
                // buffer.load also registers the file in the main process so that it can be saved.
                const content = await window.heynote.buffer.load(path)
                const note = NoteFormat.load(content)
                note.metadata.name = name
                await window.heynote.buffer.save(path, note.serialize())
            }

            if (newPath !== path) {
                await this.moveBuffer(path, newPath)
            } else {
                await this.updateBuffers()
            }
            return newPath
        },

        async updateBufferMetadata(path, name, newPath) {
            const editorCacheStore = useEditorCacheStore()

            if (this.currentEditor.path !== path) {
                throw new Error(`Can't update note (${path}) since it's not the active one (${this.currentEditor.path})`)
            }
            //console.log("currentEditor", this.currentEditor)
            toRaw(this.currentEditor).setName(name)
            await (toRaw(this.currentEditor)).save()
            if (newPath && path !== newPath) {
                await this.moveBuffer(path, newPath)
                return
            }
            await this.updateBuffers()
        },

        async moveBuffer(path, newPath) {
            if (!newPath || path === newPath) {
                return
            }
            if (this.buffers[newPath]) {
                throw new Error(`Note already exists: ${newPath}`)
            }

            const editorCacheStore = useEditorCacheStore()
            const sourceEditor = toRaw(editorCacheStore.cache[path])

            // Flush unsaved in-memory state before the underlying file move.
            if (sourceEditor) {
                await sourceEditor.save()
            }

            const wasCurrentBuffer = this.currentBufferPath === path
            const replacePath = (entryPath) => entryPath === path ? newPath : entryPath

            if (!wasCurrentBuffer) {
                this.openTabs = this.openTabs.map(replacePath)
                this.recentBufferPaths = this.recentBufferPaths.map(replacePath)
                this.closedTabs = this.closedTabs.map((closedTab) => ({
                    ...closedTab,
                    path: replacePath(closedTab.path),
                }))
                editorCacheStore.freeEditor(path)
            }

            await window.heynote.buffer.move(path, newPath)

            if (wasCurrentBuffer) {
                this.closeTab(path)
                this.openBuffer(newPath)
            }

            await this.updateBuffers()
        },

        async deleteBuffer(path) {
            if (path === SCRATCH_FILE_NAME) {
                throw new Error("Can't delete scratch file")
            }
            const editorCacheStore = useEditorCacheStore()
            editorCacheStore.freeEditor(path)
            this.recentBufferPaths = this.recentBufferPaths.filter((p) => p !== path)
            this.openTabs = this.openTabs.filter((p) => p !== path)
            this.closedTabs = this.closedTabs.filter((closedTab) => closedTab.path !== path)

            // if the active buffer is deleted, we need to select a new tab
            if (this.currentEditor.path === path) {
                this.currentEditor = null
                const recentBuffers = this.recentBufferPaths.filter((p) => p !== path && this.openTabs.includes(p))
                if (recentBuffers.length > 0) {
                    this.openBuffer(recentBuffers[0])
                } else if (this.openTabs.length > 0) {
                    this.openBuffer(this.openTabs[0])
                } else {
                    this.currentBufferPath = SCRATCH_FILE_NAME
                    this.openBuffer(SCRATCH_FILE_NAME)
                }
            }

            await window.heynote.buffer.delete(path)
            await this.updateBuffers()
        },

        async deleteDirectory(path) {
            await window.heynote.buffer.deleteDirectory(path)
            await this.updateBuffers()
        },

        async createDirectory(path) {
            await window.heynote.buffer.createDirectory(path)
            await this.updateBuffers()
        },

        async reloadLibrary() {
            const editorCacheStore = useEditorCacheStore()
            await this.updateBuffers()
            editorCacheStore.clearCache(false)
            this.currentEditor = null
            this.openTabs = []
            this.recentBufferPaths = []
            this.openBuffer(SCRATCH_FILE_NAME)
            this.libraryId++
        },

        async saveTabsState() {
            //console.log("saving tabs state", this.currentBufferPath, this.openTabs)
            await window.heynote.mainProcess.invoke(SAVE_TABS_STATE, {
                currentBufferPath: this.currentBufferPath,
                openTabs: toRaw(this.openTabs),
                recentBuffers: toRaw(this.recentBufferPaths),
            })
        },
        
        async loadTabsState() {
            // this function 
            const state = await window.heynote.mainProcess.invoke(LOAD_TABS_STATE)
            //console.log("tabs state:", state)

            if (!!state) {
                // make sure all open tabs still exist
                this.openTabs = state.openTabs?.filter((path) => this.buffers[path]) || []
                this.recentBufferPaths = state.recentBuffers?.filter((path) => this.buffers[path]) || [SCRATCH_FILE_NAME]

                if (this.buffers[state.currentBufferPath]) {
                    this.openBuffer(state.currentBufferPath)
                } else {
                    this.openBuffer(SCRATCH_FILE_NAME)
                }
            } else {
                // no saved state, just open the scratch file
                //console.log("No saved tabs state, opening scratch file")
                this.openBuffer(SCRATCH_FILE_NAME)
            }
        },
    },
})

export async function initHeynoteStore() {
    const heynoteStore = useHeynoteStore()
    window.heynote.buffer.setLibraryPathChangeCallback(() => {
        heynoteStore.reloadLibrary()
    })
    window.heynote.mainProcess.on(WINDOW_FULLSCREEN_STATE, (event, state) => {
        heynoteStore.isFullscreen = state
        document.documentElement.setAttribute("fullscreen", state ? "true" : "false")
    })
    window.heynote.mainProcess.on(WINDOW_FOCUS_STATE, (event, state) => {
        heynoteStore.isFocused = state
    })
    window.heynote.mainProcess.on(FOCUS_EDITOR_EVENT, () => {
        requestAnimationFrame(() => heynoteStore.focusEditor())
    })
    await heynoteStore.ensureBuffersLoaded()
    heynoteStore.loadTabsState()

    window.heynote.mainProcess.on(CONTEXT_MENU_CLOSED, (event) => {
        heynoteStore.focusEditor()
    })

    watch(() => heynoteStore.currentBufferPath, () => heynoteStore.saveTabsState())
    watch(() => heynoteStore.openTabs, () => heynoteStore.saveTabsState())

    watch(() => heynoteStore.leftPanelWidth, () => {
        //console.log("updating --left-panel-width")
        document.documentElement.style.setProperty("--left-panel-width", heynoteStore.leftPanelWidth + "px");
    }, {immediate:true})

    heynoteStore.systemLocale = toSafeBrowserLocale(await window.heynote.getSystemLocale())
}
