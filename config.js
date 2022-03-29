const path = require("path");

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
  },
  platform: process.platform,
  showDevTools: true,
};

exports.turnOnLogging=true
exports.turnOnNetworkAdapterDebugging=true

// environment constants
exports.NODE_ENV=process.env.NODE_ENV
exports.SERVER_PAGE_REFRESH_RATE=process.env.SERVER_PAGE_REFRESH_RATE