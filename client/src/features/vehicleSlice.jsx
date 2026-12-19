import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios"
import apiUrl from "./apiUrl.jsx";


export const userVehiclesThunk = createAsyncThunk("vehicleSlice/userVehiclesThunk", async (email, { rejectWithValue }) => {
    try {
        const myResult = await axios.get(apiUrl + "/userVehicles/" + email)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const addVehicleThunk = createAsyncThunk("vehicleSlice/addVehicleThunk", async (vehicleData, { rejectWithValue }) => {
    try {
        const myResult = await axios.post(apiUrl + "/addVehicle", vehicleData)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Could not add the vehicle")
    }
})

export const deleteVehicleThunk = createAsyncThunk("vehicleSlice/deleteVehicleThunk", async ({ vehicleId, ownerEmail }, { rejectWithValue }) => {
    try {
        const myResult = await axios.delete(apiUrl + "/deleteVehicle/" + vehicleId, { params: { ownerEmail } })
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Error !")
    }
})

export const updateVehicleThunk = createAsyncThunk("vehicleSlice/updateVehicleThunk", async ({ vehicleId, vehicleData }, { rejectWithValue }) => {
    try {
        const myResult = await axios.put(apiUrl + "/updateVehicle/" + vehicleId, vehicleData)
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Could not update the vehicle")
    }
})


const initialState = {
    userVehicles: [],
    message: null,
    isLoading: false,
    isError: false,
    isSuccess: false
}

const vehicleSlice = createSlice(
    {
        name: "vehicleSlice",
        initialState,
        reducers: {
            resetVehicleStatus: (state) => {
                state.message = null
                state.isError = false
                state.isSuccess = false
            }
        },
        extraReducers:
            (builder) => {
                builder

                    // userVehicles
                    .addCase(userVehiclesThunk.pending, (state, action) => {
                        state.isLoading = true;
                    })
                    .addCase(userVehiclesThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.userVehicles = action.payload.userVehicles;
                    })
                    .addCase(userVehiclesThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                    })

                    // addVehicle
                    .addCase(addVehicleThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                        state.message = null;
                    })
                    .addCase(addVehicleThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.message = action.payload.message;
                    })
                    .addCase(addVehicleThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // deleteVehicle
                    .addCase(deleteVehicleThunk.fulfilled, (state, action) => {
                        state.isError = false;
                        state.message = action.payload.message;
                    })
                    .addCase(deleteVehicleThunk.rejected, (state, action) => {
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // updateVehicle
                    .addCase(updateVehicleThunk.fulfilled, (state, action) => {
                        state.isError = false;
                        state.message = action.payload.message;
                    })
                    .addCase(updateVehicleThunk.rejected, (state, action) => {
                        state.isError = true;
                        state.message = action.payload;
                    })
            }
    }
)

export const { resetVehicleStatus } = vehicleSlice.actions
export default vehicleSlice.reducer
