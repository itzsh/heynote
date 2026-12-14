import { app } from "electron"

import CONFIG from "../config"
import { resolveLocale, translate, translateCommand } from "@/src/i18n/messages"

let currentLocale = "en"

// Resolve the locale used by the main process (menus, dialogs, tray).
export function refreshMainLocale() {
    let systemLocale = "en"
    try {
        systemLocale = app.getSystemLocale()
    } catch {
        // app.getSystemLocale() is only guaranteed to work after the ready event
    }
    currentLocale = resolveLocale(CONFIG.get("settings.locale"), systemLocale)
    return currentLocale
}

export function getMainLocale() {
    return currentLocale
}

export function t(key, params) {
    return translate(currentLocale, key, params)
}

export function tc(category, description) {
    return translateCommand(currentLocale, category, description)
}

refreshMainLocale()
