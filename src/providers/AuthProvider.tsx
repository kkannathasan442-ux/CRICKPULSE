"use client";
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Session, User } from '@supabase/supabase-js';
import { supabaseClient } from '@/lib/supabaseClient';
import { getUserRoles } from '@/lib/auth/server-auth';

interface AuthContextProps {
  user: User | null;
  session: Session | null;
  roles: string[]; // raw role names
  isSuperAdmin: boolean;
  isAdmin: boolean;
  isScorer: boolean;
  isViewer: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextProps | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [roles, setRoles] = useState<string[]>([]);

  const login = async (email: string, password: string) => {
    console.warn('Login placeholder - implement Supabase auth');
    // const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
    // setUser(data.user ?? null);
    // setSession(data.session ?? null);
  };

  const logout = async () => {
    console.warn('Logout placeholder - implement Supabase signOut');
    // await supabaseClient.auth.signOut();
    // setUser(null);
    // setSession(null);
  };

  // Helper to load roles – uses RPC helper; falls back to legacy profile.role if no mapping exists
  const loadRoles = async (userId: string) => {
    const fetchedRoles = await getUserRoles(userId);
    if (fetchedRoles.length > 0) {
      setRoles(fetchedRoles);
    } else {
      // Fallback: read the legacy role column from profiles (single role)
      const { data, error } = await supabaseClient
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .single();
      if (!error && data?.role) {
        setRoles([data.role]);
      } else {
        setRoles([]);
      }
    }
  };

  useEffect(() => {
    const { data: listener } = supabaseClient.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        loadRoles(session.user.id);
      } else {
        setRoles([]);
      }
    });
    return () => {
      listener?.subscription.unsubscribe();
    };
  }, []);

  const isSuperAdmin = roles.includes('super_admin');
  const isAdmin = roles.includes('admin') || isSuperAdmin;
  const isScorer = roles.includes('scorer') || isAdmin;
  const isViewer = roles.includes('viewer') || isAdmin; // viewer is baseline for authenticated users

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        roles,
        isSuperAdmin,
        isAdmin,
        isScorer,
        isViewer,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
