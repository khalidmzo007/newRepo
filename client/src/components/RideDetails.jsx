import { useEffect } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { Alert, Spinner } from "reactstrap"
import { FaCarSide, FaArrowLeft, FaTicketAlt } from "react-icons/fa"
import { loadRideThunk } from "../features/rideSlice.jsx"
import { addBookingThunk, resetBookingStatus } from "../features/bookingSlice.jsx"
import { formatDateTime, formatMoney, initials } from "../utils/format.jsx"
import { mapUrl } from "../utils/location.jsx"
import BookingForm from "./BookingForm"


export default function RideDetails() {
    const { id } = useParams()
    const dispatch = useDispatch()
    const navigate = useNavigate()

    const currentUser = useSelector((state) => state.user.currentUser)
    const { rideToView, isLoading, isError, message } = useSelector((state) => state.ride)
    const booking = useSelector((state) => state.booking)

    useEffect(() => {
        dispatch(resetBookingStatus())
        dispatch(loadRideThunk(id))
    }, [id, dispatch])

    const handleBook = async ({ seats, paymentMethod }) => {
        const result = await dispatch(addBookingThunk({
            rideId: id,
            passengerEmail: currentUser.email,
            seats: seats,
            paymentMethod: paymentMethod
        }))
        if (addBookingThunk.fulfilled.match(result)) {
            dispatch(loadRideThunk(id)) // reload so seats left is right
        }
    }

    if (isLoading && !rideToView) {
        return <div className="page"><Spinner /></div>
    }

    if (isError || !rideToView || rideToView._id != id) {
        return (
            <div className="page">
                <Alert color="danger">{message || "Ride not found!"}</Alert>
                <Link to="/rides">Back to rides</Link>
            </div>
        )
    }

    const ride = rideToView
    const driver = ride.driverData[0]
    const car = ride.vehicleData[0]
    const isMyRide = currentUser && currentUser.email == ride.driverEmail
    const lastBooking = booking.lastBooking

    // which box to show on the right (login / own ride / booked / form)
    let bookingPanel = null
    if (lastBooking) {
        const saved = lastBooking.discount
        bookingPanel = (
            <Alert color="success" className="mb-0">
                <div className="fw-bold mb-1">Booked!</div>
                {lastBooking.seats} seat(s), total {formatMoney(lastBooking.totalPrice)}
                {saved > 0 && <> (you saved {formatMoney(saved)})</>}.{" "}
                {lastBooking.paymentMethod == "cash" ? "Pay the driver in cash." : "Paid by card."}
                <div className="mt-3">
                    <button className="btn btn-navy btn-sm" onClick={() => navigate("/trips")}><FaTicketAlt /> See my trips</button>
                </div>
            </Alert>
        )
    } else if (!currentUser) {
        bookingPanel = (
            <div>
                <p className="text-muted">Log in to book a seat on this ride.</p>
                <Link className="btn btn-accent w-100" to="/login" state={{ from: "/rides/" + id }}>Log in to book</Link>
            </div>
        )
    } else if (isMyRide) {
        bookingPanel = <Alert color="info" className="mb-0">This is your ride. You can manage it from My trips.</Alert>
    } else if (ride.status != "open" || new Date(ride.departureTime) <= new Date()) {
        bookingPanel = <Alert color="secondary" className="mb-0">This ride is {ride.status == "full" ? "full" : "no longer available"}.</Alert>
    } else {
        bookingPanel = <BookingForm ride={ride} onBook={handleBook} isLoading={booking.isLoading} />
    }

    return (
        <>
            <div className="page">
                <Link to="/rides" className="small d-inline-flex align-items-center gap-1 mb-3"><FaArrowLeft /> Back to rides</Link>

                <div className="row g-4">
                    <div className="col-lg-7">
                        <div className="pass">
                            <div className="pass-head">
                                <div className="d-flex justify-content-between">
                                    <div className="eyebrow">Boarding pass · RideShare</div>
                                    <span className={"tag " + (ride.status == "open" ? "tag-accent" : "tag-grey")}>{ride.status}</span>
                                </div>
                                <div className="pass-route">
                                    <div className="pass-city">{ride.from}</div>
                                    <div className="pass-road"><span className="car-icon"><FaCarSide /></span></div>
                                    <div className="pass-city text-end">{ride.to}</div>
                                </div>
                            </div>
                            <div className="pass-grid">
                                <div>
                                    <div className="field-label">Departure</div>
                                    <div className="pass-value">{formatDateTime(ride.departureTime)}</div>
                                </div>
                                <div>
                                    <div className="field-label">Price per seat</div>
                                    <div className="pass-value">{formatMoney(ride.pricePerSeat)}</div>
                                </div>
                                <div>
                                    <div className="field-label">Seats left</div>
                                    <div className="pass-value">{ride.seatsAvailable} of {ride.seatsTotal}</div>
                                </div>
                                <div>
                                    <div className="field-label">Car</div>
                                    <div className="pass-value">{car ? `${car.color} ${car.make} ${car.model}` : "-"}</div>
                                </div>
                                <div>
                                    <div className="field-label">Air conditioning</div>
                                    <div className="pass-value">{car?.hasAC ? "Yes" : "No"}</div>
                                </div>
                                <div>
                                    <div className="field-label">Smoking</div>
                                    <div className="pass-value">{ride.smokingAllowed ? "Allowed" : "Not allowed"}</div>
                                </div>
                            </div>
                            <div className="pass-foot">
                                <span className="avatar">{initials(driver?.userName)}</span>
                                <div>
                                    <div className="field-label mb-0">Your driver</div>
                                    <div className="fw-bold">{driver?.userName}</div>
                                </div>
                            </div>
                        </div>

                        <div className="panel mt-4">
                            <div className="field-label">Pickup point</div>
                            <p className="small text-muted mb-2">{ride.lat.toFixed(4)}, {ride.lng.toFixed(4)}</p>
                            <div className="map-box">
                                <iframe title="Pickup point" src={mapUrl(ride.lat, ride.lng)} />
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-5">
                        <div className="panel">
                            <h4 className="mb-3">Book seats</h4>
                            {booking.isError && booking.message && <Alert color="danger">{booking.message}</Alert>}
                            {bookingPanel}
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
