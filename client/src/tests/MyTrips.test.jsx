import { render, screen, within } from "@testing-library/react";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import axios from "axios";
import MyTrips from "../components/MyTrips";
import userReducer from "../features/userSlice.jsx";
import rideReducer from "../features/rideSlice.jsx";
import bookingReducer from "../features/bookingSlice.jsx";

vi.mock("axios")

const booking = (id, email, status = "confirmed") => ({
    _id: id, passengerEmail: email, seats: 2, paymentMethod: "cash", totalPrice: 4, status
})

const ride = {
    _id: "r1", from: "Seeb", to: "Sohar", departureTime: "2099-01-01T06:00:00Z", pricePerSeat: 2,
    seatsTotal: 6, seatsAvailable: 2, status: "open", vehicleData: [],
    bookingData: [booking("b1", "sara@test.com"), booking("b2", "noname@test.com"), booking("b3", "omar@test.com", "cancelled")],
    passengerData: [{ email: "sara@test.com", userName: "Sara Ali" }, { email: "omar@test.com", userName: "Omar Said" }]
}

describe("My trips > rides I'm driving", () => {
    beforeEach(() => {
        axios.get.mockImplementation((url) => Promise.resolve({
            data: url.includes("/driverRides/") ? { driverRides: [ride] } : { userBookings: [] }
        }))
        const store = configureStore({
            reducer: { user: userReducer, ride: rideReducer, booking: bookingReducer },
            preloadedState: { user: { currentUser: { email: "me@test.com", userName: "Me Driver", isDriver: true } } }
        })
        render(
            <Provider store={store}>
                <MemoryRouter initialEntries={[{ pathname: "/trips", state: { tab: "driving" } }]}><MyTrips /></MemoryRouter>
            </Provider>
        )
    })

    it("shows the name of each passenger who booked", async () => {
        const list = within(await screen.findByTestId("passengerList"))
        expect(list.getByText("Sara Ali")).toBeInTheDocument()
    })

    it("shows the email when the name is missing, and hides cancelled bookings", async () => {
        const list = within(await screen.findByTestId("passengerList"))
        expect(list.getByText("noname@test.com")).toBeInTheDocument()
        expect(list.queryByText("Omar Said")).toBeNull()
    })
})
