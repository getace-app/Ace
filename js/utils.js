const os = require("os");

class Utils {

    constructor() {
        this.currentPlatform = os.platform();
    }

    isMacOS() {
        return this.currentPlatform === 'darwin'
    }
}

module.exports = Utils