// keep the subscription instance
var subscribeObj = undefined

// start client subscription
const subscribe = (fx) => {
    console.log("Started subscription")
    subscribeObj = setInterval(function () {
        try{
            fx()
        } catch(ex) {
            console.error(ex)
            unsubscribe()
        }
    }, 500)
}

// end client subscription
const unsubscribe = () => {
    console.log("Stopped subscription")
    subscribeObj !== undefined && clearInterval(subscribeObj)
}

// obtain our server url 
const serverUrl = "http://" + document.location.hostname
    + ":" + document.location.port