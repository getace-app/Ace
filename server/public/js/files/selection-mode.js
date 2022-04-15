// implementation for selection mode
const directoryFilesContainerForSelectMode = $('#directory-view-files-container')
const selectionModeSelectBtn = $(".directory-select-items-btn.select")
const selectionModeSelectAllBtn = $(".directory-select-items-btn.select-all")
const selectionModeCancelBtn = $(".directory-select-items-btn.cancel")
const selectionModeBtn = $('.directory-select-items-btn')

const fileItemFileClass = 'a.file-item.is-file'

const updatePreviewPane_SelectMode = async () => {
    const selectedFileElems = $('.file-item.selected')
    const fileCount = selectedFileElems.length
    previewPaneMdName.textContent = `${fileCount} items selected`
    previewPaneMdNoOfItems.textContent = ''
    previewPaneMdFileDate.css('display', 'none')

    if(fileCount > 0){
        previewPaneMdDownloadButton.css('display', 'block')
        // if(fileCount < 5) {
            previewPaneMdDownloadButton.text(`Download ${fileCount} items`)
        // } else {
        //     previewPaneMdDownloadButton.text(`Download as Zip`)
        // }
    } else {
        previewPaneMdDownloadButton.css('display', 'none')
    }

    new Promise(_ => {
        let cumulativeFileSize = 0
        resetDownloadDataForm()

        selectedFileElems.each(function(){
            let encodedPath = $(this).attr('href')
            encodedPath = removeDataBitsFromFilePath(encodedPath)
            const fileItem = APIFilesData.filter(item => item?.absolutePath?.encoded
                === encodedPath.replace('#', ''))[0] ?? {}
            if(fileItem && fileItem?.size){
                cumulativeFileSize += fileItem.size
            }

            addFileToDownloadDataForm(encodedPath)
        })

        const { value, unit } = byteSize(cumulativeFileSize)
        previewPaneMdNoOfItems.textContent = `About ${value} ${unit}`
    }).catch()
}

const selectFileItem = (item, selected) => {
    const fileItem = item
    const path = fileItem.attr("href")
    if(selected) {
        if (path) {
            selectedFiles[path] = path.replace("#", "")
        }
        fileItem.addClass('selected')
    } else {
        if (path) {
            delete selectedFiles[path]
        }
        fileItem.removeClass('selected')
    }

    fileItem.off()
    fileItem.on('click', function (e){
        e.preventDefault()
        const fileItem = $(this)
        selectFileItem(fileItem, !selected)
    })

    updatePreviewPane_SelectMode().catch()
}

const toggleClickedFileItem = async () => {
    const { filePathDir } = documentLocationHashToFileInfo()
    const tagHref = `#${filePathDir}${HASH_NO_RELOAD_TAG}`

    let clickedFileItem = $(`a.file-item[href='${tagHref}']`)
    clickedFileItem.attr('href', clickedFileItem.attr('data-href'))
        .removeAttr('data-href')

    $('.file-item').removeClass('in-preview') // toggle off any clicked file
}

const cancelSelectionMode = () => {
    selectionModeSelectAllBtn.removeClass('selected-all')
    directoryFilesContainerForSelectMode.removeClass("select-mode")
    selectionModeBtn.removeClass('selection-mode')
}

$('document').ready(function () {
    selectionModeSelectBtn.on('click', function () {
        directoryFilesContainerForSelectMode.addClass("select-mode")
        selectionModeBtn.addClass('selection-mode')

        $(fileItemFileClass).on('click', function (e) {
            e.preventDefault()
            const fileItem = $(this)
            selectFileItem(fileItem, true)
        })

        $('a.file-item.is-dir').on('click', function (e) {
            e.preventDefault()
        }).css('opacity', '.6')

        resetDownloadDataForm()
        toggleClickedFileItem().catch()
    })

    selectionModeSelectAllBtn.on('click', function (){
        const selectAllBtn = $(this)
        if(!selectAllBtn.hasClass('selected-all')) {
            // selectedFiles[rootPathEncoded] = rootPathEncoded
            selectAllBtn.addClass('selected-all')
            $(fileItemFileClass).addClass('selected')
            selectAllBtn.html('Unselect all')
        } else {
            selectAllBtn.removeClass('selected-all')
            $(fileItemFileClass).removeClass('selected')
            selectAllBtn.html('Select all')
        }
        updatePreviewPane_SelectMode().catch()
    })

    selectionModeCancelBtn.on('click', function() {
        cancelSelectionMode()
        resetDownloadDataForm()
        RefreshPageUI(false)
        navigateToURLHashPath()
    })

    changeDirectoryViewBtn.on('click', function(){
        const thisView = $(this)
        const value = thisView.data('value')
        toggleViewTo(value)
    })
})