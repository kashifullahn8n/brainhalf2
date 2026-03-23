const isProd = import.meta.env.PROD;
export const API_BASE_URL: string = import.meta.env.VITE_API_URL || 
    (isProd ? `${window.location.origin}/api` : 'http://localhost:8000');
export const API_URL: string = API_BASE_URL.replace(/\/+$/, "");
