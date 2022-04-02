let APIFilesData = []
let sortMode = null

const APIGetFiles = (path, page, size) => {
    const requestOptions = {
        method: 'GET',
        redirect: 'follow'
    };

    const onSuccess = (res) => {
        console.log(res)
        const {success=false, data=[], meta} = res

        if(success) {
            if (data && data.length > 0) {
                APIFilesData.push(...data)
                RefreshPageUI()
            }

            const {queryMore = false} = meta
            if(queryMore && queryMore === true){
                APIGetFiles(path, page+1, size)
            }
        }
    }

    fetch(`/api/ListFiles?page=${page}&size=${size}&path=${path}`, requestOptions)
        .then(res => res.json())
        .then(res => onSuccess(res))
}

// elements
const directoryPathBreadCrumb = document.getElementById("directory-path-breadcrumb")
const directoryFilesContainer = document.getElementById("directory-view-files-container")
const cdBackNavigation = document.querySelectorAll("a.cd-back")

const searchInputField = document.getElementById("search-input")
const sortInputs = $("input[name=sortMode]")
const sortInputChecked = $("input[name=sortMode]:checked")
const previewPaneMdName = document.querySelector("#preview-pane-md .name")
const previewPaneMdCreatedOn = document.querySelector("#preview-pane-md span#created-on")
const previewPaneMdModifiedOn = document.querySelector("#preview-pane-md span#modified-on")
const previewPaneMdNoOfItems = document.querySelector("#preview-pane-md .no-of-items")
const previewPaneMdDownloadButton = document.querySelector("#preview-pane-md .downloadFolderAsZip")

const RefreshPageUI = (updateBreadCrumb = true) => {
    if(updateBreadCrumb){
        const root = APIFilesData[0]
        buildDirectoryPathBreadCrumbChild(root)
            .catch(e => console.log(e))
        updatePreviewPane(root)
            .catch(e => console.log(e))
    }

    const APIFilesDataLen = APIFilesData.length
    const sortedAPIFilesData = sortFilesBy(APIFilesData.slice(1, APIFilesDataLen), sortMode)
    directoryFilesContainer.innerHTML = ''
    for(let i = 0; i < sortedAPIFilesData.length; i++){
        directoryFilesContainer.appendChild(addFileCard(sortedAPIFilesData[i]))
    }
}

const truncateFileName = (name) => {
    if(!name) return name

    if(name.length > 15){
        return `${name.substring(0, 15)}...`
    }
    return name
}

const addFileCard = (file) => {
    const encodedPath = file?.absolutePath?.encoded
    const div = document.createElement("div")
    div.className = 'col file-item-div'

    const a = document.createElement("a")
    a.href = `#${encodedPath}`
    a.className = 'file-item card border-0'

    const icon = document.createElement("img")
    icon.className = 'file-icon'
    icon.src = getFileIcon(file)
    icon.alt = file?.name
    a.appendChild(icon)

    const name = document.createElement("p")
    name.className = 'name'
    name.innerText = truncateFileName(file?.name)
    a.appendChild(name)

    const info = document.createElement("p")
    info.className = 'info'
    if(file?.isDir){
        info.innerText = `${file?.fileCounts} items`
    } else {
        info.innerText = file?.sizeText
    }

    a.appendChild(info)
    div.appendChild(a)
    return div
}

const buildDirectoryPathBreadCrumbChild = async (root) => {
    function buildDirectoryPathBreadCrumbChild_buildChild(name, encodedPath){
        const span = document.createElement("span")
        const a = document.createElement("a")
        a.href = `#${encodedPath}`
        a.text = truncateFileName(name)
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
    const truncFileName = truncateFileName(fileName)
    previewPaneMdName.textContent = fileName
    previewPaneMdCreatedOn.textContent = toFileTime(file?.birthtimeMs)
    previewPaneMdModifiedOn.textContent = toFileTime(file?.mtimeMs)

    if(file?.isDir) {
        searchInputField.setAttribute('placeholder', `Search ${truncFileName}`)
        const fileCounts = file?.fileCounts ? file?.fileCounts : 0
        previewPaneMdNoOfItems.textContent = `${fileCounts} items`
        previewPaneMdDownloadButton.style.display = 'none'
    } else {
        let ext = file?.ext ? `${file?.ext} | ` : ''
        ext = ext.replace(".", "").toUpperCase()
        const sizeText = file?.sizeText ? file?.sizeText : ''
        previewPaneMdNoOfItems.textContent = `${ext}${sizeText}`
        previewPaneMdDownloadButton.style.display = 'block'
        previewPaneMdDownloadButton.textContent = `Download ${truncFileName}`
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

const navigateToNewPath = (filePath = '') => {
    APIFilesData = []
    APIGetFiles(filePath, 0, 20)
}

const navigateToURLHashPath = () => {
    const urlHash = document.location.hash
    const filePath = urlHash.replace("#", "")

    const clickedFile = APIFilesData.filter(file => file.absolutePath
        && file.absolutePath.encoded && file.absolutePath.encoded === filePath)
    if(clickedFile && clickedFile.length > 0 && !clickedFile[0]?.isDir){
        console.log(clickedFile)
        updatePreviewPane(clickedFile[0])
            .catch(e => console.log(e))
        return
    }
    navigateToNewPath(filePath)
}

$('document').ready(function () {
    navigateToURLHashPath()

    searchInputField.addEventListener("keyup", event => {
        if (event.isComposing || event.keyCode === 229) {
            return;
        }

        let searchValue = searchInputField.value
        searchValue = searchValue.toLowerCase()
        $('.file-item-div').each(function() {
            const fileItem = $(this)
            const fileName = fileItem.find('.file-item .name').text()
            if(fileName && !fileName.toLowerCase().includes(searchValue)){
                fileItem.css('display', 'none')
            } else {
                fileItem.css('display', 'initial')
            }
        })
    });

    const previousSortMode = getStorageItem(_SORT_MODE, "Name")
    changeSortMode($(`.sort-by-list-item li input[value=${previousSortMode}]`))
    sortInputs.on('change', function(){
        const option = $(this)
        changeSortMode(option)
    })
})

function changeSortMode(sortInputChecked){
    sortMode = sortInputChecked.val()
    setStorageItem(_SORT_MODE, sortMode)
    $('.sort-by-list-item li').removeClass('active')
    sortInputChecked.closest('li').addClass('active')
    $('.sort-by-btn span:first-child').html(sortMode)
    RefreshPageUI(false)
}

window.onhashchange = navigateToURLHashPath