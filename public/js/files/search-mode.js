// implementation for search mode
let smSearchStateActive = false
let winWidth = window.innerWidth

const filterFileItems = (keyword = '') => {
    keyword = keyword.toLowerCase()
    $('.file-item-div').each(function() {
        const fileItem = $(this)
        const fileName = fileItem.find('.file-item .name').text()
        if(fileName && !fileName.toLowerCase().includes(keyword)){
            fileItem.css('display', 'none')
        } else {
            fileItem.css('display', 'initial')
        }
    })
}

const initSearchInputField = () => {
    searchInputField.on("keyup", function(){
        const searchValue = $(this).val()
        filterFileItems(searchValue)

        const visibleItems = $('.file-item-div:visible').length
        toggleMessageContainer()
        if(visibleItems === 0) showEmptySearchMessage()
    });
}

smSearch.on('click', function(){
    $('.in-search-mode').addClass('active')
        .removeClass('animate__animated')
        .removeClass('animate__fadeIn')
    $('.in-search-mode-inverse').addClass('active')
    searchPlaceholderIcon
        .removeClass('animate__faster')
        .removeClass('animate__slideInLeft')
        .removeClass('animate__fadeOut')
        .removeClass('animate__slideInRight')
        .addClass('animate__slideInRight')
    searchInputField.removeClass('animate__fadeIn')
        .removeClass('animate__fadeOut')
    searchInputField.addClass('animate__fadeIn')
    searchInputField.focus()
    initSearchInputField()
    searchInputField.val('')
    smSearchStateActive = true
})

smSearchClose.on('click', function (){
    searchPlaceholderIcon
        .removeClass('animate__slideInRight')
        .removeClass('animate__fadeOut')
        .removeClass('animate__faster')
        .addClass('animate__fadeOut')
        .addClass('animate__faster')
    searchInputField.removeClass('animate__fadeIn')
        .removeClass('animate__fadeOut')
    searchInputField.addClass('animate__fadeOut')
    $('.in-search-mode').removeClass('active')
        .addClass('animate__animated')
        .addClass('animate__fadeIn')
    $('.in-search-mode-inverse').removeClass('active')
    smSearchStateActive = false
    filterFileItems()
})

window.addEventListener('resize', function (){
    if(smSearchStateActive && window.innerWidth !== winWidth){
        smSearchClose.click()
        winWidth = window.innerWidth
    }
});