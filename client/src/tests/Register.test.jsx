import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { configureStore } from "@reduxjs/toolkit";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import Register from "../components/Register";

// Register uses redux so it needs a mock store
const mockStore = configureStore({
    reducer: {
        user: (state = { currentUser: null, message: null, isLoading: false, isError: false, isSuccess: false }) => state
    }
})

const renderRegister = () => {
    render(
        <Provider store={mockStore}>
            <BrowserRouter>
                <Register />
            </BrowserRouter>
        </Provider>
    )
}

describe("Testing the Register component", () => {

    it("1. Shows all the input fields and the Sign up button : ", () => {
        renderRegister()

        expect(screen.getByTestId("inputName")).toBeInTheDocument()
        expect(screen.getByTestId("inputEmail")).toBeInTheDocument()
        expect(screen.getByTestId("inputPassword")).toBeInTheDocument()
        expect(screen.getByTestId("inputConfPassword")).toBeInTheDocument()
        expect(screen.getByTestId("registerBtn")).toBeInTheDocument()
    })

    it("2. Shows 'Passwords do not match' when the two passwords are different : ", async () => {
        renderRegister()

        await userEvent.type(screen.getByTestId("inputName"), "Test Student")
        await userEvent.type(screen.getByTestId("inputEmail"), "student@test.com")
        await userEvent.type(screen.getByTestId("inputPassword"), "123456")
        await userEvent.type(screen.getByTestId("inputConfPassword"), "654321")
        await userEvent.click(screen.getByTestId("registerBtn"))

        expect(await screen.findByText("Passwords do not match")).toBeInTheDocument()
    })

    it("3. Rejects a weak password (no uppercase / special character) : ", async () => {
        renderRegister()

        await userEvent.type(screen.getByTestId("inputName"), "Test Student")
        await userEvent.type(screen.getByTestId("inputEmail"), "student@test.com")
        await userEvent.type(screen.getByTestId("inputPassword"), "password123")
        await userEvent.type(screen.getByTestId("inputConfPassword"), "password123")
        await userEvent.click(screen.getByTestId("registerBtn"))

        expect(await screen.findByText("Password needs an uppercase letter")).toBeInTheDocument()
    })

    it("4. The rules checklist ticks off rules as the password is typed : ", async () => {
        renderRegister()

        await userEvent.type(screen.getByTestId("inputPassword"), "Ride@2026")

        const rules = screen.getByTestId("passwordRules").querySelectorAll("li")
        rules.forEach((rule) => expect(rule).toHaveClass("ok"))
    })
})
