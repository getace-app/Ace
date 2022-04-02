function toFileTime(time, format = "DD-MMM-YYYY, h:mm:ssA", defaultValue = '-') {
    if (time) {
        return moment(time).format(format)
    }

    return defaultValue
}

function sortFilesBy(files, mode= 'name'){
    if (!mode) return files;

    const sortMode = mode.toLowerCase()
    if(sortMode === 'date') {
        const _files = [...files];
        return _files.sort((a, b) => {
            return a?.mtimeMs < b?.mtimeMs ? 1
                : a?.mtimeMs > b?.mtimeMs ? -1 : 0
        })
    }

    return files
}

function getStorageItem(key, defaultValue){
    return localStorage.getItem(key) ?? defaultValue
}

function setStorageItem(key, value){
    localStorage.setItem(key, value)
}