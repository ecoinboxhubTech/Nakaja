// Backend base URL. VITE_API_URL overrides it; otherwise production builds use the hosted backend
// and dev uses '' (same origin, via the Vite proxy to localhost:8787).
const HOSTED = 'https://nakaja-p1dw.vercel.app'
export const API = (import.meta.env.VITE_API_URL || (import.meta.env.PROD ? HOSTED : '')).replace(/\/$/, '')
