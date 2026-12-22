import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { login as loginApi, LoginRequest } from '@/pages/api/account';
import Cookies from 'js-cookie';
import { jwtDecode } from 'jwt-decode';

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
        if (!token) {
          setUser(null);
          return;
        }
        const claims = jwtDecode<{ userid?: string; email?: string; name?: string; role?: string }>(token);
        const userData: User = {
          id: claims.userid ?? '',
          email: claims.email ?? '',
          name: claims.name ?? '',
          role: claims.role
        };
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
      } catch (error) {
        console.error('Failed to restore session:', error);
        setUser(null);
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

      // The response structure from the server
      if (response.isSuccess && response.data) {
        const { token, account } = response.data;
        
        // Add a role for testing purposes if not present
        const userData: User = {
          id: account.id,
          email: account.email,
          name: account.name,
          role: account.role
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

  // The /admin area is for any authenticated editor; account management is admin-only.
  const isAdmin = user?.role === 'Admin';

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