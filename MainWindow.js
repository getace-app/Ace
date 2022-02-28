const {BrowserWindow} = require("electron");
const {indexConfiguration} = require("./config");

module.exports = function createWindow(CustomBrowserWindow = BrowserWindow) {
    let win = new CustomBrowserWindow(indexConfiguration);

    win.removeMenu();

    win.loadFile("./panes/index.html");

    // Open the DevTools.
    if (indexConfiguration.showDevTools) win.webContents.openDevTools({mode: 'undocked'});

    return win
}