const illegalRe = /[\/\?<>\\:\*\|"]/g;
const controlRe = /[\x00-\x1f\x80-\x9f]/g;
const reservedRe = /^\.+$/;
const windowsReservedRe = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\..*)?$/i;
const windowsTrailingRe = /[\. ]+$/;

let slugifyDepsPromise = null
function loadSlugifyDeps() {
    if (!slugifyDepsPromise) {
        slugifyDepsPromise = Promise.all([
            import("@sindresorhus/slugify"),
            import("pinyin-pro"),
        ]).then(([slugifyModule, pinyinModule]) => ({
            slugify: slugifyModule.default,
            pinyin: pinyinModule.pinyin,
        }))
    }
    return slugifyDepsPromise
}

export function sanitizeFilename(input, replacement) {
    return input.trim()
        .replace(illegalRe, replacement)
        .replace(controlRe, replacement)
        .replace(reservedRe, replacement)
        .replace(windowsReservedRe, replacement)
        .replace(windowsTrailingRe, replacement)
}

export async function filenameSlug(input) {
    if (!input) {
        return ""
    }
    const { slugify, pinyin } = await loadSlugifyDeps()
    return slugify(pinyin(input, {toneType: "none", nonZh: "consecutive"}))
}
