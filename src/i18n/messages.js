// Translation dictionaries shared between the renderer and the Electron main process.
// Keep keys flat and use {name} placeholders for interpolation.

export const SUPPORTED_LOCALES = [
    { value: "en", label: "English" },
    { value: "zh-CN", label: "简体中文" },
]

export const DEFAULT_LOCALE = "en"

export const MESSAGES = {
    en: {
        // Common
        "common.cancel": "Cancel",
        "common.save": "Save",
        "common.close": "Close",
        "common.delete": "Delete",
        "common.edit": "Edit",
        "common.name": "Name",
        "common.off": "Off",
        "common.defaultSuffix": " (default)",

        // App
        "app.confirmDeleteBuffer": 'Are you sure you want to delete the buffer "{name}"?',

        // Errors
        "error.title": "Error",
        "error.moreErrors": "{count} more error(s)",
        "error.failedLoadNote": "Failed to load note: {message}",
        "error.generic": "Error! {message}",
        "error.searchFailed": "Search failed",

        // Left panel
        "leftPanel.buffers": "Buffers",
        "leftPanel.search": "Search",

        // Status bar
        "status.toggleSidebar": "Toggle Sidebar",
        "status.line": "Ln",
        "status.col": "Col",
        "status.sel": "Sel",
        "status.changeBuffer": "Change Buffer",
        "status.changeLanguage": "Change language for current block",
        "status.formatBlock": "Format Block Content",
        "status.spellchecking": "Spellchecking",
        "status.pin": "Pin",
        "status.settings": "Settings",
        "status.blockCreated": "Block created {date}",
        "status.auto": "(auto)",

        // Settings
        "settings.title": "Settings",
        "settings.tabs.general": "General",
        "settings.tabs.editing": "Editing",
        "settings.tabs.appearance": "Appearance",
        "settings.tabs.keyBindings": "Key Bindings",
        "settings.tabs.updates": "Updates",
        "settings.tabs.version": "Version",
        "settings.general.language": "Language",
        "settings.general.languageSystem": "System default",
        "settings.general.globalShortcut": "Global Keyboard Shortcut",
        "settings.general.enableGlobalHotkey": "Enable Global Hotkey",
        "settings.general.windowApplication": "Window / Application",
        "settings.general.showInDock": "Show in dock",
        "settings.general.showInMenuBar": "Show in menu bar",
        "settings.general.showInTray": "Show in system tray",
        "settings.general.alwaysOnTop": "Always on top",
        "settings.general.launchAtLogin": "Launch at login",
        "settings.general.startHidden": "Start hidden",
        "settings.general.bufferFilesPath": "Buffer Files Path",
        "settings.general.useCustomLocation": "Use custom location for the buffer files",
        "settings.general.selectDirectory": "Select Directory",
        "settings.editing.inputSettings": "Input settings",
        "settings.editing.autoCloseBrackets": "Auto-close brackets and quotation marks",
        "settings.editing.tabSize": "Tab Size",
        "settings.editing.spaceSingular": "{count} space",
        "settings.editing.spacePlural": "{count} spaces",
        "settings.editing.indentUsing": "Indent Using",
        "settings.editing.spaces": "Spaces",
        "settings.editing.tabs": "Tabs",
        "settings.editing.defaultBlockLanguage": "Default Block Language",
        "settings.editing.autoDetection": "Auto-detection (default: on)",
        "settings.appearance.colorTheme": "Color Theme",
        "settings.appearance.system": "System",
        "settings.appearance.light": "Light",
        "settings.appearance.dark": "Dark",
        "settings.appearance.editorDisplay": "Editor Display",
        "settings.appearance.showLineNumbers": "Show line numbers",
        "settings.appearance.showFoldGutter": "Show fold gutter",
        "settings.appearance.showWhitespace": "Show white-space",
        "settings.appearance.showColorPreviews": "Show color previews (CSS, HTML, JavaScript, TypeScript, Vue, TSX)",
        "settings.appearance.fontFamily": "Font Family",
        "settings.appearance.fontSize": "Font Size",
        "settings.appearance.cursorBlinkRate": "Cursor Blink Rate",
        "settings.appearance.ms": "{value} ms",
        "settings.appearance.msDefault": "{value} ms (default)",
        "settings.appearance.tabs": "Tabs",
        "settings.appearance.showTabs": "Show tabs",
        "settings.appearance.showTabsInFullscreen": "Show tabs in fullscreen mode",
        "settings.appearance.sidebar": "Sidebar",
        "settings.appearance.showSidebar": "Show sidebar",
        "settings.keybindings.keymap": "Keymap",
        "settings.keybindings.metaKey": "Meta Key",
        "settings.keybindings.command": "Command",
        "settings.keybindings.option": "Option",
        "settings.keybindings.title": "Keyboard Bindings",
        "settings.keybindings.add": "Add Keybinding",
        "settings.keybindings.source": "Source",
        "settings.keybindings.key": "Key",
        "settings.keybindings.commandCol": "Command",
        "settings.keybindings.addTitle": "Add key binding",
        "settings.keybindings.noCommands": "No commands found",
        "settings.keybindings.user": "User",
        "settings.keybindings.default": "Default",
        "settings.keybindings.emacs": "Emacs",
        "settings.updates.currentVersion": "Current Version",
        "settings.updates.autoUpdate": "Auto Update",
        "settings.updates.periodicallyCheck": "Periodically check for new updates",
        "settings.updates.autoInstall": "Automatically install new updates",
        "settings.updates.betaVersions": "Beta Versions",
        "settings.updates.useBeta": "Use beta versions of Heynote",

        // New / edit buffer
        "newBuffer.namePlaceholder": "Name",
        "newBuffer.titleNew": "New Buffer",
        "newBuffer.titleMove": "Move Block to New Buffer",
        "newBuffer.titleArchive": "Archive Buffer",
        "newBuffer.archiveIn": "Archive in",
        "newBuffer.createIn": "Create in",
        "newBuffer.submitCreate": "Create New Buffer",
        "newBuffer.submitArchive": "Archive Buffer",
        "newBuffer.root": "Heynote Root",
        "newBuffer.newFolderName": "New folder name",
        "scratch.name": "Scratch",
        "scratch.archivedName": "Archived Scratch ({date})",
        "editBuffer.title": "Edit Buffer",
        "editBuffer.moveTo": "Move to",
        "editBuffer.submit": "Update Buffer",

        // Buffer selector
        "bufferSelector.createNew": "Create new…",
        "bufferSelector.edit": "Edit",
        "bufferSelector.delete": "Delete",
        "bufferSelector.reallyDelete": "Really Delete?",
        "bufferSelector.andMore": "and {count} more",

        // Folder selector
        "folder.newFolder": "New folder (+)",
        "folder.newFolderEllipsis": "New Folder…",
        "folder.newFolderName": "New folder name",

        // Language selector
        "languageSelector.autoDetect": "Auto-detect",

        // Updates
        "update.downloading": "Downloading update… {percent}%",
        "update.updateRestart": "Update & Restart",
        "update.newVersion": "New version available!",
        "update.clickRestart": "Click to restart and update Heynote",
        "update.updateToVersion": "Update to version {version} (current version: {current})",
        "update.checkForUpdates": "Check for updates",

        // Search
        "search.find": "Find…",
        "search.replace": "Replace…",
        "search.previousMatch": "Previous Match (Shift+Enter)",
        "search.nextMatch": "Next Match (Enter)",
        "search.closeSearch": "Close Search (Esc)",
        "search.replaceMatch": "Replace Match (Enter)",
        "search.replaceAll": "Replace All Matches ({key}+Enter)",
        "search.results": "{count} results in {buffers} buffers",
        "inputToggle.withinCurrentBlock": "Within Current Block",
        "inputToggle.caseSensitive": "Case Sensitive",
        "inputToggle.wholeWords": "Match Whole Words",
        "inputToggle.regex": "Use Regular Expression",

        // Draw image modal
        "draw.select": "Select",
        "draw.paintBrush": "Paint Brush",
        "draw.dropShadow": "Drop Shadow",
        "draw.brushSize": "Brush Size",
        "draw.undo": "Undo",
        "draw.redo": "Redo",
        "draw.resetZoom": "Reset Zoom",
        "draw.failedLoad": "Failed to load image.",

        // Electron menus
        "menu.file": "File",
        "menu.edit": "Edit",
        "menu.view": "View",
        "menu.window": "Window",
        "menu.help": "Help",
        "menu.undo": "Undo",
        "menu.redo": "Redo",
        "menu.selectAll": "Select All",
        "menu.deleteBlock": "Delete block",
        "menu.moveBlock": "Move block to another buffer…",
        "menu.switchBuffer": "Switch buffer…",
        "menu.about": "About",
        "menu.settings": "Settings",
        "menu.speech": "Speech",
        "menu.documentation": "Documentation",
        "menu.website": "Website",
        "menu.openHeynote": "Open Heynote",
        "menu.quit": "Quit",
        "menu.archive": "Archive...",
        "menu.editBuffer": "Edit Buffer…",
        "menu.deleteBuffer": "Delete Buffer",
        "menu.openBuffer": "Open Buffer…",
        "menu.newBuffer": "New Buffer…",
        "menu.closeTab": "Close Tab",
        "menu.newFolder": "New Folder…",
        "menu.deleteFolder": "Delete Folder",
        "menu.cut": "Cut",
        "menu.copy": "Copy",
        "menu.paste": "Paste",
        "menu.pasteAndMatchStyle": "Paste and Match Style",
        "menu.delete": "Delete",
        "menu.reload": "Reload",
        "menu.forceReload": "Force Reload",
        "menu.toggleDevTools": "Toggle Developer Tools",
        "menu.resetZoom": "Actual Size",
        "menu.zoomIn": "Zoom In",
        "menu.zoomOut": "Zoom Out",
        "menu.togglefullscreen": "Toggle Full Screen",
        "menu.minimize": "Minimize",
        "menu.zoom": "Zoom",
        "menu.front": "Bring All to Front",
        "menu.close": "Close",
        "menu.hide": "Hide",
        "menu.hideOthers": "Hide Others",
        "menu.unhide": "Show All",
        "menu.services": "Services",
        "menu.startSpeaking": "Start Speaking",
        "menu.stopSpeaking": "Stop Speaking",

        // Dialogs / about
        "dialog.selectBufferDirectory": "Select directory to store buffer",
        "about.windowTitle": "About Heynote",
        "about.version": "Version",
        "about.currencyUpdated": "Currency exchange rates updated at",
        "about.openSource": "Heynote uses the following great open source projects:",
        "about.openSourceExtra": "and many more indirect dependencies.",
    },

    "zh-CN": {
        // Common
        "common.cancel": "取消",
        "common.save": "保存",
        "common.close": "关闭",
        "common.delete": "删除",
        "common.edit": "编辑",
        "common.name": "名称",
        "common.off": "关闭",
        "common.defaultSuffix": "（默认）",

        // App
        "app.confirmDeleteBuffer": "确定要删除笔记“{name}”吗？",

        // Errors
        "error.title": "错误",
        "error.moreErrors": "还有 {count} 个错误",
        "error.failedLoadNote": "加载笔记失败：{message}",
        "error.generic": "错误！{message}",
        "error.searchFailed": "搜索失败",

        // Left panel
        "leftPanel.buffers": "笔记",
        "leftPanel.search": "搜索",

        // Status bar
        "status.toggleSidebar": "切换侧边栏",
        "status.line": "行",
        "status.col": "列",
        "status.sel": "选中",
        "status.changeBuffer": "切换笔记",
        "status.changeLanguage": "更改当前块的语言",
        "status.formatBlock": "格式化块内容",
        "status.spellchecking": "拼写检查",
        "status.pin": "置顶",
        "status.settings": "设置",
        "status.blockCreated": "块创建于 {date}",
        "status.auto": "（自动）",

        // Settings
        "settings.title": "设置",
        "settings.tabs.general": "通用",
        "settings.tabs.editing": "编辑",
        "settings.tabs.appearance": "外观",
        "settings.tabs.keyBindings": "快捷键",
        "settings.tabs.updates": "更新",
        "settings.tabs.version": "版本",
        "settings.general.language": "语言",
        "settings.general.languageSystem": "跟随系统",
        "settings.general.globalShortcut": "全局键盘快捷键",
        "settings.general.enableGlobalHotkey": "启用全局快捷键",
        "settings.general.windowApplication": "窗口 / 应用程序",
        "settings.general.showInDock": "在程序坞中显示",
        "settings.general.showInMenuBar": "在菜单栏中显示",
        "settings.general.showInTray": "在系统托盘中显示",
        "settings.general.alwaysOnTop": "窗口置顶",
        "settings.general.launchAtLogin": "登录时启动",
        "settings.general.startHidden": "启动时隐藏",
        "settings.general.bufferFilesPath": "笔记文件路径",
        "settings.general.useCustomLocation": "使用自定义笔记文件位置",
        "settings.general.selectDirectory": "选择目录",
        "settings.editing.inputSettings": "输入设置",
        "settings.editing.autoCloseBrackets": "自动闭合括号和引号",
        "settings.editing.tabSize": "制表符宽度",
        "settings.editing.spaceSingular": "{count} 个空格",
        "settings.editing.spacePlural": "{count} 个空格",
        "settings.editing.indentUsing": "缩进方式",
        "settings.editing.spaces": "空格",
        "settings.editing.tabs": "制表符",
        "settings.editing.defaultBlockLanguage": "默认块语言",
        "settings.editing.autoDetection": "自动检测（默认：开启）",
        "settings.appearance.colorTheme": "颜色主题",
        "settings.appearance.system": "跟随系统",
        "settings.appearance.light": "浅色",
        "settings.appearance.dark": "深色",
        "settings.appearance.editorDisplay": "编辑器显示",
        "settings.appearance.showLineNumbers": "显示行号",
        "settings.appearance.showFoldGutter": "显示折叠栏",
        "settings.appearance.showWhitespace": "显示空白字符",
        "settings.appearance.showColorPreviews": "显示颜色预览（CSS、HTML、JavaScript、TypeScript、Vue、TSX）",
        "settings.appearance.fontFamily": "字体",
        "settings.appearance.fontSize": "字号",
        "settings.appearance.cursorBlinkRate": "光标闪烁频率",
        "settings.appearance.ms": "{value} 毫秒",
        "settings.appearance.msDefault": "{value} 毫秒（默认）",
        "settings.appearance.tabs": "标签页",
        "settings.appearance.showTabs": "显示标签页",
        "settings.appearance.showTabsInFullscreen": "全屏模式下显示标签页",
        "settings.appearance.sidebar": "侧边栏",
        "settings.appearance.showSidebar": "显示侧边栏",
        "settings.keybindings.keymap": "键位方案",
        "settings.keybindings.metaKey": "Meta 键",
        "settings.keybindings.command": "Command",
        "settings.keybindings.option": "Option",
        "settings.keybindings.title": "键盘绑定",
        "settings.keybindings.add": "添加快捷键",
        "settings.keybindings.source": "来源",
        "settings.keybindings.key": "按键",
        "settings.keybindings.commandCol": "命令",
        "settings.keybindings.addTitle": "添加快捷键",
        "settings.keybindings.noCommands": "未找到命令",
        "settings.keybindings.user": "用户",
        "settings.keybindings.default": "默认",
        "settings.keybindings.emacs": "Emacs",
        "settings.updates.currentVersion": "当前版本",
        "settings.updates.autoUpdate": "自动更新",
        "settings.updates.periodicallyCheck": "定期检查新更新",
        "settings.updates.autoInstall": "自动安装新更新",
        "settings.updates.betaVersions": "测试版",
        "settings.updates.useBeta": "使用 Heynote 测试版",

        // New / edit buffer
        "newBuffer.namePlaceholder": "名称",
        "newBuffer.titleNew": "新建笔记",
        "newBuffer.titleMove": "将块移动到新笔记",
        "newBuffer.titleArchive": "归档笔记",
        "newBuffer.archiveIn": "归档到",
        "newBuffer.createIn": "创建于",
        "newBuffer.submitCreate": "创建新笔记",
        "newBuffer.submitArchive": "归档笔记",
        "newBuffer.root": "Heynote 根目录",
        "newBuffer.newFolderName": "新文件夹名称",
        "scratch.name": "速记",
        "scratch.archivedName": "归档速记（{date}）",
        "editBuffer.title": "编辑笔记",
        "editBuffer.moveTo": "移动到",
        "editBuffer.submit": "更新笔记",

        // Buffer selector
        "bufferSelector.createNew": "新建…",
        "bufferSelector.edit": "编辑",
        "bufferSelector.delete": "删除",
        "bufferSelector.reallyDelete": "确定删除？",
        "bufferSelector.andMore": "以及另外 {count} 个",

        // Folder selector
        "folder.newFolder": "新建文件夹 (+)",
        "folder.newFolderEllipsis": "新建文件夹…",
        "folder.newFolderName": "新文件夹名称",

        // Language selector
        "languageSelector.autoDetect": "自动检测",

        // Updates
        "update.downloading": "正在下载更新… {percent}%",
        "update.updateRestart": "更新并重启",
        "update.newVersion": "有新版本可用！",
        "update.clickRestart": "点击重启并更新 Heynote",
        "update.updateToVersion": "更新到版本 {version}（当前版本：{current}）",
        "update.checkForUpdates": "检查更新",

        // Search
        "search.find": "查找…",
        "search.replace": "替换…",
        "search.previousMatch": "上一个匹配项 (Shift+Enter)",
        "search.nextMatch": "下一个匹配项 (Enter)",
        "search.closeSearch": "关闭搜索 (Esc)",
        "search.replaceMatch": "替换匹配项 (Enter)",
        "search.replaceAll": "全部替换 ({key}+Enter)",
        "search.results": "在 {buffers} 个笔记中找到 {count} 个结果",
        "inputToggle.withinCurrentBlock": "仅在当前块内",
        "inputToggle.caseSensitive": "区分大小写",
        "inputToggle.wholeWords": "匹配整个单词",
        "inputToggle.regex": "使用正则表达式",

        // Draw image modal
        "draw.select": "选择",
        "draw.paintBrush": "画笔",
        "draw.dropShadow": "阴影",
        "draw.brushSize": "笔刷大小",
        "draw.undo": "撤销",
        "draw.redo": "重做",
        "draw.resetZoom": "重置缩放",
        "draw.failedLoad": "图片加载失败。",

        // Electron menus
        "menu.file": "文件",
        "menu.edit": "编辑",
        "menu.view": "视图",
        "menu.window": "窗口",
        "menu.help": "帮助",
        "menu.undo": "撤销",
        "menu.redo": "重做",
        "menu.selectAll": "全选",
        "menu.deleteBlock": "删除块",
        "menu.moveBlock": "将块移动到其他笔记…",
        "menu.switchBuffer": "切换笔记…",
        "menu.about": "关于",
        "menu.settings": "设置",
        "menu.speech": "语音",
        "menu.documentation": "文档",
        "menu.website": "网站",
        "menu.openHeynote": "打开 Heynote",
        "menu.quit": "退出",
        "menu.archive": "归档…",
        "menu.editBuffer": "编辑笔记…",
        "menu.deleteBuffer": "删除笔记",
        "menu.openBuffer": "打开笔记…",
        "menu.newBuffer": "新建笔记…",
        "menu.closeTab": "关闭标签页",
        "menu.newFolder": "新建文件夹…",
        "menu.deleteFolder": "删除文件夹",
        "menu.cut": "剪切",
        "menu.copy": "复制",
        "menu.paste": "粘贴",
        "menu.pasteAndMatchStyle": "粘贴并匹配样式",
        "menu.delete": "删除",
        "menu.reload": "重新加载",
        "menu.forceReload": "强制重新加载",
        "menu.toggleDevTools": "开发者工具",
        "menu.resetZoom": "实际大小",
        "menu.zoomIn": "放大",
        "menu.zoomOut": "缩小",
        "menu.togglefullscreen": "切换全屏",
        "menu.minimize": "最小化",
        "menu.zoom": "缩放",
        "menu.front": "全部移到最前",
        "menu.close": "关闭",
        "menu.hide": "隐藏",
        "menu.hideOthers": "隐藏其他",
        "menu.unhide": "全部显示",
        "menu.services": "服务",
        "menu.startSpeaking": "开始朗读",
        "menu.stopSpeaking": "停止朗读",

        // Dialogs / about
        "dialog.selectBufferDirectory": "选择存储笔记的目录",
        "about.windowTitle": "关于 Heynote",
        "about.version": "版本",
        "about.currencyUpdated": "汇率更新时间",
        "about.openSource": "Heynote 使用了以下优秀的开源项目：",
        "about.openSourceExtra": "以及许多间接依赖。",
    },
}

