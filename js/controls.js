// Import configuration
const config = require("../config");

// Import the Server class
const {Server} = require("../server");

// Open url dependency
const opn = require("opn");

// jquery
const $ = require('jquery')

// logger
const {Logger} = require("../utils/Logger");
const {InternetProtocolUtils} = require("../utils/InternetProtocolUtils");
const LOG_TAG = 'controls.js'

function loadWifiName() {
    const ipAddressLabel = $('p#wifi-name')
    InternetProtocolUtils.wifiName()
        .then(name => ipAddressLabel.text(name))
}

$('document').ready(function () {
    const powerButton = $('#power')
    const powerButtonIcon = $('#power img:first-child')

    // info section
    const ipAddressContainer = $('.wifi-info.ip-address')
    const ipAddressLabel = $('p#ip-address')

    powerButton.on('click', function () {
        const self = $(this)
        const currentState = self.attr('data-state')

        let newState = 'on'
        let newPowerButtonIcon = '../resources/controls/icons8_shutdown_white.svg'

        if (currentState === 'on') {
            newPowerButtonIcon = '../resources/controls/icons8_shutdown%201.svg'
            newState = 'off'
            Server.stopServer({
                completed: instance => {
                    ipAddressContainer.fadeOut()
                    Logger.info(LOG_TAG, "Server turned off!")
                }
            })
        } else {
            Server.startServer({
                completed: server => {
                    ipAddressContainer.fadeIn()
                    ipAddressLabel.html(server.getServerUrl())
                }
            })
        }

        self.removeClass(currentState)
        self.addClass(newState)
        self.attr('data-state', newState)

        powerButtonIcon.one("animationend webkitAnimationEnd oAnimationEnd MSAnimationEnd", function () {
            powerButtonIcon.attr('src', newPowerButtonIcon)
        })
    })

    loadWifiName()
})