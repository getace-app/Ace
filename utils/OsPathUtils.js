const os = require('os');

const path = require('path')
const fs = require('fs')
const byteSize = require('byte-size')

exports.OsPathUtils = {
    homedir : () => os.homedir()
}

const toAbsolutePath = (absolutePath) => {
    return{
        raw: path.normalize(absolutePath),
        encoded: btoa(unescape(absolutePath))
    }
}

const toFileRecord = (filePath, name) => {
    const stats = fs.statSync(filePath)
    const size = stats.size
    const permission = '0' + (stats.mode & parseInt('777', 8)).toString(8)
    const { value, unit } = byteSize(size)
    const ext = path.extname(filePath)
    const isDir = fs.lstatSync(filePath).isDirectory()
    let fileCounts = 0

    if(isDir){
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
    if(!filePath) return {}

    filePath = path.normalize(filePath)
    const pathNames = filePath.split("\\")
    const pathNamesLen = pathNames.length
    const pathNamesEncoded = {}
    if(pathNamesLen > 0) {
        let encodedPathInput = ""
        let rawPath = ""
        for(let i = 0; i < pathNamesLen; i++){
            encodedPathInput = pathNames[i]
            if(encodedPathInput.length > 0) {
                rawPath += encodedPathInput + "\\"

                if (i === pathNamesLen - 1) {
                    rawPath = filePath
                }

                pathNamesEncoded[encodedPathInput] = {
                    raw: rawPath,
                    encoded: btoa(rawPath)
                }
            }
        }
    }
    return pathNamesEncoded
}

exports.ListFilesIn = (filePath, {page = 0, size = 20}) => {
    const files = []

    if(page === 0) {
        const rootName = path.basename(filePath)
        const rootRecord = toFileRecord(filePath, rootName)
        rootRecord.breadcrumb = toBreadCrumb(filePath)
        files.push(rootRecord)
    }

    if(fs.lstatSync(filePath).isDirectory()) {
        const start = page * size
        const end = start + size - 1
        fs.readdirSync(filePath).slice(start, end).forEach(name => {
            const absolutePath = `${filePath}/${name}`
            files.push(toFileRecord(absolutePath, name))
        })
    }

    return files
}
