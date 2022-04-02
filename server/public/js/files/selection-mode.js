// implementation for selection mode
const directoryFilesContainerForSelectMode = $('#directory-view-files-container')
const selectionModeSelectBtn = $(".directory-select-items-btn.select")
const selectionModeSelectAllBtn = $(".directory-select-items-btn.select-all")
const selectionModeCancelBtn = $(".directory-select-items-btn.cancel")
const selectionModeBtn = $('.directory-select-items-btn')

const updatePreviewPane_SelectMode = async () => {
    const selectedFileElems = $('.file-item.selected')
    const fileCount = selectedFileElems.length
    previewPaneMdName.textContent = `${fileCount} items selected`
    previewPaneMdNoOfItems.textContent = ''
    previewPaneMdFileDate.css('display', 'none')

    new Promise(_ => {
        let cumulativeFileSize = 0
        selectedFileElems.each(function(){
            const encodedPath = $(this).attr('href')
            const fileItem = APIFilesData.filter(item => item?.absolutePath?.encoded
                === encodedPath.replace('#', ''))[0] ?? {}
            if(fileItem && fileItem?.size){
                cumulativeFileSize += fileItem.size
            }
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

$('document').ready(function () {
    selectionModeSelectBtn.on('click', function () {
        selectedFiles = {}
        directoryFilesContainerForSelectMode.addClass("select-mode")
        selectionModeBtn.addClass('selection-mode')

        $('a.file-item').on('click', function (e) {
            e.preventDefault()
            const fileItem = $(this)
            selectFileItem(fileItem, true)
        })
    })

    selectionModeSelectAllBtn.on('click', function (){
        selectedFiles = {}
        selectedFiles[rootPathEncoded] = rootPathEncoded
        $('a.file-item').addClass('selected')
        updatePreviewPane_SelectMode().catch()
    })

    selectionModeCancelBtn.on('click', function () {
        selectedFiles = {}
        directoryFilesContainerForSelectMode.removeClass("select-mode")
        selectionModeBtn.removeClass('selection-mode')
        $('a.file-item').removeClass('selected')
        RefreshPageUI(false)
    })

    changeDirectoryViewBtn.on('click', function(){
        const thisView = $(this)
        const value = thisView.data('value')
        toggleViewTo(value)
    })
})