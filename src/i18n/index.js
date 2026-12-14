import { ref } from "vue"

import {
    DEFAULT_LOCALE,
    SUPPORTED_LOCALES,
    normalizeLocale,
    resolveLocale,
    translate,
    translateCommand,
} from "./messages"

export { SUPPORTED_LOCALES, normalizeLocale, resolveLocale }

// Reactive current locale. Components that call t() during render will re-render
// automatically when this changes.
export const locale = ref(DEFAULT_LOCALE)

export function getLocale() {
    return locale.value
}

export function setLocale(newLocale) {
    const normalized = normalizeLocale(newLocale)
    locale.value = normalized
    if (typeof document !== "undefined") {
        document.documentElement.setAttribute("lang", normalized)
    }
}

// Initialize the locale from the user's settings. Falls back to the system locale.
export function initLocale(settings, systemLocale) {
    const detected = systemLocale || (typeof navigator !== "undefined" ? navigator.language : undefined)
    setLocale(resolveLocale(settings?.locale, detected))
}

export function t(key, params) {
    return translate(locale.value, key, params)
}

// Translate a command category/description pair (used by the key bindings settings).
export function tc(category, description) {
    return translateCommand(locale.value, category, description)
}

export function useI18n() {
    return { locale, t, tc, setLocale }
}
