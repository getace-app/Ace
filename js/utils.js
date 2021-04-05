"use strict";

var os = require("os");

const provideLocalIp = () => {
  var ipAddress = undefined;
  var ifaces = os.networkInterfaces();

  Object.keys(ifaces).forEach(function (ifname) {
    var alias = 0;

    ifaces[ifname].forEach(function (iface) {
      if ("IPv4" !== iface.family || iface.internal !== false) return;

      if (ipAddress === undefined) {
        if (alias >= 1) {
          // this single interface has multiple ipv4 addresses
          ipAddress = iface.address;
        } else {
          // this interface has only one ipv4 adress
          ipAddress = iface.address;
        }
      } else return;
      ++alias;
    });
  });

  return ipAddress;
};

class Utils {
  constructor() {
    this.currentPlatform = os.platform();
  }

  // detect the platform in use
  isMacOS() {
    return this.currentPlatform === "darwin";
  }

  // obtain the PC's local Internet Protocol
  getLocalIp() {
    return provideLocalIp() ? provideLocalIp() : 'localhost';
  }

  // generate a random digits
  generateRandomDigits(length = 5) {
    var min = 1
    
    // min will end up to be 10......
    for(var i = 0; i < length-1; i++){
      min *= 10
    }

    var max = (min * 10) - 1; // produces something like 99.....

    return Math.floor(Math.random() * (max - min) + min);
  }
}

module.exports = Utils;
