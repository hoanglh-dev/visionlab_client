import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { login as loginApi, logout as logoutApi, me as meApi, LoginRequest } from '@/pages/api/account';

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
  logout: () => Promise<void>;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Restore the session from the HttpOnly cookie through the API.
  useEffect(() => {
    const initAuth = async () => {
      try {
        const response = await meApi();
        if (response?.isSuccess && response.data) {
          const account = response.data;
          const userData: User = {
            id: account.id,
            email: account.email,
            name: account.name,
            role: account.role
          };
          setUser(userData);
          localStorage.setItem('user', JSON.stringify(userData));
        } else {
          setUser(null);
          localStorage.removeItem('user');
        }
      } catch (error) {
        console.error('Failed to restore session:', error);
        setUser(null);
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

      if (response.isSuccess && response.data) {
        const { account } = response.data;
        const userData: User = {
          id: account.id,
          email: account.email,
          name: account.name,
          role: account.role
        };

        // The API owns the HttpOnly session cookie; only display data stays here.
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
  const logout = useCallback(async () => {
    try {
      await logoutApi();
    } catch (error) {
      console.error('Logout failed:', error);
    }

    localStorage.removeItem('user');
    setUser(null);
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
