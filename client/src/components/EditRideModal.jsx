import { Formik, Form, Field, ErrorMessage } from "formik"
import { Button, Modal, ModalBody, ModalFooter, ModalHeader, Spinner } from "reactstrap"
import moment from "moment"
import { editRideValidationSchema } from "../validations/rideShareValidations.jsx"


// edit ride popup (my trips > driving). can't change the route or the car here
// onSave sends it up to MyTrips, server still checks everything
export default function EditRideModal({ ride, isOpen, toggle, onSave }) {
    if (!ride) return null

    const car = ride.vehicleData?.[0]
    const bookedSeats = ride.seatsTotal - ride.seatsAvailable
    const minSeats = Math.max(1, bookedSeats)
    const maxSeats = car ? car.seats - 1 : ride.seatsTotal

    const seatOptions = []
    for (let n = minSeats; n <= maxSeats; n++) seatOptions.push(n)

    const initialValues = {
        departureTime: moment(ride.departureTime).format("YYYY-MM-DDTHH:mm"),
        pricePerSeat: ride.pricePerSeat,
        seats: ride.seatsTotal,
        smokingAllowed: ride.smokingAllowed
    }

    // if the server says no, onSave gives back its message and I show it in the popup
    const handleSubmit = async (values, { setStatus }) => {
        setStatus(null)
        const error = await onSave({
            departureTime: new Date(values.departureTime).toISOString(),
            pricePerSeat: Number(values.pricePerSeat),
            seats: Number(values.seats),
            smokingAllowed: values.smokingAllowed
        })
        if (error) setStatus(error)
    }

    return (
        <Modal isOpen={isOpen} toggle={toggle}>
            <Formik initialValues={initialValues} validationSchema={editRideValidationSchema} onSubmit={handleSubmit}>
                {({ isSubmitting, status }) => (
                    <Form>
                        <ModalHeader toggle={toggle}>Edit ride: {ride.from} to {ride.to}</ModalHeader>
                        <ModalBody className="d-grid gap-3">
                            {status && <div className="alert alert-danger py-2 mb-0" data-testid="saveError">{status}</div>}
                            <div>
                                <label className="field-label" htmlFor="editDeparture">Departure</label>
                                <Field id="editDeparture" name="departureTime" type="datetime-local" className="form-control" data-testid="editDeparture" />
                                <ErrorMessage name="departureTime" component="p" className="field-error" />
                            </div>
                            <div className="row g-3">
                                <div className="col-6">
                                    <label className="field-label" htmlFor="editPrice">Price per seat (OMR)</label>
                                    <Field id="editPrice" name="pricePerSeat" type="number" step="0.1" className="form-control"
                                        disabled={bookedSeats > 0} data-testid="editPrice" />
                                    <ErrorMessage name="pricePerSeat" component="p" className="field-error" />
                                </div>
                                <div className="col-6">
                                    <label className="field-label" htmlFor="editSeats">Seats</label>
                                    <Field id="editSeats" name="seats" as="select" className="form-select" data-testid="editSeats">
                                        {seatOptions.map((n) => <option key={n} value={n}>{n}</option>)}
                                    </Field>
                                </div>
                            </div>
                            {
                                bookedSeats > 0 &&
                                <p className="small text-muted mb-0" data-testid="bookedNote">
                                    {bookedSeats} seat(s) already booked, so the price is fixed and the seats cannot go below {bookedSeats}.
                                </p>
                            }
                            <div className="form-check">
                                <Field id="editSmoking" name="smokingAllowed" type="checkbox" className="form-check-input" />
                                <label className="form-check-label" htmlFor="editSmoking">Smoking allowed</label>
                            </div>
                        </ModalBody>
                        <ModalFooter>
                            <Button color="secondary" type="button" onClick={toggle}>Close</Button>
                            <Button className="btn-accent" type="submit" disabled={isSubmitting} data-testid="saveRideBtn">
                                {isSubmitting ? <Spinner size="sm" /> : "Save changes"}
                            </Button>
                        </ModalFooter>
                    </Form>
                )}
            </Formik>
        </Modal>
    )
}
