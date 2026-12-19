import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import EditRideModal from "../components/EditRideModal";

// ride tomorrow in a 5 seat car (max 4 to offer). 3 offered, 2 booked
const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
const bookedRide = {
    _id: "r1",
    from: "Seeb",
    to: "Ruwi",
    departureTime: tomorrow,
    pricePerSeat: 2,
    seatsTotal: 3,
    seatsAvailable: 1,
    smokingAllowed: false,
    vehicleData: [{ seats: 5 }]
}
const emptyRide = { ...bookedRide, seatsAvailable: 3 }

describe("Testing the EditRideModal component", () => {

    it("1. With booked seats the price is locked and seats cannot go below the booked number : ", () => {
        render(<EditRideModal ride={bookedRide} isOpen={true} toggle={() => { }} onSave={() => { }} />)

        expect(screen.getByTestId("editPrice")).toBeDisabled()
        expect(screen.getByTestId("bookedNote")).toHaveTextContent("2 seat(s) already booked")

        const options = [...screen.getByTestId("editSeats").querySelectorAll("option")].map((o) => o.value)
        expect(options).toEqual(["2", "3", "4"])
    })

    it("2. A price under 0.5 OMR is rejected and nothing is sent : ", async () => {
        const handleSave = vi.fn()
        render(<EditRideModal ride={emptyRide} isOpen={true} toggle={() => { }} onSave={handleSave} />)

        const price = screen.getByTestId("editPrice")
        await userEvent.clear(price)
        await userEvent.type(price, "0.2")
        await userEvent.click(screen.getByTestId("saveRideBtn"))

        expect(await screen.findByText("Price must be at least 0.500 OMR")).toBeInTheDocument()
        expect(handleSave).not.toHaveBeenCalled()
    })

    it("3. Valid changes are sent, and a refusal from the server is shown in the form : ", async () => {
        const handleSave = vi.fn().mockResolvedValue("Someone just booked this ride. Please try again.")
        render(<EditRideModal ride={emptyRide} isOpen={true} toggle={() => { }} onSave={handleSave} />)

        await userEvent.selectOptions(screen.getByTestId("editSeats"), "4")
        await userEvent.click(screen.getByTestId("saveRideBtn"))

        await waitFor(() => expect(handleSave).toHaveBeenCalled())
        expect(handleSave.mock.calls[0][0]).toMatchObject({ seats: 4, pricePerSeat: 2, smokingAllowed: false })
        expect(await screen.findByTestId("saveError")).toHaveTextContent("Someone just booked this ride")
    })
})
