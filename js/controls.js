const CONTROLS_JS_LOG_TAG = 'controls.js'

const allControlButtons = $('.controls button.btn.dependent')
const powerButton = $('#power')
const powerButtonIcon = $('#power img:first-child')
const qrcodeButton = $('#qrcode')
const settingsButton = $('#settings')
const historyButton = $('#history')

// info section
const ipAddressContainer = $('.wifi-info.ip-address')
const ipAddressLabel = $('p#ip-address')

function startServer(onStarted) {
    changeWifiTitle("Initializing...")
    Server.startServer({
        onStarted
    })
}

function stopServer(onStopped) {
    changeWifiTitle("Turning off...")
    Server.stopServer({
        onStopped
    })
}

function setControlsListeners() {
    // control the server state
    powerButton.on('click', function () {
        const self = $(this)

        // disable the power button
        self.addClass('disabled')

        if (self.attr('data-state') === 'on') {
            stopServer(() => {
                allControlButtons.addClass('disabled')
                animateChange_PowerButton('off')
                ipAddressContainer.fadeOut()
                Logger.info(CONTROLS_JS_LOG_TAG, "Server turned off!")

                loadWifiName()
            })
        } else {
            startServer(server => {
                allControlButtons.removeClass('disabled')
                animateChange_PowerButton('on')
                ipAddressContainer.fadeIn()
                ipAddressLabel.html(server.getServerUrl())

                loadWifiName()
            })
        }
    })

    // TODO: remove this by guiding with some preferences/settings for auto-start
    powerButton.click()

    // open qrcode
    qrcodeButton.on('click', function () {
        console.log(Server.qrcodeUrl())
        openUrl(Server.qrcodeUrl(), () => {
            Logger.info(CONTROLS_JS_LOG_TAG, "Opened the qrcode webpage")
        })
    })

    // open settings
    settingsButton.on('click', function () {
        console.log(Server.settingsUrl())
        openUrl(Server.settingsUrl(), () => {
            Logger.info(CONTROLS_JS_LOG_TAG, "Opened the settings page")
        })
    })

    // open history
    historyButton.on('click', function () {
        console.log(Server.deviceHistoryUrl())
        openUrl(Server.deviceHistoryUrl(), () => {
            Logger.info(CONTROLS_JS_LOG_TAG, "Opened the history webpage")
        })
    })
}

function animateChange_PowerButton(newState = 'on') {
    const currentState = powerButton.attr('data-state')

    let newPowerButtonIcon = currentState !== 'on' ?
        'resources/controls/power_on.svg'
        : 'resources/controls/power_off.svg';

    powerButton.removeClass(currentState)
    powerButton.addClass(newState)
    powerButton.attr('data-state', newState)

    powerButtonIcon.one("animationend webkitAnimationEnd oAnimationEnd MSAnimationEnd", function () {
        powerButtonIcon.attr('src', newPowerButtonIcon)
    })

    powerButton.removeClass('disabled')
}

function changeWifiTitle(message) {
    $('p#wifi-name').text(message)
}

function loadWifiName() {
    InternetProtocolUtils.wifiName()
        .then(name => changeWifiTitle(name))
        .catch((e) => {
            Logger.error(CONTROLS_JS_LOG_TAG, e)
            changeWifiTitle("Home")
        })
}

$('document').ready(function () {
    // set the control button listeners
    setControlsListeners()

    // check for pending restart request
    // setInterval(() => {
        // fetch(`${Server.getServerUrl()}/api/PendingRestart`)
        //     .then(res => res.text())
        //     .then(res => {
                // TODO: do pending restart
                // try {
                //     if (Boolean(res)) {
                //         stopServer(() =>
                //             startServer(server => {
                //                 ipAddressLabel.html(server.getServerUrl())
                //             }))
                //     }
                // } catch (ignored) {
                // }
            // })
    // }, 2500)
})
