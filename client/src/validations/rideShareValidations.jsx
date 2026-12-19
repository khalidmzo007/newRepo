import * as yup from "yup"
import { MIN_PRICE, MAX_PRICE } from "../utils/format.jsx"

// yup = quick checks while typing only
// the real checks are on the server in index.js

export const loginValidationSchema = yup.object({
    email: yup.string()
        .email("Enter a valid email address")
        .required("Email is required"),

    // no strength check on login, only when registering
    password: yup.string()
        .required("Password is required")
})


// password rules (same as checkPassword on the server)
// register page uses this list to tick off the rules
export const passwordRules = [
    { text: "8 to 64 characters", test: (p) => p.length >= 8 && p.length <= 64 },
    { text: "An uppercase letter (A-Z)", test: (p) => /[A-Z]/.test(p) },
    { text: "A lowercase letter (a-z)", test: (p) => /[a-z]/.test(p) },
    { text: "A number (0-9)", test: (p) => /[0-9]/.test(p) },
    { text: "A special character (e.g. @ # $ !)", test: (p) => /[^A-Za-z0-9\s]/.test(p) },
    { text: "No spaces", test: (p) => !/\s/.test(p) }
]


export const registerValidationSchema = yup.object({
    userName: yup.string()
        .trim()
        .min(3, "Name must be at least 3 characters")
        .required("Full name is required"),

    email: yup.string()
        .email("Enter a valid email address")
        .required("Email is required"),

    password: yup.string()
        .required("Password is required")
        .min(8, "Password must be at least 8 characters")
        .max(64, "Password must be at most 64 characters")
        .matches(/[A-Z]/, "Password needs an uppercase letter")
        .matches(/[a-z]/, "Password needs a lowercase letter")
        .matches(/[0-9]/, "Password needs a number")
        .matches(/[^A-Za-z0-9\s]/, "Password needs a special character (e.g. @ # $ !)")
        .matches(/^\S*$/, "Password cannot contain spaces")
        .test("not-email", "Password cannot be your email", function (value) {
            const email = this.parent.email
            if (!value || !email) return true
            return value.toLowerCase() != email.trim().toLowerCase()
        }),

    confPassword: yup.string()
        .oneOf([yup.ref("password")], "Passwords do not match")
        .required("Confirm Password is required")
})


// 0.5 - 20 OMR, steps of 100 baisa (same as checkPrice on the server)
const priceSchema = yup.number()
    .typeError("Enter a price")
    .min(MIN_PRICE, `Price must be at least ${MIN_PRICE.toFixed(3)} OMR`)
    .max(MAX_PRICE, `Price must be at most ${MAX_PRICE.toFixed(3)} OMR`)
    .test("baisa-step", "Use steps of 0.100 OMR (100 baisa)", (value) => {
        if (value == null || isNaN(value)) return true
        return Math.round(value * 1000) % 100 == 0
    })
    .required("Enter a price")


export const rideValidationSchema = yup.object({
    vehicleId: yup.string()
        .required("Choose one of your vehicles"),

    from: yup.string()
        .trim()
        .required("Leaving from is required"),

    to: yup.string()
        .trim()
        .required("Going to is required")
        .test("different", "From and To must be different", function (value) {
            const from = this.parent.from
            if (!value || !from) return true
            return value.trim().toLowerCase() != from.trim().toLowerCase()
        }),

    departureTime: yup.string()
        .required("Departure date and time is required")
        .test("future", "Departure time must be in the future", (value) => {
            if (!value) return true
            return new Date(value) > new Date()
        }),

    pricePerSeat: priceSchema,

    seats: yup.number()
        .required("Choose the number of seats"),

    lat: yup.number()
        .nullable()
        .required("Set the pickup point with 'Use my location'")
})


// edit ride form (no from/to or car, those can't change)
export const editRideValidationSchema = yup.object({
    departureTime: yup.string()
        .required("Departure date and time is required")
        .test("future", "Departure time must be in the future", (value) => {
            if (!value) return true
            return new Date(value) > new Date()
        }),

    pricePerSeat: priceSchema,

    seats: yup.number()
        .required("Choose the number of seats")
})


export const vehicleValidationSchema = yup.object({
    make: yup.string()
        .trim()
        .required("Make is required"),

    model: yup.string()
        .trim()
        .required("Model is required"),

    plate: yup.string()
        .trim()
        // max 5 numbers then 1 or 2 letters (12345 AB)
        .matches(/^\d{1,5}\s?[A-Za-z]{1,2}$/, "Plate must be up to 5 numbers then 1 or 2 letters (e.g. 12345 AB)")
        .required("Plate number is required"),

    color: yup.string()
        .required("Choose a colour"),

    seats: yup.number()
        .min(2, "At least 2 seats")
        .max(9, "At most 9 seats")
        .required("Choose the number of seats")
})
