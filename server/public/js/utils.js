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

const truncateFileName = (name, length = 12) => {
    if(!name) return name

    if(name.length > length){
        return `${name.substring(0, length)}...`
    }
    return name
}

const getFileDirectory = (filePath, isFile) => {
    if(isFile) {
        try {
            let path = atob(filePath)
            path = path.split('/')
            path = path.slice(0, path.length-1)
            path = path.join('/')
            return btoa(path)
        } catch (ignored) {
            console.log(ignored)
        }
    }

    return filePath
}


const documentLocationHashToFileInfo = () => {
    const urlHash = document.location.hash
    let isFile = false
    let filePath = null
    let filePathDir = null
    try {
        isFile = urlHash.endsWith('$1')

        filePath = urlHash.replace("#", "")
        filePath = filePath.replace("$0", "")
        filePath = filePath.replace("$1", "")

        filePathDir = getFileDirectory(filePath, isFile)
    } catch (ignored){}

    return {
        urlHash, isFile, filePath, filePathDir
    }
}

const truncateEncodedPath = (encodedPath) => {
    return encodedPath ? encodedPath.replace(/[^\w\s]/gi, '_') : encodedPath
}