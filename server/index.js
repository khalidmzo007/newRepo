import express from "express"
import cors from "cors"
import "dotenv/config"
import mongoose from "mongoose"
import bcrypt from "bcrypt"
import path from "path"
import userModel from "./models/user.js"
import vehicleModel from "./models/vehicle.js"
import rideModel from "./models/ride.js"
import bookingModel from "./models/booking.js"

const RideShareApp = new express()

RideShareApp.use(express.json())
RideShareApp.use(cors())
// react build goes in public/ (docker does this), so the site + api run on one port
RideShareApp.use(express.static("public"))

const PORT = process.env.PORT || 3000

RideShareApp.listen(PORT, async () => {
    try {
        console.log(`Server running at port ${PORT}`)
        await mongoose.connect(process.env.MONGO_URL)
        console.log("Database connected !")

        // empty db on first run -> put the sample data in (only if SEED_IF_EMPTY is on)
        if (process.env.SEED_IF_EMPTY == "true" && await userModel.countDocuments() == 0) {
            const { default: seedDatabase } = await import("./seedData.js")
            await seedDatabase()
        }
    } catch (err) {
        console.log(err)
    }
})


// ---------- helpers ----------

const emailRegEx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// checks a new password, gives back the first thing wrong with it ("" = ok)
// same rules as the register page
const checkPassword = (password, email) => {
    if (password.length < 8) return "Password must be at least 8 characters"
    if (password.length > 64) return "Password must be at most 64 characters"
    if (!/[A-Z]/.test(password)) return "Password needs an uppercase letter"
    if (!/[a-z]/.test(password)) return "Password needs a lowercase letter"
    if (!/[0-9]/.test(password)) return "Password needs a number"
    if (!/[^A-Za-z0-9\s]/.test(password)) return "Password needs a special character (e.g. @ # $ !)"
    if (/\s/.test(password)) return "Password cannot contain spaces"
    if (password.toLowerCase() == email) return "Password cannot be your email"
    return ""
}

// oman plates = max 5 numbers + 1 or 2 letters (12345 AB, 4521 K)
// "4521ab" -> "4521 AB", null if it is not a real plate
const cleanPlate = (plate) => {
    const match = String(plate || "").trim().toUpperCase().match(/^(\d{1,5})\s*([A-Z]{1,2})$/)
    return match ? `${match[1]} ${match[2]}` : null
}

// escape the search text so things like ( or + don't break the regex
const escapeText = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

// 1 OMR = 1000 baisa so money is rounded to 3 decimals
const round3 = (num) => Math.round(num * 1000) / 1000

// min / max price per seat. 20 OMR is already more than the bus to salalah
// so a carpool seat should never cost more than that
const MIN_PRICE = 0.5
const MAX_PRICE = 20

// price has to be between the limits and go up in 100 baisa steps ("" = ok)
const checkPrice = (pricePerSeat) => {
    if (isNaN(pricePerSeat) || pricePerSeat < MIN_PRICE || pricePerSeat > MAX_PRICE) {
        return `Price per seat must be between ${MIN_PRICE.toFixed(3)} and ${MAX_PRICE.toFixed(3)} OMR`
    }
    if (Math.round(pricePerSeat * 1000) % 100 != 0) {
        return "Price per seat must be in steps of 0.100 OMR (100 baisa)"
    }
    return ""
}

// price = seats x pricePerSeat, 3+ seats get 10% off
const calcPrice = (seats, pricePerSeat) => {
    const subTotal = round3(seats * pricePerSeat)
    const discount = (seats >= 3) ? round3(subTotal * 0.10) : 0
    const totalPrice = round3(subTotal - discount)
    return { subTotal, discount, totalPrice }
}

