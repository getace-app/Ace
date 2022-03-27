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

exports.ListFilesIn = (filePath, {page = 0, size = 20}) => {
    const rootName = path.basename(filePath)
    const root = toFileRecord(filePath, rootName)

    const files = []
    if(fs.lstatSync(filePath).isDirectory()) {
        const start = page * size
        const end = start + size
        fs.readdirSync(filePath).slice(start, end).forEach(name => {
            const absolutePath = `${filePath}/${name}`
            files.push(toFileRecord(absolutePath, name))
        })
    }

    return {
        root,
        files
    }
}
