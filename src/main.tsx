import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import axios from 'axios';

// 🔥 PINGGY INTERCEPTOR (Updated with his new URL)
axios.interceptors.request.use((config) => {
    if (config.url && config.url.includes('http://localhost:5000')) {
        config.url = config.url.replace(
            'http://localhost:5000', 
            'https://inchf-154-159-252-24.run.pinggy-free.link' 
        );
    }
    
    // Bypass ngrok/pinggy/localtunnel warnings
    config.headers = config.headers || {};
    config.headers['ngrok-skip-browser-warning'] = '69420'; 
    config.headers['Bypass-Tunnel-Reminder'] = 'true';
    
    return config;
}, (error) => {
    return Promise.reject(error);
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);