const path = require("path");
const Utils = require("./js/utils");

const getUtils = new Utils();

const appName = "Ace Share";
exports.appName = appName;

const app_dir = __dirname;
exports.appDir = app_dir;

// Declare each windows default sizes
const defaultWidth = 300;
const defaultHeight = 100;

exports.indexConfiguration = {
  width: defaultWidth,
  height: defaultHeight,
  title: "Ace Share",
  //resizable: false,
  frame: getUtils.isMacOS(),
  webPreferences: {
    nodeIntegration: true,
    preload: path.join(__dirname, "js/preload.js"),
  },
  showDevTools: false,
};
