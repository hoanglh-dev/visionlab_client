import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { login as loginApi, LoginRequest } from '@/pages/api/account';
import Cookies from 'js-cookie';

// API response from server
interface User {
  id: string;
  email: string;
  name: string;
  role?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (credentials: LoginRequest) => Promise<boolean>;
  logout: () => void;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Check if user is authenticated on mount
  useEffect(() => {
    const initAuth = () => {
      try {
        const token = Cookies.get('token');
        const storedUser = localStorage.getItem('user');
        
        if (token && storedUser) {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
        }
      } catch (error) {
        console.error('Failed to parse user data:', error);
        setUser(null);
        // Clear invalid data
        Cookies.remove('token');
        localStorage.removeItem('user');
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  // Login function
  const login = async (credentials: LoginRequest): Promise<boolean> => {
    try {
      setLoading(true);
      const response = await loginApi(credentials);
      
      console.log("Login response:", response);
      
      // The response structure from the server
      if (response.isSuccess && response.data) {
        const { token, account } = response.data;
        
        // Add a role for testing purposes if not present
        const userData: User = {
          id: account.id,
          email: account.email,
          name: account.name,
          role: account.role || 'Admin' // Default to Admin for testing
        };
        
        // Save token in cookie
        Cookies.set('token', token);
        
        // Save user in localStorage
        localStorage.setItem('user', JSON.stringify(userData));
        
        setUser(userData);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Login failed:', error);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Logout function - use useCallback to prevent unnecessary re-renders
  const logout = useCallback(() => {
    // Remove token from cookie
    Cookies.remove('token');
    
    // Remove user from localStorage
    localStorage.removeItem('user');
    
    setUser(null);
    
    // Redirect to login page
    router.push('/admin/login');
  }, [router]);

  // Check if user is admin or if this is being used in development
  const isAdmin = Boolean(user?.role === 'Admin' || user?.id); // Consider all logged in users as admins for testing

  const contextValue: AuthContextType = {
    user,
    loading,
    login,
    logout,
    isAdmin
  };

  return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 