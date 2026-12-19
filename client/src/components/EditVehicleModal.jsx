import { Formik, Form, Field, ErrorMessage } from "formik"
import { Button, Modal, ModalBody, ModalFooter, ModalHeader, Spinner } from "reactstrap"
import { vehicleValidationSchema } from "../validations/rideShareValidations.jsx"

export const colours = ["White", "Silver", "Black", "Grey", "Blue", "Red", "Green", "Brown"]


// edit car popup, same yup schema as the add car form
export default function EditVehicleModal({ vehicle, isOpen, toggle, onSave }) {
    if (!vehicle) return null

    const initialValues = {
        make: vehicle.make,
        model: vehicle.model,
        plate: vehicle.plate,
        color: vehicle.color,
        seats: vehicle.seats,
        hasAC: vehicle.hasAC
    }

    // server error comes back from onSave -> show it in the popup
    const handleSubmit = async (values, { setStatus }) => {
        setStatus(null)
        const error = await onSave({ ...values, seats: Number(values.seats) })
        if (error) setStatus(error)
    }

    return (
        <Modal isOpen={isOpen} toggle={toggle}>
            <Formik initialValues={initialValues} validationSchema={vehicleValidationSchema} onSubmit={handleSubmit}>
                {({ isSubmitting, status }) => (
                    <Form>
                        <ModalHeader toggle={toggle}>Edit vehicle</ModalHeader>
                        <ModalBody className="row g-3">
                            {status && <div className="alert alert-danger py-2 mb-0" data-testid="saveError">{status}</div>}
                            <div className="col-6">
                                <label className="field-label" htmlFor="editMake">Make</label>
                                <Field id="editMake" name="make" className="form-control" />
                                <ErrorMessage name="make" component="p" className="field-error" />
                            </div>
                            <div className="col-6">
                                <label className="field-label" htmlFor="editModel">Model</label>
                                <Field id="editModel" name="model" className="form-control" />
                                <ErrorMessage name="model" component="p" className="field-error" />
                            </div>
                            <div className="col-6">
                                <label className="field-label" htmlFor="editPlate">Plate number</label>
                                <Field id="editPlate" name="plate" className="form-control" placeholder="12345 AB" maxLength={8} />
                                <ErrorMessage name="plate" component="p" className="field-error" />
                            </div>
                            <div className="col-6">
                                <label className="field-label" htmlFor="editColor">Colour</label>
                                <Field id="editColor" name="color" as="select" className="form-select">
                                    {colours.map((c) => <option key={c} value={c}>{c}</option>)}
                                </Field>
                            </div>
                            <div className="col-6">
                                <label className="field-label" htmlFor="editCarSeats">Seats incl. driver</label>
                                <Field id="editCarSeats" name="seats" as="select" className="form-select">
                                    {[2, 3, 4, 5, 6, 7, 8, 9].map((n) => <option key={n} value={n}>{n}</option>)}
                                </Field>
                            </div>
                            <div className="col-6 d-flex align-items-end">
                                <div className="form-check form-switch">
                                    <Field id="editAC" name="hasAC" type="checkbox" className="form-check-input" />
                                    <label className="form-check-label" htmlFor="editAC">Has air conditioning</label>
                                </div>
                            </div>
                        </ModalBody>
                        <ModalFooter>
                            <Button color="secondary" type="button" onClick={toggle}>Close</Button>
                            <Button className="btn-accent" type="submit" disabled={isSubmitting}>
                                {isSubmitting ? <Spinner size="sm" /> : "Save changes"}
                            </Button>
                        </ModalFooter>
                    </Form>
                )}
            </Formik>
        </Modal>
    )
}
