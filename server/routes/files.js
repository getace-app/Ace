let express = require('express');
let router = express.Router();

const Constants = require('../public/constants')
const {Storage} = require("../storage");

router.get('/', (req, res) => {
    files(req, res)
})

router.get('/files/:absolutePath*?', (req, res) => {
    files(req, res, false)
})

// make all routing next
// get a value from the Storage
router.get("/getData", (req, res) => {
    const params = req.query
    res.send(Storage.getData(params.key))
})

// delete a file from the server's data
router.delete("/removeFile", (req, res) => {
    const params = req.query

    let currentData = JSON.parse(Storage.getData(Constants.DATA))
    let newData = {}

    // filter out deleted key
    const newKeys = Object.keys(currentData['files'])
    newKeys.filter(key => key !== params.id).map(key => {
        newData[key] = currentData['files'][key]
    })

    currentData = {
        files: {
            ...newData
        }
    }

    // store the new data
    Storage.saveData(Constants.DATA, JSON.stringify(currentData))

    res.send("File removed!")
})

// download file
router.get("/download/:id", (req, res) => {
    const params = req.params
    const files = JSON.parse(Storage.getData(Constants.DATA))['files']
    const file = files[params.id]

    if (file === undefined)
        res.send(`
File [${params.id}]
not
found`)

    else res.download(file.path)
})

exports.filesRouter = router;