const { appBarColor } = require("./_colors");
const Utils = require("./utils");

const frostTitlebar = require("custom-electron-titlebar");

const getUtils = new Utils();

window.addEventListener("DOMContentLoaded", () => {
  new frostTitlebar.Titlebar({
    backgroundColor: frostTitlebar.Color.fromHex(appBarColor),
    maximizable: false,
    menu: null,
    title: "Frost Share",
    titleHorizontalAlignment: "left",
  });

  // Recalibrate the title bar for different platform
  const titlebar = document.getElementsByClassName("titlebar");
  const container_titlebar = document.getElementsByClassName(
    "container-after-titlebar"
  );
  if (getUtils.isMacOS()) {
    if (titlebar !== undefined) {
      titlebar[0].style.display = "none";
    }

    if (container_titlebar !== undefined)
      container_titlebar[0].style.top = "0px";
  } else {
    if (container_titlebar !== undefined)
      container_titlebar[0].style.top = titlebar[0].style.height + "px";
  }
});
