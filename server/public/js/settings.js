const passcodeContainer = $("#passcodeContainer")
const maskPasscode = $("#maskPasscode")
const editPasscodeBtn = $("#editPasscodeBtn")
const savePasscodeBtn = $("#savePasscodeBtn")
const passwordHidden = $('.passcode-hidden')
const passcodeInput = $('#passcodeInput')
const showHiddenFilesInput = $('#showHiddenFiles')

const selectedNetworkAdapter = document.querySelector('#selectedNetworkAdapter span')
const defaultAccessDirectorySpan = $('#defaultAccessDirectory span')
const turnOnJoinByQRCodeInput = $('#turnOnJoinByQRCode')
const defaultDirectoryInput = $('#defaultDirectory')

// functions
const networkAdapterItemsClickListener = async function () {
    const selectedItem = $(this).text()
    selectedNetworkAdapter.textContent = selectedItem
    await updateDefaultAdapter(selectedItem)
}

function changePasswordVisibility(val) {
    if (val === 'on') {
        passwordHidden.hide()
        passcodeInput.show()
    } else {
        passwordHidden.show()
        passcodeInput.hide()
    }

    maskPasscode.val(val === 'on' ? 'off' : 'on')
    maskPasscode.find('img').attr('src', val === 'on' ? 'imgs/eye-no.svg' : 'imgs/eye.svg')
}

async function updatePasscode(passcode) {
    const jsonBody = JSON.stringify({
        passcode
    })

    return await fetch(routes.PASSCODE, {
        method: 'POST', headers: {
            'Content-Type': 'application/json'
        }, body: jsonBody
    })
}

async function updateDefaultAdapter(name) {
    const jsonBody = JSON.stringify({
        name
    })

    return await fetch(routes.DEF_NETWORK_ADAPTER, {
        method: 'POST', headers: {
            'Content-Type': 'application/json'
        }, body: jsonBody
    })
}

async function populateNetworkAdapters({defaultAdapter, adapters}) {
    const networkAdapterSelector = document.getElementById('networkAdapterSelector')

    let selectedAdapter = '-'
    adapters.forEach(item => {
        const listItem = document.createElement('li')
        const a = document.createElement('a')
        a.className = 'dropdown-item'
        a.href = '#'
        a.innerText = item
        a.addEventListener('click', networkAdapterItemsClickListener)
        listItem.appendChild(a)
        networkAdapterSelector.appendChild(listItem)

        if (item === defaultAdapter) selectedAdapter = item
    })

    selectedNetworkAdapter.textContent = selectedAdapter
}

async function populateOtherSettings({joinByQR, defaultDirectory, showHiddenFiles}){
    defaultAccessDirectorySpan.text(defaultDirectory)
    turnOnJoinByQRCodeInput.attr('checked', joinByQR)
    showHiddenFilesInput.attr('checked', showHiddenFiles)
}

function updateOtherSettings(){
    const jsonBody = JSON.stringify({
        joinByQR : turnOnJoinByQRCodeInput[0].checked,
        showHiddenFiles : showHiddenFilesInput[0].checked
    })

    fetch(routes.OTHER_SETTINGS, {
        method: 'POST', headers: {
            'Content-Type': 'application/json'
        }, body: jsonBody
    }).then(res => res.json())
        .then(res => populateOtherSettings(res))
}

// element listeners
maskPasscode.on('click', function () {
    const val = $(this).val()
    changePasswordVisibility(val);
})

editPasscodeBtn.on('click', function () {
    $(this).hide()
    passcodeContainer.addClass("active")
    savePasscodeBtn.show()

    changePasswordVisibility('on')
    passcodeInput.focus()
    passcodeInput.attr('contenteditable', true)
})

savePasscodeBtn.on('click', async function () {
    const value = passcodeInput.text().trim()
    if (value.length !== 4) {
        return
    }

    const res = await updatePasscode(value)
    if (res.status === 202) {
        $(this).hide()
        passcodeContainer.removeClass("active")
        editPasscodeBtn.show()

        passwordHidden.show()
        passcodeInput.hide()
        passcodeInput.removeAttr('contenteditable')

        changePasswordVisibility('off')
    }
})

passcodeInput.on('keydown paste', function (event) {
    const value = $(this).text().trim()
    const keyCode = event.keyCode

    if (value.length >= 4 && ![8, 37, 38, 39, 40, 46].includes(keyCode)) {
        event.preventDefault()
    }

    if (keyCode === 13) {
        event.preventDefault()
        savePasscodeBtn.click()
    }
});

defaultDirectoryInput.on('change', updateOtherSettings)
turnOnJoinByQRCodeInput.on('change', updateOtherSettings)
showHiddenFilesInput.on('change', updateOtherSettings)


// document ready
$('document').ready(function () {
    fetch(routes.PASSCODE).then(async res => {
        if (res.status !== 200) return

        const passcode = await res.text()
        if (passcode !== '') {
            passcodeInput.text(passcode)
        }
    })
    fetch(routes.NETWORK_ADAPTERS)
        .then(res => res.json())
        .then(res => populateNetworkAdapters(res))

    fetch(routes.OTHER_SETTINGS)
        .then(res => res.json())
        .then(res => populateOtherSettings(res))
})