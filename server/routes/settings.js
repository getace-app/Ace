const express = require('express');
const router = express.Router();

const {Storage} = require("../storage");
const {cache} = require("../cacheManager");

router.post('/Passcode', (req, res) => {
    const passcode = req.body.passcode
    if(passcode !== undefined && passcode.length === 4) {
        if(Storage.savePasscode(passcode)) {
            res.sendStatus(202)
            // TODO: attempt restart app/server here
            return
        }
    }

    res.status(400).send(`invalid passcode : ${passcode}`)
})

router.get('/Passcode', (req, res) => {
    res.send(Storage.getPasscode())
})

router.get('/NetworkAdapters', cache(), (req, res) => {
    res.send({
        adapters : Storage.getNetworkAdapters(),
        defaultAdapter: Storage.getDefaultNetworkAdapter()
    })
})

router.post('/DefaultNetworkAdapters', cache(), (req, res) => {
    const adapterName = req.body.name
    const allAdapters = Storage.getNetworkAdapters()
    if(allAdapters.includes(adapterName)){
        Storage.saveDefaultNetworkAdapter(adapterName)
        res.sendStatus(202)
        // TODO: attempt restart app/server here
        return
    }

    res.status(400).send(`invalid adapter selected : ${adapterName}`)
})

router.get('/OtherSettings', cache(), (req, res) => {
    res.send({
        joinByQR : Storage.getJoinByQRState(),
        defaultDirectory: Storage.getDefaultDirectory()
    })
})

router.post('/OtherSettings', (req, res) => {
    const body = req.body

    if(body.joinByQR)
        Storage.saveJoinByQRState(body.joinByQR)

    if(body.defaultDirectory)
        Storage.saveDefaultDirectory(body.defaultDirectory)

    res.send({
        joinByQR : Storage.getJoinByQRState(),
        defaultDirectory: Storage.getDefaultDirectory()
    })
})

router.get('/PendingRestart', (req, res) => {
    const pendingRestart = Storage.getPendingRestart()
    if(pendingRestart) Storage.savePendingRestart(false)
    res.send(pendingRestart)
})

exports.settingsRouter = router;