// km between two gps points (haversine, see refs in report)
const getDistanceKm = (lat1, lng1, lat2, lng2) => {
    const earthRadius = 6371
    const toRad = (deg) => deg * Math.PI / 180
    const dLat = toRad(lat2 - lat1)
    const dLng = toRad(lng2 - lng1)
    const a = Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2
    return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

// add the driver + car to each ride, and hide the password
const rideLookups = [
    {
        $lookup: {
            from: "UsersTbl",
            localField: "driverEmail",
            foreignField: "email",
            as: "driverData"
        }
    },
    {
        $lookup: {
            from: "VehiclesTbl",
            localField: "vehicleId",
            foreignField: "_id",
            as: "vehicleData"
        }
    },
    {
        $project: {
            "driverData._id": 0,
            "driverData.password": 0
        }
    }
]


// ---------- users ----------

RideShareApp.post("/addUser", async (req, res) => {
    try {
        const email = (req.body.email || "").trim().toLowerCase()
        const password = String(req.body.password || "")
        const userName = (req.body.userName || "").trim()

        if (!emailRegEx.test(email)) {
            return res.status(400).send({ message: "Enter a valid email address" })
        }
        const passwordProblem = checkPassword(password, email)
        if (passwordProblem) {
            return res.status(400).send({ message: passwordProblem })
        }
        if (userName.length < 3) {
            return res.status(400).send({ message: "Name must be at least 3 characters" })
        }

        const myResult = await userModel.findOne({ email: email })
        if (myResult) {
            return res.status(400).send({ message: "User already exist!" })
        }

        const encryptedPassword = await bcrypt.hash(password, 10)
        await userModel.create({
            email: email,
            password: encryptedPassword,
            userName: userName
        })
        res.send({ message: "New User Added!" })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error" })
    }
})


RideShareApp.post("/userLogin", async (req, res) => {
    try {
        const email = (req.body.email || "").trim().toLowerCase()
        const myResult = await userModel.findOne({ email: email })
        if (myResult) {
            const chkPassword = await bcrypt.compare(req.body.password || "", myResult.password)
            if (chkPassword) {
                const currentUser = {
                    email: myResult.email,
                    userName: myResult.userName,
                    isDriver: myResult.isDriver
                }
                return res.send({ currentUser: currentUser, message: "Login Success !" })
            }
        }
        res.status(401).send({ message: "Invalid email or password" })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error" })
    }
})


// ---------- vehicles ----------

RideShareApp.get("/userVehicles/:email", async (req, res) => {
    try {
        const myResult = await vehicleModel.find({ ownerEmail: req.params.email }).sort({ registeredOn: -1 })
        res.send({ userVehicles: myResult })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error" })
    }
})


RideShareApp.post("/addVehicle", async (req, res) => {
    try {
        const owner = await userModel.findOne({ email: req.body.ownerEmail })
        if (!owner) {
            return res.status(400).send({ message: "Please log in again" })
        }

        const make = (req.body.make || "").trim()
        const model = (req.body.model || "").trim()
        const color = (req.body.color || "").trim()
        const plate = cleanPlate(req.body.plate)
        const seats = Number(req.body.seats)

        if (make == "" || model == "" || color == "") {
            return res.status(400).send({ message: "Make, model and colour are required" })
        }
        if (!plate) {
            return res.status(400).send({ message: "Plate must be up to 5 numbers then 1 or 2 letters (e.g. 12345 AB)" })
        }
        if (!Number.isInteger(seats) || seats < 2 || seats > 9) {
            return res.status(400).send({ message: "Seats must be between 2 and 9" })
        }

        const samePlate = await vehicleModel.findOne({ plate: plate })
        if (samePlate) {
            return res.status(400).send({ message: "This plate is already registered" })
        }

        await vehicleModel.create({
            ownerEmail: owner.email,
            make: make,
            model: model,
            plate: plate,
            color: color,
            seats: seats,
            hasAC: req.body.hasAC == true
        })
        // has a car now so he can offer rides
        await userModel.updateOne({ email: owner.email }, { isDriver: true })
        res.send({ message: "Vehicle added!" })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error" })
    }
})


RideShareApp.delete("/deleteVehicle/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).send({ message: "Vehicle not found!" })
        }
        const vehicle = await vehicleModel.findById(req.params.id)
        if (!vehicle || vehicle.ownerEmail != req.query.ownerEmail) {
            return res.status(400).send({ message: "Vehicle not found!" })
        }

        const upcomingRide = await rideModel.findOne({
            vehicleId: vehicle._id,
            status: { $ne: "cancelled" },
            departureTime: { $gt: new Date() }
        })
        if (upcomingRide) {
            return res.status(400).send({ message: "This car has upcoming rides. Cancel them first." })
        }

        await vehicleModel.findByIdAndDelete(vehicle._id)
        res.send({ message: "Vehicle removed!" })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error" })
    }
})


