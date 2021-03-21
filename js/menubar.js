const $ = require('jquery')
const Utils = new (require("../js/utils"))();
const mainWindow = require('electron-main-window').getMainWindow();

const ipAddressSpan = $('#ipAddress')
const copyIcon = $('#copyIcon')
const copyCompletedIcon = $('#copyCompletedIcon')
const refreshIpAddess = $('#refreshIpAddress')

$(document).ready(function () {
    ipAddressSpan.html(Utils.getLocalIp)

    $('#ipAddress, #copyIpAddress').on('click', function () {
        copyTextToClipboard(ipAddressSpan.html())
        copyIcon.hide()
        copyCompletedIcon.fadeIn()
        setTimeout(() => {
            copyCompletedIcon.hide()
            copyIcon.fadeIn()
        }, 3000)
    })

    refreshIpAddess.on('click', function(){
        ipAddressSpan.html(Utils.getLocalIp)
        $(this).find('img').addClass('animate__animated animate__rotateIn')
        setTimeout(() => {
            $(this).find('img').removeClass('animate__animated animate__rotateIn')
        }, 1000)
    })

    $('.container').on('click', function(){
        if(mainWindow.isMinimized)
            mainWindow.focus()
        mainWindow.hide()
        mainWindow.show()
    })
});

function fallbackCopyTextToClipboard(text) {
    var textArea = document.createElement("textarea");
    textArea.value = text;

    // Avoid scrolling to bottom
    textArea.style.top = "0";
    textArea.style.left = "0";
    textArea.style.position = "fixed";

    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
        document.execCommand('copy');
    } catch (err) {
        console.error('Fallback: Oops, unable to copy', err);
    }

    document.body.removeChild(textArea);
}

function copyTextToClipboard(text) {
    if (!navigator.clipboard) {
        fallbackCopyTextToClipboard(text);
        return;
    }
    navigator.clipboard.writeText(text)
}
