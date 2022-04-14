function resetDownloadDataForm() {
    selectedFiles = {}
    initiateDownloadFormEle.innerHTML = ''
    previewPaneMdDownloadButton.off()
    previewPaneMdDownloadButton.on('click', submitDownloadRequest)
}

function addFileToDownloadDataForm(encodedPath){
    const hiddenInput = document.createElement('input')
    hiddenInput.type = 'hidden'
    hiddenInput.name = 'files[]'
    hiddenInput.value = encodedPath
    initiateDownloadFormEle.appendChild(hiddenInput)
}

function removeFileFromDownloadDataForm(encodedPath){
    try {
        const hiddenInput = document.querySelector(`input[value='${encodedPath}]']`)
        initiateDownloadFormEle.removeChild(hiddenInput)
    } catch (e){}
}

const submitDownloadRequest = (e) => {
    e.preventDefault()

    // disable the download button
    const currentButtonText = previewPaneMdDownloadButton.first().text()
    previewPaneMdDownloadButton.attr('data-text', currentButtonText)
    previewPaneMdDownloadButton.addClass('disabled')
    previewPaneMdDownloadButton.attr('disabled', true)
    previewPaneMdDownloadButton.text('Downloading...')

    // noinspection JSCheckFunctionSignatures
    const requestOptions = {
        method: 'POST',
        body: new URLSearchParams(new FormData(initiateDownloadFormEle))
    }

    fetch('/api/ListFiles/download', requestOptions)
        .then(res => res.text())
        .then(res => processDownloads(res))
}

const processDownloads = (link) => {
    if(!link) return

    const a = document.createElement('a')
    a.href = link
    a.click()

    // re-enable the download button
    const prevButtonText = previewPaneMdDownloadButton.attr('data-text')
    previewPaneMdDownloadButton.removeClass('disabled')
    previewPaneMdDownloadButton.removeAttr('disabled', true)
    previewPaneMdDownloadButton.text(prevButtonText)
}