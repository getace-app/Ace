const _CONNECTION_ID = "CONNECTION_ID"

const _DEFAULT_DIR = "DEFAULT_DIR_v18"

const _DATA = "DATA"

const _LAST_IP_PORT_KEY = "LAST_IP_PORT_KEY"

const _CACHE_DURATION = 20

const _SORT_MODE = "SORT_MODE"

const _VIEW_MODE = "VIEW_MODE"

const routes = {
    LIST_FILES : '/api/ListFiles',
    DOWNLOAD_FILE_URI : '/api/ListFiles/download',
    HISTORY : '/api/History',
    PASSCODE : '/api/Passcode',
    NETWORK_ADAPTERS : '/api/NetworkAdapters',
    DEF_NETWORK_ADAPTER : '/api/DefaultNetworkAdapters',
    OTHER_SETTINGS : '/api/OtherSettings',
}

const _HIST_TAGS = {
    ACCESSED_FILE_LIST: "access_file_list",
    DOWNLOAD : "download",
    ZIP_FOR_DOWNLOAD: "zip_for_download",
    ACCESSED_HISTORY_PAGE: "accessed_history_page",
}

// export the constants
try {
    exports.CONNECTION_ID = _CONNECTION_ID

    exports.DEFAULT_DIR = _DEFAULT_DIR

    exports.DATA = _DATA

    exports.LAST_IP_PORT_KEY = _LAST_IP_PORT_KEY

    exports.CACHE_DURATION = _CACHE_DURATION

    exports.ROUTES = routes

    exports.HIST_TAGS = _HIST_TAGS
} catch (ex) { }