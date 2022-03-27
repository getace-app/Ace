const _CONNECTION_ID = "CONNECTION_ID"

const _DEFAULT_DIR = "DEFAULT_DIR"

const _DATA = "DATA"

const _LAST_IP_PORT_KEY = "LAST_IP_PORT_KEY"

const _CACHE_DURATION = 20

// export the constants
try {

    exports.CONNECTION_ID = _CONNECTION_ID

    exports.DEFAULT_DIR = _DEFAULT_DIR

    exports.DATA = _DATA

    exports.LAST_IP_PORT_KEY = _LAST_IP_PORT_KEY

    exports.CACHE_DURATION = _CACHE_DURATION

    exports.DATA_FRAME = {
        /**
            currentTime : {
                clientId 
                name,
                medium, [0 -> Sent, 1 -> Received]
                downloadLink : [domain:port]/download/currentTime
            }
        */

        /*
            1454521239279 : {
                clientId: "43424",
                name: "example_file.txt",
                medium: 0,
                downloadLink: "http://192.168.8.102:3000/download/1454521239279"
            }
        */
        files: {
            1454521239279 : {
                hostId: "43424",
                name: "Survival.mp3",
                medium: 1,
                path: "/Users/jasper/Downloads/Survival.mp3"
            },
            1454522239479 : {
                hostId: "43424",
                name: "certificate.pdf",
                medium: 1,
                path: "/Users/jasper/Downloads/certificate.pdf"
            },
            1454522239490 : {
                hostId: "43424",
                name: "test.pdf",
                medium: 1,
                path: "/Users/jasper/Downloads/certificate.pdf"
            }
        }
    }
} catch (ex) { }