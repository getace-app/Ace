// keep the subscription instance
var subscribeObj = undefined

// start client subscription
const subscribe = (fx) => {
    console.log("Started subscription")
    subscribeObj = setInterval(function () {
        fx()
    }, 1000)
}

// end client subscription
const unsubscribe = () => {
    console.log("Stopped subscription")
    subscribeObj !== undefined && clearInterval(subscribeObj)
}