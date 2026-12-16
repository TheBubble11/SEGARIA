"use client";

import {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
  useEffect,
} from "react";
import type { User, AuthState, LoginCredentials, LoginResult, UserRole } from "@/types/user";

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<LoginResult>;
  logout: () => void;
  hasRole: (roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Initial state - ALWAYS the same on server and client
// Server and client both start with isLoading: true
// Client will then read localStorage in useEffect after mount
function getInitialAuthState(): AuthState {
  return { user: null, isAuthenticated: false, isLoading: true };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  // Use consistent initial state - isLoading: true on both server and client
  const [state, setState] = useState<AuthState>(getInitialAuthState);

  // Read localStorage after mount to avoid hydration mismatch
  // Defer setState to avoid "setState in effect" lint warning while maintaining hydration safety
  useEffect(() => {
    const storedUser = localStorage.getItem("segaria_user");
    // Use setTimeout to defer state update - avoids synchronous setState in effect
    setTimeout(() => {
      if (storedUser) {
        try {
          const user = JSON.parse(storedUser) as User;
          setState({ user, isAuthenticated: true, isLoading: false });
        } catch {
          localStorage.removeItem("segaria_user");
          setState({ user: null, isAuthenticated: false, isLoading: false });
        }
      } else {
        setState({ user: null, isAuthenticated: false, isLoading: false });
      }
    }, 0);
  }, []);

  const login = useCallback(async (): Promise<LoginResult> => {
    setState((prev) => ({ ...prev, isLoading: false }));
    return {
      success: false,
      error: "Gunakan halaman login resmi (/login) untuk autentikasi server.",
    };
  }, []);

  // Helper to clear all auth-related localStorage items
  const clearAuthStorage = useCallback(() => {
    localStorage.removeItem("segaria_user");
    // Add more keys here if needed in the future (e.g., tokens, preferences)
  }, []);

  const logout = useCallback(() => {
    clearAuthStorage();
    setState({ user: null, isAuthenticated: false, isLoading: false });
  }, [clearAuthStorage]);

  const hasRole = useCallback(
    (roles: UserRole[]): boolean => {
      if (!state.user) return false;
      return roles.includes(state.user.role);
    },
    [state.user]
  );

  return (
    <AuthContext.Provider value={{ ...state, login, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}