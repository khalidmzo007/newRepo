// about the developers - handbook wants roles, refs and the AI tools here
export default function About() {
    return (
        <>
            <div className="page" style={{ maxWidth: "960px" }}>
                <div className="eyebrow">About</div>
                <h1 className="page-title">About the developers</h1>
                <p className="lead">
                    RideShare is a carpooling web app built for CSSE4103 Full Stack Web Development.
                    Drivers share empty seats on trips they are already making; passengers find and book those seats.
                </p>

                <div className="row g-4 mb-4">
                    <div className="col-md-6">
                        <div className="panel h-100">
                            <div className="dev-card">
                                <span className="avatar avatar-accent">AF</span>
                                <div>
                                    <div className="field-label mb-1">Student 1 · 16S2062</div>
                                    <h5 className="mb-1">Almutaz Alfarsi</h5>
                                    <p className="small text-muted mb-0">
                                        Backend and database: Express API, MongoDB models, validation and business rules, Docker.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-6">
                        <div className="panel h-100">
                            <div className="dev-card">
                                <span className="avatar avatar-accent">KR</span>
                                <div>
                                    <div className="field-label mb-1">Student 2 · 16J1986</div>
                                    <h5 className="mb-1">Khalid Alrashdi</h5>
                                    <p className="small text-muted mb-0">
                                        Frontend: React pages, Redux Toolkit store, location feature, React tests.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="row g-4">
                    <div className="col-md-6">
                        <div className="panel h-100">
                            <h5>Technologies</h5>
                            <ul className="about-list">
                                <li>React 19 with Vite, React Router and reactstrap</li>
                                <li>Redux Toolkit (createAsyncThunk) and axios</li>
                                <li>Formik and Yup for forms</li>
                                <li>Node.js and Express 5 REST API</li>
                                <li>MongoDB with Mongoose: users, vehicles, rides and bookings</li>
                                <li>bcrypt for passwords</li>
                                <li>Browser Geolocation API and Google Maps embed</li>
                                <li>Vitest and React Testing Library</li>
                                <li>Docker and Docker Compose</li>
                            </ul>
                        </div>
                    </div>
                    <div className="col-md-6">
                        <div className="panel h-100">
                            <h5>References</h5>
                            <ul className="about-list small">
                                <li>CSSE4103 lecture notes and lab examples, Fall 2026</li>
                                <li>React documentation: react.dev</li>
                                <li>Redux Toolkit documentation: redux-toolkit.js.org</li>
                                <li>Express documentation: expressjs.com</li>
                                <li>Mongoose documentation: mongoosejs.com</li>
                                <li>MDN Web Docs: Geolocation API</li>
                                <li>Vitest and Testing Library documentation</li>
                            </ul>
                            <h5 className="mt-3">AI tools used</h5>
                            <p className="small text-muted mb-0">
                                Claude (Anthropic), through Claude Code, was used to help write and review code and to draft
                                parts of the report.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )


    
}
