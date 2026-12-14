<script>
    import { mapState, mapStores } from 'pinia'
    import { LANGUAGES } from '../editor/languages.js'
    import { formatDate, formatFullDate } from '../common/format-date'
    import { useHeynoteStore } from "../stores/heynote-store"
    import { useSettingsStore } from "../stores/settings-store"
    
    const LANGUAGE_MAP = Object.fromEntries(LANGUAGES.map(l => [l.token, l]))
    const LANGUAGE_NAMES = Object.fromEntries(LANGUAGES.map(l => [l.token, l.name]))


    export default {
        data() {
            return {
                isWebApp: window.heynote.platform.isWebApp,
            }
        },

        mounted() {
            
        },

        computed: {
            ...mapStores(useSettingsStore),
            ...mapState(useHeynoteStore, [
                "currentBufferName",
                "currentCursorLine",
                "currentLanguage", 
                "currentSelectionSize", 
                "currentLanguage",
                "currentLanguageAuto",
                "currentCreatedTime",
                "systemLocale",
            ]),
            ...mapState(useSettingsStore, [
                "spellcheckEnabled",
                "alwaysOnTop",
                "theme",
                "commandKeyBindingsMap",
            ]),

            languageName() {
                return LANGUAGE_NAMES[this.currentLanguage] || this.currentLanguage
            },

            className() {
                return `status`
            },

            supportsFormat() {
                const lang = LANGUAGE_MAP[this.currentLanguage]
                return !!lang ? lang.supportsFormat : false
            },

            cmdKey() {
                return window.heynote.platform.isMac ? "⌘" : "Ctrl"
            },

            formatBlockTitle() {
                return `Format Block Content (Alt + Shift + F)`
            },

            themeToggleTitle() {
                return this.theme === "dark"
                    ? this.$t("status.switchToLightTheme")
                    : this.$t("status.switchToDarkTheme")
            },

            formattedCreatedTime() {
                if (!this.currentCreatedTime) {
                    return null
                }
                return formatDate(this.currentCreatedTime, this.systemLocale)
            },

            createdTimeTitle() {
                if (!this.currentCreatedTime) {
                    return null
                }
                return this.$t("status.blockCreated", {date: formatFullDate(this.currentCreatedTime, this.systemLocale)})
            },
        },

        methods: {
            onSpellcheckingContextMenu(event) {
                event.preventDefault()
                window.heynote.mainProcess.invoke('showSpellcheckingContextMenu')
            },

            getTooltip(key, command) {
                const text = this.$t(key)
                const bindings = this.commandKeyBindingsMap[command]
                return bindings.length === 0 ? text : `${text} (${bindings[0]})`
            },

            toggleTheme() {
                this.settingsStore.setTheme(this.theme === "dark" ? "light" : "dark")
            }
        },
    }
</script>

<template>
    <div :class="className">
        <div 
            @click.stop="$emit('toggleLeftPanel')"
            class="status-block sidebar clickable"
            :title="getTooltip('status.toggleSidebar', 'toggleLeftPanel')"
        >
            <span class="icon icon-format"></span>
        </div>
        <div class="status-block line-number">
            {{ $t("status.line") }} <span class="num">{{ currentCursorLine?.line }}</span>
            {{ $t("status.col") }} <span class="num">{{ currentCursorLine?.col }}</span>
            <template v-if="currentSelectionSize > 0">
                {{ $t("status.sel") }} <span class="num">{{ currentSelectionSize }}</span>
            </template>
        </div>
        <div 
            :title="createdTimeTitle"
            class="status-block created-time"
        >
            {{ formattedCreatedTime }}
        </div>
        <div class="spacer"></div>
        <div 
            @click.stop="$emit('openBufferSelector')"
            class="status-block note clickable"
            :title="getTooltip('status.changeBuffer', 'openBufferSelector')"
        >
            {{ currentBufferName }} 
        </div>
        <div 
            @click.stop="$emit('openLanguageSelector')"
            class="status-block lang clickable"
            :title="getTooltip('status.changeLanguage', 'openLanguageSelector')"
        >
            {{ languageName }} 
            <span v-if="currentLanguageAuto" class="auto">{{ $t("status.auto") }}</span>
        </div>
        <div 
            v-if="supportsFormat"
            @click.stop="$emit('formatCurrentBlock')"
            class="status-block format clickable"
            :title="getTooltip('status.formatBlock', 'formatBlockContent')"
        >
            <span class="icon icon-format"></span>
        </div>
        <div 
            @click.stop="$emit('toggleSpellcheck')"
            @mousedown.prevent
            @contextmenu="onSpellcheckingContextMenu"
            :class="'status-block spellcheck clickable' + (this.spellcheckEnabled ? ' spellcheck-enabled' : '')"
            :title="getTooltip('status.spellchecking', 'toggleSpellcheck')"
        >
            <span class="icon icon-format"></span>
        </div>

        <div 
            v-if="!isWebApp"
            @click.stop="$emit('toggleAlwaysOnTop')"
            @mousedown.prevent
            class="status-block pin clickable"
            :title="getTooltip('status.pin', 'toggleAlwaysOnTop')"
        >
            <span class="icon icon-format" :class="{'pinned': alwaysOnTop}"></span>
        </div>

        <div
            @click.stop="toggleTheme"
            class="status-block theme clickable"
            :title="themeToggleTitle"
        >
            <span class="icon icon-format" :class="theme === 'dark' ? 'icon-sun' : 'icon-moon'"></span>
        </div>
        <div
            @click.stop="$emit('openSettings')"
            class="status-block settings clickable"
            :title="$t('status.settings')"
        >
            <span class="icon icon-format"></span>
        </div>
    </div>
