import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios"
import apiUrl from "./apiUrl.jsx";


// bookingData: { rideId, passengerEmail, seats, paymentMethod }
export const addBookingThunk = createAsyncThunk("bookingSlice/addBookingThunk", async (bookingData, { rejectWithValue }) => {
    try {
        const myResult = await axios.post(apiUrl + "/addBooking", bookingData)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Booking failed")
    }
})

export const userBookingsThunk = createAsyncThunk("bookingSlice/userBookingsThunk", async (email, { rejectWithValue }) => {
    try {
        const myResult = await axios.get(apiUrl + "/userBookings/" + email)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const cancelBookingThunk = createAsyncThunk("bookingSlice/cancelBookingThunk", async ({ bookingId, passengerEmail }, { rejectWithValue }) => {
    try {
        const myResult = await axios.put(apiUrl + "/cancelBooking/" + bookingId, { passengerEmail })
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})


const initialState = {
    userBookings: [], // my bookings (+ ride, driver, car from the lookup)
    lastBooking: null, // the one I just made, for the "Booked!" box
    message: null,
    isLoading: false,
    isError: false,
    isSuccess: false
}

const bookingSlice = createSlice(
    {
        name: "bookingSlice",
        initialState,
        reducers: {
            resetBookingStatus: (state) => {
                state.lastBooking = null
                state.message = null
                state.isError = false
                state.isSuccess = false
            }
        },
        extraReducers:
            (builder) => {
                builder

                    // addBooking
                    .addCase(addBookingThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                        state.message = null;
                    })
                    .addCase(addBookingThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.lastBooking = action.payload.booking;
                        state.message = action.payload.message;
                    })
                    .addCase(addBookingThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // userBookings
                    .addCase(userBookingsThunk.pending, (state, action) => {
                        state.isLoading = true;
                    })
                    .addCase(userBookingsThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.userBookings = action.payload.userBookings;
                    })
                    .addCase(userBookingsThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                    })

                    // cancelBooking
                    .addCase(cancelBookingThunk.fulfilled, (state, action) => {
                        state.message = action.payload.message;
                    })
                    .addCase(cancelBookingThunk.rejected, (state, action) => {
                        state.isError = true;
                        state.message = action.payload;
                    })
            }
    }
)

export const { resetBookingStatus } = bookingSlice.actions
export default bookingSlice.reducer
