/**
 * This class handles the store for the application
 * 
 * Generally, I'm making use of the app's localstorage
 * and I'll be saving various data
 * File details etc
 */

const storage = window.localStorage

class Storage {
    
    constructor() {
        
    }

    saveData(key, input){
        storage.setItem(key, input)
    }

    getData(key){
        return storage.getItem(key)
    }

    getStorage(){
        return storage
    }
}

exports.Storage = new Storage()