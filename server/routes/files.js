const express = require('express');
const router = express.Router();

const {Storage} = require("../storage");
const {DEFAULT_DIR, HIST_TAGS} = require("../public/constants");
const {ListFilesIn, OsPathUtils} = require("../../utils/OsPathUtils");
const {Logger} = require("../../utils/Logger");
const {cache} = require("../cacheManager");
const path = require("path");
const fs = require("fs");
const archiver = require('archiver');

const TAG = 'fileRouter'

router.get('/ListFiles', cache(), (req, res) => {
    const query = req.query
    const {path, page, size} = req.query
    let decodedPath = Storage.getData(DEFAULT_DIR)
    let success = true
    let data = null
    let dataSize = null
    let totalSize = null
    let queryMore = false
    let reqPage = null
    let reqSize = null
    let message = ":ListFiles: successful"

    if (page || size) {
        try {
            reqPage = parseInt(page)
            reqSize = parseInt(size)
        } catch (e) {
            Logger.error(TAG, e)
            success = false
            message = `:ListFiles: failed to parse page=${page} and size=${size}`
        }
    }

    // if `path` is null or undefined, use default directory
    if (success && path !== null && path !== undefined && path) {
        try {
            decodedPath = atob(path)
            // save last directory visited
            Storage.saveDefaultDirectory(decodedPath)
        } catch (e) {
            Logger.error(TAG, e)
            success = false
            message = ":ListFiles: failed to decode path"
        }
    }

    if (success) {
        try {
            const showDotFiles = Storage.getShowHiddenFiles()
            const listFiles = ListFilesIn(decodedPath, {page: reqPage, size: reqSize, showDotFiles})
            data = listFiles.data
            dataSize = listFiles.dataSize
            totalSize = listFiles.totalSize
            queryMore = (page * size) < totalSize
        } catch (e) {
            Logger.error(TAG, e)
            success = false
            message = `:ListFiles: failed to list files in path ${decodedPath}`

            const homedir = OsPathUtils.homedir()
            if(decodedPath !== homedir) {
                res.status(301)
                    .redirect(`ListFiles?page=${page}&size=${size}&path=${btoa(homedir)}`)
            }
        }
    }

    const meta = {
        page: reqPage,
        size: reqSize,
        dataSize,
        queryMore,
        totalSize
    }

    if(success){
        addFileAccessToHistory(HIST_TAGS.ACCESSED_FILE_LIST, decodedPath, {
            ...req.headers
        }).catch()
    }

    res.send({
        success,
        data,
        meta,
        message,
        _props: {
            query
        }
    })
})

router.get('/ListFiles/:encodedPath/download', (req, res) => {
    const {encodedPath} = req.params
    try {
        const decodedPath = atob(encodedPath)

        addFileAccessToHistory(HIST_TAGS.DOWNLOAD, decodedPath, {
            ...req.headers
        }).catch()

        res.download(decodedPath, null, {dotfiles: 'allow'})
    } catch (e) {
        Logger.error(TAG, e)
        res.send({
            status: 'error',
            code: 'ERR_001',
            message: "Error downloading specified file"
        })
    }
})

router.post('/ListFiles/download', async (req, res) => {
    const {files = []} = req.body

    if(!files || files.length === 0){
        res.send({
            status: 'error',
            code: 'ERR_002',
            message: "Please specify the file(s) you want to download"
        })
    }

    let fileEncodedPath = files[0]
    if (files.length > 1) {
        // compress the files into zip
        const zipFilePath = path.join(OsPathUtils.tmpdir(),
            OsPathUtils.timedTmpFileName('zip', 'Download_'))
        const output = fs.createWriteStream(zipFilePath)
        const archive = archiver('zip', {
            zlib: {level: 9} // Sets the compression level.
        });
        archive.pipe(output)
        files.forEach(encodedFilePath => {
            const filePath = atob(encodedFilePath)
            archive.file(filePath, {
                name: OsPathUtils.basename(filePath)
            })
        })
        await archive.finalize()
        fileEncodedPath = btoa(zipFilePath)

        addFileAccessToHistory(HIST_TAGS.ZIP_FOR_DOWNLOAD, zipFilePath, {
            ...req.headers
        }).catch()
    }
    res.send(`/api/ListFiles/${fileEncodedPath}/download`)
})

const addFileAccessToHistory = async (type, filePath, meta = {}) => {
    Storage.addToAccessHistory({
        type, meta,
        data: OsPathUtils.asFileRecord(filePath)
    }).catch()
}

exports.filesRouter = router;