// edit car - same checks as addVehicle + can't drop seats below what his rides need
RideShareApp.put("/updateVehicle/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).send({ message: "Vehicle not found!" })
        }
        const vehicle = await vehicleModel.findById(req.params.id)
        if (!vehicle || vehicle.ownerEmail != req.body.ownerEmail) {
            return res.status(400).send({ message: "Vehicle not found!" })
        }

        const make = (req.body.make || "").trim()
        const model = (req.body.model || "").trim()
        const color = (req.body.color || "").trim()
        const plate = cleanPlate(req.body.plate)
        const seats = Number(req.body.seats)

        if (make == "" || model == "" || color == "") {
            return res.status(400).send({ message: "Make, model and colour are required" })
        }
        if (!plate) {
            return res.status(400).send({ message: "Plate must be up to 5 numbers then 1 or 2 letters (e.g. 12345 AB)" })
        }
        if (!Number.isInteger(seats) || seats < 2 || seats > 9) {
            return res.status(400).send({ message: "Seats must be between 2 and 9" })
        }

        const samePlate = await vehicleModel.findOne({ plate: plate, _id: { $ne: vehicle._id } })
        if (samePlate) {
            return res.status(400).send({ message: "This plate is already registered" })
        }

        // biggest upcoming ride decides the min seats (its seats + 1 for the driver)
        const biggestRide = await rideModel.findOne({
            vehicleId: vehicle._id,
            status: { $ne: "cancelled" },
            departureTime: { $gt: new Date() }
        }).sort({ seatsTotal: -1 })
        if (biggestRide && seats < biggestRide.seatsTotal + 1) {
            return res.status(400).send({ message: `An upcoming ride offers ${biggestRide.seatsTotal} seats, so this car needs at least ${biggestRide.seatsTotal + 1}` })
        }

        vehicle.make = make
        vehicle.model = model
        vehicle.plate = plate
        vehicle.color = color
        vehicle.seats = seats
        vehicle.hasAC = req.body.hasAC == true
        await vehicle.save()
        res.send({ message: "Vehicle updated!" })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error" })
    }
})


// ---------- rides ----------

// search: /searchRides?from=&to=&date=&seats=&noSmoking=&q=  (q comes from the navbar search)
RideShareApp.get("/searchRides", async (req, res) => {
    try {
        const filter = {
            status: "open",
            departureTime: { $gt: new Date() }
        }

        if (req.query.from) {
            filter.from = { $regex: escapeText(req.query.from), $options: "i" }
        }
        if (req.query.to) {
            filter.to = { $regex: escapeText(req.query.to), $options: "i" }
        }
        if (req.query.q) {
            const q = { $regex: escapeText(req.query.q), $options: "i" }
            filter.$or = [{ from: q }, { to: q }]
        }
        if (req.query.date) {
            const dayStart = new Date(req.query.date + "T00:00:00")
            const dayEnd = new Date(req.query.date + "T23:59:59")
            if (!isNaN(dayStart)) {
                filter.departureTime = {
                    $gt: (dayStart > new Date()) ? dayStart : new Date(),
                    $lte: dayEnd
                }
            }
        }
        if (req.query.seats) {
            filter.seatsAvailable = { $gte: Number(req.query.seats) || 1 }
        }
        if (req.query.noSmoking == "true") {
            filter.smokingAllowed = false
        }

        const myResult = await rideModel.aggregate([
            { $match: filter },
            ...rideLookups,
            { $sort: { departureTime: 1 } }
        ])
        res.send({ rides: myResult, message: myResult.length })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error" })
    }
})


// LBS part - rides with a pickup point within maxKm (25 by default) of the user, closest first
RideShareApp.get("/nearbyRides", async (req, res) => {
    try {
        const lat = Number(req.query.lat)
        const lng = Number(req.query.lng)
        const maxKm = Number(req.query.maxKm) || 25

        if (req.query.lat == undefined || req.query.lng == undefined ||
            isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
            return res.status(400).send({ message: "Your location is not valid" })
        }

        const openRides = await rideModel.aggregate([
            { $match: { status: "open", departureTime: { $gt: new Date() } } },
            ...rideLookups
        ])

        const nearRides = openRides
            .map((ride) => {
                ride.distanceKm = Math.round(getDistanceKm(lat, lng, ride.lat, ride.lng) * 10) / 10
                return ride
            })
            .filter((ride) => ride.distanceKm <= maxKm)
            .sort((a, b) => a.distanceKm - b.distanceKm)

        res.send({ rides: nearRides, message: nearRides.length })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error" })
    }
})


