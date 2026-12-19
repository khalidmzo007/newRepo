import { Alert, FormGroup, Label, Button, Spinner } from "reactstrap"
import { Formik, Form, Field, ErrorMessage } from "formik"
import { FaSignInAlt } from "react-icons/fa"
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { loginValidationSchema } from "../validations/rideShareValidations.jsx"
import { loginThunk } from "../features/userSlice.jsx"
import AuthLayout from "./AuthLayout"


export default function Login() {
    const { currentUser, isLoading, isError, message } = useSelector((state) => state.user)
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const location = useLocation()

    // after login go back to where they came from (e.g. /offer)
    const goTo = location.state?.from || "/rides"

    const initialValues = {
        email: "",
        password: ""
    }

    const handleLogin = async (values) => {
        const result = await dispatch(loginThunk(values))
        if (loginThunk.fulfilled.match(result)) {
            navigate(goTo, { replace: true })
        }
    }

    if (currentUser) {
        return <Navigate to={goTo} replace />
    }

    return (
        <AuthLayout title="Welcome back." highlight="Where to today?" text="Log in to book seats, see your trips and offer rides.">
            {location.state?.registered && <Alert color="success">Account created. You can log in now.</Alert>}
            {isError && message && <Alert color="danger">{message}</Alert>}

            <div className="eyebrow">Account</div>
            <h1 className="page-title">Log in</h1>

            <Formik
                initialValues={initialValues}
                validationSchema={loginValidationSchema}
                onSubmit={handleLogin}
            >
                <Form>
                    <FormGroup>
                        <Label className="field-label" for="email">Email</Label>
                        <Field
                            data-testid="inputEmail"
                            id="email"
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            className="form-control"
                        />
                        <ErrorMessage name="email" component="p" className="field-error" />
                    </FormGroup>

                    <FormGroup>
                        <Label className="field-label" for="password">Password</Label>
                        <Field
                            data-testid="inputPassword"
                            id="password"
                            type="password"
                            name="password"
                            placeholder="Enter your password"
                            className="form-control"
                        />
                        <ErrorMessage name="password" component="p" className="field-error" />
                    </FormGroup>

                    <Button data-testid="loginBtn" className="btn-accent btn-lg w-100" type="submit" disabled={isLoading}>
                        {isLoading ? <Spinner size="sm" /> : <><FaSignInAlt /> Log in</>}
                    </Button>
                    <p className="small mt-3 mb-1">No account? <Link to="/register">Sign up</Link></p>
                    
                </Form>
            </Formik>
        </AuthLayout>
    )
}
