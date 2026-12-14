const { app, Menu } = require("electron")
import { OPEN_SETTINGS_EVENT, UNDO_EVENT, REDO_EVENT, MOVE_BLOCK_EVENT, DELETE_BLOCK_EVENT, CHANGE_BUFFER_EVENT, SELECT_ALL_EVENT, SCRATCH_FILE_NAME } from '@/src/common/constants'
import { openAboutWindow } from "./about";
import { quit } from "./index"

import { getLanguageName } from "@/src/common/language-code/language-code"
import { t } from "./i18n"

const isMac = process.platform === "darwin"

function getParentDirectory(path) {
    const separatorIndex = Math.max(path.lastIndexOf("/"), path.lastIndexOf("\\"))
    if (separatorIndex === -1) {
        return ""
    }
    return path.slice(0, separatorIndex)
}


function undoMenuItem() {
    return {
        label: t("menu.undo"),
        accelerator: 'CommandOrControl+z',
        click: (menuItem, window, event) => {
            window?.webContents.send(UNDO_EVENT)
        },
    }
}

function redoMenuItem() {
    return {
        label: t("menu.redo"),
        accelerator: 'CommandOrControl+Shift+z',
        click: (menuItem, window, event) => {
            window?.webContents.send(REDO_EVENT)
        },
    }
}

function selectAllMenuItem() {
    return {
        label: t("menu.selectAll"),
        accelerator: 'CommandOrControl+a',
        click: (menuItem, window, event) => {
            window?.webContents.send(SELECT_ALL_EVENT)
        },
    }
}

function deleteBlockMenuItem() {
    return {
        label: t("menu.deleteBlock"),
        accelerator: 'CommandOrControl+Shift+D',
        click: (menuItem, window, event) => {
            window?.webContents.send(DELETE_BLOCK_EVENT)
        },
    }
}

function moveBlockMenuItem() {
    return {
        label: t("menu.moveBlock"),
        accelerator: 'CommandOrControl+S',
        click: (menuItem, window, event) => {
            window?.webContents.send(MOVE_BLOCK_EVENT)
        },
    }
}

function changeBufferMenuItem() {
    return {
        label: t("menu.switchBuffer"),
        accelerator: 'CommandOrControl+P',
        click: (menuItem, window, event) => {
            window?.webContents.send(CHANGE_BUFFER_EVENT)
        },
    }
}

