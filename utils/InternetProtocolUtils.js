"use strict";

// jquery
const $ = require('jquery')

const os = require("os");
const wifiName = require('wifi-name');
const {Logger} = require("./Logger");
const {turnOnNetworkAdapterDebugging} = require("../config");

// TODO: this needs to be configurable in the user's Settings but for now we can make it static
//  there is a problem where a PC with multiple network adapters affect which network interface gets selected
//  temporary solution is to pick interfaces with name 'Wi-Fi' by default for now
const networkInterfaceName = 'wi-fi'

const debugNetworkAdapters = () => {
    Logger.group("Debug Network Adapters Info")
    let iFaces = os.networkInterfaces();
    Object.keys(iFaces).forEach(function (ifName) {
        let alias = 0;
        Logger.group(ifName)
        iFaces[ifName].forEach(function (iFaces) {
            if ("IPv4" !== iFaces.family || iFaces.internal !== false) return;
            Logger.info(JSON.stringify(iFaces))
            ++alias;
        });
        Logger.groupEnd()
    });
    Logger.groupEnd()
};

// provides a log of the network adapters and their info
if(turnOnNetworkAdapterDebugging) debugNetworkAdapters()

const provideLocalIp = () => {
    const _networkInterfaceName = networkInterfaceName.toLowerCase()
    let ipAddress = undefined;
    let iFaces = os.networkInterfaces();
    Object.keys(iFaces)
        .filter(ifName => ifName && ifName.toLowerCase() === _networkInterfaceName)
        .forEach(function (ifName) {
        let alias = 0;
        iFaces[ifName].forEach(function (iFaces) {
            if ("IPv4" !== iFaces.family || iFaces.internal !== false) return;
            if (ipAddress === undefined) {
                if (alias >= 1) {
                    // this single interface has multiple ipv4 addresses
                    ipAddress = iFaces.address;
                } else {
                    // this interface has only one ipv4 address
                    ipAddress = iFaces.address;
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

    // let's make an options request here to check if the passed port is available or not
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
