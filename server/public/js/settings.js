const passcodeContainer = $("#passcodeContainer")
const maskPasscode = $("#maskPasscode")
const editPasscode = $("#editPasscode")

maskPasscode.on('click', function() {
    const val = $(this).val()
    $(this).val(val === 'on' ? 'off' : 'on')
    $(this).find('img').attr('src', val === 'on' ? 'imgs/eye-no.svg' : 'imgs/eye.svg')
})

editPasscode.on('click', function() {
    $(this).hide()
    passcodeContainer.addClass("active")
})