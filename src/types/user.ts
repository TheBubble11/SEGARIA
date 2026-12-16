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
