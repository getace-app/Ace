const {indexConfiguration} = require("../config");

// darwin has rounded corner frame on its own, we can remove the custom one
// because it causes some white space
if(indexConfiguration.platform === 'darwin'){
    document.querySelector('body.win-body .frame').style.borderRadius = 'unset'
} else {
    document.querySelector('body').style.background = 'transparent'
}

$(document).ready(function () {
    if (indexConfiguration.showDevTools) {
        const openDevToolButton = $('.windows-control-section #launchDevTools')
        openDevToolButton.show()
        openDevToolButton.on('click', function () {
            // Open the DevTools.
            const focusedWindow = BrowserWindow.getFocusedWindow()
            if (focusedWindow !== undefined && focusedWindow !== null)
                focusedWindow.webContents.openDevTools({mode: 'undocked'})
        })
    }

    $('.windows-control-section #minimize').on('click', function () {
        // Minimize the window
        const focusedWindow = BrowserWindow.getFocusedWindow()
        if (focusedWindow !== undefined && focusedWindow !== null)
            focusedWindow.minimize()
    })

    $('.windows-control-section #close').on('click', function () {
        app.quit()
    })

    $('#ip-address-copy').on('click', function () {
        //TODO: disable button
        const ipAddressLabel = $('#ip-address')
        const address = ipAddressLabel.text()

        function updateTextLabel(text) {
            // set timeout to reset the ipAddressLabel back
            setTimeout(() => {
                //TODO: re-enable button
                ipAddressLabel.text(address)
            }, 3000)

            ipAddressLabel.text(text)
        }

        navigator.clipboard.writeText(address).then(_ => {
            updateTextLabel("Copied!")
        }).catch(() => {
            updateTextLabel("Error copying!")
        });
    })
});
