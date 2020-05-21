
const removeFile = (id) => {
    _delete("removeFile?id=" + id)
    //populateFileList(true, true)
}

const downloadFile = (id) => {
    // create a link element
    const downloadLink = document.createElement('a')
    // set the link to download attr
    downloadLink.setAttribute('download', 'true')
    //set the link
    downloadLink.href = serverUrl + "/download/" + id
    // download the file
    downloadLink.click()
}