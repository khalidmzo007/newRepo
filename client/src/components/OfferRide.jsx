import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { Formik, Form, Field, ErrorMessage } from "formik"
import { Alert, Button, Spinner } from "reactstrap"
import { FaLocationArrow, FaPaperPlane } from "react-icons/fa"
import { rideValidationSchema } from "../validations/rideShareValidations.jsx"
import { addRideThunk, resetRideStatus } from "../features/rideSlice.jsx"
import { userVehiclesThunk } from "../features/vehicleSlice.jsx"
import { getMyLocation, mapUrl, accuracyText, accuracyWarning } from "../utils/location.jsx"
import { MIN_PRICE, MAX_PRICE } from "../utils/format.jsx"


export default function OfferRide() {
    const [locationError, setLocationError] = useState("")
    const [locating, setLocating] = useState(false)
    const [accuracy, setAccuracy] = useState(null)

    const currentUser = useSelector((state) => state.user.currentUser)
    const { userVehicles } = useSelector((state) => state.vehicle)
    const { isLoading, isError, message } = useSelector((state) => state.ride)
    const dispatch = useDispatch()
    const navigate = useNavigate()

    useEffect(() => {
        dispatch(resetRideStatus())
        dispatch(userVehiclesThunk(currentUser.email))
    }, [currentUser.email, dispatch])

    const initialValues = {
        vehicleId: "",
        from: "",
        to: "",
        departureTime: "",
        pricePerSeat: "",
        seats: "",
        smokingAllowed: false,
        lat: null,
        lng: null
    }

    // pickup point is wherever the driver is right now (real gps)
    const handleLocation = async (setFieldValue) => {
        setLocationError("")
        setLocating(true)
        try {
            const position = await getMyLocation()
            setFieldValue("lat", position.lat)
            setFieldValue("lng", position.lng)
            setAccuracy(position.accuracy)
        } catch (errorMessage) {
            setLocationError(errorMessage)
        }
        setLocating(false)
    }

    const handlePublish = async (values) => {
        const result = await dispatch(addRideThunk({
            driverEmail: currentUser.email,
            vehicleId: values.vehicleId,
            from: values.from,
            to: values.to,
            departureTime: new Date(values.departureTime).toISOString(),
            pricePerSeat: Number(values.pricePerSeat),
            seats: Number(values.seats),
            smokingAllowed: values.smokingAllowed,
            lat: values.lat,
            lng: values.lng
        }))
        if (addRideThunk.fulfilled.match(result)) {
            navigate("/trips", { state: { tab: "driving" } })
        }
    }

    if (userVehicles.length == 0) {
        return (
            <div className="page">
                <div className="eyebrow">Drive</div>
                <h1 className="page-title">Offer a ride</h1>
                <Alert color="info">Add your car first, then you can offer rides. <Link to="/vehicles">Go to My vehicles</Link></Alert>
            </div>
        )
    }

    return (
        <>
            <div className="page" style={{ maxWidth: "820px" }}>
                <div className="eyebrow">Drive</div>
                <h1 className="page-title">Offer a ride</h1>

                {isError && message && <Alert color="danger">{message}</Alert>}

                <Formik initialValues={initialValues} validationSchema={rideValidationSchema} onSubmit={handlePublish}>
                    {({ values, setFieldValue }) => {
                        const car = userVehicles.find((v) => v._id == values.vehicleId)
                        const seatOptions = []
                        if (car) {
                            for (let n = 1; n <= car.seats - 1; n++) seatOptions.push(n)
                        }

                        return (
                            <Form className="d-grid gap-3">
                                <div className="form-step">
                                    <div className="step-num">1</div>
                                    <div className="flex-grow-1">
                                        <h5>Your car</h5>
                                        <label className="field-label" htmlFor="vehicleId">Vehicle</label>
                                        <Field id="vehicleId" name="vehicleId" as="select" className="form-select"
                                            onChange={(e) => { setFieldValue("vehicleId", e.target.value); setFieldValue("seats", "") }}>
                                            <option value="">Choose a vehicle</option>
                                            {
                                                userVehicles.map((v) => {
                                                    return <option key={v._id} value={v._id}>{v.make} {v.model} ({v.plate})</option>
                                                })
                                            }
                                        </Field>
                                        <ErrorMessage name="vehicleId" component="p" className="field-error" />
                                    </div>
                                </div>

                                <div className="form-step">
                                    <div className="step-num">2</div>
                                    <div className="flex-grow-1">
                                        <h5>Route</h5>
                                        <div className="row g-3">
                                            <div className="col-md-6">
                                                <label className="field-label" htmlFor="from">Leaving from</label>
                                                <Field id="from" name="from" className="form-control" placeholder="e.g. Al Khoudh" />
                                                <ErrorMessage name="from" component="p" className="field-error" />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="field-label" htmlFor="to">Going to</label>
                                                <Field id="to" name="to" className="form-control" placeholder="e.g. Ruwi" />
                                                <ErrorMessage name="to" component="p" className="field-error" />
                                            </div>
                                        </div>

                                        <label className="field-label mt-3">Pickup point</label>
                                        <div className="d-flex align-items-center gap-3 flex-wrap">
                                            <Button type="button" outline className="btn-outline-accent" onClick={() => handleLocation(setFieldValue)} disabled={locating}>
                                                {locating ? <Spinner size="sm" /> : <FaLocationArrow />} {locating ? "Finding you..." : "Use my location"}
                                            </Button>
                                            <span className="text-muted small">
                                                {values.lat != null ? `${values.lat.toFixed(5)}, ${values.lng.toFixed(5)} (${accuracyText(accuracy)})` : "Not set yet"}
                                            </span>
                                        </div>
                                        {accuracyWarning(accuracy) && <p className="accuracy-warn">{accuracyWarning(accuracy)}</p>}
                                        {locationError && <p className="field-error">{locationError}</p>}
                                        <ErrorMessage name="lat" component="p" className="field-error" />
                                        {
                                            values.lat != null &&
                                            <div className="map-box mt-3">
                                                <iframe title="Pickup point" src={mapUrl(values.lat, values.lng)} />
                                            </div>
                                        }
                                    </div>
                                </div>

                                <div className="form-step">
                                    <div className="step-num">3</div>
                                    <div className="flex-grow-1">
                                        <h5>When and price</h5>
                                        <div className="row g-3">
                                            <div className="col-md-5">
                                                <label className="field-label" htmlFor="departureTime">Departure</label>
                                                <Field id="departureTime" name="departureTime" type="datetime-local" className="form-control" />
                                                <ErrorMessage name="departureTime" component="p" className="field-error" />
                                            </div>
                                            <div className="col-md-4">
                                                <label className="field-label" htmlFor="pricePerSeat">Price per seat (OMR)</label>
                                                <Field id="pricePerSeat" name="pricePerSeat" type="number" step="0.1" min={MIN_PRICE} max={MAX_PRICE} className="form-control" placeholder="1.500" />
                                                <div className="small text-muted mt-1">{MIN_PRICE.toFixed(3)} to {MAX_PRICE.toFixed(3)} OMR</div>
                                                <ErrorMessage name="pricePerSeat" component="p" className="field-error" />
                                            </div>
                                            <div className="col-md-3">
                                                <label className="field-label" htmlFor="seats">Seats</label>
                                                <Field id="seats" name="seats" as="select" className="form-select" disabled={!car}>
                                                    <option value="">-</option>
                                                    {seatOptions.map((n) => <option key={n} value={n}>{n}</option>)}
                                                </Field>
                                                <ErrorMessage name="seats" component="p" className="field-error" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="form-step">
                                    <div className="step-num">4</div>
                                    <div className="flex-grow-1">
                                        <h5>Rules</h5>
                                        <div className="form-check">
                                            <Field id="smokingAllowed" name="smokingAllowed" type="checkbox" className="form-check-input" />
                                            <label className="form-check-label" htmlFor="smokingAllowed">Smoking allowed</label>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <Button className="btn-accent btn-lg px-5" type="submit" disabled={isLoading}>
                                        {isLoading ? <Spinner size="sm" /> : <><FaPaperPlane /> Publish ride</>}
                                    </Button>
                                </div>
                            </Form>
                        )
                    }}
                </Formik>
            </div>
        </>
    )
}
