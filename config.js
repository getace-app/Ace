// environment constants
exports.NODE_ENV = process.env.NODE_ENV

// some configuration
exports.platform = process.platform
exports.showDevTools = process.env.NODE_ENV !== 'production'
exports.turnOnLogging = process.env.NODE_ENV !== 'production'