const historyListContainer = document.getElementById("history-list")
const emptyHistoryListContainer = document.getElementById("empty-history-list")
const historyList = document.getElementById("history-list-ul")

const getFilterRange = () => {
    const documentHash = document.location.hash
    const sectors = documentHash.split("#range=")
    if(sectors.length > 1){
        return sectors[1]
    }
    const today = toRecordTime(new Date().getTime(), 'DD-MMM-YYYY')
    return `start=${today}&end=${today}`
}

const getHistoryRecordIcon = (type) => {
    switch (type) {
        case 'download':
            return 'imgs/download_hist_icon.svg'
        default:
            return 'imgs/cloud_connect.svg'
    }
}

const formulateRecordTitle = (record) => {
    const client = getApproxDeviceNameFromUA(record?.meta['user-agent']) ?? 'Unknown Agent'
    const title = `${client} accessed your server`
    const date = toRecordTime(record?.createdAt, 'DD MMM, YYYY HH:mmA', '-', true)
    return { title, date }
}

const createHistoryRecord = (history) => {
    const {title, date} = formulateRecordTitle(history)

    const li = document.createElement('li')
    li.className = 'hist-item-record'
    const div0 = document.createElement('div')
    div0.className = 'd-flex'

    const div1 = document.createElement('div')
    div1.className = 'icon align-self-center'
    const icon = document.createElement('img')
    icon.src = getHistoryRecordIcon(history.type)
    icon.alt = title


    const div2 = document.createElement('div')
    div2.className = 'content h-100 d-flex flex-column pt-1 pt-md-0'
    const p1 = document.createElement('p')
    p1.className = 'info h-50 w-100 mb-1'
    p1.innerHTML = title
    const p2 = document.createElement('p')
    p2.className = 'datetime h-50 w-100'
    p2.innerHTML = date

    div2.appendChild(p1)
    div2.appendChild(p2)
    div1.appendChild(icon)
    div0.appendChild(div1)
    div0.appendChild(div2)
    li.appendChild(div0)
    historyList.appendChild(li)
}

const showEmptyHistoryPage = () => {
    historyListContainer.classList.add('d-none')
    emptyHistoryListContainer.classList.remove('d-none')
}

$('document').ready(function () {

    APIGetAccessHistory()
})

const APIGetAccessHistory = () => {
    historyList.innerHTML = ''

    const populateList = (res) => {
        const data = res.data.filter(record => {
            const type = record.type ?? ''
            return type !== 'accessed_history_page'
        }) ?? []
        console.log(data)
        if(data && data.length > 0){
            for(let i = 0; i < data.length; i++){
                createHistoryRecord(data[i])
            }
            historyListContainer.classList.remove('d-none')
            emptyHistoryListContainer.classList.add('d-none')
        } else showEmptyHistoryPage()
    }

    fetch(`${routes.GET_HISTORY}?${getFilterRange()}`)
        .then(res => res.json())
        .then(res => populateList(res))
}