import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User, StudentProfile, ProjectTitle, StudentSubmissions } from '../types.ts';

interface AuthContextType {
  user: User | null;
  profile: StudentProfile | null;
  projectTitle: ProjectTitle | null;
  submissions: StudentSubmissions | null;
  token: string | null;
  isLoading: boolean;
  login: (data: any) => Promise<void>;
  googleLogin: (payload: { email: string; name?: string; role?: 'student' | 'admin'; avatarUrl?: string }) => Promise<void>;
  signup: (data: any) => Promise<any>;
  verifyEmail: (data: any) => Promise<void>;
  logout: () => void;
  refreshUserData: () => Promise<void>;
  setProjectTitle: React.Dispatch<React.SetStateAction<ProjectTitle | null>>;
  setSubmissions: React.Dispatch<React.SetStateAction<StudentSubmissions | null>>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [projectTitle, setProjectTitle] = useState<ProjectTitle | null>(null);
  const [submissions, setSubmissions] = useState<StudentSubmissions | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('aids_jwt_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshUserData = useCallback(async () => {
    if (!token) {
      setUser(null);
      setProfile(null);
      setProjectTitle(null);
      setSubmissions(null);
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setProfile(data.profile || null);
        setProjectTitle(data.projectTitle || null);
        setSubmissions(data.submissions || null);
      } else {
        // Token expired
        localStorage.removeItem('aids_jwt_token');
        setToken(null);
        setUser(null);
      }
    } catch (err) {
      console.error('Failed to fetch user me context', err);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    refreshUserData();
  }, [refreshUserData]);

  const login = async (credentials: any) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Login failed');
    }

    localStorage.setItem('aids_jwt_token', data.token);
    setToken(data.token);
    setUser(data.user);
    setProfile(data.profile || null);
    setProjectTitle(data.projectTitle || null);
  };

  const googleLogin = async (payload: { email: string; name?: string; role?: 'student' | 'admin'; avatarUrl?: string }) => {
    const res = await fetch('/api/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Google Sign-In failed');
    }

    localStorage.setItem('aids_jwt_token', data.token);
    setToken(data.token);
    setUser(data.user);
    setProfile(data.profile || null);
    setProjectTitle(data.projectTitle || null);
  };

  const signup = async (formData: any) => {
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Signup failed');
    }
    return data;
  };

  const verifyEmail = async (payload: { email: string; code: string }) => {
    const res = await fetch('/api/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Verification failed');
    }

    localStorage.setItem('aids_jwt_token', data.token);
    setToken(data.token);
    setUser(data.user);
    setProfile(data.profile);
  };

  const logout = () => {
    localStorage.removeItem('aids_jwt_token');
    setToken(null);
    setUser(null);
    setProfile(null);
    setProjectTitle(null);
    setSubmissions(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        projectTitle,
        submissions,
        token,
        isLoading,
        login,
        googleLogin,
        signup,
        verifyEmail,
        logout,
        refreshUserData,
        setProjectTitle,
        setSubmissions,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
