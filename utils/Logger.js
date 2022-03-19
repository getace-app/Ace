const config = require('../config')

if (config.turnOnLogging) {
    exports.Logger = {
        info: (...params) => {
            console.log(params.join(': '))
        },
        error:(...params) => {
            console.error(params.join(': '))
        },
        debug:(...params) => {
            console.debug(params.join(': '))
        },
        group:(name) => {
            console.group(name)
        },
        groupEnd:() => {
            console.groupEnd()
        },
    }
} else {
    const emptyLogFn = (data) => {
    }
    exports.Logger = {
        info: emptyLogFn,
        error: emptyLogFn,
        debug: emptyLogFn,
        group: emptyLogFn,
        groupEnd: emptyLogFn,
    }
}