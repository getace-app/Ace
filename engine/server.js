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

const express = require("express");
const app = express();
const port = 3000;

var server = undefined;

class Server {
  constructor() {
    app.get("/", (req, res) => res.send("Hello World!"));
  }

  startServer() {
    console.log("Server started!");

    server = app.listen(port, () =>
      console.log(`Example app listening at http://localhost:${port}`)
    );
  }

  stopServer() {
    console.log("Server stopped!");
    console.log(server);
    if (server !== undefined) server.close();
  }
}

module.exports = Server;
