import bcrypt from "bcrypt"
import userModel from "./models/user.js"
import vehicleModel from "./models/vehicle.js"
import rideModel from "./models/ride.js"
import bookingModel from "./models/booking.js"

// sample data (all around muscat). ride dates count from today so they never go old
const daysFromNow = (days, hours, minutes) => {
    const date = new Date()
    date.setDate(date.getDate() + days)
    date.setHours(hours, minutes, 0, 0)
    return date
}

// same as calcPrice in index.js
const round3 = (num) => Math.round(num * 1000) / 1000
const calcPrice = (seats, pricePerSeat) => {
    const subTotal = round3(seats * pricePerSeat)
    const discount = (seats >= 3) ? round3(subTotal * 0.10) : 0
    return { discount, totalPrice: round3(subTotal - discount) }
}

export default async function seedDatabase() {
    await bookingModel.deleteMany()
    await rideModel.deleteMany()
    await vehicleModel.deleteMany()
    await userModel.deleteMany()

    const password = await bcrypt.hash("Demo@1234", 10)

    await userModel.insertMany([
        { email: "demo@rideshare.test", password, userName: "Demo Passenger", isDriver: false },
        { email: "yousuf@rideshare.test", password, userName: "Yousuf Al Hinai", isDriver: true },
        { email: "ahmed@rideshare.test", password, userName: "Ahmed Al Balushi", isDriver: true },
        { email: "fatma@rideshare.test", password, userName: "Fatma Al Harthy", isDriver: true },
        { email: "salim@rideshare.test", password, userName: "Salim Al Rawahi", isDriver: true },
        { email: "aisha@rideshare.test", password, userName: "Aisha Al Kindi", isDriver: true },
        { email: "maryam@rideshare.test", password, userName: "Maryam Al Siyabi", isDriver: false }
    ])

    const vehicles = await vehicleModel.insertMany([
        { ownerEmail: "yousuf@rideshare.test", make: "Nissan", model: "Sunny", plate: "4521 KA", color: "Silver", seats: 5, hasAC: true, registeredOn: new Date("2026-09-20") },
        { ownerEmail: "ahmed@rideshare.test", make: "Toyota", model: "Corolla", plate: "1234 AB", color: "White", seats: 5, hasAC: true, registeredOn: new Date("2026-09-22") },
        { ownerEmail: "fatma@rideshare.test", make: "Hyundai", model: "Accent", plate: "7788 HR", color: "Blue", seats: 5, hasAC: true, registeredOn: new Date("2026-10-01") },
        { ownerEmail: "salim@rideshare.test", make: "Toyota", model: "Land Cruiser Prado", plate: "9012 EF", color: "Black", seats: 7, hasAC: true, registeredOn: new Date("2026-10-03") },
        { ownerEmail: "salim@rideshare.test", make: "Toyota", model: "Hiace", plate: "2468 LM", color: "White", seats: 9, hasAC: false, registeredOn: new Date("2026-10-10") },
        { ownerEmail: "aisha@rideshare.test", make: "Kia", model: "Picanto", plate: "3355 SK", color: "Red", seats: 4, hasAC: true, registeredOn: new Date("2026-10-12") }
    ])
    const [sunny, corolla, accent, prado, hiace, picanto] = vehicles

    const rideList = [
        { driverEmail: "yousuf@rideshare.test", vehicleId: sunny._id, from: "Al Mabelah", to: "Al Khoudh (SQU)", departureTime: daysFromNow(2, 7, 0), pricePerSeat: 1, seatsTotal: 4, smokingAllowed: false, lat: 23.6330, lng: 58.1180 },
        { driverEmail: "ahmed@rideshare.test", vehicleId: corolla._id, from: "Al Khoudh (SQU)", to: "Ruwi", departureTime: daysFromNow(2, 7, 30), pricePerSeat: 2, seatsTotal: 4, smokingAllowed: false, lat: 23.5880, lng: 58.1650 },
        { driverEmail: "fatma@rideshare.test", vehicleId: accent._id, from: "Al Amerat", to: "Qurum", departureTime: daysFromNow(3, 8, 15), pricePerSeat: 1.5, seatsTotal: 4, smokingAllowed: false, lat: 23.5240, lng: 58.4960 },
        { driverEmail: "fatma@rideshare.test", vehicleId: accent._id, from: "Qurum", to: "Nizwa", departureTime: daysFromNow(3, 16, 0), pricePerSeat: 4.5, seatsTotal: 2, smokingAllowed: false, lat: 23.6140, lng: 58.4740 },
        { driverEmail: "salim@rideshare.test", vehicleId: prado._id, from: "Seeb", to: "Sohar", departureTime: daysFromNow(4, 6, 0), pricePerSeat: 5, seatsTotal: 6, smokingAllowed: true, lat: 23.6700, lng: 58.1890 },
        { driverEmail: "aisha@rideshare.test", vehicleId: picanto._id, from: "Bausher", to: "Muscat Airport", departureTime: daysFromNow(5, 21, 15), pricePerSeat: 3, seatsTotal: 3, smokingAllowed: false, lat: 23.5770, lng: 58.3990 },
        { driverEmail: "salim@rideshare.test", vehicleId: hiace._id, from: "Ruwi", to: "Sur", departureTime: daysFromNow(6, 5, 30), pricePerSeat: 6, seatsTotal: 8, smokingAllowed: false, lat: 23.5990, lng: 58.5450 },
        { driverEmail: "ahmed@rideshare.test", vehicleId: corolla._id, from: "Al Khuwair", to: "Al Khoudh (SQU)", departureTime: daysFromNow(1, 7, 15), pricePerSeat: 1, seatsTotal: 3, smokingAllowed: false, lat: 23.5960, lng: 58.4060 }
    ]

    // ride index, passenger, seats, payment, status
    const bookingList = [
        [1, "demo@rideshare.test", 1, "cash", "confirmed"],
        [4, "demo@rideshare.test", 3, "card", "confirmed"],
        [0, "maryam@rideshare.test", 2, "card", "confirmed"],
        [2, "maryam@rideshare.test", 1, "cash", "confirmed"],
        [3, "yousuf@rideshare.test", 1, "cash", "confirmed"],
        [5, "maryam@rideshare.test", 1, "card", "cancelled"]
    ]

    // seats left = total - confirmed bookings
    const rides = await rideModel.insertMany(rideList.map((ride, index) => {
        let bookedSeats = 0
        bookingList.forEach((b) => {
            if (b[0] == index && b[4] == "confirmed") bookedSeats += b[2]
        })
        const seatsAvailable = ride.seatsTotal - bookedSeats
        return { ...ride, seatsAvailable, status: (seatsAvailable == 0) ? "full" : "open" }
    }))

    await bookingModel.insertMany(bookingList.map((b, index) => {
        const ride = rides[b[0]]
        const { discount, totalPrice } = calcPrice(b[2], ride.pricePerSeat)
        return {
            rideId: ride._id,
            passengerEmail: b[1],
            seats: b[2],
            paymentMethod: b[3],
            pricePerSeat: ride.pricePerSeat,
            discount,
            totalPrice,
            isPaid: b[3] == "card",
            isRefunded: b[3] == "card" && b[4] == "cancelled",
            status: b[4],
            bookedAt: daysFromNow(-3 + index % 3, 10 + index, 0)
        }
    }))

    console.log("Sample data added: 7 users, 6 vehicles, 8 rides, 6 bookings")
}