const COMMAND_CATEGORIES_ZH = {
    "Block": "块",
    "Cursor": "光标",
    "Clipboard": "剪贴板",
    "Editor": "编辑器",
    "Buffer": "笔记",
    "Search": "搜索",
    "Selection": "选择",
    "Spellchecker": "拼写检查",
    "Window": "窗口",
    "Edit": "编辑",
    "Markdown": "Markdown",
    "Misc": "其他",
}

const COMMAND_DESCRIPTIONS_ZH = {
    "Add new block after current block": "在当前块之后添加新块",
    "Add new block before current block": "在当前块之前添加新块",
    "Add new block after last block": "在最后一个块之后添加新块",
    "Add new block after last, and scroll down": "在最后一个块之后添加新块并向下滚动",
    "Add new block before first block": "在第一个块之前添加新块",
    "Insert new block at cursor": "在光标处插入新块",
    "Delete block": "删除块",
    "Delete block and set cursor to previous block": "删除块并将光标移到上一个块",
    "Move cursor to previous block": "将光标移到上一个块",
    "Move cursor to next block": "将光标移到下一个块",
    "Move cursor to previous paragraph": "将光标移到上一段",
    "Move cursor to next paragraph": "将光标移到下一段",
    "Toggle selection mark mode": "切换选择标记模式",
    "Cancel selection mark mode": "取消选择标记模式",
    "Select block language…": "选择块语言…",
    "Switch buffer…": "切换笔记…",
    "Open command palette…": "打开命令面板…",
    "Move block to another buffer…": "将块移动到其他笔记…",
    "Create new buffer…": "新建笔记…",
    "Cut selection": "剪切所选内容",
    "Copy selection": "复制所选内容",
    "Fold block": "折叠块",
    "Unfold block": "展开块",
    "Toggle block fold": "切换块折叠状态",
    "Toggle left sidebar panel": "切换左侧边栏",
    "Open buffer explorer": "打开笔记列表",
    "Open library search": "打开库搜索",
    "Close current tab": "关闭当前标签页",
    "Reopen last closed tab": "重新打开上次关闭的标签页",
    "Switch to last tab": "切换到上一个标签页",
    "Switch to previous tab": "切换到上一个标签页",
    "Switch to next tab": "切换到下一个标签页",
    "Toggle Spellchecking": "切换拼写检查",
    "Enable Spellchecking": "启用拼写检查",
    "Disable Spellchecking": "禁用拼写检查",
    "Toggle Always on top": "切换窗口置顶",
    "Paste from clipboard": "从剪贴板粘贴",
    "Select all": "全选",
    "Move line up": "上移行",
    "Move line down": "下移行",
    "Delete line": "删除行",
    "Format block content": "格式化块内容",
    "Move current block up": "上移当前块",
    "Move current block down": "下移当前块",
    "Add cursor above": "在上方添加光标",
    "Add cursor below": "在下方添加光标",
    "Select to previous paragraph": "选择到上一段",
    "Select to next paragraph": "选择到下一段",
    "Select to previous block": "选择到上一个块",
    "Select to next block": "选择到下一个块",
    "Do nothing": "不做任何事",
    "Insert date and time": "插入日期和时间",
    "Insert indentation": "插入缩进",
    "Undo": "撤销",
    "Redo": "重做",
    "Indent more": "增加缩进",
    "Indent less": "减少缩进",
    "Fold code": "折叠代码",
    "Unfold code": "展开代码",
    "Toggle fold": "切换折叠",
    "Select next occurrence": "选择下一个匹配项",
    "Select all selection matches": "选择所有匹配项",
    "Open search panel": "打开搜索面板",
    "Close search panel": "关闭搜索面板",
    "Find next": "查找下一个",
    "Find previous": "查找上一个",
    "Select all matches": "选择所有匹配项",
    "Replace next": "替换下一个",
    "Replace all": "全部替换",
    "Delete character backward": "向后删除字符",
    "Delete character forward": "向前删除字符",
    "Delete group backward": "向后删除词组",
    "Delete group forward": "向前删除词组",
    "Delete from start of wrapped line": "删除到换行行首",
    "Delete to end of wrapped line": "删除到换行行尾",
    "Delete to end of line": "删除到行尾",
    "Delete from start of line": "删除到行首",
    "Simplify selection": "简化选择",
    "Split line": "拆分行",
    "Transpose characters": "交换字符",
    "Insert newline and indent": "插入换行并缩进",
    "Insert newline and continue todo lists/block quotes": "插入换行并继续待办列表/引用",
    "Toggle todo checkbox": "切换待办复选框",
    "Toggle comment": "切换注释",
    "Toggle block comment": "切换块注释",
    "Toggle line comment": "切换行注释",
    "Insert tab": "插入制表符",
    "Copy line(s) down": "向下复制行",
    "Copy line(s) up": "向上复制行",

    // CodeMirror cursor/selection commands (generated in src/editor/commands.js)
    "cursorCharLeft": "向左移动一个字符",
    "cursorCharRight": "向右移动一个字符",
    "cursorCharBackward": "向后移动一个字符",
    "cursorCharForward": "向前移动一个字符",
    "cursorLineUp": "向上移动一行",
    "cursorLineDown": "向下移动一行",
    "cursorLineStart": "移动到行首",
    "cursorLineEnd": "移动到行尾",
    "cursorGroupLeft": "向左移动一个词组",
    "cursorGroupRight": "向右移动一个词组",
    "cursorGroupForward": "向前移动一个词组",
    "cursorGroupBackward": "向后移动一个词组",
    "cursorPageUp": "向上翻页",
    "cursorPageDown": "向下翻页",
    "cursorSyntaxLeft": "向左移动一个语法单位",
    "cursorSyntaxRight": "向右移动一个语法单位",
    "cursorSubwordBackward": "向后移动一个子词",
    "cursorSubwordForward": "向前移动一个子词",
    "cursorLineBoundaryBackward": "移动到换行行首",
    "cursorLineBoundaryForward": "移动到换行行尾",
    "cursorDocStart": "移动到文档开头",
    "cursorDocEnd": "移动到文档结尾",
    "selectCharLeft": "向左选择一个字符",
    "selectCharRight": "向右选择一个字符",
    "selectCharBackward": "向后选择一个字符",
    "selectCharForward": "向前选择一个字符",
    "selectLineUp": "向上选择一行",
    "selectLineDown": "向下选择一行",
    "selectLineStart": "选择到行首",
    "selectLineEnd": "选择到行尾",
    "selectGroupLeft": "向左选择一个词组",
    "selectGroupRight": "向右选择一个词组",
    "selectGroupForward": "向前选择一个词组",
    "selectGroupBackward": "向后选择一个词组",
    "selectPageUp": "向上选择一页",
    "selectPageDown": "向下选择一页",
    "selectSyntaxLeft": "向左选择一个语法单位",
    "selectSyntaxRight": "向右选择一个语法单位",
    "selectSubwordBackward": "向后选择一个子词",
    "selectSubwordForward": "向前选择一个子词",
    "selectLineBoundaryBackward": "选择到换行行首",
    "selectLineBoundaryForward": "选择到换行行尾",
    "selectDocStart": "选择到文档开头",
    "selectDocEnd": "选择到文档结尾",
}

