const os = require('os')
const fs = require('fs')
const path = require('path')
const {Logger} = require("./Logger")
const byteSize = require('byte-size')
const downloadsFolder = require('downloads-folder')

const FILE_SEPARATOR = "/"
const DOT_FILES_CHAR_REGEX = /^[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]+/

const resolveHomeDir = () => {
    try {
        return downloadsFolder()
    } catch (e) {
        console.log(e)
    }
    return os.homedir()
}

const OsPathUtils = {
    homedir: () => resolveHomeDir(),
    tmpdir: () => os.tmpdir(),
    basename: (inp) => path.basename(inp),
    timedTmpFileName: (ext, name = '') => {
        const date = new Date()
        return `Ace_${name}${date.getTime()}.${ext}`
    },
    asFileRecord: (filePath) => toFileRecord(filePath, path.basename(filePath))
}

const toAbsolutePath = (absolutePath) => {
    absolutePath = path.normalize(absolutePath)
    absolutePath = absolutePath.replace(/\\/g, FILE_SEPARATOR)
    return {
        raw: absolutePath,
        encoded: btoa(unescape(absolutePath))
    }
}

const toFileRecord = (filePath, name) => {
    const stats = fs.statSync(filePath)
    const size = stats.size
    const permission = '0' + (stats.mode & parseInt('777', 8)).toString(8)
    const {value, unit} = byteSize(size)
    const ext = path.extname(filePath)
    const isDir = fs.lstatSync(filePath).isDirectory()
    let fileCounts = 0

    if (isDir) {
        fileCounts = fs.readdirSync(filePath).length
    }

    return {
        name,
        ext,
        isDir,
        permission,
        absolutePath: toAbsolutePath(filePath),
        ...stats,
        fileCounts,
        sizeText: `${value}${unit}`
    }
}

const toBreadCrumb = (filePath) => {
    if (!filePath) return {}

    filePath = path.normalize(filePath)
    filePath = filePath.replace(/\\/g, FILE_SEPARATOR)
    let pathNames = filePath.split(FILE_SEPARATOR)
    if (pathNames.length > 0 && pathNames[0] === '') {
        pathNames = pathNames.filter(name => name.length > 0)
        pathNames[0] = `/${pathNames[0]}`
    }

    const pathNamesLen = pathNames.length
    const pathNamesEncoded = {}
    if (pathNamesLen > 0) {
        let encodedPathInput = ""
        let rawPath = ""
        for (let i = 0; i < pathNamesLen; i++) {
            encodedPathInput = pathNames[i]
            if (encodedPathInput.length > 0) {
                rawPath += encodedPathInput + FILE_SEPARATOR

                if (i === pathNamesLen - 1) {
                    rawPath = filePath
                }
                rawPath = path.normalize(rawPath)
                encodedPathInput = encodedPathInput.replace(/\//, '')
                pathNamesEncoded[encodedPathInput] = {
                    raw: rawPath,
                    encoded: btoa(rawPath)
                }
            }
        }
    }
    return pathNamesEncoded
}

const ListFilesIn = (filePath, {page = 0, size = 20, showDotFiles}) => {
    const files = []
    filePath = filePath.replace(/\\/g, FILE_SEPARATOR)

    const rootName = path.basename(filePath)
    const rootRecord = toFileRecord(filePath, rootName)
    const totalSize = rootRecord.fileCounts
    if (page === 0) {
        rootRecord.breadcrumb = toBreadCrumb(filePath)
        files.push(rootRecord)
    }

    if (fs.lstatSync(filePath).isDirectory()) {
        const start = page * size
        const end = start + size - 1
        let allFiles = fs.readdirSync(filePath)
        if (!showDotFiles) {
            allFiles = allFiles.filter(name => {
                return name && !DOT_FILES_CHAR_REGEX.test(name)
            })
        }
        allFiles.slice(start, end).forEach(name => {
            const absolutePath = `${filePath}${FILE_SEPARATOR}${name}`
            try {
                const fileRecord = toFileRecord(absolutePath, name)
                fileRecord.root = rootRecord
                files.push(fileRecord)
            } catch (e) {
                Logger.error(e)
            }
        })
    }

    return {data: files, dataSize: files.length, totalSize}
}

module.exports = {
    OsPathUtils,
    ListFilesIn,
    FILE_SEPARATOR
}
