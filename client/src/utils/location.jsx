// real gps from the browser (like the class example)
// resolves { lat, lng, accuracy } (accuracy in metres), rejects with a message for the page
// the first reading is usually the rough wifi one so I keep watching for a few
// seconds and keep the best one
const GOOD_ENOUGH_METRES = 50   // good enough, stop here
const MAX_WAIT_MS = 12000       // max wait

export const getMyLocation = () => {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject("Your browser does not support location.")
            return
        }
        // location only works on https (or localhost)
        if (window.isSecureContext === false) {
            reject("Location only works on a secure (https) page.")
            return
        }

        let best = null
        let finished = false
        let watchId = null
        let timer = null

        const finish = () => {
            if (finished) return
            finished = true
            navigator.geolocation.clearWatch(watchId)
            clearTimeout(timer)
            if (best) {
                resolve({
                    lat: Number(best.latitude.toFixed(6)),
                    lng: Number(best.longitude.toFixed(6)),
                    accuracy: Math.round(best.accuracy)
                })
            } else {
                reject("Unable to get your location. Please try again.")
            }
        }

        timer = setTimeout(finish, MAX_WAIT_MS)

        watchId = navigator.geolocation.watchPosition(
            (position) => {
                // keep the most accurate one
                if (!best || position.coords.accuracy < best.accuracy) {
                    best = position.coords
                }
                if (best.accuracy <= GOOD_ENOUGH_METRES) finish()
            },
            (error) => {
                if (error.code == 1) {
                    finished = true
                    navigator.geolocation.clearWatch(watchId)
                    clearTimeout(timer)
                    reject("Location permission was denied. Allow location in the browser and try again.")
                }
                // other errors -> keep waiting, finish() uses the best one so far
            },
            {
                enableHighAccuracy: true,
                timeout: MAX_WAIT_MS,
                maximumAge: 0
            }
        )
        if (finished) navigator.geolocation.clearWatch(watchId)
    })
}

// 35 -> "±35 m", 2400 -> "±2.4 km"
export const accuracyText = (metres) => {
    if (metres == null) return ""
    return metres >= 1000 ? `±${(metres / 1000).toFixed(1)} km` : `±${metres} m`
}

// laptops have no gps so the browser just guesses -> tell the user
export const accuracyWarning = (metres) => {
    if (metres == null || metres <= 500) return ""
    return "Your location is only approximate. This device has no GPS so the browser is guessing from Wi-Fi / your internet connection. " +
        "For the exact point, turn on Location in Windows settings (Privacy & security > Location) and connect to Wi-Fi, or use a phone."
}

// google maps iframe link for one point (from class)
export const mapUrl = (lat, lng, zoom = 17) => `https://maps.google.com/maps?q=${lat},${lng}&z=${zoom}&output=embed`
