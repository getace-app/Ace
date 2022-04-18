let express = require('express');
let router = express.Router();

const {Storage} = require("../storage");
const {cache} = require("../cacheManager");
const {HIST_TAGS} = require("../public/constants");

const TAG = 'historyRouter'

router.get('/History', cache(), (req, res) => {
    Storage.addToAccessHistory({
        type: HIST_TAGS.ACCESSED_HISTORY_PAGE,
        meta: {
            ...req.headers
        }
    }).catch()

    res.send({
        success: true,
        data: Storage.getAccessHistory(),
        message: ":History: successful"
    })
})

exports.historyRouter = router;