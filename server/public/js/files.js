// elements
const directoryPathBreadCrumb = document.getElementById("directoryPathBreadcrumb")
const directoryFilesContainers = document.querySelectorAll(".directory-view-files-container")
const directoryFilesMessageContainer = document.getElementById("messageContainer")
const cdBackNavigation = document.querySelectorAll("a.cd-back")
const changeDirectoryViewBtn = $(".change-directory-view")
const smSearch = $("#smSearch")
const smSearchClose = $("#smSearchClose")
const searchPlaceholderIcon = $('#searchPlaceholderIcon')

const searchInputField = $(".search-input")
const sortInputs = $("input[name=sortMode]")
const sortInputChecked = $("input[name=sortMode]:checked")
const previewPaneMdThumbnail = document.querySelector("#preview-pane-md #preview-thumbnail")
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
let directoryFilesContainer = directoryFilesContainers[0]

const FILE_ITEM_PREFIX = 'file-item-'

const RefreshPageUI = (shouldUpdateBreadCrumb = true, shouldUpdatePreviewPane = true) => {
    if (APIFilesData && APIFilesData.length > 0) {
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
    toggleMessageContainer()
    directoryFilesContainer.innerHTML = ''
    if (filesLength > 1) {
        // const dataAnimDirection = directoryFilesContainer.getAttribute('data-anim')
        // directoryFilesContainer.classList.add(dataAnimDirection)
        // directoryFilesContainer.classList.add('animate__fadeIn')
        const sortedAPIFilesData = sortFilesBy(APIFilesData.slice(1, filesLength), sortMode)
        for (let i = 0; i < sortedAPIFilesData.length; i++) {
            directoryFilesContainer.appendChild(addFileCard(sortedAPIFilesData[i]))
        }
        $('.directory-view-files').scrollTop(0)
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
    if (isDir) {
        info.innerText = `${file?.fileCounts} items`
        a.addEventListener('click',() => animateFilesContainer('animate__slideInRight'))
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
    function buildDirectoryPathBreadCrumbChild_buildChild(name, encodedPath) {
        const span = document.createElement("span")
        const a = document.createElement("a")
        a.href = `#${encodedPath}`
        a.text = name
        a.addEventListener('click', () => animateFilesContainer('animate__slideInLeft'))
        span.appendChild(a)
        return span
    }

    function buildDirectoryPathBreadCrumbChild_separatorChild() {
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
    for (let i = 0; i < pathKeysLen; i++) {
        const name = pathKeys[i]
        const pathObj = breadCrumbPaths[name]
        const encodedPath = pathObj?.encoded

        const child = buildDirectoryPathBreadCrumbChild_buildChild(name, encodedPath)
        directoryPathBreadCrumb.appendChild(child)

        if (i !== pathKeysLen - 1) {
            directoryPathBreadCrumb.appendChild(buildDirectoryPathBreadCrumbChild_separatorChild())
        } else {
            child.classList.add("active")
        }

        if (i === pathKeysLen - 2) {
            canCDBack = true
            cdBackNavigation.forEach(el => {
                el.href = `#${encodedPath}`
                el.classList.remove('disabled')
                el.addEventListener('click', () => animateFilesContainer('animate__slideInLeft'))
            })
        }
    }

    if (!canCDBack) {
        cdBackNavigation.forEach(el => {
            el.href = document.location.href
            el.classList.add("disabled")
            $(el).off()
        })
    }
}

const updatePreviewPane = async (file) => {
    const fileName = getFileName(file)
    const encodedPath = file?.absolutePath?.encoded
    const truncFileName = truncateFileName(fileName)
    const {filePathDir} = documentLocationHashToFileInfo()
    const tagHref = `#${filePathDir}${HASH_NO_RELOAD_TAG}`
    const birthDate = toRecordTime(file?.birthtimeMs)
    const modifiedDate = toRecordTime(file?.mtimeMs)
    const ext = file?.ext

    previewPaneMdName.textContent = fileName
    previewPaneMdName.setAttribute('title', fileName)

    previewPaneMdCreatedOn.textContent = birthDate
    previewPaneMdCreatedOn.setAttribute('title', birthDate)
    previewPaneMdCreatedOn.parentElement.setAttribute('title', birthDate)

    previewPaneMdModifiedOn.textContent = modifiedDate
    previewPaneMdModifiedOn.setAttribute('title', modifiedDate)
    previewPaneMdModifiedOn.parentElement.setAttribute('title', modifiedDate)

    await toggleClickedFileItem()
    previewFileThumbnail({name: fileName, ext, encodedPath}).catch()

    if (file?.isDir) {
        searchInputField.attr('placeholder', `Search ${truncFileName}`)
        const fileCounts = file?.fileCounts ? file?.fileCounts : 0
        previewPaneMdNoOfItems.textContent = `${fileCounts} items`
        previewPaneMdDownloadButton.css('display', 'none')
    } else {
        let _ext = ext ? `${ext} | ` : ''
        _ext = _ext.replace(".", "").toUpperCase()
        const sizeText = file?.sizeText ? file?.sizeText : ''
        previewPaneMdNoOfItems.textContent = `${_ext}${sizeText}`
        previewPaneMdDownloadButton.css('display', 'block')
        previewPaneMdDownloadButton.text(`Download ${fileName}`)

        resetDownloadDataForm()
        addFileToDownloadDataForm(encodedPath)

        const clickedFileItem = $(`.${FILE_ITEM_PREFIX}${truncateEncodedPath(encodedPath)}`)
        clickedFileItem.addClass('in-preview').attr('data-href', clickedFileItem.attr('href'))
            .attr('href', tagHref)
    }

    previewPaneMdFileDate.css('display', 'block')
}

function previewFileInPane(filePath) {
    const pickedFile = APIFilesData.filter(file => file.absolutePath
        && file.absolutePath.encoded && file.absolutePath.encoded === filePath)
    if (pickedFile && pickedFile.length > 0) {
        updatePreviewPane(pickedFile[0])
            .catch()
    }
}

async function previewFileThumbnail({name, ext, encodedPath}) {
    previewPaneMdThumbnail.innerHTML = ''
    if(isFileAnImage(ext)){
        const domain = `${document.location.protocol}//${document.location.host}`
        const thumbnail = document.createElement('img')
        thumbnail.className = 'preview-thumbnail'
        thumbnail.src = `${domain}${routes.LIST_FILES}/${encodedPath}/download`
        thumbnail.alt = name
        previewPaneMdThumbnail.appendChild(thumbnail)
    }
}

function changeSortMode(sortInputChecked) {
    sortMode = sortInputChecked.val()
    setStorageItem(_SORT_MODE, sortMode)
    $('.sort-by-list-item li').removeClass('active')
    sortInputChecked.closest('li').addClass('active')
    $('.sort-by-btn span:first-child').html(sortMode)
    RefreshPageUI(false)
}

function toggleViewTo(value = 'grid') {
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
    sortInputs.on('change', function () {
        const option = $(this)
        changeSortMode(option)
    })

    // disable changing directory view
    // select previous directory view
    // const previousDirView = getStorageItem(_VIEW_MODE, "grid")
    // toggleViewTo(previousDirView)

    directoryFilesContainers.forEach(item => {
        item.addEventListener('animationend', function(){
            item.classList.remove("animate__slideInLeft", "animate__slideOutLeft",
                'animate__slideOutRight', 'animate__slideInRight')
        })
    })
})

const navigateToNewPath = (filePath = '') => {
    APIFilesData = []
    selectedFiles = []
    APIGetFiles(filePath, 0, 20)
}

const navigateToURLHashPath = () => {
    let {filePath = null, filePathDir = null, ignoreReload = false} = documentLocationHashToFileInfo()
    previewFileInPane(filePath)

    const fetchData = APIFilesData.length === 0 || !ignoreReload
    if (!fetchData) return

    navigateToNewPath(filePathDir)
    cancelSelectionMode()
}

const APIGetFiles = (path, page, size) => {
    let {filePath = null, isFile = false} = documentLocationHashToFileInfo()

    const onSuccess = (res) => {
        const {success = false, data = [], meta} = res

        if (success) {
            if (data && data.length > 0) {
                APIFilesData.push(...data)
                RefreshPageUI(true, false)
            }

            const {queryMore = false} = meta
            if (queryMore && queryMore === true) {
                APIGetFiles(path, page + 1, size)
            } else if (isFile) {
                previewFileInPane(filePath)
            } else if (!isFile) {
                RefreshPageUI()
            }
        }
    }

    fetch(`${routes.LIST_FILES}?page=${page}&size=${size}&path=${path}`)
        .then(res => res.json())
        .then(res => onSuccess(res))
}

const animateFilesContainer = (animation) => {
    if('animate__slideInRight'){
        directoryFilesContainers[0].classList.remove('active')
        directoryFilesContainers[0].classList.add("animate__slideOutLeft")
        directoryFilesContainers[1].classList.add('active', animation)
        directoryFilesContainer.innerHTML = ''
        directoryFilesContainer = directoryFilesContainers[1]
    } else {
        directoryFilesContainers[1].classList.remove('active')
        directoryFilesContainers[1].classList.add("animate__slideOutRight")
        directoryFilesContainers[0].classList.add('active', animation)
        directoryFilesContainer.innerHTML = ''
        directoryFilesContainer = directoryFilesContainers[0]
    }
}

window.onhashchange = function (e) {
    e.preventDefault()
    navigateToURLHashPath()
}