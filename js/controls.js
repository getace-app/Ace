const CONTROLS_JS_LOG_TAG = 'controls.js'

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

        // disable the power button
        self.addClass('disabled')

        if (self.attr('data-state') === 'on') {
            Server.stopServer({
                onStopped: () => {
                    allControlButtons.addClass('disabled')
                    animateChange_PowerButton('off')
                    ipAddressContainer.fadeOut()
                    Logger.info(CONTROLS_JS_LOG_TAG, "Server turned off!")
                }
            })
        } else {
            Server.startServer({
                onStarted: server => {
                    allControlButtons.removeClass('disabled')
                    animateChange_PowerButton('on')
                    ipAddressContainer.fadeIn()
                    ipAddressLabel.html(server.getServerUrl())
                }
            })
        }
    })

    // TODO: remove this by guiding with some preferences/settings for auto-start
    powerButton.click()

    // open barcode
    barcodeButton.on('click', function(){
        console.log(Server.barcodeUrl())
        openUrl(Server.barcodeUrl(), () => {
            Logger.info(CONTROLS_JS_LOG_TAG, "Opened the barcode webpage")
        })
    })

    // open settings
    settingsButton.on('click', function(){
        console.log(Server.settingsUrl())
        openUrl(Server.settingsUrl(), () => {
            Logger.info(CONTROLS_JS_LOG_TAG, "Opened the settings page")
        })
    })

    // open history
    historyButton.on('click', function(){
        console.log(Server.deviceHistoryUrl())
        openUrl(Server.deviceHistoryUrl(), () => {
            Logger.info(CONTROLS_JS_LOG_TAG, "Opened the history webpage")
        })
    })
}

function animateChange_PowerButton(newState = 'on'){
    const currentState = powerButton.attr('data-state')

    let newPowerButtonIcon = currentState !== 'on' ?
        '../resources/controls/icons8_shutdown_white.svg'
        : '../resources/controls/icons8_shutdown%201.svg';

    powerButton.removeClass(currentState)
    powerButton.addClass(newState)
    powerButton.attr('data-state', newState)

    powerButtonIcon.one("animationend webkitAnimationEnd oAnimationEnd MSAnimationEnd", function () {
        powerButtonIcon.attr('src', newPowerButtonIcon)
    })

    powerButton.removeClass('disabled')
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