</template>

<style scoped lang="sass">
    .status
        box-sizing: border-box
        height: 22px
        width: 100%
        background: var(--status-bar-background)
        color: var(--status-bar-color)
        font-family: var(--ui-font)
        font-size: 12px
        padding-left: 0px
        padding-right: 0px
        display: flex
        flex-direction: row
        align-items: center
        user-select: none
        white-space: nowrap
        overflow: hidden

        .spacer
            flex-grow: 1
        
        .status-block
            box-sizing: border-box
            height: 22px
            padding: 4px 10px
            cursor: default
            flex-shrink: 0
            &:first-child
                padding-left: 12px
            &:last-child
                padding-right: 12px
            &.clickable
                cursor: pointer
                &:hover
                    background-color: rgba(255,255,255, 0.1)
            .icon
                display: block
                width: 14px
                height: 22px
                +dark-mode
                    opacity: 0.9
        .line-number
            color: rgba(255, 255, 255, 0.7)
            .num
                color: rgba(255, 255, 255, 1.0)
            +dark-mode
                color: rgba(255, 255, 255, 0.55)
                .num
                    color: rgba(255, 255, 255, 0.75)
        .note, .lang
            min-width: 0
            flex-shrink: 1
            overflow: hidden
            text-overflow: ellipsis
            white-space: nowrap
        .note
            max-width: 40%
        .lang
            max-width: 30%
        @media (max-width: 640px)
            .created-time
                display: none
        .lang .auto
            color: rgba(255, 255, 255, 0.7)
            +dark-mode
                color: rgba(255, 255, 255, 0.55)
        
        .sidebar
            padding-top: 0
            padding-bottom: 0
            .icon
                background-size: 15px
                background-repeat: no-repeat
                background-position: center center
                background-image: url("@/assets/icons/sidebar.svg")
        
        .format
            padding-top: 0
            padding-bottom: 0
            .icon
                background-size: 16px
                background-repeat: no-repeat
                background-position: center center
                background-image: url("@/assets/icons/format.svg")

        .spellcheck
            padding-top: 0
            padding-bottom: 0
            opacity: 1.0
            .icon
                background-size: 13px
                background-repeat: no-repeat
                background-position: center center
                background-image: url("@/assets/icons/spellcheck-off.svg")
            &.spellcheck-enabled .icon
                background-image: url("@/assets/icons/spellcheck.svg")
        
        .pin
            padding-top: 0
            padding-bottom: 0
            .icon   
                background-size: 13px
                background-repeat: no-repeat
                background-position: center center
                background-image: url("@/assets/icons/pin.svg")
                &.pinned
                    background-image: url("@/assets/icons/pin-pinned.svg")

        .theme
            padding-top: 0
            padding-bottom: 0
            .icon
                background-size: 14px
                background-repeat: no-repeat
                background-position: center center
                background-image: url("@/assets/icons/moon.svg")
                &.icon-sun
                    background-image: url("@/assets/icons/sun.svg")
        
        .settings
            padding-top: 0
            padding-bottom: 0
            .icon
                background-size: 13px
                background-repeat: no-repeat
                background-position: center center
                background-image: url("@/assets/icons/settings.svg")

</style>
