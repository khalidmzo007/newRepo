# RideShare – Carpooling Web Platform

Drivers share the empty seats on trips they are already making; passengers search, book and pay for those seats.

- `server/` – Node.js + Express 5 REST API, MongoDB with Mongoose, bcrypt
- `client/` – React 19 (Vite), Redux Toolkit, React Router, reactstrap, Formik + Yup
- `docs/screenshots/` – screenshots of the running app

## Run locally

Server (needs a MongoDB connection string):

```
cd server
npm install
copy .env.example .env      # then put your MongoDB Atlas URL in MONGO_URL
npm run seed                # adds the sample data
npm run dev                 # http://localhost:3000
```

No MongoDB? `npm run dev:memory` starts the API on a temporary in-memory database with the sample data.

Client:

```
cd client
npm install
npm run dev                 # http://localhost:5173
npm run test:run            # React tests (Vitest)
```

Demo account: `demo@rideshare.test` / `Demo@1234` (all sample users use the password `Demo@1234`).

New passwords must be 8-64 characters with an uppercase letter, a lowercase letter, a number and a special character (checked on the client with Yup and again on the server).

## Run with Docker

Needs `server/.env` (copy `server/.env.example` and put your MongoDB Atlas URL in `MONGO_URL`), then:

```
docker compose up -d --build
```

Opens on http://localhost:4000. Compose starts two containers:

- `rideshare-client` – builds the React app with Node, then nginx serves it (port 4000 → 80)
- `rideshare-server` – the Express API on port 3000, using the database in `server/.env`

`docker compose ps` shows them, `docker compose logs server` shows the server output, `docker compose down` stops them.

## Deployment (Render)

Two Docker web services from this repo:

- server – root directory `server`, env vars `MONGO_URL` and `TZ=Asia/Muscat`
- client – root directory `client`, env vars `VITE_API_URL` (the server's Render URL) and `PORT=80`

## Collections

| Collection | Main fields |
|---|---|
| UsersTbl | email, password (bcrypt hash), userName, isDriver, createdAt |
| VehiclesTbl | ownerEmail, make, model, plate, color, seats, hasAC, registeredOn |
| RidesTbl | driverEmail, vehicleId, from, to, departureTime, pricePerSeat, seatsTotal, seatsAvailable, smokingAllowed, lat, lng, status |
| BookingsTbl | rideId, passengerEmail, seats, paymentMethod, pricePerSeat, discount, totalPrice, isPaid, isRefunded, status, bookedAt |

## API

| Method | Route | Purpose |
|---|---|---|
| POST | /addUser | register |
| POST | /userLogin | log in |
| GET | /userVehicles/:email | my vehicles |
| POST | /addVehicle | add a vehicle |
| PUT | /updateVehicle/:id | edit a vehicle (seats cannot drop below what its upcoming rides need) |
| DELETE | /deleteVehicle/:id | remove a vehicle (blocked if it has upcoming rides) |
| GET | /searchRides | search open rides (from, to, date, seats, noSmoking, q) |
| GET | /nearbyRides?lat=&lng= | open rides with a pickup point within 25 km, closest first |
| GET | /loadRide/:id | one ride with driver and car |
| GET | /driverRides/:email | rides I am driving, with bookings |
| POST | /addRide | offer a ride |
| PUT | /updateRide/:id | edit time, price, seats, smoking (price fixed once seats are booked) |
| PUT | /cancelRide/:id | cancel a ride (cancels its bookings) |
| GET | /userBookings/:email | my bookings |
| POST | /addBooking | book seats |
| PUT | /cancelBooking/:id | cancel a booking (seats go back to the ride) |
