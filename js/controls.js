// jquery
const $ = require('jquery')

$('document').ready(function () {
    const powerButton = $('#power')
    const powerButtonIcon = $('#power img:first-child')

    powerButton.on('click', function() {
        const self = $(this)
        const currentState = self.attr('data-state')

        let newState = 'on'
        let newPowerButtonIcon = '../resources/controls/icons8_shutdown_white.svg'

        if(currentState === 'on'){
            newPowerButtonIcon = '../resources/controls/icons8_shutdown%201.svg'
            newState = 'off'
        }

        self.removeClass(currentState)
        self.addClass(newState)
        self.attr('data-state', newState)

        powerButtonIcon.one("animationend webkitAnimationEnd oAnimationEnd MSAnimationEnd", function(){
            powerButtonIcon.attr('src', newPowerButtonIcon)
        })
    })
})