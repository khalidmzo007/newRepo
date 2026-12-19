// npm run dev:memory -> mongo in memory, no atlas needed. good for testing at home
// starts the server on it and adds the sample data. gone when it stops
import { MongoMemoryServer } from "mongodb-memory-server"
import mongoose from "mongoose"
import seedDatabase from "./seedData.js"

const memoryServer = await MongoMemoryServer.create()
process.env.MONGO_URL = memoryServer.getUri("RideShareDB")

await import("./index.js")
await mongoose.connection.asPromise()
await seedDatabase()
