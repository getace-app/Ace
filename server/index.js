/**
 * This serves as the Server class,
 * It obtains the devices connected address
 * and also creates its own address
 *
 */
const mustacheExpress = require('mustache-express')
const bodyParser = require('body-parser')
const express = require("express");
const app = express();

const Config = require("../config");
const Constants = require('./public/constants')
const {filesRouter} = require("./routes/files")
const {indexRouter} = require("./routes");
const {historyRouter} = require("./routes/history");
const {settingsRouter} = require("./routes/settings");

// prepare logger
const {Logger} = require("../utils/Logger");
const {Storage} = require("./storage");
const {OsPathUtils} = require("../utils/OsPathUtils");
const {generateRandomDigits} = require("../utils/General");
const {getLocalIp, isServerPortAvailable} = require("../utils/InternetProtocolUtils");
const {LAST_IP_PORT_KEY} = require("./public/constants");
const {initAuthManager} = require("./authManager");

const SERVER_INDEX_LOG_TAG = 'Server/main.js'

const ServerImpl = {

    getLocalIp : () => getLocalIp(),

    getServerUrl : (forceLocal = false) => {
        // noinspection HttpUrlsUsage
        return forceLocal ? `http://localhost:${ServerImpl.serverPort}`
            : `http://${ServerImpl.serverUrl}:${ServerImpl.serverPort}`;
    },

    qrcodeUrl() {
        return `${ServerImpl.getServerUrl()}/qrcode.html`;
    },

    settingsUrl() {
        return `${ServerImpl.getServerUrl()}/settings.html`;
    },

    deviceHistoryUrl() {
        return `${ServerImpl.getServerUrl()}/history.html`;
    },

    startServer : ({onStarted = undefined})  => {
        initAuthManager(app)
        ServerImpl.serverUrl = `${ServerImpl.getLocalIp()}`;

        Logger.info(SERVER_INDEX_LOG_TAG, "Attempting to start server");

        if (ServerImpl.serverState === ServerStates.RUNNING) {
            Logger.info(SERVER_INDEX_LOG_TAG, "Server already running...")
            Logger.info(SERVER_INDEX_LOG_TAG, `Server IP Address -> ${ServerImpl.getServerUrl()}`);
            return
        }

        // get last saved server port for use
        const lastServerPort = Storage.getData(LAST_IP_PORT_KEY)
        const self = ServerImpl
        isServerPortAvailable(lastServerPort, function onLoaded(port) {
            Logger.info(SERVER_INDEX_LOG_TAG, `Using port -> ${port}`);
            self.server = app.listen(port, () => {
                self.serverPort = self.server.address().port

                // save this port in the storage for usage another time
                Storage.saveData(LAST_IP_PORT_KEY, self.serverPort)
                Logger.info(SERVER_INDEX_LOG_TAG, `Saved port ${ServerImpl.serverPort} to storage`)

                Logger.info(SERVER_INDEX_LOG_TAG, `Server IP Address -> ${ServerImpl.getServerUrl()}`);

                ServerImpl.serverState = ServerStates.RUNNING

                onStarted && onStarted(self)
            });
        })
    },

    stopServer({onStopped = undefined}) {
        const currentServerState = ServerImpl.serverState
        Logger.info(SERVER_INDEX_LOG_TAG, `current server state ${currentServerState}`);

        let triggeredCallback = false

        if (currentServerState !== ServerStates.STOPPED && ServerImpl.server !== undefined) {
            ServerImpl.server.close(() => {
                Logger.info(SERVER_INDEX_LOG_TAG, `All connections on ${ServerImpl.serverPort} closed!`);

                // if a callback hasn't been triggered before, go ahead and trigger one
                if (triggeredCallback === false) {
                    triggeredCallback = true
                    onStopped && onStopped(ServerImpl)
                }

                ServerImpl.serverState = ServerStates.STOPPED
            })
        }

        // set 3 seconds optimistic timeout to give up waiting for all connections to close
        setTimeout(() => {
            Logger.info(SERVER_INDEX_LOG_TAG, "Server force closed!");

            // if unfortunately, we are unable to close all connections after 3seconds,
            // let's go ahead and trigger our callback anyway
            if (currentServerState !== ServerStates.STOPPED && triggeredCallback === false) {
                triggeredCallback = true
                onStopped && onStopped(ServerImpl)
            }

            ServerImpl.serverState = ServerStates.STOPPED
        }, 3000)

        Logger.info(SERVER_INDEX_LOG_TAG, "Server stopped, goodbye!");
    }
};

const initAppServer = () => {
    // set the connection ID to uniquely identify this app on the current device
    if (Storage.getData(Constants.CONNECTION_ID) === undefined ||
        Storage.getData(Constants.CONNECTION_ID) === null || Storage.getData(Constants.CONNECTION_ID) === "")
        Storage.saveData(Constants.CONNECTION_ID, generateRandomDigits(16))

    // Default/index directory
    if (Storage.getData(Constants.DEFAULT_DIR) === undefined ||
        Storage.getData(Constants.DEFAULT_DIR) === null ||
        Storage.getData(Constants.DEFAULT_DIR) === "") {
        Storage.saveData(Constants.DEFAULT_DIR, OsPathUtils.homedir())
    }
};

const ServerStates = {
    RUNNING: 1,
    STOPPED: -1
};

exports.Server = ServerImpl;
exports.ServerStates = ServerStates;

(function (){
    Logger.info(SERVER_INDEX_LOG_TAG, 'Constructing the a server instance')

    ServerImpl.serverUrl = `${ServerImpl.getLocalIp()}`;
    Logger.info(SERVER_INDEX_LOG_TAG, `Generated needed shared ip-address -> ${ServerImpl.getLocalIp()}`)

    app.engine('html', mustacheExpress())
    app.use(bodyParser.json());
    app.use(bodyParser.urlencoded({ extended: true }));

    app.set('view engine', 'html')
    app.set('views', __dirname + '/views')
    Logger.info(SERVER_INDEX_LOG_TAG, "Prepared view engines...")

    initAuthManager(app)

    // set routes
    app.use('/', indexRouter)
    app.use('/api', filesRouter)
    app.use('/api', historyRouter)
    app.use('/api', settingsRouter)
    Logger.info(SERVER_INDEX_LOG_TAG, "Prepared routers...")

    // set the static directories
    app.use(express.static(__dirname + "/public"));
    app.use(express.static(Config.appDir + "/resources"));
    app.use(express.static(Config.appDir + "/styles"));
    Logger.info(SERVER_INDEX_LOG_TAG, "Prepared static files...")

    // prepare all needed data
    initAppServer()
    Logger.info(SERVER_INDEX_LOG_TAG, "Prepared localStorage...")
})();