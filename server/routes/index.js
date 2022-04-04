let express = require('express');
let router = express.Router();

router.get('/', (req, res) => {
    res.status(301).redirect('files.html')
})

exports.indexRouter = router;