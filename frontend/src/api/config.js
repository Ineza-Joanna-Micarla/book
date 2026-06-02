import axios from 'axios';

// Centralized Axios Configuration for Swift Wheels
const api = axios.create({
    baseURL: 'http://localhost:5000', // Maps to your backend Express engine port
    timeout: 10000,                       // 10-second automatic request timeout window
    headers: {
    
        'Content-Type': 'application/json'
    },
    withCredentials: true                 // CRITICAL: Forces browser cookies to pass on cross-origin requests
});

export default api;