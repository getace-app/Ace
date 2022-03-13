// // Import configuration
// const config = require("../config");
//
// // Import the Server class
// const server = new (require("../server"))();
//
// // Open url dependency
// const opn = require("opn");
//
// // jquery
// const $ = require('jquery')
//
// $('#appname').html(config.appName)
// $('#appversion').html(config.version)
//
// // This basically turns on/off the server
// // Just like a switch [:winks]
// const powerButton = $("#power");
// const powerIcon = $("#powerIcon");
// const launchButton = $("#launch");
// const settingsButton = $("#settings");
//
// var currentServerState = 0;
//
// // Alter the power button's color and icon and window title
// const setPowerIcon = () => {
//   const isOff = currentServerState === 0
//
//   // change the icon
//   powerIcon.attr("src",
//     isOff
//       ? `../resources/power-off.svg`
//       : `../resources/power-on.svg`
//   );
//
//   // change the button background
//   powerButton.css('background', isOff ? "#5c5c5c" : "#00a100");
//
//   const stateText = !isOff ? " Connected" : " Not Connected";
//
//   // Instate the window title
//   const windowTitle = document.getElementsByClassName("window-title")[0];
//
//   if (windowTitle !== undefined) {
//     windowTitle.innerText = config.appName + " - " + stateText;
//   }
//
//   document.title = config.appName + " - " + stateText;
//
//   // $('.indicator').css('background', !isOff ? '#00a100' : '#696868')
// };
//
// function openUrl(url) {
//   opn(url)
// }
//
// $('document').ready(function () {
//   // powerButton click listener
//   powerButton.on('click', function () {
//     if (currentServerState === 0) {
//       server.startServer();
//
//       // The server is now on
//       currentServerState = 1;
//       setPowerIcon();
//     } else {
//       server.stopServer();
//
//       // The server is now off
//       currentServerState = 0;
//       setPowerIcon();
//     }
//   })
//
//   // Auto start the server
//   powerButton.click();
//
//   // launchButton click listener
//   launchButton.on('click', function () {
//     // turn on the server
//     if (currentServerState === 0) {
//       powerButton.click();
//     }
//     openUrl(server.getServerUrl(true));
//   })
//
//   // launch settings page
//   settingsButton.on('click', function () {
//     // turn on the server, if off before opening settings
//     if (currentServerState === 0) {
//       powerButton.click();
//     }
//     openUrl(server.getSettingsUrl());
//   })
// })