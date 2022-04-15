// elements
const directoryPathBreadCrumb = document.getElementById("directory-path-breadcrumb")
const directoryFilesContainer = document.getElementById("directory-view-files-container")
const directoryFilesMessageContainer = document.getElementById("message-container")
const cdBackNavigation = document.querySelectorAll("a.cd-back")
const changeDirectoryViewBtn = $(".change-directory-view")

const searchInputField = document.getElementById("search-input")
const sortInputs = $("input[name=sortMode]")
const sortInputChecked = $("input[name=sortMode]:checked")
const previewPaneMdName = document.querySelector("#preview-pane-md .name")
const previewPaneMdFileDate = $("#preview-pane-md .file-date")
const previewPaneMdCreatedOn = document.querySelector("#preview-pane-md span#created-on")
const previewPaneMdModifiedOn = document.querySelector("#preview-pane-md span#modified-on")
const previewPaneMdNoOfItems = document.querySelector("#preview-pane-md .no-of-items")
const previewPaneMdDownloadButton = $(".btn.downloadSelectedFiles")
const initiateDownloadFormEle = document.querySelector('#initiateDownload')

let APIFilesData = []
let selectedFiles = {}
let rootPathEncoded = null
let sortMode = null

const FILE_ITEM_PREFIX = 'file-item-'

const RefreshPageUI = (shouldUpdateBreadCrumb = true, shouldUpdatePreviewPane = true) => {
    if(APIFilesData && APIFilesData.length > 0) {
        const root = APIFilesData[0]
        rootPathEncoded = root?.absolutePath?.encoded
        if (shouldUpdateBreadCrumb) {
            buildDirectoryPathBreadCrumbChild(root).catch()
        }

        if (shouldUpdatePreviewPane) {
            updatePreviewPane(root).catch()
        }
    }

    const filesLength = APIFilesData.length
    directoryFilesMessageContainer.innerHTML = ''
    directoryFilesContainer.innerHTML = ''
    if(filesLength > 1) {
        const sortedAPIFilesData = sortFilesBy(APIFilesData.slice(1, filesLength), sortMode)
        for (let i = 0; i < sortedAPIFilesData.length; i++) {
            directoryFilesContainer.appendChild(addFileCard(sortedAPIFilesData[i]))
        }
    } else {
        showEmptyFolderMessage()
    }
}

const addFileCard = (file) => {
    const encodedPath = file?.absolutePath?.encoded
    const isDir = file?.isDir

    const div = document.createElement("div")
    div.className = 'col file-item-div'

    const a = document.createElement("a")
    a.href = `#${encodedPath}$${isDir ? 0 : 1}`
    a.className = `file-item card border-0 ${!isDir ? 'is-file' : 'is-dir'} ${FILE_ITEM_PREFIX}${truncateEncodedPath(encodedPath)}`

    const icon = document.createElement("img")
    icon.className = 'file-icon'
    icon.src = getFileIcon(file)
    icon.alt = file?.name

    const name = document.createElement("p")
    name.className = 'name grid-view'
    name.innerText = file?.name

    const nameInList = document.createElement("p")
    nameInList.className = 'name list-view'
    nameInList.innerText = file?.name

    const info = document.createElement("p")
    info.className = 'info'
    if(isDir){
        info.innerText = `${file?.fileCounts} items`
    } else {
        a.appendChild(generateFileItemSelectionContainer())
        info.innerText = file?.sizeText
    }

    a.appendChild(icon)
    a.appendChild(name)
    a.appendChild(nameInList)
    a.appendChild(info)
    div.appendChild(a)
    return div
}

const generateFileItemSelectionContainer = () => {
    const selectIconContainer = document.createElement("div")
    selectIconContainer.className = 'selection-icon-container float-end'
    const selectIcon = document.createElement("img")
    selectIcon.src = '../imgs/select-ellipse.svg'
    selectIcon.className = 'selection-icon not-checked'

    const selectIconSelected = document.createElement("img")
    selectIconSelected.src = '../imgs/select-ellipse-checked.svg'
    selectIconSelected.className = 'selection-icon checked'

    selectIconContainer.appendChild(selectIcon)
    selectIconContainer.appendChild(selectIconSelected)
    return selectIconContainer
}

