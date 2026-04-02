"use client";
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import axios from '../lib/axios';
import { API_URL } from '../config';

export interface User {
    id: number;
    email: string;
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
    is_admin?: boolean;
    created_at?: string;
    phone?: string;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    login: (email: string, password: string) => Promise<boolean>;
    googleLogin: (token: string) => Promise<boolean>;
    signup: (userData: any) => Promise<boolean>;
    updateProfile: (data: any) => Promise<void>;
    updatePassword: (data: any) => Promise<void>;
    updatePhoto: (file: File) => Promise<string>;
    logout: () => void;
    loading: boolean;
    isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(() => {
        if (typeof window !== 'undefined') {
            try {
                const cached = localStorage.getItem('user_cache');
                return cached ? JSON.parse(cached) : null;
            } catch { return null; }
        }
        return null;
    });
    const [token, setToken] = useState<string | null>(() => {
        if (typeof window !== 'undefined') return localStorage.getItem('token');
        return null;
    });
    // If no token, skip loading entirely — guest users see the page instantly
    const [loading, setLoading] = useState<boolean>(() => {
         if (typeof window !== 'undefined') return !!localStorage.getItem('token');
         return false;
    });

    // Configure axios defaults
    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            localStorage.setItem('token', token);
            fetchUserProfile();
        } else {
            delete axios.defaults.headers.common['Authorization'];
            localStorage.removeItem('token');
            localStorage.removeItem('user_cache');
            setUser(null);
            setLoading(false);
        }
    }, [token]);

    const fetchUserProfile = async () => {
        try {
            const response = await axios.get(`users/me`);
            setUser(response.data);
            // Cache for optimistic loading next visit
            localStorage.setItem('user_cache', JSON.stringify(response.data));
        } catch (error) {
            console.error("Failed to fetch user profile", error);
            logout();
        } finally {
            setLoading(false);
        }
    };

    const login = async (email: string, password: string): Promise<boolean> => {
        const formData = new FormData();
        formData.append('username', email); // OAuth2 expects 'username'
        formData.append('password', password);

        try {
            const response = await axios.post(`token`, formData);
            setToken(response.data.access_token);
            return true;
        } catch (error) {
            console.error("Login failed", error);
            throw error;
        }
    };

    const googleLogin = async (token: string): Promise<boolean> => {
        try {
            const response = await axios.post(`api/auth/google`, { token });
            setToken(response.data.access_token);
            setUser(response.data.user);
            localStorage.setItem('user_cache', JSON.stringify(response.data.user));
            return true;
        } catch (error) {
            console.error("Google login failed", error);
            throw error;
        }
    };

    const signup = async (userData: any): Promise<boolean> => {
        try {
            const response = await axios.post(`signup`, userData);
            setToken(response.data.access_token);
            return true;
        } catch (error) {
            console.error("Signup failed", error);
            throw error;
        }
    };

    const logout = () => {
        setToken(null);
        setUser(null);
        
        // Clear chat history for privacy on logout
        localStorage.removeItem('chat_history');
        localStorage.removeItem('chat_history_list');
        localStorage.removeItem('chat_thread_id');
        
        // Clear all individual thread histories
        Object.keys(localStorage).forEach(key => {
            if (key.startsWith('chat_history_')) {
                localStorage.removeItem(key);
            }
        });
    };

    const updateProfile = async (data: any) => {
        await axios.put(`users/me/profile`, data);
        await fetchUserProfile();
    };

    const updatePassword = async (data: any) => {
        await axios.put(`users/me/password`, data);
    };

    const updatePhoto = async (file: File): Promise<string> => {
        const formData = new FormData();
        formData.append('file', file);
        const res = await axios.post(`users/me/photo`, formData);
        await fetchUserProfile();
        return res.data.avatar_url;
    };

    return (
        <AuthContext.Provider value={{ 
            user, token, login, googleLogin, signup, logout, 
            updateProfile, updatePassword, updatePhoto,
            loading, isAuthenticated: !!token 
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within an AuthProvider');
    return context;
};
