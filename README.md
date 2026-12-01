## SEGARIA
Website Fruit

# Segaria

Aplikasi web kasir (point of sale) untuk toko buah. Dibuat untuk dua peran, **kasir** dan **admin**, supaya pencatatan penjualan, stok, dan laporan toko bisa dikelola dalam satu tempat.

> Catatan: di desain Figma, aplikasi ini bernama **PTB (Penjualan Toko Buah)**. Samakan nama proyek di sini dengan nama yang kamu pilih.

## Fitur

### Kasir
- Login dan logout
- Transaksi penjualan: cari buah, filter per kategori, dan tambah ke keranjang
- Harga dan jumlah dihitung per kilogram (kg)
- Pembayaran **tunai** (dengan hitung kembalian) atau **QRIS**
- Cetak struk transaksi
- Riwayat transaksi

### Admin
- Dashboard: total penjualan, jumlah transaksi, jenis buah, total stok, grafik penjualan (harian, mingguan, bulanan), daftar stok menipis, dan transaksi terbaru
- Pengelolaan data buah (lihat dan tambah buah)
- Pengelolaan stok
- Laporan penjualan
- Manajemen pengguna (lihat, tambah, dan edit pengguna)

## Teknologi

- [Next.js](https://nextjs.org/) (App Router)
- React
- TypeScript
- <!-- Tambahkan: styling (misalnya Tailwind CSS), database, ORM, autentikasi, dan lainnya -->

## Prasyarat

- [Node.js](https://nodejs.org/) versi LTS terbaru
- npm (atau yarn, pnpm, bun)
- <!-- Tambahkan kebutuhan lain, misalnya database -->

## Instalasi dan Menjalankan

1. Clone repositori ini:

   ```bash
   git clone <url-repositori>
   cd SEGARIA
   ```

2. Pasang dependensi:

   ```bash
   npm install
   ```

3. <!-- Jika ada, salin file environment dan isi nilainya -->
   ```bash
   cp .env.example .env.local
   ```

4. Jalankan server pengembangan:

   ```bash
   npm run dev
   ```

5. Buka [http://localhost:3000](http://localhost:3000) di browser.

## Struktur Folder

```
SEGARIA/
├── public/          # Aset statis (gambar, ikon)
└── src/
    ├── app/         # Halaman dan layout (App Router)
    ├── components/  # Komponen UI yang dipakai ulang
    ├── hooks/       # Custom React hooks
    ├── lib/         # Fungsi bantu dan konfigurasi
    └── types/       # Definisi tipe TypeScript
```

## Desain

Desain antarmuka dibuat di Figma. <!-- Tambahkan link Figma jika ingin dibagikan -->

## Lisensi

<!-- Tambahkan lisensi proyek -->
