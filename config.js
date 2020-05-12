const path = require("path");

// Declare each windows default sizes
const defaultWidth = 350;
const defaultHeight = 550;

exports.indexConfiguration = {
  width: defaultWidth,
  height: defaultHeight,
  title: "Frost Share",
  //resizable: false,
  frame: false,
  webPreferences: {
    nodeIntegration: true,
    preload: path.join(__dirname, "js/preload.js"),
  },
};
