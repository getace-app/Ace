const config = require('../config')

if (config.turnOnLogging) {
    exports.Logger = {
        info: (...params) => {
            console.log(params.join(': '))
        },
        error:(...params) => {
            console.error(params.join(': '))
        }
    }
} else {
    const emptyLogFn = (data) => {
    }
    exports.Logger = {
        info: emptyLogFn,
        error: emptyLogFn,
    }
}