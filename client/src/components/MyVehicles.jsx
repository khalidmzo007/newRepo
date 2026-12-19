import { useEffect, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Formik, Form, Field, ErrorMessage } from "formik"
import { Alert, Button, Spinner } from "reactstrap"
import { FaPlus, FaTrash, FaSnowflake, FaPen } from "react-icons/fa"
import moment from "moment"
import { vehicleValidationSchema } from "../validations/rideShareValidations.jsx"
import { userVehiclesThunk, addVehicleThunk, deleteVehicleThunk, updateVehicleThunk, resetVehicleStatus } from "../features/vehicleSlice.jsx"
import { setDriver } from "../features/userSlice.jsx"
import EditVehicleModal, { colours } from "./EditVehicleModal"


export default function MyVehicles() {
    const currentUser = useSelector((state) => state.user.currentUser)
    const { userVehicles, isLoading, isError, message } = useSelector((state) => state.vehicle)
    const dispatch = useDispatch()
    const [toEdit, setToEdit] = useState(null)

    useEffect(() => {
        dispatch(resetVehicleStatus())
        dispatch(userVehiclesThunk(currentUser.email))
    }, [currentUser.email, dispatch])

    const initialValues = {
        make: "",
        model: "",
        plate: "",
        color: "",
        seats: 5,
        hasAC: true
    }

    const handleAdd = async (values, { resetForm }) => {
        const result = await dispatch(addVehicleThunk({ ...values, ownerEmail: currentUser.email }))
        if (addVehicleThunk.fulfilled.match(result)) {
            resetForm()
            dispatch(setDriver())
            dispatch(userVehiclesThunk(currentUser.email))
        }
    }

    const handleDelete = async (vehicleId) => {
        await dispatch(deleteVehicleThunk({ vehicleId, ownerEmail: currentUser.email }))
        dispatch(userVehiclesThunk(currentUser.email))
    }

    // same as MyTrips: return the error for the popup, reload the list if ok
    const handleUpdate = async (vehicleData) => {
        const result = await dispatch(updateVehicleThunk({ vehicleId: toEdit._id, vehicleData: { ...vehicleData, ownerEmail: currentUser.email } }))
        if (updateVehicleThunk.rejected.match(result)) return result.payload
        setToEdit(null)
        dispatch(userVehiclesThunk(currentUser.email))
    }

    return (
        <>
            <div className="page">
                <div className="eyebrow">Drive</div>
                <h1 className="page-title">My vehicles</h1>

                {message && <Alert color={isError ? "danger" : "success"} toggle={() => dispatch(resetVehicleStatus())}>{message}</Alert>}

                <div className="panel mb-4">
                    <h5 className="mb-3">Add a vehicle</h5>
                    <Formik initialValues={initialValues} validationSchema={vehicleValidationSchema} onSubmit={handleAdd}>
                        <Form className="row g-3 align-items-end">
                            <div className="col-md-3">
                                <label className="field-label" htmlFor="make">Make</label>
                                <Field id="make" name="make" className="form-control" placeholder="Toyota" />
                                <ErrorMessage name="make" component="p" className="field-error" />
                            </div>
                            <div className="col-md-3">
                                <label className="field-label" htmlFor="model">Model</label>
                                <Field id="model" name="model" className="form-control" placeholder="Corolla" />
                                <ErrorMessage name="model" component="p" className="field-error" />
                            </div>
                            <div className="col-md-2">
                                <label className="field-label" htmlFor="plate">Plate number</label>
                                <Field id="plate" name="plate" className="form-control" placeholder="12345 AB" maxLength={8} />
                                <ErrorMessage name="plate" component="p" className="field-error" />
                            </div>
                            <div className="col-md-2">
                                <label className="field-label" htmlFor="color">Colour</label>
                                <Field id="color" name="color" as="select" className="form-select">
                                    <option value="">Choose</option>
                                    {colours.map((c) => <option key={c} value={c}>{c}</option>)}
                                </Field>
                                <ErrorMessage name="color" component="p" className="field-error" />
                            </div>
                            <div className="col-md-2">
                                <label className="field-label" htmlFor="seats">Seats incl. driver</label>
                                <Field id="seats" name="seats" as="select" className="form-select">
                                    {[2, 3, 4, 5, 6, 7, 8, 9].map((n) => <option key={n} value={n}>{n}</option>)}
                                </Field>
                            </div>
                            <div className="col-md-6">
                                <div className="form-check form-switch">
                                    <Field id="hasAC" name="hasAC" type="checkbox" className="form-check-input" />
                                    <label className="form-check-label" htmlFor="hasAC">Has air conditioning</label>
                                </div>
                            </div>
                            <div className="col-md-6 text-md-end">
                                <Button className="btn-accent px-4" type="submit" disabled={isLoading}>
                                    {isLoading ? <Spinner size="sm" /> : <><FaPlus /> Add vehicle</>}
                                </Button>
                            </div>
                        </Form>
                    </Formik>
                </div>

                {userVehicles.length == 0 && !isLoading && <Alert color="info">No vehicles yet. Add your car to start offering rides.</Alert>}

                <div className="vehicle-grid">
                    {
                        userVehicles.map((v) => {
                            return (
                                <div className="vehicle-card" key={v._id}>
                                    <div className="plate">
                                        <span className="plate-side">OMAN</span>
                                        <span className="plate-number">{v.plate}</span>
                                    </div>
                                    <div>
                                        <div className="fw-bold">{v.make} {v.model}</div>
                                        <div className="small text-muted">{v.color} · {v.seats} seats · added {moment(v.registeredOn).format("MMM D, YYYY")}</div>
                                    </div>
                                    <div className="d-flex justify-content-between align-items-center">
                                        {v.hasAC ? <span className="tag"><FaSnowflake /> AC</span> : <span className="tag tag-grey">No AC</span>}
                                        <div className="d-flex gap-2">
                                            <Button size="sm" outline color="secondary" onClick={() => setToEdit(v)}><FaPen /> Edit</Button>
                                            <Button size="sm" outline color="danger" onClick={() => handleDelete(v._id)}><FaTrash /> Remove</Button>
                                        </div>
                                    </div>
                                </div>
                            )
                        })
                    }
                </div>
            </div>

            <EditVehicleModal key={toEdit?._id} vehicle={toEdit} isOpen={toEdit != null} toggle={() => setToEdit(null)} onSave={handleUpdate} />
        </>
    )
}
