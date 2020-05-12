const { appBarColor } = require("./_colors");

const frostTitlebar = require("custom-electron-titlebar");

window.addEventListener("DOMContentLoaded", () => {
  new frostTitlebar.Titlebar({
    backgroundColor: frostTitlebar.Color.fromHex(appBarColor),
    maximizable: false,
    menu: null,
    title: "Frost Share",
    titleHorizontalAlignment: "left",
  });
});
