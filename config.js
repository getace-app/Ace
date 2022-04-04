// environment constants
exports.NODE_ENV=process.env.NODE_ENV

// some configuration
exports.showDevTools = process.env.NODE_ENV !== 'production'
exports.platform = process.platform
exports.turnOnLogging=true
exports.turnOnNetworkAdapterDebugging=true
