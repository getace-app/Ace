$(document).ready(function () {
    $('.windows-control-section #minimize').on('click', function(){
        const allWindows = BrowserWindow.getAllWindows()
        for(let i = 0; i < allWindows.length; i++){
            allWindows[i].minimize()
        }
    })

    $('.windows-control-section #close').on('click', function(){
        app.quit()
    })
});
