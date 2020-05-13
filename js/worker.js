// Import the Server class
const Server = require("../engine/server");
const server = new Server();

// This basically turns on/off the server
// Just like a switch [:winks]
const powerButton = document.getElementById("power");
var currentServerState = 0;

// Click listeners
powerButton.onclick = function () {
  console.log("Power button was clicked");

  if (currentServerState === 0) {
    server.startServer();

    // The server is now on
    currentServerState = 1;
  } else {
    server.stopServer();

    // The server is now off
    currentServerState = 0;
  }
};
