import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import BookingForm from "../components/BookingForm";

// test ride: 4 seats left, 2 OMR each
const testRide = {
    _id: "r1",
    pricePerSeat: 2,
    seatsAvailable: 4
}

describe("Testing the BookingForm component", () => {

    it("1. With 1 seat there is no discount and the total is 2.000 OMR : ", () => {
        render(<BookingForm ride={testRide} onBook={() => { }} />)

        expect(screen.queryByTestId("discount")).not.toBeInTheDocument()
        expect(screen.getByTestId("total")).toHaveTextContent("2.000 OMR")
    })

    it("2. Choosing 3 seats gives the 10% group discount (6.000 -> 5.400 OMR) : ", async () => {
        render(<BookingForm ride={testRide} onBook={() => { }} />)

        await userEvent.selectOptions(screen.getByTestId("seatsSelect"), "3")

        expect(screen.getByTestId("discount")).toHaveTextContent("0.600 OMR")
        expect(screen.getByTestId("total")).toHaveTextContent("5.400 OMR")
    })

    it("3. Confirm is disabled until the on-time box is ticked, then sends seats and payment : ", async () => {
        const handleBook = vi.fn()
        render(<BookingForm ride={testRide} onBook={handleBook} />)

        const confirmBtn = screen.getByTestId("confirmBtn")
        expect(confirmBtn).toBeDisabled()

        await userEvent.selectOptions(screen.getByTestId("seatsSelect"), "2")
        await userEvent.click(screen.getByTestId("payCard"))
        await userEvent.click(screen.getByTestId("onTimeCheck"))
        expect(confirmBtn).toBeEnabled()

        await userEvent.click(confirmBtn)
        expect(handleBook).toHaveBeenCalledWith({ seats: 2, paymentMethod: "card" })
    })

    it("4. The seats dropdown only offers the seats that are left : ", () => {
        render(<BookingForm ride={{ ...testRide, seatsAvailable: 2 }} onBook={() => { }} />)

        const options = screen.getByTestId("seatsSelect").querySelectorAll("option")
        expect(options.length).toBe(2)
    })
})
