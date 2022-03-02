"use strict";

const os = require("os");
const wifiName = require('wifi-name');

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

exports.getLocalIp = () => {
    return provideLocalIp() ? provideLocalIp() : 'localhost';
}

exports.InternetProtocolUtils = {
    wifiName: wifiName
}
