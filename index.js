"use strict";
const { menubar } = require('menubar');
const { app, BrowserWindow } = require("electron");
const { indexConfiguration, appName } = require("./config");

require("electron-reload")(__dirname);

function createWindow() {
  let win = new BrowserWindow(indexConfiguration);

  win.removeMenu();

  win.loadFile("./panes/index.html");

  // Open the DevTools.
  if (indexConfiguration.showDevTools) win.webContents.openDevTools();
}

app.whenReady().then(createWindow);

// Quit when all windows are closed.
app.on("window-all-closed", () => {
  // On macOS it is common for applications and their menu bar
  // to stay active until the user quits explicitly with Cmd + Q
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  // On macOS it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.

const mb = menubar({
  index : `file://${__dirname}/panes/menubar.html`,
  icon: `${__dirname}/resources/menubar/menu-bar-icon.png`,
  tooltip: appName,
  browserWindow : {
    width: indexConfiguration.width,
    height: indexConfiguration.height,
    resizable: false,
    // alwaysOnTop: true,
    webPreferences : {
      nodeIntegration: true
    }
  }
});

mb.on('ready', () => {
  console.log('app is ready');
  // your app code here
});

mb.on('after-create-window', () => {
  if(indexConfiguration.showDevTools)
    mb.window.openDevTools()
});