// reload page every REFRESH_RATE secs
function reloadCurrentPage() {
    fetch('/api/PageRefreshRate')
        .then(res => res.json())
        .then(res => {
            if (res?.refreshRate) {
                console.debug(`Set page in ${res?.refreshRate}secs...`)
                setTimeout(() => {
                    document.location.reload()
                }, res?.refreshRate*1000)
            }
        })
}

$('document').ready(function () {


    // Often while making some changes in the views (HTML files)
    // I want the page to reload periodically so the changes are reflected
    // Reload page periodically
    // reloadCurrentPage()
})