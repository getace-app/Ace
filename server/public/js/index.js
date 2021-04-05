const directorySpan = $('#directorySpan')
const filesDiv = $('#filesDiv')

$(document).ready(function(){
    $.get({
        url : '/api/files',
        success: function (data){
            console.log(data)
            directorySpan.html(data.directory)
            data.files && data.files.forEach(({name, absolutePath, permissions, createdOn}) => {
                let file = 
                `
                <p>
                <a href='/files/${absolutePath}'>${name}</a>
                <span>${moment(createdOn)}</span>
                <span>${permissions}</span>
                </p>
                `

                filesDiv.html(`${filesDiv.html()} \n ${file}`)
            });
        },
        error: function(data){

        }
    })

})