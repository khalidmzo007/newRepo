import { useState } from "react"
import { Link, NavLink, useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import { FaRoute, FaHome, FaSearch, FaTicketAlt, FaPlusCircle, FaCar, FaInfoCircle, FaSignOutAlt, FaBars } from "react-icons/fa"
import { logout } from "../features/userSlice.jsx"
import { initials } from "../utils/format.jsx"


export default function Sidebar() {
    const [searchText, setSearchText] = useState("")
    const [menuOpen, setMenuOpen] = useState(false)

    const currentUser = useSelector((state) => state.user.currentUser)
    const dispatch = useDispatch()
    const navigate = useNavigate()

    // navbar search -> /rides?q=whatever they typed
    const handleSearch = (e) => {
        e.preventDefault()
        const text = searchText.trim()
        navigate(text ? "/rides?q=" + encodeURIComponent(text) : "/rides")
        setSearchText("")
        setMenuOpen(false)
    }

    const handleLogout = () => {
        dispatch(logout())
        setMenuOpen(false)
        navigate("/")
    }

    const closeMenu = () => setMenuOpen(false)
    const linkClass = ({ isActive }) => "side-link" + (isActive ? " active" : "")

    return (
        <>
            <aside className="sidebar">
                <div className="sidebar-top">
                    <Link className="brand" to="/" onClick={closeMenu}>
                        <span className="brand-mark"><FaRoute /></span>
                        RideShare
                    </Link>
                    <button className="menu-toggle" type="button" onClick={() => setMenuOpen(!menuOpen)}>
                        <FaBars /> Menu
                    </button>
                </div>

                <div className={"sidebar-body" + (menuOpen ? " open" : "")}>
                    <form className="side-search" role="search" onSubmit={handleSearch}>
                        <input
                            data-testid="searchInput"
                            type="search"
                            placeholder="Search a place..."
                            aria-label="Search rides"
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                        />
                        <button data-testid="searchBtn" type="submit">Search</button>
                    </form>

                    <nav>
                        <div className="side-group-label">Travel</div>
                        <NavLink className={linkClass} to="/" end onClick={closeMenu}><FaHome /> Home</NavLink>
                        <NavLink className={linkClass} to="/rides" onClick={closeMenu}><FaSearch /> Find a ride</NavLink>
                        {currentUser && <NavLink className={linkClass} to="/trips" onClick={closeMenu}><FaTicketAlt /> My trips</NavLink>}
                    </nav>

                    {
                        currentUser &&
                        <nav>
                            <div className="side-group-label">Drive</div>
                            <NavLink className={linkClass} to="/offer" onClick={closeMenu}><FaPlusCircle /> Offer a ride</NavLink>
                            <NavLink className={linkClass} to="/vehicles" onClick={closeMenu}><FaCar /> My vehicles</NavLink>
                        </nav>
                    }

                    <nav>
                        <div className="side-group-label">More</div>
                        <NavLink className={linkClass} to="/about" onClick={closeMenu}><FaInfoCircle /> About</NavLink>
                    </nav>

                    {
                        currentUser ?
                            <div className="side-user">
                                <span className="avatar avatar-accent">{initials(currentUser.userName)}</span>
                                <span className="side-user-name">Hi, {currentUser.userName.split(" ")[0]}</span>
                                <button className="btn btn-sm btn-ghost-light" onClick={handleLogout} title="Log out" aria-label="Log out">
                                    <FaSignOutAlt />
                                </button>
                            </div>
                            :
                            <div className="side-auth">
                                <Link className="btn btn-accent" to="/register" onClick={closeMenu}>Sign up</Link>
                                <Link className="btn btn-ghost-light" to="/login" onClick={closeMenu}>Log in</Link>
                            </div>
                    }
                </div>
            </aside>
        </>
    )
}
