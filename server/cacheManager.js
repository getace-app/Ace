const mem_cache = require('memory-cache')
const {CACHE_DURATION} = require("./public/constants");

exports.cache = (duration = CACHE_DURATION) => {
    return (req, res, next) => {
        let key = '__ace_mem_cache__' + req.originalUrl || req.url
        let cachedBody = mem_cache.get(key)
        if(cachedBody){
            res.type('json')
            res.send(cachedBody)
        } else {
            res.sendResponse = res.send
            res.send = (body) => {
                mem_cache.put(key, body, duration * 1000)
                res.sendResponse(body)
            }
            next()
        }
    }
}