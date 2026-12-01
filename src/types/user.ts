/**
 * Tipe data User dan Autentikasi untuk SEGARIA
 *
 * CATATAN: Implementasi autentikasi saat ini menggunakan Mock Auth
 * hanya untuk keperluan simulasi pengembangan. BUKAN untuk keamanan produksi.
 * localStorage/Context API bukan mekanisme proteksi server-side.
 */

export type UserRole = 'admin' | 'kasir';

export interface User {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  createdAt: string; // ISO Date string
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResult {
  success: boolean;
  user?: User;
  error?: string;
}

// Mock user data untuk simulasi login
export const MOCK_USERS: Record<string, User & { password: string }> = {
  admin: {
    id: 'usr-001',
    username: 'admin',
    name: 'Administrator',
    role: 'admin',
    password: 'admin123',
    createdAt: '2025-01-01T00:00:00.000Z',
  },
  kasir: {
    id: 'usr-002',
    username: 'kasir',
    name: 'Kasir Utama',
    role: 'kasir',
    password: 'kasir123',
    createdAt: '2025-01-01T00:00:00.000Z',
  },
};