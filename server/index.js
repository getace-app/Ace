/**
 * This serves as the Server class,
 * It obtains the devices connected address
 * and also creates its own address
 *
 */
const mustacheExpress = require('mustache-express')
const express = require("express");
const app = express();

const Config = require("../config");
const Constants = require('./public/constants')
let {apiRouter} = require('./routes/api');
const {filesRouter} = require("./routes/files");

// prepare logger
const {Logger} = require("../utils/Logger");
const {Storage} = require("./storage");
const {OsPathUtils} = require("../utils/OsPathUtils");
const {generateRandomDigits} = require("../utils/General");
const {getLocalIp, isServerPortAvailable} = require("../utils/InternetProtocolUtils");
const {LAST_IP_PORT_KEY} = require("./public/constants");
const {indexRouter} = require("./routes");
const SERVER_INDEX_LOG_TAG = 'Server/index.js'

class Server {

    constructor() {
        Logger.info(SERVER_INDEX_LOG_TAG, 'Constructing the a server instance')

        this.localIp = getLocalIp()
        this.serverUrl = `${this.localIp}`;
        Logger.info(SERVER_INDEX_LOG_TAG, `Generated needed shared ip-address -> ${this.serverUrl}`)

        app.engine('html', mustacheExpress())
        app.set('view engine', 'html')
        app.set('views', __dirname + '/views')
        Logger.info(SERVER_INDEX_LOG_TAG, "Prepared view engines...")

        // set routes
        app.use('/api', indexRouter)
        // app.use('/api', apiRouter)
        app.use('/api/files', filesRouter)
        Logger.info(SERVER_INDEX_LOG_TAG, "Prepared routers...")

        // set the static directories
        app.use(express.static(__dirname + "/public"));
        app.use(express.static(Config.appDir + "/resources"));
        app.use(express.static(Config.appDir + "/styles"));
        Logger.info(SERVER_INDEX_LOG_TAG, "Prepared static files...")

        // prepare all needed data
        initAppServer()
        Logger.info(SERVER_INDEX_LOG_TAG, "Prepared localStorage...")
    }

    startServer({ onStarted = undefined}) {
        Logger.info(SERVER_INDEX_LOG_TAG, "Attempting to start server");

        if(this.serverState === ServerStates.RUNNING){
            Logger.info(SERVER_INDEX_LOG_TAG, "Server already running...")
            Logger.info(SERVER_INDEX_LOG_TAG, `Server IP Address -> ${this.getServerUrl()}`);
            return
        }

        // get last saved server port for use
        const self = this
        const lastServerPort = Storage.getData(LAST_IP_PORT_KEY)
        isServerPortAvailable(lastServerPort, function onLoaded(port){
            self.server = app.listen(port, () => {
                self.serverPort = self.server.address().port

                // save this port in the storage for usage another time
                Storage.saveData(LAST_IP_PORT_KEY, self.serverPort)
                Logger.info(SERVER_INDEX_LOG_TAG, `Saved port ${self.serverPort} to storage`)

                Logger.info(SERVER_INDEX_LOG_TAG, `Server IP Address -> ${self.getServerUrl()}`);

                self.serverState = ServerStates.RUNNING

                onStarted && onStarted(self)
            });
        })
    }

    stopServer({ onStopped = undefined}) {
        const currentServerState = this.serverState
        Logger.info(SERVER_INDEX_LOG_TAG, `current server state ${currentServerState}`);

        let triggeredCallback = false

        if (currentServerState !== ServerStates.STOPPED && this.server !== undefined) {
            this.server.close(() => {
                Logger.info(SERVER_INDEX_LOG_TAG, `All connections on ${this.serverPort} closed!`);

                // if a callback hasn't been triggered before, go ahead and trigger one
                if(triggeredCallback === false) {
                    triggeredCallback = true
                    onStopped && onStopped(this)
                }

                this.serverState = ServerStates.STOPPED
            })
        }

        // set 3 seconds optimistic timeout to give up waiting for all connections to close
        setTimeout(() => {
            Logger.info(SERVER_INDEX_LOG_TAG, "Server force closed!");

            // if unfortunately, we are unable to close all connections after 3seconds,
            // let's go ahead and trigger our callback anyway
            if (currentServerState !== ServerStates.STOPPED && triggeredCallback === false) {
                triggeredCallback = true
                onStopped && onStopped(this)
            }

            this.serverState = ServerStates.STOPPED
        }, 3000)

        Logger.info(SERVER_INDEX_LOG_TAG, "Server stopped, goodbye!");
    }

    getServerUrl(forceLocal = false) {
        // noinspection HttpUrlsUsage
        return forceLocal ? `http://localhost:${this.serverPort}`
            : `http://${this.serverUrl}:${this.serverPort}`;
    }

    qrcodeUrl() {
        return `${this.getServerUrl()}/qrcode.html`;
    }

    settingsUrl() {
        return `${this.getServerUrl()}/settings.html`;
    }

    deviceHistoryUrl() {
        return `${this.getServerUrl()}/history.html`;
    }
}

// I used this to force update the data for some tests
const forceIdUpdate = false
const forceDataUpdate = true

const initAppServer = () => {
    // set the connection ID
    // persist this data all through the app's live time
    if (Storage.getData(Constants.CONNECTION_ID) === undefined ||
        Storage.getData(Constants.CONNECTION_ID) === null || Storage.getData(Constants.CONNECTION_ID) === ""
        || forceIdUpdate)
        Storage.saveData(Constants.CONNECTION_ID, generateRandomDigits(16))

    // Default/index directory
    if (Storage.getData(Constants.DEFAULT_DIR) === undefined ||
        Storage.getData(Constants.DEFAULT_DIR) === null ||
        Storage.getData(Constants.DEFAULT_DIR) === ""
        || forceDataUpdate) {
        Storage.saveData(Constants.DEFAULT_DIR, OsPathUtils.homedir() + '/ace test folder')
    }

    // check if there is an existing data
    if (Storage.getData(Constants.DATA) === undefined ||
        Storage.getData(Constants.DATA) === null ||
        Storage.getData(Constants.DATA) === ""
        || forceDataUpdate) {
        Storage.saveData(Constants.DATA, JSON.stringify(Constants.DATA_FRAME))
    }
}

const ServerStates = {
    RUNNING: 1,
    STOPPED: -1
}

exports.Server = new Server();
exports.ServerStates = ServerStates
