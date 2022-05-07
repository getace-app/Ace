/**
 * This class handles the store for the application
 *
 * Generally, I'm making use of the app's localstorage
 * and I'll be saving various data
 * File details etc
 */
const {getMonthIndex, getYear} = require("../utils/DateTimeUtils");
const Store = require('electron-store')
const storage = new Store({name: "ace-store"})
console.log(storage.path)
const STORAGE_PREFIX = 'ACE_'

const HISTORY_STORAGE_KEY = `ACCESS_HISTORY`

class Storage {
    
    constructor() {
        
    }

    saveData(key, input){
        storage.set(STORAGE_PREFIX + key, input)
    }

    getData(key){
        return storage.get(STORAGE_PREFIX + key)
    }

    getStorage(){
        return storage
    }

    async addToAccessHistory(record){
        // add new record to history
        const _record = {
            ...record,
            createdAt: (new Date()).getTime()
        }
        this.saveData(`${HISTORY_STORAGE_KEY}.${_record.createdAt}`, _record);
    }

    getAccessHistory(){
        return this.getData(HISTORY_STORAGE_KEY) ?? {}
    }
}

exports.Storage = new Storage()