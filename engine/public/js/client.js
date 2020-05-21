const fileList = document.getElementById("fileList");
const noFiles = document.getElementById("no-files")

// search keyword
var searchKeyword = ''
var wasFiltered = false

// Create the file list item
const createListItem = (key, file) => {
    const medium = file.medium === 1 ? 'Sent' : 'Received'
    const id = parseInt(key)
    const date = new Date(id)
    const formattedDate = moment(date).format("ddd, MMM Do YYYY, h:mm:ssA")

    const li = document.createElement('li')
    li.setAttribute("key", key)
    li.innerHTML = `<li class="list-group-item file-list-item" key='${id}'>
                        <div class="row">
                            <div class="col-sm-12 col-md checkdiv">
                                <label class="checkbox-label">
                                    <input type="checkbox" class='checkFile mt-2 fileId' value='${id}' id='${id}'>
                                    <span class="checkbox-custom rectangular"></span>
                                </label>
                                <div class="ml-2" for='${id}'>${file.name}</div>
                            </div>
                            <div class="col-sm-4 col-md ${medium}" id='fileMedium'>
                                ${medium} File
                            </div>
                            <div class="col-sm-12 col-md" id="fileTime">
                                ${formattedDate}
                            </div>
                            <div class="col-sm-12 col-md actions pr-3 d-none d-md-block">
                                <img id="deleteFile" src="delete.svg" onclick="removeFile(${id})">
                                <img id="downloadFile" src="download.svg" onclick="downloadFile(${id})">
                            </div>
                            <div class="col-sm-12 col-md actions sm d-md-none d-lg-none pr-3">
                                <img id="downloadFile" src="download.svg" onclick="downloadFile(${id})">
                                <img id="deleteFile" src="delete.svg" onclick="removeFile(${id})">
                            </div>
                        </div>
                    </li>`
    return li
}

// populate the file list
const populateFileList = (showLoader = false) => {
    
    _get("getData", { key: DATA }, function (data) {
        const fetchData = JSON.parse(data)

        // destructure the data received
        const files = {
            ...fetchData['files']
        }

        // sort the key in DESC
        const keys = Object.keys(files).sort().reverse()
        
        const filesKey = keys.filter(key => {
            return JSON.stringify(files[key]).toLowerCase().includes(searchKeyword.toLowerCase()) || searchKeyword === ''
        })

        wasFiltered = searchKeyword !== ''

        if(filesKey.length === 0 || wasFiltered){
            fileList.innerHTML = ''
            wasFiltered = false
        } 

        // update the empty files message appearance
        noFiles.style.display = filesKey.length === 0 ? "block" : "none"

        
        // populate the list
        filesKey.map(key => {
            var exists = false
            // Avoid adding duplicate files
            const allFilesId = $('.file-list-item')

            allFilesId.map(i => {
                const _key = allFilesId[i].getAttribute('key')

                if(!exists) exists = _key === key

                if(!filesKey.join(' ').includes(_key)) {
                    fileList.removeChild(allFilesId[i])
                }
            })

            // add the file to list only if it doesn't already exist
            if(!exists) {
                fileList.append(createListItem(key, files[key]))
                sortList()
            }
        })
    }, showLoader && "loader")
}

// sort the
const sortList = () => {
    $("#fileList li")
        .sort((a, b) => ($(b).attr('key')) > ($(a).attr('key')) ? 1 : -1)
        .appendTo('#fileList');
}

const startSubscriber = () => {
    
    // populate the list and show the loader
    populateFileList(true)
    
    subscribe(() => {
        // for info
        _get("getData", { key: CONNECTION_ID, all : true }, function (data) {
            //console.log(data)
        })

        // populate without showing the loader
        populateFileList()
    })

    // test case end subscription after 5seconds
    /*setTimeout(function() {
        unsubscribe()
    }, 5000)*/
}

document.addEventListener('DOMContentLoaded', function () {
    // start the client server
    startSubscriber();

    // initiate the search input
    searchKeyword = $('#searchFile').val()
    $('#searchFile').keyup(function() {
        searchKeyword = this.value.trim()
    })
});