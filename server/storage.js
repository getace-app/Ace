/**
 * This class handles the store for the application
 * 
 * Generally, I'm making use of the app's localstorage
 * and I'll be saving various data
 * File details etc
 */

const storage = window.localStorage
const STORAGE_PREFIX = 'ACE_'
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
}

exports.Storage = new Storage()