let express = require('express');
const {SERVER_PAGE_REFRESH_RATE, NODE_ENV} = require("../../config");
let router = express.Router();

router.get('/PageRefreshRate', (req, res) => {
    res.send({
        profile: NODE_ENV ?? null,
        refreshRate: NODE_ENV && typeof NODE_ENV === 'string' && NODE_ENV.toLowerCase().includes('dev') ?
            parseInt(SERVER_PAGE_REFRESH_RATE) : null
    })
})

exports.indexRouter = router;