const buildDirectoryPathBreadCrumbChild = async (root) => {
    function buildDirectoryPathBreadCrumbChild_buildChild(name, encodedPath){
        const span = document.createElement("span")
        const a = document.createElement("a")
        a.href = `#${encodedPath}`
        a.text = name
        span.appendChild(a)
        return span
    }

    function buildDirectoryPathBreadCrumbChild_separatorChild(){
        const span = document.createElement("span")
        span.classList.add("separator")
        const i = document.createElement("i")
        i.className = 'fa-solid fa-chevron-right ms-2 me-2'
        span.appendChild(i)
        return span
    }

    const breadCrumbPaths = root.breadcrumb
    const pathKeys = Object.keys(breadCrumbPaths)
    const pathKeysLen = pathKeys.length
    let canCDBack = false
    directoryPathBreadCrumb.innerHTML = ''
    for(let i = 0; i < pathKeysLen; i++) {
        const name = pathKeys[i]
        const pathObj = breadCrumbPaths[name]
        const encodedPath = pathObj?.encoded

        const child = buildDirectoryPathBreadCrumbChild_buildChild(name, encodedPath)
        directoryPathBreadCrumb.appendChild(child)

        if(i !== pathKeysLen-1){
            directoryPathBreadCrumb.appendChild(buildDirectoryPathBreadCrumbChild_separatorChild())
        } else {
            child.classList.add("active")
        }

        if(i === pathKeysLen-2){
            canCDBack = true
            cdBackNavigation.forEach(el => {
                el.href = `#${encodedPath}`
                el.style.display = 'block'
            })
        }
    }

    if(!canCDBack){
        cdBackNavigation.forEach(el => {
            el.style.display = 'none'
        })
    }
}

const updatePreviewPane = async (file) => {
    const fileName = file?.name
    const encodedPath = file?.absolutePath?.encoded
    const truncFileName = truncateFileName(fileName)
    const { filePathDir } = documentLocationHashToFileInfo()
    const tagHref = `#${filePathDir}${HASH_NO_RELOAD_TAG}`
    const birthDate = toFileTime(file?.birthtimeMs)
    const modifiedDate = toFileTime(file?.mtimeMs)

    previewPaneMdName.textContent = fileName
    previewPaneMdName.setAttribute('title', fileName)

    previewPaneMdCreatedOn.textContent = birthDate
    previewPaneMdCreatedOn.setAttribute('title', birthDate)
    previewPaneMdCreatedOn.parentElement.setAttribute('title', birthDate)

    previewPaneMdModifiedOn.textContent = modifiedDate
    previewPaneMdModifiedOn.setAttribute('title', modifiedDate)
    previewPaneMdModifiedOn.parentElement.setAttribute('title', modifiedDate)

    await toggleClickedFileItem()

    if(file?.isDir) {
        searchInputField.setAttribute('placeholder', `Search ${truncFileName}`)
        const fileCounts = file?.fileCounts ? file?.fileCounts : 0
        previewPaneMdNoOfItems.textContent = `${fileCounts} items`
        previewPaneMdDownloadButton.css('display', 'none')
    } else {
        let ext = file?.ext ? `${file?.ext} | ` : ''
        ext = ext.replace(".", "").toUpperCase()
        const sizeText = file?.sizeText ? file?.sizeText : ''
        previewPaneMdNoOfItems.textContent = `${ext}${sizeText}`
        previewPaneMdDownloadButton.css('display', 'block')
        previewPaneMdDownloadButton.text(`Download ${truncFileName}`)

        resetDownloadDataForm()
        addFileToDownloadDataForm(encodedPath)

        const clickedFileItem = $(`.${FILE_ITEM_PREFIX}${truncateEncodedPath(encodedPath)}`)
        clickedFileItem.addClass('in-preview').attr('data-href', clickedFileItem.attr('href'))
            .attr('href', tagHref)
    }

    previewPaneMdFileDate.css('display', 'block')
}

