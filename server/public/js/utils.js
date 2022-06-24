const HASH_DIR_TAG = '$0'
const HASH_FILE_TAG = '$1'
const HASH_NO_RELOAD_TAG = '$9'

function toRecordTime(time, format = "DD-MMM-YYYY, h:mm:ssA", defaultValue = '-', useToday = false) {
    if (time) {
        if(useToday) {
            const today = moment(new Date().getTime()).format('DD MMM, YYYY')
            return moment(time).format(format).replace(today, 'Today,')
        }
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

const getFileName = (file) => {
    const fileName = file?.name
    if(fileName && fileName.trim() !== '')
        return fileName
    return 'Home'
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

const getFileIcon = (file) => {
    if(file?.isDir){
        return 'imgs/folder-icon.svg'
    }

    const ext = file?.ext
    if(ext) {
        if ('.pdf'.includes(ext)) {
            return 'imgs/pdf-icon.svg'
        } else if (isFileAnImage(ext)) {
            return 'imgs/image-icon.svg'
        } else if ('.mp4.3pg.mov.webm'.includes(ext)) {
            return 'imgs/video-icon.svg'
        } else if ('.zip.gz.tar'.includes(ext)) {
            return 'imgs/zip-icon.svg'
        } else if ('.mp3.aac.wav.adp.au.mid.oga.weba.aiff.wma'.includes(ext)) {
            return 'imgs/zip-icon.svg'
        }
    }

    return 'imgs/file-icon.svg'
}

const isFileAnImage = (ext) => {
    return ext && ext !== '' && '.png.gif.jpg.jpeg'.includes(ext)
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

const getApproxDeviceNameFromUA = (ua) => {
    let name = ua.match(/\((.*);/)
    if(name.length > 1) name = name[1]
    return name.replace(';', '')
}