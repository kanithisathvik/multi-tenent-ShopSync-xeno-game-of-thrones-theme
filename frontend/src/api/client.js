import axios from 'axios';

// Default to /api for Vercel/Production, or use env var
const baseURL = process.env.REACT_APP_API_BASE || '/api';

const client = axios.create({ baseURL, timeout: 15000 });

// No auth tokens; all requests are public and rely on tenantId in path or headers

export default client;