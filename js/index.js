const { minimize, showDevTools, quit } = app

// darwin has rounded corner frame on its own, we can remove the custom one
// because it causes some white space
if(config.platform === 'darwin'){
    document.querySelector('body.win-body .frame').style.borderRadius = 'unset'
} else {
    document.querySelector('body').style.background = 'transparent'
}

function onCopyAddressClicked(){
    const thisComponent = $(this)
    thisComponent.off()
    const ipAddressLabel = $('#ip-address')
    const address = ipAddressLabel.text()

    function updateTextLabel(text) {
        // set timeout to reset the ipAddressLabel back
        setTimeout(() => {
            thisComponent.on('click', onCopyAddressClicked)
            ipAddressLabel.text(address)
        }, 3000)

        ipAddressLabel.text(text)
    }

    navigator.clipboard.writeText(address).then(_ => {
        updateTextLabel("Copied!")
    }).catch(() => {
        updateTextLabel("Error copying!")
    });
}

$(document).ready(function () {
    if (config.showDevTools) {
        const openDevToolButton = $('.windows-control-section #launchDevTools')
        openDevToolButton.show()
        openDevToolButton.on('click', () => showDevTools())
    }

    $('.windows-control-section #minimize').on('click', () => minimize())
    $('.windows-control-section #close').on('click',() => quit())
    $('#ip-address-copy').on('click', onCopyAddressClicked)
});
