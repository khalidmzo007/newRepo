import { configureStore } from "@reduxjs/toolkit";
import userReducer from "../features/userSlice.jsx"
import rideReducer from "../features/rideSlice.jsx"
import bookingReducer from "../features/bookingSlice.jsx"
import vehicleReducer from "../features/vehicleSlice.jsx"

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

export default rideShareStore
