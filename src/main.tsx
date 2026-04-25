import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import axios from 'axios';
import { HelmetProvider } from 'react-helmet-async';

// 🔥 PINGGY INTERCEPTOR (DEV ONLY)
// We wrap this in import.meta.env.DEV so it NEVER runs in your live production build.
if (import.meta.env.DEV) {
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
}

// 🌍 SET GLOBAL AXIOS DEFAULTS
// In production, this will use your hosted backend. In dev, it will use whatever you set locally.
axios.defaults.baseURL = import.meta.env.VITE_BACKEND_URL || '';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <HelmetProvider>
      <App />
    </HelmetProvider>
  </React.StrictMode>,
);