const getFiles = (path, page, size) => {
    const requestOptions = {
        method: 'GET',
        redirect: 'follow'
    };

    return fetch(`/api/ListFiles?page=${page}&size=${size}&path=${path}`, requestOptions)
        .then(response => response.json());
}

$('document').ready(function () {
    const urlHash = document.location.hash
    const filePath = urlHash.replace("#", "")
    console.log(filePath)

    getFiles(filePath, 0, 20)
        .then(res => console.log(res))
})