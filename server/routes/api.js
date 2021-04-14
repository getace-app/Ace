var express = require('express');
var router = express.Router();

const path = require('path')

const Constants = require('../public/constants')
const storage = new (require('../storage'))();
const fs = require('fs')
const byteSize = require('byte-size')

// fetch all files in dir
router.get('/files/:absolutePath*?', (req, res) => {
    this.files(req, res, true)
})

exports.listFilesIn = (dir) => {
    dir = dir != undefined ? dir : storage.getData(Constants.DEFAULT_DIR)
    let stats = fs.statSync(dir)
    let permissions = '0' + (stats.mode & parseInt('777', 8)).toString(8)
    let files = [
        {
            name: '..',
            permissions: '',
            absolutePath: btoa(unescape(`${dir}/..`)),
            createdOn: function () {
                return ''
            }
        }
    ]

    fs.readdirSync(dir).forEach(file => {
        let absolutePath = `${dir}/${file}`

        stats = fs.statSync(absolutePath)
        let size = stats.size
        permissions = '0' + (stats.mode & parseInt('777', 8)).toString(8)

        files[files.length] = {
            name: file,
            permissions: permissions,
            absolutePath: btoa(unescape(absolutePath)),
            ...stats,
            sizeConverted: function(){
                const { value, unit } = byteSize(size)
                return `${value} ${unit}`
            },
            createdOn: function () {
                return stats.birthtime
            }
        }
    })

    return {
        directory: path.normalize(dir),
        files
    }
}

exports.files = (req, res, json = false) => {
    let { absolutePath } = req.params
    try {

        if (absolutePath)
            absolutePath = atob(escape(absolutePath))

        let result
        if(absolutePath == undefined){
            result = this.listFilesIn(absolutePath)
            this.renderViewOrJSON(res, 'files', result, json)
        } else if (fs.lstatSync(absolutePath).isDirectory()) {
           result = this.listFilesIn(absolutePath)
           this.renderViewOrJSON(res, 'files', result, json)
        } else {
            res.download(absolutePath)
        }

    } catch (e) {
        let result = this.error(e, `${absolutePath} not found`)
        this.renderViewOrJSON(res, 'error', result, json)
    }
}

exports.error = (e, message) => {
    console.log(e)
    const errorMessage = e.message
    console.log(errorMessage)
    if (errorMessage.includes('no such file')) {
        message = `File/Directory not found`
    } else if (errorMessage.includes('operation not permitted')) {
        message = `Operation not permitted`
    }
    return {
        status: 'Error',
        message
    }
}

exports.renderViewOrJSON = (res, view, result, json) => {
    if (json) res.json(result)
    else res.render(view, { ...result })
}

exports.apiRouter = router;
