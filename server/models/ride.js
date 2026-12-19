import mongoose from "mongoose";

const rideSchema = new mongoose.Schema(
    {
        driverEmail: { type: String, required: true },
        vehicleId: { type: mongoose.Schema.Types.ObjectId, required: true },
        from: { type: String, required: true },
        to: { type: String, required: true },
        departureTime: { type: Date, required: true },
        pricePerSeat: { type: Number, required: true },
        seatsTotal: { type: Number, required: true },
        seatsAvailable: { type: Number, required: true },
        smokingAllowed: { type: Boolean, default: false },
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
        status: { type: String, enum: ["open", "full", "cancelled"], default: "open" }
    },
    {
        timestamps: {
            createdAt: true,
            updatedAt: true
        },
        versionKey: false
    }
)

const rideModel = new mongoose.model("RidesTbl", rideSchema, "RidesTbl")

export default rideModel
