import { EditorSelection } from "@codemirror/state"

import { getActiveNoteBlock } from "./block.js"
import { getLanguage } from "../languages.js"

let prettierModulePromise = null
function loadPrettier() {
    if (!prettierModulePromise) {
        prettierModulePromise = import("prettier/standalone")
    }
    return prettierModulePromise
}

const prettierPluginLoaders = {
    "json-stringify": async () => {
        const [babel, estree] = await Promise.all([
            import("prettier/plugins/babel"),
            import("prettier/plugins/estree"),
        ])
        return [babel.default, estree]
    },
    "babel": async () => {
        const [babel, estree] = await Promise.all([
            import("prettier/plugins/babel"),
            import("prettier/plugins/estree"),
        ])
        return [babel.default, estree]
    },
    "typescript": async () => {
        const [typescript, estree] = await Promise.all([
            import("prettier/plugins/typescript"),
            import("prettier/plugins/estree"),
        ])
        return [typescript.default, estree]
    },
    "html": async () => [(await import("prettier/plugins/html")).default],
    "markdown": async () => [(await import("prettier/plugins/markdown")).default],
    "css": async () => [(await import("prettier/plugins/postcss")).default],
    "yaml": async () => [(await import("prettier/plugins/yaml")).default],
}

const pluginListCache = {}
async function loadPrettierPlugins(parser) {
    if (!pluginListCache[parser]) {
        const loader = prettierPluginLoaders[parser]
        if (!loader) {
            throw new Error(`No Prettier plugin configured for parser: ${parser}`)
        }
        pluginListCache[parser] = loader()
    }
    return await pluginListCache[parser]
}


export const formatBlockContent = async ({ state, dispatch }) => {
    if (state.readOnly)
        return false
    const block = getActiveNoteBlock(state)

    const language = getLanguage(block.language.name)
    if (!language.prettier) {
        return false
    }
    
    // get current cursor position
    const cursorPos = state.selection.asSingle().ranges[0].head
    // get block content
    const content = state.sliceDoc(block.content.from, block.content.to)

    //console.log("prettier supports:", getSupportInfo())

    // There is a performance bug in prettier causing formatWithCursor() to be extremely slow in some cases (https://github.com/prettier/prettier/issues/4801)
    // To work around this we use format() when the cursor is in the beginning or the end of the block.
    // This is not a perfect solution, and once the following PR is merged and released, we should be abe to remove this workaround:
    // https://github.com/prettier/prettier/pull/15709
    let useFormat = false
    if (cursorPos == block.content.from || cursorPos == block.content.to) {
        useFormat = true
    }

    let formattedContent
    try {
        const [prettier, plugins] = await Promise.all([
            loadPrettier(),
            loadPrettierPlugins(language.prettier.parser),
        ])
        if (useFormat) {
            formattedContent = {
                formatted: await prettier.format(content, {
                    parser: language.prettier.parser,
                    plugins,
                    tabWidth: state.tabSize,
                }),
            }
            formattedContent.cursorOffset = cursorPos == block.content.from ? 0 : formattedContent.formatted.length
        } else {
            formattedContent = await prettier.formatWithCursor(content, {
                cursorOffset: cursorPos - block.content.from,
                parser: language.prettier.parser,
                plugins,
                tabWidth: state.tabSize,
            })
        }
    } catch (e) {
        const hyphens = "----------------------------------------------------------------------------"
        console.log(`Error when trying to format block:\n${hyphens}\n${e.message}\n${hyphens}`)
        return false
    }
    
    dispatch(state.update({
        changes: {
            from: block.content.from,
            to: block.content.to,
            insert: formattedContent.formatted,
        },
        selection: EditorSelection.cursor(block.content.from + Math.min(formattedContent.cursorOffset, formattedContent.formatted.length)),
    }, {
        userEvent: "input",
        scrollIntoView: true,
    }))
    return true;
}
