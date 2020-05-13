// Import configuration
const config = require('./config')

// Import the Server class
const Server = require("./engine/server");
const server = new Server();

// Open url dependency
const opn = require('opn');

// Instate the window title
const windowTitle = document.getElementsByClassName('window-title')[0]

// This basically turns on/off the server
// Just like a switch [:winks]
const powerButton = document.getElementById("power");
const powerIcon = document.getElementById("powerIcon");
var currentServerState = 0;

// Alter the power button's color and icon and window title
const setPowerIcon = () => {
    // change the icon 
    powerIcon.setAttribute(
        "src", 
        currentServerState === 0 ?
        './resources/power-off.svg' :
        './resources/power-on.svg'
    )

    // change the button background
    powerButton.style.background =
    currentServerState === 0 ? "#5c5c5c" : "#00a100"
    
    const stateText = currentServerState !== 0 ? " Connected" : " Not Connected"
    
    if(windowTitle !== undefined){
        windowTitle.innerText = config.appName + ' - ' 
            + stateText
    }

    document.title = config.appName + ' - ' 
        + stateText
}

// powerButton click listener
powerButton.onclick = function () {
  if (currentServerState === 0) {
    server.startServer();

    // The server is now on
    currentServerState = 1;
    setPowerIcon()
  } else {
    server.stopServer();

    // The server is now off
    currentServerState = 0;
    setPowerIcon()
  }
};


// open the started server address in the user's default 
// browser
const launchButton = document.getElementById("launch");

// launchButton click listener
launchButton.onclick = function () {
    // turn on the server
    if (currentServerState === 0) {
        powerButton.click()
    }
    
    // if default is set in the local storage 
    // specify the app to open in 
    // opn('http://sindresorhus.com', {app: 'firefox'});
    
    opn(server.getServerUrl())
}