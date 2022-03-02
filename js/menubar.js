// const $ = require('jquery')
// const Utils = new (require("../js/utils"))();
// const { app, BrowserWindow } = require("electron").remote;
// const createWindow = require('../MainWindow');
//
// const ipAddressSpan = $('#ipAddress')
// const copyIcon = $('#copyIcon')
// const copyIpAddressBtn = $('#copyIpAddress')
// const copyCompletedIcon = $('#copyCompletedIcon')
// const refreshIpAddess = $('#refreshIpAddress')
//
// const localIp = () => {
//     copyIpAddressBtn.hide()
//     let ip = Utils.getLocalIp()
//
//     if(ip && ip.includes('.')){
//         copyIpAddressBtn.show()
//         return ip
//     } else return 'At Home'
// }
//
// $(document).ready(function () {
//     ipAddressSpan.html(localIp)
//
//     $('#ipAddress, #copyIpAddress').on('click', function () {
//         copyTextToClipboard(ipAddressSpan.html())
//         copyIcon.hide()
//         copyCompletedIcon.fadeIn()
//         setTimeout(() => {
//             copyCompletedIcon.hide()
//             copyIcon.fadeIn()
//         }, 3000)
//     })
//
//     refreshIpAddess.on('click', function(){
//         ipAddressSpan.html(localIp)
//         $(this).find('img').addClass('animate__animated animate__rotateIn')
//         setTimeout(() => {
//             $(this).find('img').removeClass('animate__animated animate__rotateIn')
//         }, 1000)
//     })
//
//     $('#maximize').on('click', function(){
//         const allWindows = BrowserWindow.getAllWindows()
//         if(allWindows.length > 1){
//             for(let i = 0; i < allWindows.length; i++){
//                 allWindows[i].show()
//             }
//         } else {
//             createWindow(BrowserWindow)
//         }
//     })
//
//     $('#minimize').on('click', function(){
//         const allWindows = BrowserWindow.getAllWindows()
//         for(let i = 0; i < allWindows.length; i++){
//             allWindows[i].minimize()
//         }
//     })
//
//     $('#close').on('click', function(){
//         app.quit()
//     })
//
//     setInterval(function(){
//         ipAddressSpan.html(localIp)
//     }, 15000)
// });
//
// function fallbackCopyTextToClipboard(text) {
//     var textArea = document.createElement("textarea");
//     textArea.value = text;
//
//     // Avoid scrolling to bottom
//     textArea.style.top = "0";
//     textArea.style.left = "0";
//     textArea.style.position = "fixed";
//
//     document.body.appendChild(textArea);
//     textArea.focus();
//     textArea.select();
//
//     try {
//         document.execCommand('copy');
//     } catch (err) {
//         console.error('Fallback: Oops, unable to copy', err);
//     }
//
//     document.body.removeChild(textArea);
// }
//
// function copyTextToClipboard(text) {
//     if (!navigator.clipboard) {
//         fallbackCopyTextToClipboard(text);
//         return;
//     }
//     navigator.clipboard.writeText(text)
// }
