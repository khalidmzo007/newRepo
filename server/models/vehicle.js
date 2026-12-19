import mongoose from "mongoose";

const vehicleSchema = new mongoose.Schema(
    {
        ownerEmail: { type: String, required: true },
        make: { type: String, required: true },
        model: { type: String, required: true },
        plate: { type: String, required: true, match: [/^\d{1,5} [A-Z]{1,2}$/, "Plate must be up to 5 numbers then 1 or 2 letters"] },
        color: { type: String, required: true },
        seats: { type: Number, required: true, min: 2, max: 9 },
        hasAC: { type: Boolean, default: true },
        registeredOn: { type: Date, default: Date.now }
    },
    {
        versionKey: false
    }
)

const vehicleModel = new mongoose.model("VehiclesTbl", vehicleSchema, "VehiclesTbl")

export default vehicleModel
