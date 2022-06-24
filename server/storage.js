const Store = require('electron-store')
const {DEFAULT_DIR} = require("./public/constants");
const storage = new Store({name: "ace-store"})

const STORAGE_PREFIX = 'ACE_'
const HISTORY_STORAGE_KEY = 'ACCESS_HISTORY'
const PASSCODE_STORAGE_KEY = 'PASSCODE'
const NETWORK_INTERFACES_STORAGE_KEY = 'networkInterfaces'
const DEFAULT_NETWORK_INTERFACE_STORAGE_KEY = 'defaultNetworkInterfaceName'
const JOIN_BY_QR = 'joinbyQR'
const PENDING_SERVER_RESTART = 'pendingServerRestart'
const SHOW_HIDDEN_FILES = 'showHiddenFiles'

class Storage {

    constructor() {

    }

    saveData(key, input) {
        storage.set(STORAGE_PREFIX + key, input)
    }

    getData(key) {
        return storage.get(STORAGE_PREFIX + key)
    }

    savePasscode(passcode) {
        if (passcode === '0000') {
            storage.delete(`${STORAGE_PREFIX}${PASSCODE_STORAGE_KEY}`)
            return false
        } else {
            this.saveData(PASSCODE_STORAGE_KEY, btoa(passcode))
            return true
        }
    }

    getPasscode() {
        const passcode = this.getData(PASSCODE_STORAGE_KEY)
        return passcode ? atob(passcode) : null
    }

    getStorage() {
        return storage
    }

    async addToAccessHistory(record) {
        // add new record to history
        const _record = {
            ...record,
            createdAt: (new Date()).getTime()
        }
        this.saveData(`${HISTORY_STORAGE_KEY}.${_record.createdAt}`, _record);
    }

    getAccessHistory() {
        return this.getData(HISTORY_STORAGE_KEY) ?? {}
    }

    saveNetworkAdapters(adapters) {
        this.saveData(NETWORK_INTERFACES_STORAGE_KEY, adapters)
    }

    getNetworkAdapters() {
        return this.getData(NETWORK_INTERFACES_STORAGE_KEY) ?? [];
    }

    saveDefaultNetworkAdapter(adapter) {
        if(adapter && typeof adapter === 'string') {
            this.saveData(DEFAULT_NETWORK_INTERFACE_STORAGE_KEY, adapter)
        }
    }

    getDefaultNetworkAdapter() {
        let defaultWifiName = 'Wi-Fi'
        if (process.platform === "darwin")
            defaultWifiName = 'en0'

        return this.getData(DEFAULT_NETWORK_INTERFACE_STORAGE_KEY) ?? defaultWifiName;
    }

    saveDefaultDirectory(directoryPath) {
        if(directoryPath && typeof directoryPath === 'string')
            this.saveData(DEFAULT_DIR, directoryPath)
    }

    getDefaultDirectory() {
        return this.getData(DEFAULT_DIR);
    }

    saveJoinByQRState(active = false) {
        this.saveData(JOIN_BY_QR, active)
    }

    getJoinByQRState() {
        return this.getData(JOIN_BY_QR) ?? true;
    }

    savePendingRestart(active = false) {
        this.saveData(PENDING_SERVER_RESTART, active)
    }

    getPendingRestart() {
        return this.getData(PENDING_SERVER_RESTART) ?? false;
    }

    saveShowHiddenFiles(enabled = false){
        this.saveData(SHOW_HIDDEN_FILES, enabled)
    }

    getShowHiddenFiles() {
        return this.getData(SHOW_HIDDEN_FILES) ?? false;
    }
}

exports.Storage = new Storage()