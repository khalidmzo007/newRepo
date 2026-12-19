import moment from "moment"

// -> "Sat, Oct 17, 07:00 AM"
export const formatDateTime = (date) => moment(date).format("ddd, MMM D, hh:mm A")

// 2 -> "2.000 OMR" (3 decimals because of baisa)
export const formatMoney = (amount) => Number(amount).toFixed(3) + " OMR"

// same limits as the server
export const MIN_PRICE = 0.5
export const MAX_PRICE = 20

const round3 = (num) => Math.round(num * 1000) / 1000

// "Yousuf Al Hinai" -> "YA"
export const initials = (name) => {
    if (!name) return "?"
    const parts = name.trim().split(" ")
    return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase()
}

// same rule as calcPrice on the server (10% off 3+ seats), only for the preview
export const calcPrice = (seats, pricePerSeat) => {
    const subTotal = round3(seats * pricePerSeat)
    const discount = (seats >= 3) ? round3(subTotal * 0.10) : 0
    const totalPrice = round3(subTotal - discount)
    return { subTotal, discount, totalPrice }
}
