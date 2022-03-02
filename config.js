const path = require("path");
const os = require("os");

const appName = "Ace";
exports.appName = appName;

const app_dir = __dirname;
exports.appDir = app_dir;

// Declare each windows default sizes
const defaultWidth = 386;
const defaultHeight = 186;

exports.indexConfiguration = {
  width: defaultWidth,
  height: defaultHeight,
  title: appName,
  resizable: false,
  frame: os.platform() === 'darwin',
  alwaysOnTop: true,
  transparent: true,
  icon: './build/icon.png',
  webPreferences: {
    nodeIntegration: true,
    preload: path.join(__dirname, "js/preload.js"),
  },
  showDevTools: true,
};

exports.turnOnLogging=true