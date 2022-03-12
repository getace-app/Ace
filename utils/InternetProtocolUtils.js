"use strict";

// jquery
const $ = require('jquery')

const os = require("os");
const wifiName = require('wifi-name');
const {Logger} = require("./Logger");

const provideLocalIp = () => {
    let ipAddress = undefined;
    let ifaces = os.networkInterfaces();
    Object.keys(ifaces).forEach(function (ifname) {
        let alias = 0;
        ifaces[ifname].forEach(function (iface) {
            if ("IPv4" !== iface.family || iface.internal !== false) return;
            if (ipAddress === undefined) {
                if (alias >= 1) {
                    // this single interface has multiple ipv4 addresses
                    ipAddress = iface.address;
                } else {
                    // this interface has only one ipv4 address
                    ipAddress = iface.address;
                }
            } else return;
            ++alias;
        });
    });

    return ipAddress;
};

exports.isServerPortAvailable = (port, onLoaded) => {
    if (port === undefined || port === null) onLoaded(0)

    let _port = port
    Logger.info("InternetProtocolUtils", `checking port ${_port}`)
    try {
        _port = parseInt(port)
    } catch (e) {
        onLoaded(0)
        Logger.error("InternetProtocolUtils", e)
    }

    // let's make an options request here to check if the passed port is available
    // or not
    $.ajax({
        url: `http://localhost:${_port}`,
        type: 'OPTIONS'
    }).then(ignored => onLoaded(0))
        .catch(ignored => onLoaded(_port))
}

exports.getLocalIp = () => {
    return provideLocalIp() ? provideLocalIp() : 'localhost';
}

exports.InternetProtocolUtils = {
    wifiName: wifiName
}
