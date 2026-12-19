import { useState } from "react"
import { Button, Spinner } from "reactstrap"
import { FaMoneyBillWave, FaCreditCard, FaCheckCircle } from "react-icons/fa"
import { calcPrice, formatMoney } from "../utils/format.jsx"


// booking box: seats dropdown, cash/card radio, on-time checkbox + live total
// total here is just for show, the server works it out again in /addBooking
export default function BookingForm({ ride, onBook, isLoading }) {
    const [seats, setSeats] = useState(1)
    const [paymentMethod, setPaymentMethod] = useState("cash")
    const [onTime, setOnTime] = useState(false)

    const { subTotal, discount, totalPrice } = calcPrice(seats, ride.pricePerSeat)

    const seatOptions = []
    for (let n = 1; n <= ride.seatsAvailable; n++) {
        seatOptions.push(n)
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        onBook({ seats: seats, paymentMethod: paymentMethod })
    }

    return (
        <>
            <form className="d-grid gap-3" onSubmit={handleSubmit}>
                <div>
                    <label className="field-label" htmlFor="seats">Seats</label>
                    <select data-testid="seatsSelect" id="seats" className="form-select" value={seats}
                        onChange={(e) => setSeats(Number(e.target.value))}>
                        {seatOptions.map((n) => <option key={n} value={n}>{n}</option>)}
                    </select>
                </div>

                <div>
                    <div className="field-label">Payment</div>
                    <div className="pay-tiles">
                        <label className={"pay-tile" + (paymentMethod == "cash" ? " selected" : "")}>
                            <input data-testid="payCash" type="radio" name="payment" value="cash" className="form-check-input mt-0"
                                checked={paymentMethod == "cash"} onChange={() => setPaymentMethod("cash")} />
                            <FaMoneyBillWave /> Cash to driver
                        </label>
                        <label className={"pay-tile" + (paymentMethod == "card" ? " selected" : "")}>
                            <input data-testid="payCard" type="radio" name="payment" value="card" className="form-check-input mt-0"
                                checked={paymentMethod == "card"} onChange={() => setPaymentMethod("card")} />
                            <FaCreditCard /> Card (pay now)
                        </label>
                    </div>
                </div>

                <div className="receipt">
                    <div className="receipt-row">
                        <span>{seats} x {formatMoney(ride.pricePerSeat)}</span>
                        <span>{formatMoney(subTotal)}</span>
                    </div>
                    {
                        discount > 0 &&
                        <div className="receipt-row discount">
                            <span>Group discount (10%)</span>
                            <span data-testid="discount">- {formatMoney(discount)}</span>
                        </div>
                    }
                    <div className="receipt-row total">
                        <span>Total</span>
                        <span data-testid="total">{formatMoney(totalPrice)}</span>
                    </div>
                </div>

                <div className="form-check">
                    <input data-testid="onTimeCheck" id="onTime" type="checkbox" className="form-check-input"
                        checked={onTime} onChange={(e) => setOnTime(e.target.checked)} />
                    <label className="form-check-label" htmlFor="onTime">I will be at the pickup point on time</label>
                </div>

                <Button data-testid="confirmBtn" className="btn-accent btn-lg" type="submit" disabled={!onTime || isLoading}>
                    {isLoading ? <Spinner size="sm" /> : <><FaCheckCircle /> Confirm booking</>}
                </Button>
            </form>
        </>
    )
}
