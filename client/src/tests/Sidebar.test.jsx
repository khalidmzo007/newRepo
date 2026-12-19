import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import Sidebar from "../components/Sidebar";

// shows the current url so I can check where the search sent us
function ShowLocation() {
    const location = useLocation()
    return <p data-testid="location">{location.pathname + location.search}</p>
}

const makeStore = (currentUser) => configureStore({
    reducer: {
        user: (state = { currentUser: currentUser }) => state
    }
})

const renderSidebar = (currentUser) => {
    render(
        <Provider store={makeStore(currentUser)}>
            <MemoryRouter initialEntries={["/"]}>
                <Sidebar />
                <Routes>
                    <Route path="*" element={<ShowLocation />} />
                </Routes>
            </MemoryRouter>
        </Provider>
    )
}

describe("Testing the Sidebar (navigation bar)", () => {

    it("1. The search box opens the rides page with the typed place : ", async () => {
        renderSidebar(null)

        await userEvent.type(screen.getByTestId("searchInput"), "Nizwa")
        await userEvent.click(screen.getByTestId("searchBtn"))

        expect(screen.getByTestId("location")).toHaveTextContent("/rides?q=Nizwa")
    })

    it("2. Driver links show only after login : ", () => {
        renderSidebar({ email: "demo@rideshare.test", userName: "Demo Passenger", isDriver: false })

        expect(screen.getByText("Offer a ride")).toBeInTheDocument()
        expect(screen.getByText("My vehicles")).toBeInTheDocument()
        expect(screen.getByText("Hi, Demo")).toBeInTheDocument()
    })
})
