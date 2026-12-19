// npm run seed -> clears the db in MONGO_URL and puts the sample data back
import "dotenv/config"
import mongoose from "mongoose"
import seedDatabase from "./seedData.js"

try {
    await mongoose.connect(process.env.MONGO_URL)
    await seedDatabase()
} catch (err) {
    console.log(err)
}
await mongoose.disconnect()
