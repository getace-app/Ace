const basicAuth = require('express-basic-auth');
const {Storage} = require("./storage");
const {Logger} = require("../utils/Logger");

const initAuthManager = (app) => {
    const passcode = Storage.getPasscode()

    if(passcode === undefined || typeof passcode !== 'string') {
        return
    }

    const users = {
        admin: passcode,
        device: passcode,
    }

    app.use(basicAuth({
        users, challenge: true
    }))

    Logger.info("initiated basic authentication")
}

const adminAuthManager = (req, res, next) => {
    // TODO: configure admin authentication
    next()
}

module.exports = {
    initAuthManager,
    adminAuthManager
}