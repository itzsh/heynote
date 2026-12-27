const FORMAT_VERSION = "2.0.0"

function majorVersion(version) {
    if (typeof version !== "string") {
        return 0
    }
    const match = /^\s*v?(\d+)/.exec(version)
    return match ? Number(match[1]) : 0
}


export class NoteFormat {
    constructor() {
        this.content = '';
        this.metadata = {formatVersion: "0.0.0"};
    }

    static load(data) {
        const note = new NoteFormat();

        note.content = data
        const firstSeparator = data.indexOf("\n∞∞∞")
        if (firstSeparator !== -1) {
            const metadataContent = data.slice(0, firstSeparator).trim()
            if (metadataContent !== "") {
                note.metadata = JSON.parse(metadataContent)
            }
            note.content = data.slice(firstSeparator)
        }
        
        if (majorVersion(note.metadata.formatVersion) > majorVersion(FORMAT_VERSION)) {
            throw new Error(`Unsupported Heynote format version: ${note.metadata.formatVersion}. You probably need to update Heynote.`)
        }

        return note
    }

    serialize() {
        this.metadata.formatVersion = FORMAT_VERSION
        return JSON.stringify(this.metadata) + this.content
    }

    set cursors(cursors) {
        this.metadata.cursors = cursors
    }

    get cursors() {
        return this.metadata.cursors
    }

    set foldedRanges(foldState) {
        this.metadata.foldedRanges = foldState
    }
    get foldedRanges() {
        return this.metadata?.foldedRanges || []
    }
}
