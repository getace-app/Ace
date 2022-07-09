const express = require('express');
const router = express.Router();

const {Storage} = require("../storage");
const {cache} = require("../cacheManager");
const {HIST_TAGS} = require("../public/constants");

router.get('/History', cache(), (req, res) => {
    Storage.addToAccessHistory({
        type: HIST_TAGS.ACCESSED_HISTORY_PAGE,
        meta: {
            ...req.headers
        }
    }).catch()

    const {start, end} = req.query
    let historyList = Storage.getAccessHistory()
    historyList = Object.values(historyList).reverse().slice(0, 20)
    res.send({
        success: true,
        data: historyList,
        message: ":History: successful"
    })
})

exports.historyRouter = router;