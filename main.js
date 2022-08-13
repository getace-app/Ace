const electron = require("electron");
const {app, BrowserWindow, crashReporter} = electron;
const {configureIpcEvents, defWinHeight} = require('./ipcEvents')
const dialog = electron.dialog;

const path = require("path");
const ElectronStore = require("electron-store");

const appName = "Ace";
exports.appName = appName;

const app_dir = __dirname;
exports.appDir = app_dir;

crashReporter.start({
    submitURL: 'https://us-central1-ace-func.cloudfunctions.net/crashReport',
    rateLimit: true
})

dialog.showErrorBox = function(title, content) {
    console.error(`${title}\n${content}`);
};

// create window
function createWindow() {
    const win = new BrowserWindow({
        width: 386,
        height: defWinHeight,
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
            preload: path.join(__dirname, "app/preload.js"),
        }
    });

    win.removeMenu();
    win.loadFile("./index.html").catch();
    return win
}

app.whenReady().then(function () {
    let win = createWindow()

    app.on("activate", () => {
        // On macOS it's common to re-create a window in the app when the
        // dock icon is clicked and there are no other windows open.
        if (BrowserWindow.getAllWindows().length === 0) {
            win = createWindow();
        }

        configureIpcEvents(win)
    });

    configureIpcEvents(win)
    ElectronStore.initRenderer()
});

// Quit when all windows are closed.
app.on("window-all-closed", () => {
    // On macOS it is common for applications and their menu bar
    // to stay active until the user quits explicitly with Cmd + Q
    if (process.platform !== "darwin") app.quit();
});
