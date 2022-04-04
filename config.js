// environment constants
exports.NODE_ENV=process.env.NODE_ENV
exports.SERVER_PAGE_REFRESH_RATE=process.env.SERVER_PAGE_REFRESH_RATE

// some configuration
exports.showDevTools = process.env.NODE_ENV !== 'production'
exports.platform = process.platform
exports.turnOnLogging=true
exports.turnOnNetworkAdapterDebugging=true
