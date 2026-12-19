import { useEffect } from "react"
import { Alert, FormGroup, Label, Button, Spinner } from "reactstrap"
import { Formik, Form, Field, ErrorMessage } from "formik"
import { FaUserPlus } from "react-icons/fa"
import { Link, useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { registerValidationSchema, passwordRules } from "../validations/rideShareValidations.jsx"
import { registerThunk, resetStatus } from "../features/userSlice.jsx"
import AuthLayout from "./AuthLayout"


export default function Register() {
    const { isLoading, isError, message } = useSelector((state) => state.user)
    const dispatch = useDispatch()
    const navigate = useNavigate()

    useEffect(() => {
        dispatch(resetStatus())
    }, [dispatch])

    const initialValues = {
        userName: "",
        email: "",
        password: "",
        confPassword: ""
    }

    const handleRegister = async (values) => {
        const result = await dispatch(registerThunk({
            userName: values.userName,
            email: values.email,
            password: values.password
        }))
        if (registerThunk.fulfilled.match(result)) {
            navigate("/login", { state: { registered: true } })
        }
    }

    return (
        <AuthLayout title="Join the road." highlight="Share the cost." text="One account to book seats as a passenger and to offer rides as a driver.">
            {isError && message && <Alert color="danger">{message}</Alert>}

            <div className="eyebrow">Account</div>
            <h1 className="page-title">Create an account</h1>

            <Formik
                initialValues={initialValues}
                validationSchema={registerValidationSchema}
                onSubmit={handleRegister}
            >
                {({ values }) => (
                <Form>
                    <FormGroup>
                        <Label className="field-label" for="userName">Full name</Label>
                        <Field data-testid="inputName" id="userName" type="text" name="userName" placeholder="Enter your full name" className="form-control" />
                        <ErrorMessage name="userName" component="p" className="field-error" />
                    </FormGroup>

                    <FormGroup>
                        <Label className="field-label" for="email">Email</Label>
                        <Field data-testid="inputEmail" id="email" type="email" name="email" placeholder="Enter your email" className="form-control" />
                        <ErrorMessage name="email" component="p" className="field-error" />
                    </FormGroup>

                    <FormGroup>
                        <Label className="field-label" for="password">Password</Label>
                        <Field data-testid="inputPassword" id="password" type="password" name="password" placeholder="e.g. Ride@2026" className="form-control" />
                        <ErrorMessage name="password" component="p" className="field-error" />
                        {/* shows which rules are done while typing */}
                        <ul className="pw-rules" data-testid="passwordRules">
                            {
                                passwordRules.map((rule) => {
                                    const ok = values.password != "" && rule.test(values.password)
                                    return <li key={rule.text} className={ok ? "ok" : ""}>{ok ? "✓" : "•"} {rule.text}</li>
                                })
                            }
                        </ul>
                    </FormGroup>

                    <FormGroup>
                        <Label className="field-label" for="confPassword">Confirm password</Label>
                        <Field data-testid="inputConfPassword" id="confPassword" type="password" name="confPassword" placeholder="Type the password again" className="form-control" />
                        <ErrorMessage name="confPassword" component="p" className="field-error" />
                    </FormGroup>

                    <Button data-testid="registerBtn" className="btn-accent btn-lg w-100" type="submit" disabled={isLoading}>
                        {isLoading ? <Spinner size="sm" /> : <><FaUserPlus /> Sign up</>}
                    </Button>
                    <p className="small mt-3 mb-0">Already have an account? <Link to="/login">Log in</Link></p>
                </Form>
                )}
            </Formik>
        </AuthLayout>
    )
}
