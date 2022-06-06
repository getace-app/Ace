const { contextBridge, ipcRenderer } = require('electron')
const { platform, showDevTools } = require('../config')
const {Server} = require("../server");

const {openUrl} = require("../utils/General");
const {InternetProtocolUtils} = require("../utils/InternetProtocolUtils");
const {Logger} = require("../utils/Logger");

const { MINIMIZE_APP, SHOW_DEVTOOLS, QUIT } = require('../ipcEvents').eventNames

contextBridge.exposeInMainWorld('ace', {
    config : {
        platform, showDevTools
    },
    app : {
        minimize: () => ipcRenderer.send(MINIMIZE_APP),
        showDevTools: () => ipcRenderer.send(SHOW_DEVTOOLS),
        quit: () => ipcRenderer.send(QUIT),
    },
    Server, openUrl, InternetProtocolUtils, Logger
})