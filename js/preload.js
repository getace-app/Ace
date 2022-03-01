const { appBarColor } = require("./_colors");
const getUtils = new (require("./utils"))();

const Titlebar = require("custom-electron-titlebar");
const { appName } = require("../config");

window.addEventListener("DOMContentLoaded", () => {
  new Titlebar.Titlebar({
    backgroundColor: Titlebar.Color.fromHex(appBarColor),
    maximizable: false,
    menu: null,
    title: appName,
    titleHorizontalAlignment: "left",
  });

  // Recalibrate the title bar for different platform
  // const titlebar = document.getElementsByClassName("titlebar");
  // const container_titlebar = document.getElementsByClassName(
  //   "container-after-titlebar"
  // );
  // if (getUtils.isMacOS()) {
  //   if (titlebar !== undefined) {
  //     titlebar[0].style.display = "none";
  //   }
  //
  //   if (container_titlebar !== undefined)
  //     container_titlebar[0].style.top = "0px";
  // } else {
  //   if (container_titlebar !== undefined)
  //     container_titlebar[0].style.top = titlebar[0].style.height + "px";
  // }
});
