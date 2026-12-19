import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import Login from "../components/Login";

const mockStore = configureStore({
    reducer: {
        user: (state = { currentUser: null, message: null, isLoading: false, isError: false, isSuccess: false }) => state
    }
})

describe("Testing the Login component", () => {

    it("1. Shows an error message when the email is not valid : ", async () => {
        render(
            <Provider store={mockStore}>
                <BrowserRouter>
                    <Login />
                </BrowserRouter>
            </Provider>
        )

        await userEvent.type(screen.getByTestId("inputEmail"), "wrong-email")
        await userEvent.type(screen.getByTestId("inputPassword"), "123456")
        await userEvent.click(screen.getByTestId("loginBtn"))

        expect(await screen.findByText("Enter a valid email address")).toBeInTheDocument()
    })
})
