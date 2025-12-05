import axios from 'axios';

const baseURL = process.env.REACT_APP_API_BASE || 'http://localhost:4000/api';

const client = axios.create({ baseURL, timeout: 15000 });

// No auth tokens; all requests are public and rely on tenantId in path or headers

export default client;