RideShareApp.get("/loadRide/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(404).send({ message: "Ride not found!" })
        }
        const myResult = await rideModel.aggregate([
            { $match: { _id: new mongoose.Types.ObjectId(req.params.id) } },
            ...rideLookups
        ])
        if (myResult.length == 0) {
            return res.status(404).send({ message: "Ride not found!" })
        }
        res.send({ ride: myResult[0], message: "Ride Loaded!" })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error" })
    }
})


// my trips > rides I'm driving (with the bookings on each)
RideShareApp.get("/driverRides/:email", async (req, res) => {
    try {
        const myResult = await rideModel.aggregate([
            { $match: { driverEmail: req.params.email } },
            {
                $lookup: {
                    from: "BookingsTbl",
                    localField: "_id",
                    foreignField: "rideId",
                    as: "bookingData"
                }
            },
            // names of the people who booked (only name + email, no password)
            {
                $lookup: {
                    from: "UsersTbl",
                    localField: "bookingData.passengerEmail",
                    foreignField: "email",
                    pipeline: [{ $project: { _id: 0, email: 1, userName: 1 } }],
                    as: "passengerData"
                }
            },
            ...rideLookups,
            { $sort: { departureTime: -1 } }
        ])
        res.send({ driverRides: myResult })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error" })
    }
})


RideShareApp.post("/addRide", async (req, res) => {
    try {
        const driver = await userModel.findOne({ email: req.body.driverEmail })
        if (!driver) {
            return res.status(400).send({ message: "Please log in again" })
        }

        if (!mongoose.isValidObjectId(req.body.vehicleId)) {
            return res.status(400).send({ message: "Choose one of your vehicles" })
        }
        const vehicle = await vehicleModel.findById(req.body.vehicleId)
        if (!vehicle || vehicle.ownerEmail != driver.email) {
            return res.status(400).send({ message: "Choose one of your vehicles" })
        }

        const from = (req.body.from || "").trim()
        const to = (req.body.to || "").trim()
        const departureTime = new Date(req.body.departureTime)
        const pricePerSeat = Number(req.body.pricePerSeat)
        const seats = Number(req.body.seats)
        const lat = Number(req.body.lat)
        const lng = Number(req.body.lng)

        if (from == "" || to == "") {
            return res.status(400).send({ message: "From and To are required" })
        }
        if (from.toLowerCase() == to.toLowerCase()) {
            return res.status(400).send({ message: "From and To must be different" })
        }
        if (isNaN(departureTime) || departureTime <= new Date()) {
            return res.status(400).send({ message: "Departure time must be in the future" })
        }
        const priceProblem = checkPrice(pricePerSeat)
        if (priceProblem) {
            return res.status(400).send({ message: priceProblem })
        }
        // driver takes a seat so max is car seats - 1
        if (!Number.isInteger(seats) || seats < 1 || seats > vehicle.seats - 1) {
            return res.status(400).send({ message: `Seats must be between 1 and ${vehicle.seats - 1} for this car` })
        }
        if (req.body.lat == null || req.body.lng == null ||
            isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
            return res.status(400).send({ message: "Set the pickup point with 'Use my location'" })
        }

        await rideModel.create({
            driverEmail: driver.email,
            vehicleId: vehicle._id,
            from: from,
            to: to,
            departureTime: departureTime,
            pricePerSeat: round3(pricePerSeat),
            seatsTotal: seats,
            seatsAvailable: seats,
            smokingAllowed: req.body.smokingAllowed == true,
            lat: lat,
            lng: lng,
            status: "open"
        })
        res.send({ message: "Ride published!" })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error" })
    }
})


