'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import axiosInstance from '@/lib/axios';
import { useRouter } from 'next/navigation';

type Role = 'client' | 'freelancer';

interface User {
  id: number;  // Primary key from database
  uuid: string;  // UUID for external identification
  user_name: string;
  email: string;
  phone_number: string;
  role: Role;
  profile: {
    bio: string;
    skills: string[];
    hourly_rate: number;
    profile_picture?: string;
    created_at: string;
    updated_at: string;
  };
}

interface AuthContextType {
  user: User | null;
  register: (data: { user_name: string; email: string; password: string; role: Role }) => Promise<void>;
  login: (data: { email: string; password: string }) => Promise<void>;
  logout: () => void;
  fetchUserProfile: () => Promise<void>;
  updateUserProfile: (profileData: {
    user_name: string;
    phone_number: string;
    profile: {
      bio: string;
      skills: string[];
      hourly_rate: number;
    };
  }) => Promise<void>;
  isAuthenticated: () => boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const fetchUserProfile = async () => {
    try {
      const response = await axiosInstance.get('/users/profile/');
      const userData = response.data;
      setUser({
        id: userData.id,
        uuid: userData.uuid,
        user_name: userData.user_name || '',
        email: userData.email,
        phone_number: userData.phone_number || '',
        role: 'client' as Role, // Default role since backend doesn't have role field
        profile: {
          bio: userData.profile?.bio || '',
          skills: userData.profile?.skills || [],
          hourly_rate: userData.profile?.hourly_rate || 0,
          profile_picture: userData.profile?.profile_picture,
          created_at: userData.profile?.created_at || '',
          updated_at: userData.profile?.updated_at || '',
        }
      });
    } catch (error: any) {
      
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: { user_name: string; email: string; password: string; role: Role }) => {
    try {
      // Map frontend fields to backend API fields
      const payload = {
        email: data.email,
        password: data.password,
        password2: data.password, // Assuming password confirmation
        user_name: data.user_name, // Use user_name consistently
        role: data.role,
        // Optionally add phone_number/profile if available
      };
      const response = await axiosInstance.post('/users/register/', payload);
      const result = response.data;
      if (typeof window !== 'undefined') {
        localStorage.setItem('accessToken', result.access);
        localStorage.setItem('refreshToken', result.refresh);
      }
      await fetchUserProfile();
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Registration failed');
    }
  };

  const login = async (data: { email: string; password: string }) => {
    try {
      const response = await axiosInstance.post('/users/login/', data);
      const result = response.data;
      if (typeof window !== 'undefined') {
        localStorage.setItem('accessToken', result.access);
        localStorage.setItem('refreshToken', result.refresh);
      }
      await fetchUserProfile();
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Login failed');
    }
  };

  const logout = () => {
    // Only run on client side
    if (typeof window !== 'undefined') {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
    setUser(null);
    setIsLoading(false);
    // Redirect to home page after logout
    router.push('/');
  };

  const updateUserProfile = async (profileData: {
    user_name: string;
    phone_number: string;
    profile: {
      bio: string;
      skills: string[];
      hourly_rate: number;
    };
  }) => {
    try {
      await axiosInstance.put('/users/profile/', profileData);
      await fetchUserProfile();
    } catch (error: any) {
      throw new Error(error.response?.data?.details || 'Profile update failed');
    }
  };

  const isAuthenticated = useCallback(() => {
    // Check if we're in the browser environment
    if (typeof window === 'undefined') {
      return false; // Return false during SSR
    }
    const token = localStorage.getItem('accessToken');
    // Only check for token existence, not user object
    // User object will be loaded asynchronously if token exists
    return !!token;
  }, []);

  useEffect(() => {
    // Only run on client side
    if (typeof window === 'undefined') {
      setIsLoading(false);
      return;
    }

    const token = localStorage.getItem('accessToken');
    if (token) {
      // If token exists, try to fetch user profile
      fetchUserProfile();
    } else {
      // No token means user is not logged in
      setUser(null);
      setIsLoading(false);
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, register, login, logout, fetchUserProfile, updateUserProfile, isAuthenticated, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuthContext must be used within an AuthProvider');
  }
  return context;
} 