// Normalize any locale identifier to one of the supported locales.
export function normalizeLocale(locale) {
    if (!locale) {
        return DEFAULT_LOCALE
    }
    const lower = String(locale).toLowerCase()
    if (lower.startsWith("zh")) {
        return "zh-CN"
    }
    return DEFAULT_LOCALE
}

// Resolve the "system" pseudo-locale (or an explicit locale) to a supported locale.
export function resolveLocale(setting, systemLocale) {
    if (!setting || setting === "system") {
        return normalizeLocale(systemLocale)
    }
    return normalizeLocale(setting)
}

export function translate(locale, key, params = {}) {
    const dict = MESSAGES[locale] || MESSAGES[DEFAULT_LOCALE]
    let str = dict[key]
    if (str === undefined) {
        str = MESSAGES[DEFAULT_LOCALE][key]
    }
    if (str === undefined) {
        return key
    }
    return str.replace(/\{(\w+)\}/g, (match, name) => {
        return params[name] !== undefined ? String(params[name]) : match
    })
}

// Translate a command category + description (as defined in src/editor/commands.js).
export function translateCommand(locale, category, description) {
    if (!category && !description) {
        return ""
    }
    if (locale !== "zh-CN") {
        return category ? `${category}: ${description}` : description
    }

    let translatedDescription = COMMAND_DESCRIPTIONS_ZH[description]
    if (translatedDescription === undefined) {
        const tabMatch = /^Switch to tab (\d+)$/.exec(description)
        if (tabMatch) {
            translatedDescription = `切换到标签页 ${tabMatch[1]}`
        }
    }

    let translatedCategory = COMMAND_CATEGORIES_ZH[category] || category
    const finalDescription = translatedDescription || description

    if (!finalDescription) {
        return translatedCategory || ""
    }
    return translatedCategory ? `${translatedCategory}：${finalDescription}` : finalDescription
}
