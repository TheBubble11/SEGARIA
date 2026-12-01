/**
 * Utility functions untuk SEGARIA
 * Helper functions untuk formatting dan validasi umum
 */

/**
 * Format angka ke format Rupiah Indonesia (IDR)
 * @param amount - Jumlah dalam angka (contoh: 15000)
 * @returns String format Rupiah (contoh: "Rp15.000")
 */
export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format tanggal ke format Indonesia yang mudah dibaca
 * @param dateString - String tanggal ISO (contoh: "2025-01-15T14:30:00.000Z")
 * @returns String tanggal format Indonesia (contoh: "15 Januari 2025, 14:30")
 */
export function formatDateIndonesia(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
}

/**
 * Format tanggal singkat (hanya tanggal, tanpa jam)
 * @param dateString - String tanggal ISO
 * @returns String tanggal singkat (contoh: "15 Jan 2025")
 */
export function formatShortDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Generate nomor invoice otomatis
 * Format: INV-YYYYMMDD-XXX (XXX = urutan 3 digit)
 * @param sequence - Nomor urut transaksi hari ini
 * @returns String nomor invoice
 */
export function generateInvoiceNumber(sequence: number): string {
  const today = new Date();
  const dateStr = today.toISOString().split('T')[0].replace(/-/g, '');
  const seqStr = String(sequence).padStart(3, '0');
  return `INV-${dateStr}-${seqStr}`;
}

/**
 * Validasi email sederhana
 * @param email - String email
 * @returns Boolean
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validasi password minimal 6 karakter
 * @param password - String password
 * @returns Boolean
 */
export function isValidPassword(password: string): boolean {
  return password.length >= 6;
}

/**
 * Truncate text dengan ellipsis
 * @param text - Text yang akan dipotong
 * @param maxLength - Panjang maksimum
 * @returns Text yang sudah dipotong
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

/**
 * Classnames utility - menggabungkan class CSS conditional
 * @param classes - Object atau array class names
 * @returns String class names yang digabung
 */
export function cn(...classes: (string | Record<string, boolean> | undefined | null | false)[]): string {
  return classes
    .flatMap((cls) => {
      if (!cls) return [];
      if (typeof cls === 'string') return cls;
      return Object.entries(cls)
        .filter(([, value]) => value)
        .map(([key]) => key);
    })
    .join(' ');
}

/**
 * Sleep utility untuk simulasi delay (testing/loading state)
 * @param ms - Milliseconds
 * @returns Promise
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}