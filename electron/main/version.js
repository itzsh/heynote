import { app, ipcMain } from "electron"

export function getVersionString() {
    return app.getVersion()
}

ipcMain.handle("getVersion", () => getVersionString())
