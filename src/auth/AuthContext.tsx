import { createContext, useContext, useState, ReactNode } from 'react';
import { LoginResponse } from '../types/oneOfOne';
import { setAuthToken } from '../api/axios';

type AuthContextType = {
  user: LoginResponse | null;
  login: (userData: LoginResponse) => void;
  logout: () => void;
  isAuthenticated: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<LoginResponse | null>(null);

  const login = (userData: LoginResponse) => {
    setUser(userData);
    setAuthToken(userData.token);
  };

  const logout = () => {
    setUser(null);
    setAuthToken(null);
  };

  const isAuthenticated = user !== null;

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
