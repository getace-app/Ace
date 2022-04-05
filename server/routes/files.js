let express = require('express');
let router = express.Router();

const {Storage} = require("../storage");
const {DEFAULT_DIR} = require("../public/constants");
const {ListFilesIn, OsPathUtils} = require("../../utils/OsPathUtils");
const {Logger} = require("../../utils/Logger");
const {cache} = require("../cacheManager");
const os = require("os");
const path = require("path");
const fs = require("fs");
const archiver = require('archiver');

const TAG = 'fileRouter'

router.get('/ListFiles', cache(), (req, res) => {
    const query = req.query
    const { path, page, size } = req.query
    let decodedPath = Storage.getData(DEFAULT_DIR)
    let success = true
    let data = null
    let dataSize = null
    let totalSize = null
    let queryMore = false
    let reqPage = null
    let reqSize = null
    let message = ":ListFiles: successful"

    if(page || size) {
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
    if(success && path !== null && path !== undefined && path){
        try {
            decodedPath = atob(path)
        } catch (e){
            Logger.error(TAG, e)
            success = false
            message = ":ListFiles: failed to decode path"
        }
    }

    if(success) {
        try {
            const listFiles = ListFilesIn(decodedPath, {page: reqPage, size: reqSize})
            data = listFiles.data
            dataSize = listFiles.dataSize
            totalSize = listFiles.totalSize
            queryMore = (page * size) < totalSize
        } catch (e) {
            Logger.error(TAG, e)
            success = false
            message = `:ListFiles: failed to list files in path ${decodedPath}`
        }
    }

    const meta = {
        page: reqPage,
        size: reqSize,
        dataSize,
        queryMore,
        totalSize
    }

    res.send({
        success,
        data,
        meta,
        message,
        _props : {
            query
        }
    })
})

router.get('/ListFiles/:encodedPath/download', (req, res) => {
    let { encodedPath } = req.params
    try {
        encodedPath = atob(encodedPath)
        res.download(encodedPath, null, { dotfiles: 'allow'})
    } catch (e) {
        console.log(e)
        // TODO: redirect to file not found page or error page
        res.send("Unable to download file, probably due to permission issue")
    }
})

router.post('/ListFiles/download', async (req, res) => {
    let {files = []} = req.body
    let downloadLink, fileEncodedPath
    if (files.length === 1) {
        fileEncodedPath = files[0]
    } else {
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
            archive.file(filePath, {name: OsPathUtils.basename(filePath)})
        })
        await archive.finalize()
        fileEncodedPath = btoa(zipFilePath)
    }

    downloadLink = `/api/ListFiles/${fileEncodedPath}/download`
    res.send(downloadLink)
})

// router.get('/', (req, res) => {
//     files(req, res)
// })
//
// router.get('/files/:absolutePath*?', (req, res) => {
//     files(req, res, false)
// })
//
// // make all routing next
// // get a value from the Storage
// router.get("/getData", (req, res) => {
//     const params = req.query
//     res.send(Storage.getData(params.key))
// })
//
// // delete a file from the server's data
// router.delete("/removeFile", (req, res) => {
//     const params = req.query
//
//     let currentData = JSON.parse(Storage.getData(Constants.DATA))
//     let newData = {}
//
//     // filter out deleted key
//     const newKeys = Object.keys(currentData['files'])
//     newKeys.filter(key => key !== params.id).map(key => {
//         newData[key] = currentData['files'][key]
//     })
//
//     currentData = {
//         files: {
//             ...newData
//         }
//     }
//
//     // store the new data
//     Storage.saveData(Constants.DATA, JSON.stringify(currentData))
//
//     res.send("File removed!")
// })
//
// // download file
// router.get("/download/:id", (req, res) => {
//     const params = req.params
//     const files = JSON.parse(Storage.getData(Constants.DATA))['files']
//     const file = files[params.id]
//
//     if (file === undefined)
//         res.send(`
// File [${params.id}]
// not
// found`)
//
//     else res.download(file.path)
// })

exports.filesRouter = router;