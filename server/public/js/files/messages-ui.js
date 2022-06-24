const toggleMessageContainer = (show = false) => {
    const currentDisplayState = directoryFilesMessageContainer.style.display
    if(currentDisplayState && !show) {
        directoryFilesMessageContainer.innerHTML = ''
        directoryFilesMessageContainer.style.display = 'none'
    } else {
        directoryFilesMessageContainer.style.display = 'flex'
    }
}
const showEmptyFolderMessage = () => {
    const messageP = document.createElement("p")
    messageP.className = 'nothing-here'
    messageP.textContent = "Oops! Nothing is here."
    toggleMessageContainer(true)
    directoryFilesMessageContainer.appendChild(messageP)
}

const showEmptySearchMessage = () => {
    const messageP1 = document.createElement("p")
    messageP1.className = 'nothing-here'
    messageP1.textContent = "Sorry, we could not find something that looks like that."

    const messageP2 = document.createElement("p")
    messageP2.className = 'nothing-here fw-bold'
    messageP2.textContent = "Try another Search!"

    const img = document.createElement('img')
    img.className = 'search-blue-icon'
    img.alt = messageP2.textContent
    img.src = '/imgs/search-blue-bg.svg'

    toggleMessageContainer(true)
    directoryFilesMessageContainer.appendChild(img)
    directoryFilesMessageContainer.appendChild(messageP1)
    directoryFilesMessageContainer.appendChild(messageP2)
}