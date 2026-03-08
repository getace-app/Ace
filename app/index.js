const {minimize, showDevTools, quit, openHelpSection, closeHelpSection, version} = app

// darwin has rounded corner frame on its own, we can remove the custom one
// because it causes some white space
if (config.platform === 'darwin') {
    document.querySelector('body.win-body .frame').style.borderRadius = 'unset'
} else {
    document.querySelector('body').style.background = 'transparent'
}

const copyIpButton = $('#ip-address-copy')

function onCopyAddressClicked() {
    copyIpButton.off()
    const address = ipAddressLabel.text()

    navigator.clipboard.writeText(address).then(_ => {
        updateTextLabel("Copied!")
    }).catch(() => {
        updateTextLabel("Error copying, try again!")
    });
}

function updateTextLabel(text) {
    const address = ipAddressLabel.text()

    // set timeout to reset the ipAddressLabel back to address
    setTimeout(() => {
        copyIpButton.on('click', onCopyAddressClicked)
        ipAddressLabel.text(address)
    }, 3000)

    ipAddressLabel.text(text)
}

$(document).ready(function () {
    if (config.showDevTools) {
        const openDevToolButton = $('.windows-control-section #launchDevTools')
        openDevToolButton.show()
        openDevToolButton.on('click', () => showDevTools())
    }

    // click listeners
    $('#closeHelp').on('click', () => closeHelpSection())
    copyIpButton.on('click', () => onCopyAddressClicked())
    $('.windows-control-section #close').on('click', () => quit())
    $('.windows-control-section #minimize').on('click', () => minimize())
    $('#howItWorks, #howItWorks img, #howItWorksIcon, #howItWorksIcon img')
        .on('click', () => openHelpSection())

    // set app current version
    $('#currentVersion').text(`build ${version}`)

    // hide help text after some seconds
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
    }, 10000)
});
