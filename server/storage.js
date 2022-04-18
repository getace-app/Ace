/**
 * This class handles the store for the application
 *
 * Generally, I'm making use of the app's localstorage
 * and I'll be saving various data
 * File details etc
 */
const {getMonthIndex, getYear} = require("../utils/DateTimeUtils");

const storage = window.localStorage
const STORAGE_PREFIX = 'ACE_'

const HISTORY_STORAGE_KEY = `HIST_${getMonthIndex()}_${getYear()}`

class Storage {
    
    constructor() {
        
    }

    saveData(key, input){
        storage.setItem(STORAGE_PREFIX + key, input)
    }

    getData(key){
        return storage.getItem(STORAGE_PREFIX + key)
    }

    getStorage(){
        return storage
    }

    async addToAccessHistory(record){
        // add new record to history
        let currentFileHistory = this.getData(HISTORY_STORAGE_KEY) ?? '[]'
        currentFileHistory = JSON.parse(currentFileHistory) ?? []
        currentFileHistory.push(record)
        this.saveData(HISTORY_STORAGE_KEY, JSON.stringify(currentFileHistory))
    }

    getAccessHistory(){
        const currentFileHistory = this.getData(HISTORY_STORAGE_KEY) ?? '[]'
        return JSON.parse(currentFileHistory) ?? []
    }
}

exports.Storage = new Storage()