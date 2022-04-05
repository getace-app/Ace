const HASH_DIR_TAG = '$0'
const HASH_FILE_TAG = '$1'
const HASH_NO_RELOAD_TAG = '$9'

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
        } catch (ignored) {}
    }

    return filePath
}

const removeDataBitsFromFilePath = (path) => {
    let filePath = path.replace("#", "")
    filePath = filePath.replace(HASH_DIR_TAG, "")
    filePath = filePath.replace(HASH_FILE_TAG, "")
    return filePath.replace(HASH_NO_RELOAD_TAG, "")
}

const documentLocationHashToFileInfo = () => {
    const urlHash = document.location.hash
    let isFile = false
    let ignoreReload = false
    let filePath = null
    let filePathDir = null
    try {
        isFile = urlHash.endsWith(HASH_FILE_TAG)
        ignoreReload = urlHash.endsWith(HASH_NO_RELOAD_TAG) || isFile
        filePath = removeDataBitsFromFilePath(urlHash)
        filePathDir = getFileDirectory(filePath, isFile)
    } catch (ignored){}

    return {
        urlHash, isFile, filePath, filePathDir, ignoreReload
    }
}

const truncateEncodedPath = (encodedPath) => {
    return encodedPath ? encodedPath.replace(/[^\w\s]/gi, '_') : encodedPath
}