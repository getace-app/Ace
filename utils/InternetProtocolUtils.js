const os = require("os");
const wifiName = require('wifi-name');
const {Logger} = require("./Logger");
const {Storage} = require("../server/storage");

function getIPv4Address(iFaces) {
    let alias = 0;
    let ipAddress = undefined;
    iFaces.forEach(function (iFaces) {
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

        Logger.info(JSON.stringify(iFaces))
    });

    return ipAddress;
}

const provideLocalIp = () => {
    Logger.group("Network Adapters Info")
    let networkInterfaceName = Storage.getDefaultNetworkAdapter()

    let ipAddress = undefined;
    let iFaces = os.networkInterfaces();
    const iFacesKeys = Object.keys(iFaces) ?? []

    const selectedInterfaceAvailable = iFacesKeys.filter(ifName => ifName
        && ifName === networkInterfaceName && iFaces[ifName].length > 0).length > 0

    if(selectedInterfaceAvailable){
        ipAddress = getIPv4Address(iFaces[networkInterfaceName])
    }

    if(ipAddress === undefined) {
        for (let i = 0; i < iFacesKeys.length; i++) {
            const ifName = iFacesKeys[i]
            const _iFaces = iFaces[ifName]

            Logger.group(ifName)
            ipAddress = getIPv4Address(_iFaces)
            if (ipAddress === undefined) {
                Storage.saveDefaultNetworkAdapter(ifName)
            }
            Logger.groupEnd()
        }
    }
    Logger.groupEnd()

    // save network interfaces to storage
    Storage.saveNetworkAdapters(iFacesKeys)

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
    fetch(`http://localhost:${_port}`, {
        method: 'OPTIONS',
    }).then(ignored => onLoaded(0))
        .catch(ignored => onLoaded(_port))
}

exports.getLocalIp = () => {
    return provideLocalIp() ? provideLocalIp() : 'localhost';
}

exports.InternetProtocolUtils = {
    wifiName: wifiName
}