function buildTemplate() {
    return [
        // { role: 'appMenu' }
        ...(isMac ? [{
            label: app.name,
            submenu: [
                {
                    label: t("menu.about"),
                    click: (menuItem, window, event) => {
                        // open about window
                        openAboutWindow()
                    },
                },
                { type: 'separator' },
                changeBufferMenuItem(),
                {
                    label: t("menu.settings"),
                    click: (menuItem, window, event) => {
                        window?.webContents.send(OPEN_SETTINGS_EVENT)
                    },
                    accelerator: isMac ? 'Command+,': null,
                },
                { type: 'separator' },
                { role: 'services', label: t("menu.services") },
                { type: 'separator' },
                { role: 'hide', label: t("menu.hide") },
                { role: 'hideOthers', label: t("menu.hideOthers") },
                { role: 'unhide', label: t("menu.unhide") },
                { type: 'separator' },
                { role: 'quit', label: t("menu.quit") }
            ]
        }] : [{
            role: 'fileMenu',
            label: t("menu.file"),
            submenu: [
                changeBufferMenuItem(),
                {
                    label: t("menu.settings"),
                    click: (menuItem, window, event) => {
                        window?.webContents.send(OPEN_SETTINGS_EVENT)
                    },
                },
                {
                    label: t("menu.about"),
                    click: (menuItem, window, event) => {
                        // open about window
                        openAboutWindow()
                    },
                },
            ],
        }]),
        /*{
            label: 'File',
            submenu: [
                isMac ? { role: 'close' } : { role: 'quit' }
            ]
        },*/
        // { role: 'editMenu' }
        {
            label: t("menu.edit"),
            submenu: [
                undoMenuItem(),
                redoMenuItem(),
                { type: 'separator' },
                deleteBlockMenuItem(),
                moveBlockMenuItem(),
                { type: 'separator' },
                { role: 'cut', label: t("menu.cut") },
                { role: 'copy', label: t("menu.copy") },
                { role: 'paste', label: t("menu.paste") },
                ...(isMac ? [
                    { role: 'pasteAndMatchStyle', label: t("menu.pasteAndMatchStyle") },
                    { role: 'delete', label: t("menu.delete") },
                    selectAllMenuItem(),
                    { type: 'separator' },
                    {
                        label: t("menu.speech"),
                        submenu: [
                            { role: 'startSpeaking', label: t("menu.startSpeaking") },
                            { role: 'stopSpeaking', label: t("menu.stopSpeaking") }
                        ]
                    }
                ] : [
                    { role: 'delete', label: t("menu.delete") },
                    { type: 'separator' },
                    selectAllMenuItem(),
                ])
            ]
        },
        // { role: 'viewMenu' }
        {
            label: t("menu.view"),
            submenu: [
                { role: 'reload', label: t("menu.reload") },
                { role: 'forceReload', label: t("menu.forceReload") },
                { role: 'toggleDevTools', label: t("menu.toggleDevTools") },
                { type: 'separator' },
                { role: 'resetZoom', label: t("menu.resetZoom") },
                {
                    accelerator: 'CommandOrControl+=',
                    role: "zoomIn",
                    label: t("menu.zoomIn"),
                    visible: false
                },
                {
                    accelerator: 'CmdOrCtrl+Plus',
                    role: "zoomIn",
                    label: t("menu.zoomIn"),
                    visible: true
                },
                { role: 'zoomOut', label: t("menu.zoomOut") },
                { type: 'separator' },
                { role: 'togglefullscreen', label: t("menu.togglefullscreen") }
            ]
        },
        // { role: 'windowMenu' }
        {
            label: t("menu.window"),
            submenu: [
                { role: 'minimize', label: t("menu.minimize") },
                { role: 'zoom', label: t("menu.zoom") },
                ...(isMac ? [
                    { type: 'separator' },
                    { role: 'front', label: t("menu.front") },
                    { type: 'separator' },
                    { role: 'window', label: t("menu.window") }
                ] : [
                    { role: 'close', label: t("menu.close") }
                ])
            ]
        },
        {
            role: 'help',
            label: t("menu.help"),
            submenu: [
                {
                    label: t("menu.documentation"),
                    click: async () => {
                        const { shell } = require('electron')
                        await shell.openExternal('https://heynote.com/docs/')
                    }
                },
                {
                    label: t("menu.website"),
                    click: async () => {
                        const { shell } = require('electron')
                        await shell.openExternal('https://heynote.com')
                    }
                }
            ]
        }
    ]
}

// Build the application menu using the current locale.
export function buildMenu() {
    return Menu.buildFromTemplate(buildTemplate())
}


export function getTrayMenu(win, showWindow) {
    return Menu.buildFromTemplate([
        {
            label: t("menu.openHeynote"),
            click: () => {
                showWindow()
            },
        },
        { type: 'separator' },
        ...buildTemplate(),
        { type: 'separator' },
        {
            label: t("menu.quit"),
            click: () => {
                quit()
            },
        },
    ])
}

export function getEditorContextMenu(win) {
    return Menu.buildFromTemplate([
        undoMenuItem(),
        redoMenuItem(),
        {type: 'separator'},
        {role: 'cut', label: t("menu.cut")},
        {role: 'copy', label: t("menu.copy")},
        {role: 'paste', label: t("menu.paste")},
        {type: 'separator'},
        selectAllMenuItem(),
        {type: 'separator'},
        deleteBlockMenuItem(),
        moveBlockMenuItem(),
    ])
}

