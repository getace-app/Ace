const request = (method, path, params, onsuccess, loaderId, errorDivId = "errorDiv") => {
    // show this request loader
    var loader = null
    if (loaderId !== undefined) {
        loader = document.getElementById(loaderId)
        if (loader !== null) loader.style.display = 'block'
    }

    const errorDiv = document.getElementById(errorDivId)
    if (errorDiv !== null) errorDiv.style.display = 'none'

    const _url = serverUrl + "/" + path;

    return $.ajax({
        url: _url,
        data: params,
        type: method,
        success: function (data) {
            // delay a bit to just show the loader
            // show some engagement just for a sec
            setTimeout(() => {

                // remove the loader
                if (loader !== null) loader.style.display = 'none'

                if(onsuccess !== undefined) onsuccess(data, _url)

            }, 1000)
        },
        error: function (data) {
            // remove the loader
            if (loader !== null) loader.style.display = 'none'

            if (errorDiv !== null) errorDiv.style.display = 'block'
            
            console.error(data)

            unsubscribe()
        }
    })
}

// GET request
const _get = (path, params, onsuccess,
    loaderId, errorDivId) =>
    (request("GET", path, params, onsuccess, loaderId, errorDivId))

// POST request
const _post = (path, params, onsuccess,
    loaderId, errorDivId) =>
    (request("POST", path, params, onsuccess, loaderId, errorDivId))

// DELETE request
const _delete = (path, params, onsuccess,
    loaderId, errorDivId) =>
    (request("DELETE", path, params, onsuccess, loaderId, errorDivId))