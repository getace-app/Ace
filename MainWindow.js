const {BrowserWindow} = require("electron");
const {indexConfiguration} = require("./config");

module.exports = function createWindow(CustomBrowserWindow = BrowserWindow) {
    let win = new CustomBrowserWindow(indexConfiguration);
    win.removeMenu();
    win.loadFile("./panes/index.html");
    return win
}