export function getTabContextMenu(win, tabPath) {
    const isScratchFile = tabPath === SCRATCH_FILE_NAME
    
    const menuItems = []
    
    if (isScratchFile) {
        menuItems.push({
            label: t("menu.archive"),
            click: () => {
                win?.webContents.send('tab:archiveScratch')
            },
        })
    } else {
        menuItems.push(
            {
                label: t("menu.editBuffer"),
                click: () => {
                    win?.webContents.send('tab:editBuffer', tabPath)
                },
            },
            {
                label: t("menu.deleteBuffer"),
                click: () => {
                    win?.webContents.send('tab:deleteBuffer', tabPath)
                },
            }
        )
    }

    menuItems.push(
        {
            label: t("menu.openBuffer"),
            click: () => {
                win?.webContents.send('tab:openNew')
            },
        },
        {
            label: t("menu.newBuffer"),
            click: () => {
                win?.webContents.send('tab:openNew', getParentDirectory(tabPath))
            },
        },
        {type: 'separator'},
        {
            label: t("menu.closeTab"),
            click: () => {
                win?.webContents.send('tab:close', tabPath)
            },
        },
    )
    
    return Menu.buildFromTemplate(menuItems)
}

export function getBufferTreeContextMenu(win, bufferPath) {
    const isScratchFile = bufferPath === SCRATCH_FILE_NAME
    const parentDirectory = getParentDirectory(bufferPath)
    const menuItems = []

    if (isScratchFile) {
        menuItems.push({
            label: t("menu.archive"),
            click: () => {
                win?.webContents.send('tab:archiveScratch')
            },
        })
    } else {
        menuItems.push(
            {
                label: t("menu.renameBuffer"),
                click: () => {
                    win?.webContents.send('bufferTree:renameBuffer', bufferPath)
                },
            },
            {
                label: t("menu.deleteBuffer"),
                click: () => {
                    win?.webContents.send('tab:deleteBuffer', bufferPath)
                },
            }
        )
    }

    menuItems.push(
        { type: 'separator' },
        {
            label: t("menu.newBuffer"),
            click: () => {
                win?.webContents.send('tab:openNew', parentDirectory)
            },
        },
        {
            label: t("menu.newFolder"),
            click: () => {
                win?.webContents.send('bufferTree:createFolder', parentDirectory)
            },
        }
    )

    return Menu.buildFromTemplate(menuItems)
}

export function getBufferTreeDirectoryContextMenu(win, directoryPath, isEmptyDirectory) {
    return Menu.buildFromTemplate([
        {
            label: t("menu.newBuffer"),
            click: () => {
                win?.webContents.send('tab:openNew', directoryPath || "")
            },
        },
        {
            label: t("menu.newFolder"),
            click: () => {
                win?.webContents.send('bufferTree:createFolder', directoryPath || "")
            },
        },
        {
            label: t("menu.deleteFolder"),
            enabled: isEmptyDirectory,
            click: () => {
                win?.webContents.send('bufferTree:deleteDirectory', directoryPath)
            },
        },
    ])
}

export function getBufferTreeBackgroundContextMenu(win) {
    return Menu.buildFromTemplate([
        {
            label: t("menu.newBuffer"),
            click: () => {
                win?.webContents.send("tab:openNew", "")
            },
        },
        {
            label: t("menu.newFolder"),
            click: () => {
                win?.webContents.send("bufferTree:createFolder", "")
            },
        },
    ])
}


export function getSpellcheckingContextMenu(win) {
    const languages = win.webContents.session.availableSpellCheckerLanguages
    const selectedLanguages = win.webContents.session.getSpellCheckerLanguages()
    //console.log("Available spellchecker languages:", languages)
    //console.log("selected languages:", selectedLanguages)
    
    //win.webContents.session.listWordsInSpellCheckerDictionary().then((words) => {
    //    console.log("words:", words)
    //})

    const menuItems = []
    for (const lang of languages) {
        menuItems.push({
            label: getLanguageName(lang),
            type: 'checkbox',
            checked: selectedLanguages.includes(lang),
            click: () => {
                if (selectedLanguages.includes(lang)) {
                    win.webContents.session.setSpellCheckerLanguages(selectedLanguages.filter(l => l !== lang))
                } else {
                    win.webContents.session.setSpellCheckerLanguages([...selectedLanguages, lang])
                }
            },
        })
    }

    return Menu.buildFromTemplate(menuItems)
}
