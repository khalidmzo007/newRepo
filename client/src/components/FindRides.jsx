import { useEffect, useState } from "react"
import { useSearchParams } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { Formik, Form, Field } from "formik"
import { Alert, Button, Spinner } from "reactstrap"
import { FaSearch, FaLocationArrow } from "react-icons/fa"
import { searchRidesThunk, nearbyRidesThunk } from "../features/rideSlice.jsx"
import { getMyLocation, mapUrl, accuracyText, accuracyWarning } from "../utils/location.jsx"
import RideTicket from "./RideTicket"


export default function FindRides() {
    const [searchParams, setSearchParams] = useSearchParams()
    const [myPosition, setMyPosition] = useState(null)
    const [locationError, setLocationError] = useState("")
    const [locating, setLocating] = useState(false)

    const { rides, isNearMe, isLoading, isError, message } = useSelector((state) => state.ride)
    const dispatch = useDispatch()

    // filters are kept in the url (?from=&to=...) so refresh / navbar search still work
    const filters = {
        from: searchParams.get("from") || "",
        to: searchParams.get("to") || "",
        date: searchParams.get("date") || "",
        seats: searchParams.get("seats") || "1",
        noSmoking: searchParams.get("noSmoking") == "true",
        q: searchParams.get("q") || ""
    }

    // LBS: get the real gps position, then ask the server for the closest rides
    const handleNearMe = async () => {
        setLocationError("")
        setLocating(true)
        try {
            const position = await getMyLocation()
            setMyPosition(position)
            dispatch(nearbyRidesThunk(position))
        } catch (errorMessage) {
            setLocationError(errorMessage)
        }
        setLocating(false)
    }

    useEffect(() => {
        if (searchParams.get("near") == "1") {
            handleNearMe()
        } else {
            setMyPosition(null)
            dispatch(searchRidesThunk({
                from: filters.from,
                to: filters.to,
                date: filters.date,
                seats: filters.seats,
                noSmoking: filters.noSmoking,
                q: filters.q
            }))
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchParams, dispatch])

    const handleSearch = (values) => {
        const params = {}
        if (values.from.trim()) params.from = values.from.trim()
        if (values.to.trim()) params.to = values.to.trim()
        if (values.date) params.date = values.date
        if (values.seats != "1") params.seats = values.seats
        if (values.noSmoking) params.noSmoking = "true"
        setSearchParams(params)
    }

    return (
        <>
            <div className="page">
                <div className="eyebrow">Travel</div>
                <h1 className="page-title">Find a ride</h1>

                <Formik initialValues={filters} enableReinitialize onSubmit={handleSearch}>
                    <Form className="filter-bar">
                        <div className="filter-field">
                            <label className="field-label" htmlFor="f-from">Leaving from</label>
                            <Field id="f-from" name="from" type="text" className="form-control" placeholder="e.g. Seeb" />
                        </div>
                        <div className="filter-field">
                            <label className="field-label" htmlFor="f-to">Going to</label>
                            <Field id="f-to" name="to" type="text" className="form-control" placeholder="e.g. Sohar" />
                        </div>
                        <div className="filter-field">
                            <label className="field-label" htmlFor="f-date">Date</label>
                            <Field id="f-date" name="date" type="date" className="form-control" />
                        </div>
                        <div className="filter-field small-field">
                            <label className="field-label" htmlFor="f-seats">Seats needed</label>
                            <Field id="f-seats" name="seats" as="select" className="form-select">
                                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={String(n)}>{n}</option>)}
                            </Field>
                        </div>
                        <div className="form-check mb-2">
                            <Field id="f-smoke" name="noSmoking" type="checkbox" className="form-check-input" />
                            <label className="form-check-label" htmlFor="f-smoke">No smoking</label>
                        </div>
                        <Button className="btn-accent px-4" type="submit"><FaSearch /> Search</Button>
                    </Form>
                </Formik>

                <div className="results-head">
                    <div className="text-muted">
                        {isLoading ? <Spinner size="sm" /> : <>{rides.length} ride{rides.length == 1 ? "" : "s"} found</>}
                        {filters.q && !isNearMe && <> for “{filters.q}”</>}
                    </div>
                    <Button className="btn-outline-accent" outline onClick={handleNearMe} disabled={locating}>
                        {locating ? <><Spinner size="sm" /> Finding you...</> : <><FaLocationArrow /> Use my location</>}
                    </Button>
                </div>

                {locationError && <Alert color="warning">{locationError}</Alert>}
                {isError && message && <Alert color="danger">{message}</Alert>}

                {
                    isNearMe && myPosition &&
                    <div className="near-head">
                        <div>
                            <div className="fw-bold">Rides near you</div>
                            <div className="small text-muted">Closest pickup points to you first (within 25 km).</div>
                        </div>
                        <span className="tag">You: {myPosition.lat.toFixed(5)}, {myPosition.lng.toFixed(5)} ({accuracyText(myPosition.accuracy)})</span>
                    </div>
                }
                {isNearMe && myPosition && accuracyWarning(myPosition.accuracy) && <p className="accuracy-warn mb-3">{accuracyWarning(myPosition.accuracy)}</p>}

                {
                    (!isLoading && rides.length == 0) ?
                        <Alert color="info">No rides found. Try other filters.</Alert>
                        :
                        <div className="ticket-list">
                            {
                                rides.map((ride) => {
                                    return <RideTicket ride={ride} key={ride._id} />
                                })
                            }
                        </div>
                }

                {
                    isNearMe && myPosition &&
                    <div className="map-box mt-4" style={{ maxWidth: "520px" }}>
                        <iframe title="Your location" src={mapUrl(myPosition.lat, myPosition.lng)} />
                    </div>
                }
            </div>
        </>
    )
}