// cancel ride -> cancel all its bookings too
RideShareApp.put("/cancelRide/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).send({ message: "Ride not found!" })
        }
        const ride = await rideModel.findById(req.params.id)
        if (!ride || ride.driverEmail != req.body.driverEmail) {
            return res.status(400).send({ message: "Ride not found!" })
        }
        if (ride.status == "cancelled") {
            return res.status(400).send({ message: "This ride is already cancelled" })
        }

        ride.status = "cancelled"
        await ride.save()
        // card people already paid so refund them, cash people just get cancelled
        await bookingModel.updateMany({ rideId: ride._id, status: "confirmed", isPaid: true }, { status: "cancelled", isRefunded: true })
        await bookingModel.updateMany({ rideId: ride._id, status: "confirmed" }, { status: "cancelled" })
        res.send({ message: "Ride cancelled! Card payments were refunded." })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error" })
    }
})


// edit ride (time, price, seats, smoking). from/to and car stay the same
RideShareApp.put("/updateRide/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).send({ message: "Ride not found!" })
        }
        const ride = await rideModel.findById(req.params.id)
        if (!ride || ride.driverEmail != req.body.driverEmail) {
            return res.status(400).send({ message: "Ride not found!" })
        }
        if (ride.status == "cancelled") {
            return res.status(400).send({ message: "A cancelled ride cannot be changed" })
        }
        if (ride.departureTime <= new Date()) {
            return res.status(400).send({ message: "This ride has already left" })
        }

        const vehicle = await vehicleModel.findById(ride.vehicleId)
        const departureTime = new Date(req.body.departureTime)
        const pricePerSeat = round3(Number(req.body.pricePerSeat))
        const seats = Number(req.body.seats)
        const bookedSeats = ride.seatsTotal - ride.seatsAvailable

        if (isNaN(departureTime) || departureTime <= new Date()) {
            return res.status(400).send({ message: "Departure time must be in the future" })
        }
        // someone already booked at this price -> don't let the driver change it
        if (bookedSeats > 0 && pricePerSeat != ride.pricePerSeat) {
            return res.status(400).send({ message: "The price cannot change after seats are booked" })
        }
        // only check the limits if he changed the price
        if (pricePerSeat != ride.pricePerSeat) {
            const priceProblem = checkPrice(pricePerSeat)
            if (priceProblem) {
                return res.status(400).send({ message: priceProblem })
            }
        }
        const maxSeats = vehicle ? vehicle.seats - 1 : ride.seatsTotal
        const minSeats = Math.max(1, bookedSeats)
        if (!Number.isInteger(seats) || seats < minSeats || seats > maxSeats) {
            return res.status(400).send({ message: `Seats must be between ${minSeats} and ${maxSeats}` })
        }

        const seatsAvailable = seats - bookedSeats
        // seatsAvailable in the filter = only saves if nobody booked while the form was open
        const myResult = await rideModel.findOneAndUpdate(
            { _id: ride._id, seatsAvailable: ride.seatsAvailable, status: { $ne: "cancelled" } },
            {
                departureTime: departureTime,
                pricePerSeat: pricePerSeat,
                seatsTotal: seats,
                seatsAvailable: seatsAvailable,
                smokingAllowed: req.body.smokingAllowed == true,
                status: (seatsAvailable == 0) ? "full" : "open"
            },
            { new: true }
        )
        if (!myResult) {
            return res.status(400).send({ message: "Someone just booked this ride. Please try again." })
        }
        res.send({ message: "Ride updated!" })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error" })
    }
})


// ---------- bookings ----------

RideShareApp.get("/userBookings/:email", async (req, res) => {
    try {
        const myResult = await bookingModel.aggregate([
            { $match: { passengerEmail: req.params.email } },
            {
                $lookup: {
                    from: "RidesTbl",
                    localField: "rideId",
                    foreignField: "_id",
                    as: "rideData"
                }
            },
            { $unwind: "$rideData" },
            {
                $lookup: {
                    from: "UsersTbl",
                    localField: "rideData.driverEmail",
                    foreignField: "email",
                    as: "driverData"
                }
            },
            {
                $lookup: {
                    from: "VehiclesTbl",
                    localField: "rideData.vehicleId",
                    foreignField: "_id",
                    as: "vehicleData"
                }
            },
            {
                $project: {
                    "driverData._id": 0,
                    "driverData.password": 0
                }
            },
            { $sort: { bookedAt: -1 } }
        ])
        res.send({ userBookings: myResult })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error" })
    }
})


