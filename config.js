const path = require("path");
const Utils = require("./js/utils");

const getUtils = new Utils();

// Declare each windows default sizes
const defaultWidth = 350;
const defaultHeight = 550;

exports.indexConfiguration = {
  width: defaultWidth,
  height: defaultHeight,
  title: "Frost Share",
  //resizable: false,
  frame: getUtils.isMacOS(),
  webPreferences: {
    nodeIntegration: true,
    preload: path.join(__dirname, "js/preload.js"),
  },
  showDevTools: false,
};
