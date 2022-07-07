const { minimize, showDevTools, quit, openHelpSection, closeHelpSection } = app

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
    $('#ip-address-copy').on('click', () => onCopyAddressClicked())
    $('#howItWorks, #howItWorks img, #howItWorksIcon, #howItWorksIcon img').on('click', () => openHelpSection())
    $('#closeHelp').on('click', () => closeHelpSection())

    setTimeout(() => {
        const element = $('#howItWorks')
        element.addClass('animate__animated animate__slideOutLeft')
        element.on('animationend', () => {
            element.hide()
            $('#howItWorksIcon').css('display', 'flex')
            $('.custom-title-bar')
                .css('padding-top', '10px')
                .css('padding-bottom', '7px')
        });
    }, 5000)
});
