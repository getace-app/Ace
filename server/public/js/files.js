let APIFilesData = []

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

const RefreshPageUI = (updateBreadCrumb = true) => {
    if(updateBreadCrumb){
        const root = APIFilesData[0]
        buildDirectoryPathBreadCrumbChild(root)
    }

    const APIFilesDataLen = APIFilesData.length
    directoryFilesContainer.innerHTML = ''
    for(let i = 1; i < APIFilesDataLen; i++){
        directoryFilesContainer.appendChild(addFileCard(APIFilesData[i]))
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
    div.className = 'col col-md-3 col-lg-2 file-item-div'

    const a = document.createElement("a")
    a.href = `#${encodedPath}`
    a.className = 'file-item card border-0'

    const icon = document.createElement("img")
    icon.className = 'file-icon'
    icon.src = 'imgs/folder-icon.svg'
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

const buildDirectoryPathBreadCrumbChild = (root) => {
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
        i.className = 'fa-solid fa-chevron-right ml-2 mr-2'
        span.appendChild(i)
        return span
    }

    const breadCrumbPaths = root.breadcrumb
    const pathKeys = Object.keys(breadCrumbPaths)
    const pathKeysLen = pathKeys.length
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
    }
}

const navigateToNewPath = (filePath = '') => {
    APIFilesData = []
    console.log(filePath)
    APIGetFiles(filePath, 0, 20)
}

const navigateToURLHashPath = () => {
    const urlHash = document.location.hash
    const filePath = urlHash.replace("#", "")
    navigateToNewPath(filePath)
}

$('document').ready(function () {
    navigateToURLHashPath()
})

window.onhashchange = navigateToURLHashPath