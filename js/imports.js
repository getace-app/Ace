// fetch remote electron objects
const { app, BrowserWindow } = require("electron").remote;

// jquery
const $ = require('jquery')

// Import configuration
const config = require("../config");

// Import the Server class
const {Server} = require("../server");

// logger
const {Logger} = require("../utils/Logger");

// internet util functions
const {InternetProtocolUtils} = require("../utils/InternetProtocolUtils");

// open url util function
const {openUrl} = require("../utils/General");