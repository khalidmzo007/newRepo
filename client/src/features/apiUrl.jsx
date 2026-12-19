// where the express server is. localhost:3000 when I run it normally,
// "" in docker because the site and api are on the same server
const apiUrl = import.meta.env.VITE_API_URL ?? "http://localhost:3000"

export default apiUrl
