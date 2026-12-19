import { configureStore } from "@reduxjs/toolkit";
import userReducer from "../features/userSlice.jsx"
import rideReducer from "../features/rideSlice.jsx"
import bookingReducer from "../features/bookingSlice.jsx"
import vehicleReducer from "../features/vehicleSlice.jsx"
import { saveUser } from "../utils/savedUser.jsx"

const rideShareStore = configureStore(
    {
        reducer: {
            user: userReducer,
            ride: rideReducer,
            booking: bookingReducer,
            vehicle: vehicleReducer
        }
    }
)

// login, logout or first car added -> update the saved user
let savedUser = rideShareStore.getState().user.currentUser
rideShareStore.subscribe(() => {
    const { currentUser } = rideShareStore.getState().user
    if (currentUser !== savedUser) {
        savedUser = currentUser
        saveUser(currentUser)
    }
})

export default rideShareStore
