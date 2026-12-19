import { Link } from "react-router-dom"
import { FaSmokingBan, FaSmoking, FaSnowflake, FaMapMarkerAlt } from "react-icons/fa"
import RouteLine from "./RouteLine"
import { formatDateTime, formatMoney, initials } from "../utils/format.jsx"


// one ride card in the find a ride list
export default function RideTicket({ ride }) {
    const driver = ride.driverData[0]
    const car = ride.vehicleData[0]

    return (
        <>
            <div className="ticket">
                <div className="ticket-main">
                    <RouteLine from={ride.from} to={ride.to} fromNote={formatDateTime(ride.departureTime)} />
                    <div className="ticket-info">
                        <div className="d-flex align-items-center gap-2">
                            <span className="avatar">{initials(driver?.userName)}</span>
                            <div>
                                <div className="fw-bold">{driver?.userName}</div>
                                <div className="small text-muted">{car ? car.make + " " + car.model : ""}</div>
                            </div>
                        </div>
                        <div className="d-flex flex-wrap gap-2">
                            {
                                ride.smokingAllowed ?
                                    <span className="tag"><FaSmoking /> Smoking ok</span>
                                    :
                                    <span className="tag"><FaSmokingBan /> No smoking</span>
                            }
                            {car?.hasAC && <span className="tag"><FaSnowflake /> AC</span>}
                            {
                                ride.distanceKm != undefined &&
                                <span className="tag tag-green"><FaMapMarkerAlt /> Pickup {ride.distanceKm} km away</span>
                            }
                        </div>
                    </div>
                </div>
                <div className="ticket-stub">
                    <div className="price">
                        {formatMoney(ride.pricePerSeat)}
                        <small>per seat</small>
                    </div>
                    <span className="tag tag-accent">{ride.seatsAvailable} seat{ride.seatsAvailable == 1 ? "" : "s"} left</span>
                    <Link to={"/rides/" + ride._id} className="btn btn-navy btn-sm w-100">View ride</Link>
                </div>
            </div>
        </>
    )
}
