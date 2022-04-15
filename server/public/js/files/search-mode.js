const initSearchInputField = () => {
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

        const visibleItems = $('.file-item-div:visible').length
        directoryFilesMessageContainer.innerHTML = ''
        if(visibleItems === 0) showEmptySearchMessage()
    });
}