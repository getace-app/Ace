const {ipcMain} = require("electron")

const MINIMIZE_APP = 'minimizeApp'
const SHOW_DEVTOOLS = 'showDevTools'
const QUIT = 'quit'
const OPEN_HELP_SECTION = 'openHelpSection'
const CLOSE_HELP_SECTION = 'closeHelpSection'
const defWinHeight = 190

const configureIpcEvents = (win) => {
    // minimize app
    ipcMain.on(MINIMIZE_APP, () => {
        win.minimize()
    })

    //show devtools
    ipcMain.on(SHOW_DEVTOOLS, (event, options = {mode: 'undocked'}) => {
        win.webContents.openDevTools(options)
    })

    // quit app
    ipcMain.on(QUIT, () => {
        // remove all current ipcMain listeners
        for (let event in eventNames) {
            ipcMain.removeAllListeners(eventNames[event])
        }

        win.close()
    })

    // resize app for help
    ipcMain.on(OPEN_HELP_SECTION, () => {
        win.setBounds({height: 570}, true)
    })

    ipcMain.on(CLOSE_HELP_SECTION, () => {
        win.setBounds({height: defWinHeight}, true)
    })
}

const eventNames = {
    MINIMIZE_APP, SHOW_DEVTOOLS, QUIT, OPEN_HELP_SECTION, CLOSE_HELP_SECTION
}

module.exports = {
    configureIpcEvents,
    eventNames,
    defWinHeight
}