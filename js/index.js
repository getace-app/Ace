const {indexConfiguration} = require("../config");
$(document).ready(function () {
    if(indexConfiguration.showDevTools) {
        const openDevToolButton = $('.windows-control-section #launchDevTools')
        openDevToolButton.show()
        openDevToolButton.on('click', function () {
            // Open the DevTools.
            const focusedWindow = BrowserWindow.getFocusedWindow()
            if (focusedWindow !== undefined && focusedWindow !== null)
                focusedWindow.webContents.openDevTools({mode: 'undocked'})
        })
    }

    $('.windows-control-section #minimize').on('click', function(){
        // Minimize the window
        const focusedWindow = BrowserWindow.getFocusedWindow()
        if (focusedWindow !== undefined && focusedWindow !== null)
            focusedWindow.minimize()
    })

    $('.windows-control-section #close').on('click', function(){
        app.quit()
    })
});
