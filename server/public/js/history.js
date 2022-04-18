$('document').ready(function () {
    fetch(routes.GET_HISTORY)
        .then(res => res.json())
        .then(res => console.log(res))
})