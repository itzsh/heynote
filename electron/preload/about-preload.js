import { ipcRenderer } from "electron"
import CONFIG from "../config"

ipcRenderer.on("init", function (evt, data) {
    document.getElementById("version").innerText = data.version;
    if (data.windowTitle) {
        document.title = data.windowTitle;
    }
    if (data.versionLabel) {
        document.getElementById("versionLabel").innerText = data.versionLabel;
    }
    if (data.currencyLabel) {
        document.getElementById("currencyLabel").innerText = data.currencyLabel;
    }
    if (data.openSourceLabel) {
        document.getElementById("openSourceLabel").innerText = data.openSourceLabel;
    }
    if (data.openSourceExtraLabel) {
        document.getElementById("openSourceExtraLabel").innerText = data.openSourceExtraLabel;
    }
    
    let currency = CONFIG.get("currency")
    if (currency && currency.data && currency.data.timestamp) {
        const date = new Date(currency.data.timestamp * 1000);
        document.getElementById("currencyTimestamp").innerText = date.toLocaleString()
    }
});