function previewFileInPane(filePath){
    const pickedFile = APIFilesData.filter(file => file.absolutePath
        && file.absolutePath.encoded && file.absolutePath.encoded === filePath)
    if(pickedFile && pickedFile.length > 0){
        updatePreviewPane(pickedFile[0])
            .catch()
    }
}

const getFileIcon = (file) => {
    if(file?.isDir){
        return 'imgs/folder-icon.svg'
    }

    const ext = file?.ext
    if(ext) {
        if ('.pdf'.includes(ext)) {
            return 'imgs/pdf-icon.svg'
        } else if ('.png.gif.jpg.jpeg'.includes(ext)) {
            return 'imgs/image-icon.svg'
        } else if ('.mp4.3pg.mov.webm'.includes(ext)) {
            return 'imgs/video-icon.svg'
        } else if ('.zip.gz.tar'.includes(ext)) {
            return 'imgs/zip-icon.svg'
        } else if ('.mp3.aac.wav.adp.au.mid.oga.weba.aiff.wma'.includes(ext)) {
            return 'imgs/zip-icon.svg'
        }
    }

    return 'imgs/file-icon.svg'
}

function changeSortMode(sortInputChecked){
    sortMode = sortInputChecked.val()
    setStorageItem(_SORT_MODE, sortMode)
    $('.sort-by-list-item li').removeClass('active')
    sortInputChecked.closest('li').addClass('active')
    $('.sort-by-btn span:first-child').html(sortMode)
    RefreshPageUI(false)
}

function toggleViewTo(value = 'grid'){
    directoryFilesContainer.classList.remove('list')
    directoryFilesContainer.classList.remove('grid')
    directoryFilesContainer.classList.add(value)

    changeDirectoryViewBtn.removeClass('active')
    $(`.change-directory-view[data-value=${value}]`).addClass('active')

    setStorageItem(_VIEW_MODE, value)
}

$('document').ready(function () {
    navigateToURLHashPath()
    initSearchInputField()

    // select previous sort mode if any
    const previousSortMode = getStorageItem(_SORT_MODE, "Name")
    changeSortMode($(`.sort-by-list-item li input[value=${previousSortMode}]`))
    sortInputs.on('change', function(){
        const option = $(this)
        changeSortMode(option)
    })

    // disable changing directory view
    // select previous directory view
    // const previousDirView = getStorageItem(_VIEW_MODE, "grid")
    // toggleViewTo(previousDirView)
})

const navigateToNewPath = (filePath = '') => {
    APIFilesData = []
    selectedFiles = []
    APIGetFiles(filePath, 0, 20)
}

const navigateToURLHashPath = () => {
    let { filePath = null, filePathDir = null, ignoreReload = false} = documentLocationHashToFileInfo()
    previewFileInPane(filePath)

    const fetchData = APIFilesData.length === 0 || !ignoreReload
    if(!fetchData) return

    navigateToNewPath(filePathDir)
    cancelSelectionMode()
}

const APIGetFiles = (path, page, size) => {
    let { filePath = null, isFile = false } = documentLocationHashToFileInfo()

    const requestOptions = {
        method: 'GET',
        redirect: 'follow'
    };

    const onSuccess = (res) => {
        const {success=false, data=[], meta} = res

        if(success) {
            if (data && data.length > 0) {
                APIFilesData.push(...data)
                RefreshPageUI(true, false)
            }

            const {queryMore = false} = meta
            if(queryMore && queryMore === true){
                APIGetFiles(path, page+1, size)
            } else if(isFile){
                previewFileInPane(filePath)
            } else if(!isFile){
                RefreshPageUI()
            }
        }
    }

    fetch(`/api/ListFiles?page=${page}&size=${size}&path=${path}`, requestOptions)
        .then(res => res.json())
        .then(res => onSuccess(res))
}

window.onhashchange = function(e) {
    e.preventDefault()
    navigateToURLHashPath()
}