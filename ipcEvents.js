const {ipcMain} = require("electron")

const MINIMIZE_APP = 'minimizeApp'
const SHOW_DEVTOOLS = 'showDevTools'

const configureIpcEvents = (win) => {
    // minimize app
    ipcMain.on(MINIMIZE_APP, () => {
        win.minimize()
    })

    //show devtools
    ipcMain.on(SHOW_DEVTOOLS, (event, options = { mode : 'undocked'}) => {
        win.webContents.openDevTools(options)
    })
}

const eventNames = {
    MINIMIZE_APP, SHOW_DEVTOOLS
}

module.exports = {
    configureIpcEvents,
    eventNames
}