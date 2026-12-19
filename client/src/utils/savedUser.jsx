// keeps the logged in user in the browser so a refresh doesn't log them out
// only { email, userName, isDriver }, never the password
const KEY = "rideShareUser"

export const loadUser = () => {
    try {
        const user = JSON.parse(localStorage.getItem(KEY))
        return user?.email && user?.userName ? user : null
    }
    catch {
        return null // nothing saved, or it is broken
    }
}

export const saveUser = (user) => {
    try {
        if (user) localStorage.setItem(KEY, JSON.stringify(user))
        else localStorage.removeItem(KEY)
    }
    catch {
        // storage is blocked -> login still works, just not after a refresh
    }
}
