import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { FaSearch, FaLocationArrow, FaArrowRight } from "react-icons/fa"

const popularPlaces = ["Ruwi", "Sohar", "Nizwa", "Qurum", "Muscat Airport"]


export default function Home() {
    const [from, setFrom] = useState("")
    const [to, setTo] = useState("")
    const [date, setDate] = useState("")
    const navigate = useNavigate()

    const handleSearch = (e) => {
        e.preventDefault()
        const params = new URLSearchParams()
        if (from.trim()) params.set("from", from.trim())
        if (to.trim()) params.set("to", to.trim())
        if (date) params.set("date", date)
        navigate("/rides?" + params.toString())
    }

    return (
        <>
            <div className="page">
                <section className="hero">
                    <div>
                        <div className="eyebrow">Carpooling in Oman</div>
                        <h1>Same road.<br /><span>Shared cost.</span></h1>
                        <p className="hero-lead">Find drivers going your way, or share the empty seats in your car and save money .</p>
                        <form className="route-search" onSubmit={handleSearch}>
                            <div className="route">
                                <div className="route-stop">
                                    <span className="route-dot"></span>
                                    <input className="form-control" placeholder="Leaving from" aria-label="Leaving from"
                                        value={from} onChange={(e) => setFrom(e.target.value)} />
                                </div>
                                <div className="route-stop">
                                    <span className="route-dot end"></span>
                                    <input className="form-control" placeholder="Going to" aria-label="Going to"
                                        value={to} onChange={(e) => setTo(e.target.value)} />
                                </div>
                            </div>
                            <div className="route-search-bottom">
                                <input className="form-control" type="date" aria-label="Date" value={date}
                                    onChange={(e) => setDate(e.target.value)} />
                                <button className="btn btn-accent px-4" type="submit"><FaSearch /> Search</button>
                            </div>
                            <button className="btn btn-navy" type="button" onClick={() => navigate("/rides?near=1")}>
                                <FaLocationArrow /> Find rides near me
                            </button>
                        </form>
                    </div>

                    <svg className="hero-art" viewBox="0 0 400 340" aria-hidden="true">
                        <path d="M40 300 C 140 270, 40 190, 170 175 S 330 140, 270 80 S 320 25, 365 40"
                            stroke="#1c2b5a" strokeWidth="38" fill="none" strokeLinecap="round" />
                        <path d="M40 300 C 140 270, 40 190, 170 175 S 330 140, 270 80 S 320 25, 365 40"
                            stroke="#f59e0b" strokeWidth="3" strokeDasharray="12 12" fill="none" />
                        <circle cx="40" cy="300" r="16" fill="#fff" />
                        <circle cx="40" cy="300" r="7" fill="#0f1b3d" />
                        <rect x="150" y="160" width="44" height="28" rx="9" fill="#f59e0b" />
                        <circle cx="160" cy="190" r="5" fill="#0f1b3d" />
                        <circle cx="184" cy="190" r="5" fill="#0f1b3d" />
                        <path d="M365 10 c 18 0 26 14 26 24 c 0 16 -26 40 -26 40 s -26 -24 -26 -40 c 0 -10 8 -24 26 -24 z" fill="#f59e0b" />
                        <circle cx="365" cy="34" r="8" fill="#0f1b3d" />
                    </svg>
                </section>

                <h2 className="section-title">Popular places</h2>
                <div className="chips">
                    {
                        popularPlaces.map((place) => {
                            return (
                                <Link key={place} className="chip-link" to={"/rides?to=" + encodeURIComponent(place)}>
                                    <FaArrowRight /> Rides to {place}
                                </Link>
                            )
                        })
                    }
                </div>

                <h2 className="section-title">How it works</h2>
                <div className="steps">
                    <div className="step">
                        <div className="step-num">01</div>
                        <h5>Find a ride</h5>
                        <p className="text-muted">Search by place and date, or see rides leaving close to where you are.</p>
                    </div>
                    <div className="step">
                        <div className="step-num">02</div>
                        <h5>Book your seat</h5>
                        <p className="text-muted">Pay by card or cash. Book 3+ seats and get 10% off.</p>
                    </div>
                    <div className="step">
                        <div className="step-num">03</div>
                        <h5>Offer a ride</h5>
                        <p className="text-muted">Add your car, set a price per seat and share your trip.</p>
                    </div>
                </div>
            </div>
        </>
    )
}