RideShareApp.post("/addBooking", async (req, res) => {
    try {
        const passenger = await userModel.findOne({ email: req.body.passengerEmail })
        if (!passenger) {
            return res.status(400).send({ message: "Please log in again" })
        }
        if (!mongoose.isValidObjectId(req.body.rideId)) {
            return res.status(400).send({ message: "Ride not found!" })
        }
        const ride = await rideModel.findById(req.body.rideId)
        if (!ride) {
            return res.status(400).send({ message: "Ride not found!" })
        }

        const seats = Number(req.body.seats)
        const paymentMethod = req.body.paymentMethod

        if (ride.driverEmail == passenger.email) {
            return res.status(400).send({ message: "You cannot book your own ride" })
        }
        if (ride.status == "cancelled") {
            return res.status(400).send({ message: "This ride was cancelled" })
        }
        if (ride.status == "full") {
            return res.status(400).send({ message: "This ride is full" })
        }
        if (ride.departureTime <= new Date()) {
            return res.status(400).send({ message: "This ride has already left" })
        }
        if (!Number.isInteger(seats) || seats < 1) {
            return res.status(400).send({ message: "Choose at least 1 seat" })
        }
        if (seats > ride.seatsAvailable) {
            return res.status(400).send({ message: `Only ${ride.seatsAvailable} seat(s) left` })
        }
        if (paymentMethod != "cash" && paymentMethod != "card") {
            return res.status(400).send({ message: "Choose cash or card" })
        }

        const sameBooking = await bookingModel.findOne({
            rideId: ride._id,
            passengerEmail: passenger.email,
            status: "confirmed"
        })
        if (sameBooking) {
            return res.status(400).send({ message: "You already booked this ride" })
        }

        // one update: only takes the seats if they're still free, so two people can't get the last seat
        const updatedRide = await rideModel.findOneAndUpdate(
            { _id: ride._id, status: "open", seatsAvailable: { $gte: seats } },
            { $inc: { seatsAvailable: -seats } },
            { new: true }
        )
        if (!updatedRide) {
            return res.status(400).send({ message: "Not enough seats left" })
        }
        if (updatedRide.seatsAvailable == 0) {
            updatedRide.status = "full"
            await updatedRide.save()
        }

        const { discount, totalPrice } = calcPrice(seats, ride.pricePerSeat)
        const newBooking = await bookingModel.create({
            rideId: ride._id,
            passengerEmail: passenger.email,
            seats: seats,
            paymentMethod: paymentMethod,
            pricePerSeat: ride.pricePerSeat,
            discount: discount,
            totalPrice: totalPrice,
            isPaid: paymentMethod == "card",
            status: "confirmed"
        })
        res.send({ message: "Booked!", booking: newBooking })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error" })
    }
})


// cancel booking -> give the seats back and open the ride again
RideShareApp.put("/cancelBooking/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).send({ message: "Booking not found!" })
        }
        const booking = await bookingModel.findById(req.params.id)
        if (!booking || booking.passengerEmail != req.body.passengerEmail) {
            return res.status(400).send({ message: "Booking not found!" })
        }
        if (booking.status == "cancelled") {
            return res.status(400).send({ message: "This booking is already cancelled" })
        }

        const ride = await rideModel.findById(booking.rideId)
        if (ride && ride.departureTime <= new Date()) {
            return res.status(400).send({ message: "This ride has already left" })
        }

        booking.status = "cancelled"
        // paid by card -> refund
        if (booking.isPaid) booking.isRefunded = true
        await booking.save()

        if (ride && ride.status != "cancelled") {
            ride.seatsAvailable = ride.seatsAvailable + booking.seats
            ride.status = "open"
            await ride.save()
        }
        res.send({ message: booking.isRefunded ? `Booking cancelled! ${booking.totalPrice.toFixed(3)} OMR refunded to your card.` : "Booking cancelled!" })
    } catch (err) {
        console.log(err)
        res.status(500).send({ message: "Server error" })
    }
})


// refresh on /rides/123 etc. -> send index.html and let react router handle it
RideShareApp.get("/{*any}", (req, res) => {
    res.sendFile(path.resolve("public", "index.html"), (err) => {
        if (err) {
            res.status(404).send({ message: "Not found" })
        }
    })
})
