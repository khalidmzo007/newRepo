import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios"
import apiUrl from "./apiUrl.jsx";


// filters: { from, to, date, seats, noSmoking, q }
export const searchRidesThunk = createAsyncThunk("rideSlice/searchRidesThunk", async (filters, { rejectWithValue }) => {
    try {
        const myResult = await axios.get(apiUrl + "/searchRides", { params: filters })
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Could not load rides")
    }
})

// position: { lat, lng } from getMyLocation()
export const nearbyRidesThunk = createAsyncThunk("rideSlice/nearbyRidesThunk", async (position, { rejectWithValue }) => {
    try {
        const myResult = await axios.get(apiUrl + "/nearbyRides", { params: { lat: position.lat, lng: position.lng, maxKm: 25 } })
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Could not load rides near you")
    }
})

export const loadRideThunk = createAsyncThunk("rideSlice/loadRideThunk", async (rideId, { rejectWithValue }) => {
    try {
        const myResult = await axios.get(apiUrl + "/loadRide/" + rideId)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Ride not found!")
    }
})

export const addRideThunk = createAsyncThunk("rideSlice/addRideThunk", async (rideData, { rejectWithValue }) => {
    try {
        const myResult = await axios.post(apiUrl + "/addRide", rideData)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Could not publish the ride")
    }
})

export const driverRidesThunk = createAsyncThunk("rideSlice/driverRidesThunk", async (email, { rejectWithValue }) => {
    try {
        const myResult = await axios.get(apiUrl + "/driverRides/" + email)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const cancelRideThunk = createAsyncThunk("rideSlice/cancelRideThunk", async ({ rideId, driverEmail }, { rejectWithValue }) => {
    try {
        const myResult = await axios.put(apiUrl + "/cancelRide/" + rideId, { driverEmail })
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const updateRideThunk = createAsyncThunk("rideSlice/updateRideThunk", async ({ rideId, rideData }, { rejectWithValue }) => {
    try {
        const myResult = await axios.put(apiUrl + "/updateRide/" + rideId, rideData)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Could not update the ride")
    }
})


const initialState = {
    rides: [], // search results / near me results
    isNearMe: false, // so the page knows to show the km + map
    rideToView: null, // ride details page
    driverRides: [], // rides I'm driving
    message: null,
    isLoading: false,
    isError: false,
    isSuccess: false
}

const rideSlice = createSlice(
    {
        name: "rideSlice",
        initialState,
        reducers: {
            resetRideStatus: (state) => {
                state.message = null
                state.isError = false
                state.isSuccess = false
            }
        },
        extraReducers:
            (builder) => {
                builder

                    // searchRides
                    .addCase(searchRidesThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(searchRidesThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.isNearMe = false;
                        state.rides = action.payload.rides;
                    })
                    .addCase(searchRidesThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // nearbyRides
                    .addCase(nearbyRidesThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(nearbyRidesThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.isNearMe = true;
                        state.rides = action.payload.rides;
                    })
                    .addCase(nearbyRidesThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // loadRide
                    .addCase(loadRideThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                    })
                    .addCase(loadRideThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.rideToView = action.payload.ride;
                    })
                    .addCase(loadRideThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.rideToView = null;
                        state.message = action.payload;
                    })

                    // addRide
                    .addCase(addRideThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                        state.message = null;
                    })
                    .addCase(addRideThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.message = action.payload.message;
                    })
                    .addCase(addRideThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // driverRides
                    .addCase(driverRidesThunk.fulfilled, (state, action) => {
                        state.driverRides = action.payload.driverRides;
                    })

                    // cancelRide
                    .addCase(cancelRideThunk.fulfilled, (state, action) => {
                        state.message = action.payload.message;
                    })
                    .addCase(cancelRideThunk.rejected, (state, action) => {
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // updateRide
                    .addCase(updateRideThunk.fulfilled, (state, action) => {
                        state.isError = false;
                        state.message = action.payload.message;
                    })
                    .addCase(updateRideThunk.rejected, (state, action) => {
                        state.isError = true;
                        state.message = action.payload;
                    })
            }
    }
)

export const { resetRideStatus } = rideSlice.actions
export default rideSlice.reducer
