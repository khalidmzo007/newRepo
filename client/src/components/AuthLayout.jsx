import { FaLocationArrow, FaPercent, FaMoneyBillWave } from "react-icons/fa"

// shared layout for login + register: navy panel on the left, form on the right
export default function AuthLayout({ title, highlight, text, children }) {
    return (
        <>
            <div className="auth">
                <div className="auth-art">
                    <div className="eyebrow">RideShare</div>
                    <h2>{title}<br /><span>{highlight}</span></h2>
                    <p style={{ color: "#c9d0e4" }}>{text}</p>
                    <div className="d-flex flex-wrap gap-2">
                        <span className="tag tag-accent"><FaLocationArrow /> Rides near you</span>
                        <span className="tag tag-accent"><FaPercent /> 10% off 3+ seats</span>
                        <span className="tag tag-accent"><FaMoneyBillWave /> Cash or card</span>
                    </div>
                </div>
                <div className="auth-form-side">
                    <div className="auth-form">{children}</div>
                </div>
            </div>
        </>
    )
}
