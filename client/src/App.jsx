import "bootstrap/dist/css/bootstrap.css"
import "./styles/rideShareStyles.css"
import { useSelector } from "react-redux"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import Sidebar from "./components/Sidebar"
import Footer from "./components/Footer"
import Home from "./components/Home"
import Login from "./components/Login"
import Register from "./components/Register"
import FindRides from "./components/FindRides"
import RideDetails from "./components/RideDetails"
import OfferRide from "./components/OfferRide"
import MyTrips from "./components/MyTrips"
import MyVehicles from "./components/MyVehicles"
import About from "./components/About"


function App() {
  const currentUser = useSelector((state) => state.user.currentUser)

  return (
    <>
      <BrowserRouter>
        <div className="app-shell">
          <Sidebar />
          <div className="main-area">
            <main>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/rides" element={<FindRides />} />
                <Route path="/rides/:id" element={<RideDetails />} />
                <Route path="/about" element={<About />} />

                {/* need to be logged in for these, else go to /login */}
                <Route
                  path="/offer"
                  element={currentUser ? <OfferRide /> : <Navigate to="/login" replace state={{ from: "/offer" }} />}
                />
                <Route
                  path="/trips"
                  element={currentUser ? <MyTrips /> : <Navigate to="/login" replace state={{ from: "/trips" }} />}
                />
                <Route
                  path="/vehicles"
                  element={currentUser ? <MyVehicles /> : <Navigate to="/login" replace state={{ from: "/vehicles" }} />}
                />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </div>
      </BrowserRouter>
    </>
  )
}

export default App
