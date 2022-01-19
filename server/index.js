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
const utils = new (require("../js/utils"))();
const Config = require("../config");
const Constants = require('./public/constants')
const storage = new (require('./storage'))();
const express = require("express");

const app = express();
const port = 3000; // TODO: randomize the port between (2500 - 4500)

var server = undefined;
const mustacheExpress = require('mustache-express')

var { apiRouter, files } = require('./routes/api');
const fs = require('fs')
const path = require('path');
const downloadsFolder = require('downloads-folder');


class Server {
  constructor() {
    this.serverUrl = "http://" + utils.getLocalIp() + ":" + port;

    app.engine('html', mustacheExpress())
    app.set('view engine', 'html')
    app.set('views', __dirname + '/views')

    // set the static directories
    app.use(express.static(__dirname + "/public"));
    app.use(express.static(Config.appDir + "/resources"));
    
    // set routes
    app.use('/api', apiRouter)

    // prepare all needed data
    initAppServer();

    app.get('/', (req, res) => {
      files(req, res)
    })

    app.get('/files/:absolutePath*?', (req, res) => {
      files(req, res, false)
    })

    // make all routing next
    // get a value from the Storage
    app.get("/getData", (req, res) => {
      const params = req.query
      res.send(storage.getData(params.key))
    })

    // delete a file from the server's data
    app.delete("/removeFile", (req, res) => {
      const params = req.query

      var currentData = JSON.parse(storage.getData(Constants.DATA))
      var newData = {}

      // filter out deleted key
      const newKeys = Object.keys(currentData['files'])
      newKeys.filter(key => key !== params.id).map(key => {
        newData[key] = currentData['files'][key]
      })

      currentData = {
        files: {
          ...newData
        }
      }

      // store the new data
      storage.saveData(Constants.DATA, JSON.stringify(currentData))

      res.send("File removed!")
    })

    // download file
    app.get("/download/:id", (req, res) => {
      const params = req.params
      const files = JSON.parse(storage.getData(Constants.DATA))['files']
      const file = files[params.id]

      if (file === undefined)
        res.send(`File [${params.id}] not found`)

      else res.download(file.path)
    })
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

  getServerUrl(forceLocal = false) {
    return forceLocal ? `http://localhost:${port}` : this.serverUrl;
  }

  getSettingsUrl() {
    return this.serverUrl + '/settings.html';
  }
}

// I used this to force update the data for some tests
const forceIdUpdate = false
const forceDataUpdate = true

const initAppServer = () => {
  // set the connection ID
  // persist this data all through the app's live time
  if (storage.getData(Constants.CONNECTION_ID) === undefined ||
    storage.getData(Constants.CONNECTION_ID) === null || storage.getData(Constants.CONNECTION_ID) === ""
    || forceIdUpdate)
    storage.saveData(Constants.CONNECTION_ID, utils.generateRandomDigits(16))

  // Default/index directory
  if (storage.getData(Constants.DEFAULT_DIR) === undefined ||
    storage.getData(Constants.DEFAULT_DIR) === null || storage.getData(Constants.DEFAULT_DIR) === "" || forceDataUpdate)
    storage.saveData(Constants.DEFAULT_DIR, downloadsFolder() + '/ace test folder')

  // check if there is an existing data
  if (storage.getData(Constants.DATA) === undefined ||
    storage.getData(Constants.DATA) === null || storage.getData(Constants.DATA) === "" || forceDataUpdate)
    storage.saveData(Constants.DATA, JSON.stringify(Constants.DATA_FRAME))
}

module.exports = Server;
