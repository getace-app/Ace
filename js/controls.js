// Import configuration
const config = require("../config");

// Import the Server class
const {Server} = require("../server");

// jquery
const $ = require('jquery')

// logger
const {Logger} = require("../utils/Logger");
const {InternetProtocolUtils} = require("../utils/InternetProtocolUtils");
const {openUrl} = require("../utils/General");
const LOG_TAG = 'controls.js'

const allControlButtons = $('.controls button.btn.dependent')
const powerButton = $('#power')
const powerButtonIcon = $('#power img:first-child')
const barcodeButton = $('#barcode')
const settingsButton = $('#settings')
const historyButton = $('#history')

// info section
const ipAddressContainer = $('.wifi-info.ip-address')
const ipAddressLabel = $('p#ip-address')

function setControlsListeners() {
    // control the server state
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
                    allControlButtons.addClass('disabled')
                    ipAddressContainer.fadeOut()
                    Logger.info(LOG_TAG, "Server turned off!")
                }
            })
        } else {
            Server.startServer({
                completed: server => {
                    allControlButtons.removeClass('disabled')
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

    // TODO: remove this
    powerButton.click()

    // open barcode
    barcodeButton.on('click', function(){
        console.log(Server.barcodeUrl())
        openUrl(Server.barcodeUrl(), () => {
            Logger.info(LOG_TAG, "Opened the barcode webpage")
        })
    })

    // open settings
    settingsButton.on('click', function(){
        console.log(Server.settingsUrl())
        openUrl(Server.settingsUrl(), () => {
            Logger.info(LOG_TAG, "Opened the settings page")
        })
    })

    // open history
    historyButton.on('click', function(){
        console.log(Server.deviceHistoryUrl())
        openUrl(Server.deviceHistoryUrl(), () => {
            Logger.info(LOG_TAG, "Opened the history webpage")
        })
    })
}

function loadWifiName() {
    const ipAddressLabel = $('p#wifi-name')
    InternetProtocolUtils.wifiName()
        .then(name => ipAddressLabel.text(name))
}


$('document').ready(function () {
    // set the control button listeners
    setControlsListeners()

    // set the currently connected Wi-Fi name
    loadWifiName()
})
