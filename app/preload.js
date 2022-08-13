const { contextBridge, ipcRenderer } = require('electron')
const { platform, showDevTools } = require('../config')
const {Server} = require("../server");

const {openUrl} = require("../utils/General");
const {InternetProtocolUtils} = require("../utils/InternetProtocolUtils");
const {Logger} = require("../utils/Logger");

const { MINIMIZE_APP, SHOW_DEVTOOLS, QUIT, OPEN_HELP_SECTION, CLOSE_HELP_SECTION } = require('../ipcEvents').eventNames

const { version } = require('../package.json');

contextBridge.exposeInMainWorld('ace', {
    config : {
        platform, showDevTools
    },
    app : {
        minimize: () => ipcRenderer.send(MINIMIZE_APP),
        showDevTools: () => ipcRenderer.send(SHOW_DEVTOOLS),
        quit: () => ipcRenderer.send(QUIT),
        openHelpSection: () => ipcRenderer.send(OPEN_HELP_SECTION),
        closeHelpSection: () => ipcRenderer.send(CLOSE_HELP_SECTION),
        version
    },
    Server, openUrl, InternetProtocolUtils, Logger
})