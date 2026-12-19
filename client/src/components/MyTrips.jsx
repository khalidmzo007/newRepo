import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { Alert, Button, Modal, ModalBody, ModalFooter, ModalHeader } from "reactstrap"
import { userBookingsThunk, cancelBookingThunk } from "../features/bookingSlice.jsx"
import { driverRidesThunk, cancelRideThunk, updateRideThunk } from "../features/rideSlice.jsx"
import { formatDateTime, formatMoney, initials } from "../utils/format.jsx"
import RouteLine from "./RouteLine"
import EditRideModal from "./EditRideModal"


// "Card · Paid", "Cash · Pay driver" etc
const paymentText = (b) => {
    if (b.paymentMethod == "card") {
        if (b.isRefunded) return "Card · Refunded"
        return "Card · Paid"
    }
    return b.status == "cancelled" ? "Cash · Nothing to pay" : "Cash · Pay driver"
}

// name of the person who booked, their email if the name is missing
const passengerName = (ride, b) =>
    ride.passengerData?.find((p) => p.email == b.passengerEmail)?.userName || b.passengerEmail


export default function MyTrips() {
    const location = useLocation()
    const [tab, setTab] = useState(location.state?.tab || "booked")
    const [modal, setModal] = useState(false)
    const [toCancel, setToCancel] = useState(null) // { type: "booking" or "ride", id }
    const [notice, setNotice] = useState(null)
    const [rideToEdit, setRideToEdit] = useState(null)

    const currentUser = useSelector((state) => state.user.currentUser)
    const { userBookings } = useSelector((state) => state.booking)
    const { driverRides } = useSelector((state) => state.ride)
    const dispatch = useDispatch()

    const loadTrips = () => {
        dispatch(userBookingsThunk(currentUser.email))
        dispatch(driverRidesThunk(currentUser.email))
    }

    useEffect(() => {
        loadTrips()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentUser.email])

    const toggleModal = () => setModal(!modal)

    const askCancel = (type, id) => {
        setToCancel({ type, id })
        setModal(true)
    }

    const handleCancel = async () => {
        let result
        if (toCancel.type == "booking") {
            result = await dispatch(cancelBookingThunk({ bookingId: toCancel.id, passengerEmail: currentUser.email }))
        } else {
            result = await dispatch(cancelRideThunk({ rideId: toCancel.id, driverEmail: currentUser.email }))
        }
        setNotice({ color: result.error ? "danger" : "success", text: result.payload?.message || result.payload })
        setModal(false)
        loadTrips()
    }

    // return the error so the popup can show it, close + reload if it worked
    const handleUpdateRide = async (rideData) => {
        const result = await dispatch(updateRideThunk({ rideId: rideToEdit._id, rideData: { ...rideData, driverEmail: currentUser.email } }))
        if (updateRideThunk.rejected.match(result)) return result.payload
        setRideToEdit(null)
        setNotice({ color: "success", text: result.payload.message })
        loadTrips()
    }

    const now = new Date()

    return (
        <>
            <div className="page">
                <div className="eyebrow">Travel</div>
                <h1 className="page-title">My trips</h1>

                <div className="tabs">
                    <button className={"tab-btn" + (tab == "booked" ? " active" : "")} onClick={() => setTab("booked")}>
                        Rides I booked ({userBookings.length})
                    </button>
                    <button className={"tab-btn" + (tab == "driving" ? " active" : "")} onClick={() => setTab("driving")}>
                        Rides I'm driving ({driverRides.length})
                    </button>
                </div>

                {notice && <Alert color={notice.color} toggle={() => setNotice(null)}>{notice.text}</Alert>}

                {
                    tab == "booked" &&
                    <div className="d-grid gap-3">
                        {userBookings.length == 0 && <Alert color="info">No bookings yet. <Link to="/rides">Find a ride</Link></Alert>}
                        {
                            userBookings.map((b) => {
                                const ride = b.rideData
                                const driver = b.driverData[0]
                                const car = b.vehicleData[0]
                                const canCancel = b.status == "confirmed" && new Date(ride.departureTime) > now
                                return (
                                    <div className={"trip-card" + (b.status == "cancelled" ? " dim" : "")} key={b._id}>
                                        <div>
                                            <RouteLine from={ride.from} to={ride.to} fromNote={formatDateTime(ride.departureTime)} />
                                            {ride.status == "cancelled" && <span className="tag tag-red mt-2">Driver cancelled this ride</span>}
                                        </div>
                                        <div className="d-grid gap-1">
                                            <div className="d-flex align-items-center gap-2">
                                                <span className="avatar">{initials(driver?.userName)}</span>
                                                <div>
                                                    <div className="fw-bold">{driver?.userName}</div>
                                                    <div className="small text-muted">{car ? `${car.make} ${car.model} · ${car.plate}` : ""}</div>
                                                </div>
                                            </div>
                                            <div className="small">
                                                {b.seats} seat(s) · {paymentText(b)}
                                            </div>
                                        </div>
                                        <div className="text-end d-grid gap-2 justify-items-end">
                                            <div className="price">{formatMoney(b.totalPrice)}</div>
                                            <span className={"tag " + (b.status == "confirmed" ? "tag-green" : "tag-grey")}>
                                                {b.status == "confirmed" ? "Confirmed" : "Cancelled"}
                                            </span>
                                            {canCancel && <Button size="sm" outline color="danger" onClick={() => askCancel("booking", b._id)}>Cancel</Button>}
                                        </div>
                                    </div>
                                )
                            })
                        }
                    </div>
                }

                {
                    tab == "driving" &&
                    <div className="d-grid gap-3">
                        {driverRides.length == 0 && <Alert color="info">You are not driving any rides. <Link to="/offer">Offer a ride</Link></Alert>}
                        {
                            driverRides.map((ride) => {
                                const car = ride.vehicleData[0]
                                const booked = ride.seatsTotal - ride.seatsAvailable
                                const passengers = ride.bookingData.filter((b) => b.status == "confirmed")
                                // driver money = all confirmed bookings added up
                                const earnings = passengers.reduce((sum, b) => sum + b.totalPrice, 0)
                                const canCancel = ride.status != "cancelled" && new Date(ride.departureTime) > now
                                return (
                                    <div className={"trip-card" + (ride.status == "cancelled" ? " dim" : "")} key={ride._id}>
                                        <div>
                                            <RouteLine from={ride.from} to={ride.to} fromNote={formatDateTime(ride.departureTime)} />
                                        </div>
                                        <div className="d-grid gap-1">
                                            <div className="fw-bold">{car ? `${car.make} ${car.model} · ${car.plate}` : ""}</div>
                                            <div className="small">{booked} of {ride.seatsTotal} seats booked</div>
                                            <div className="small text-muted">{formatMoney(ride.pricePerSeat)} per seat · {passengers.length} passenger booking(s)</div>
                                            {ride.status != "cancelled" && <div className="small fw-bold">{new Date(ride.departureTime) > now ? "Expected earnings" : "Earned"}: {formatMoney(earnings)}</div>}
                                            {
                                                passengers.length > 0 &&
                                                <div className="d-grid gap-2 mt-2" data-testid="passengerList">
                                                    <div className="field-label mb-0">Passengers</div>
                                                    {
                                                        passengers.map((b) => (
                                                            <div className="d-flex align-items-center gap-2" key={b._id}>
                                                                <span className="avatar">{initials(passengerName(ride, b))}</span>
                                                                <div>
                                                                    <div className="fw-bold">{passengerName(ride, b)}</div>
                                                                    <div className="small text-muted">
                                                                        {b.seats} seat(s) · {b.paymentMethod == "card" ? "Paid by card" : "Pays cash"} · {formatMoney(b.totalPrice)}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))
                                                    }
                                                </div>
                                            }
                                        </div>
                                        <div className="text-end d-grid gap-2 justify-items-end">
                                            <span className={"tag " + (ride.status == "open" ? "tag-green" : ride.status == "full" ? "tag-accent" : "tag-grey")}>
                                                {ride.status}
                                            </span>
                                            <Link className="btn btn-sm btn-navy" to={"/rides/" + ride._id}>View</Link>
                                            {canCancel && <Button size="sm" outline color="secondary" onClick={() => setRideToEdit(ride)}>Edit</Button>}
                                            {canCancel && <Button size="sm" outline color="danger" onClick={() => askCancel("ride", ride._id)}>Cancel ride</Button>}
                                        </div>
                                    </div>
                                )
                            })
                        }
                    </div>
                }
            </div>

            <EditRideModal key={rideToEdit?._id} ride={rideToEdit} isOpen={rideToEdit != null} toggle={() => setRideToEdit(null)} onSave={handleUpdateRide} />

            <Modal isOpen={modal} toggle={toggleModal}>
                <ModalHeader toggle={toggleModal}>
                    {toCancel?.type == "ride" ? "Cancel this ride?" : "Cancel this booking?"}
                </ModalHeader>
                <ModalBody>
                    {
                        toCancel?.type == "ride" ?
                            "All passengers booked on this ride will have their bookings cancelled, and card payments will be refunded."
                            :
                            "Your seats will be given back to the driver. If you paid by card, the full amount is refunded."
                    }
                </ModalBody>
                <ModalFooter>
                    <Button color="secondary" onClick={toggleModal}>Keep it</Button>
                    <Button color="danger" onClick={handleCancel}>Yes, cancel</Button>
                </ModalFooter>
            </Modal>
        </>
    )
}
