// where the express server is. localhost:3000 locally and in docker,
// on render VITE_API_URL is set to the server's url when the client is built
const apiUrl = import.meta.env.VITE_API_URL ?? "http://localhost:3000"

export default apiUrl
