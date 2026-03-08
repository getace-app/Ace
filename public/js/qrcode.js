$('document').ready(function () {
    const protocol = document.location.protocol
    const currentHost = document.location.host
    new QRCode("joinQRCode", {
        text: `${protocol}//${currentHost}`,
        width: 180,
        height: 180,
        colorDark : "#000000",
        colorLight : "#ffffff",
        correctLevel : QRCode.CorrectLevel.H
    });
})