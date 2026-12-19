import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import apiUrl from "./apiUrl.jsx";
import { loadUser } from "../utils/savedUser.jsx";

export const loginThunk = createAsyncThunk("userSlice/loginThunk", async (userData, { rejectWithValue }) => {
    try {
        const myResult = await axios.post(apiUrl + "/userLogin", userData);
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Invalid email or password")
    }
})


export const registerThunk = createAsyncThunk("userSlice/registerThunk", async (userData, { rejectWithValue }) => {
    try {
        const myResult = await axios.post(apiUrl + "/addUser", userData);
        return (myResult.data)
    }
    catch (error) {
        return rejectWithValue(error.response?.data?.message || "Registration Error")
    }
})

const initialState = {
    currentUser: loadUser(), // { email, userName, isDriver } after login (saved one after a refresh)
    message: null, // message back from the server
    isLoading: false,
    isError: false,
    isSuccess: false
}

const userSlice = createSlice(
    {
        name: "userSlice",
        initialState,
        reducers: {
            logout: (state) => {
                state.currentUser = null
                state.message = null
                state.isLoading = false
                state.isError = false
                state.isSuccess = false
            },
            // first car added -> show the drive links
            setDriver: (state) => {
                if (state.currentUser) state.currentUser.isDriver = true
            },
            resetStatus: (state) => {
                state.message = null
                state.isError = false
                state.isSuccess = false
            }
        },
        extraReducers:
            (builder) => {
                builder
                    // login
                    .addCase(loginThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                        state.message = null;
                    })
                    .addCase(loginThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.currentUser = action.payload.currentUser;
                        state.message = action.payload.message;
                    })
                    .addCase(loginThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })

                    // register
                    .addCase(registerThunk.pending, (state, action) => {
                        state.isLoading = true;
                        state.isError = false;
                        state.message = null;
                    })
                    .addCase(registerThunk.fulfilled, (state, action) => {
                        state.isLoading = false;
                        state.isSuccess = true;
                        state.message = action.payload.message;
                    })
                    .addCase(registerThunk.rejected, (state, action) => {
                        state.isLoading = false;
                        state.isError = true;
                        state.message = action.payload;
                    })
            }
    }
)

export const { logout, setDriver, resetStatus } = userSlice.actions
export default userSlice.reducer
