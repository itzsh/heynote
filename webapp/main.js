import '../src/css/application.sass'
import '../assets/font/open-sans/open-sans.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config';

import App from '../src/components/App.vue'
import { initLocale, t, tc } from '../src/i18n'
import { loadCurrencies } from '../src/currency'
import { initHeynoteStore } from '../src/stores/heynote-store'

const pinia = createPinia()
const app = createApp(App)
initLocale(window.heynote.settings, navigator.language)
app.config.globalProperties.$t = t
app.config.globalProperties.$tc = tc
app.use(pinia)
app.use(PrimeVue)
app.mount('#app')
//console.log("test:", app.hej.test)

initHeynoteStore()

// load math.js currencies
loadCurrencies()
setInterval(loadCurrencies, 1000 * 3600 * 4)
