// obtain our server url 
const serverUrl = "http://" + document.location.hostname
    + ":" + document.location.port

const sendGetRequest = (path, params, onsuccess) => {
    return $.ajax({
        url: serverUrl + "/" + path,
        data: params,
        success: function(data) {
            onsuccess(data)
        },
        error: function(data){
            console.error(data)
        }
    })
}

const startSubscriber = () => {
    subscribe(() => {
        sendGetRequest("getData", { key: 'hi' }, function (data) {
            console.log(data)
            document.getElementById("device-id").innerText = data
        })
    })

    // test case end subscription after 5seconds
    /*setTimeout(function() {
        unsubscribe()
    }, 5000)*/
}

document.addEventListener('DOMContentLoaded', function () {
    // start the client server
    startSubscriber();
});