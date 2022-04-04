// noinspection JSIgnoredPromiseFromCall

const {app, BrowserWindow} = require("electron");
const { configureIpcEvents } = require('./ipcEvents')

const path = require("path");

const appName = "Ace";
exports.appName = appName;

const app_dir = __dirname;
exports.appDir = app_dir;

// create window
function createWindow() {
    const win = new BrowserWindow({
        width: 386,
        height: 186,
        title: appName,
        resizable: false,
        frame: false,
        // TODO: this option can be provided in the settings section, if users will love to have this
        //  for now make `false` by default
        alwaysOnTop: false,
        transparent: true,
        icon: './build/icon.png',
        maximizable: false,
        webPreferences: {
            nodeIntegration: true,
            preload: path.join(__dirname, "js/preload.js"),
        }
    });

    win.removeMenu();
    win.loadFile("./index.html");

    win.webContents.openDevTools({ mode: "undocked"})

    configureIpcEvents(win)

    return win
}

app.whenReady().then(function () {
    createWindow()

    app.on("activate", () => {
        // On macOS it's common to re-create a window in the app when the
        // dock icon is clicked and there are no other windows open.
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

// Quit when all windows are closed.
app.on("window-all-closed", () => {
    // On macOS it is common for applications and their menu bar
    // to stay active until the user quits explicitly with Cmd + Q
    if (process.platform !== "darwin") app.quit();
});

// configure electron-reload
const _isProdEnv = process.env.NODE_ENV !== 'production'
exports.isProdEnv = _isProdEnv

const ignoredNode = /node_modules|[/\\]\./;
const ignoredServerPublicDir = /server\/public|[/\\]\./; // all folders in server/public
if (_isProdEnv) {
    require('electron-reload')(__dirname,
        {ignored: [ignoredNode, ignoredServerPublicDir]});
}
// end electron-reload configuration