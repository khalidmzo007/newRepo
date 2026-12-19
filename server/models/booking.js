import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
    {
        rideId: { type: mongoose.Schema.Types.ObjectId, required: true },
        passengerEmail: { type: String, required: true },
        seats: { type: Number, required: true },
        paymentMethod: { type: String, enum: ["cash", "card"], required: true },
        pricePerSeat: { type: Number, required: true },
        discount: { type: Number, default: 0 },
        totalPrice: { type: Number, required: true },
        isPaid: { type: Boolean, default: false },
        isRefunded: { type: Boolean, default: false },   // cancelled card booking -> money back
        status: { type: String, enum: ["confirmed", "cancelled"], default: "confirmed" },
        bookedAt: { type: Date, default: Date.now }
    },
    {
        versionKey: false
    }
)

const bookingModel = new mongoose.model("BookingsTbl", bookingSchema, "BookingsTbl")

export default bookingModel
