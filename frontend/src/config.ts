const isProd = process.env.NODE_ENV === "production";
export const API_BASE_URL: string = process.env.NEXT_PUBLIC_API_URL || 
    (isProd ? `${typeof window !== 'undefined' ? window.location.origin : ''}/api` : 'http://localhost:8000');
export const API_URL: string = API_BASE_URL.replace(/\/+$/, "");
