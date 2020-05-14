/**
 * This serves as the Server class,
 * It obtains the devices connected address
 * and also creates its own address
 *
 * Address are just different in ports
 *
 * I'll be restricting my ports to
 * [2500 - 3500] this can be increased to any
 * range you prefer or probably when we have to connect
 * more than 1000 devices
 */
const Utils = require("../js/utils");
const Config = require("../config");
const express = require("express");

const utils = new Utils();
const app = express();
const port = 3000;

var server = undefined;

class Server {
  constructor() {
    this.serverUrl = "http://" + utils.getLocalIp() + ":" + port;

    app.use(express.static(__dirname + "/public"));
    app.use(express.static(Config.appDir + "/resources"));

    // make all routing next
  }

  startServer() {
    console.log("Server started!");

    server = app.listen(port, () => {
      console.log(`Server IP Address : ${this.serverUrl}`);
    });
  }

  stopServer() {
    console.log("Server stopped!");

    if (server !== undefined) server.close();
  }

  getServerUrl() {
    return this.serverUrl;
  }
}

module.exports = Server;
