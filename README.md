# Segaria

Aplikasi web kasir (point of sale) untuk toko buah. Dibuat untuk dua peran, **kasir** dan **admin**, supaya pencatatan penjualan, stok, dan laporan toko bisa dikelola dalam satu tempat.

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
   git clone (https://github.com/TheBubble11/SEGARIA.git)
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

Desain antarmuka dibuat di Figma <https://www.figma.com/design/WcxfhyCzrhfewc3MjWIXP1/Untitled?node-id=0-1&t=RUmKhBVLshE5IQct-0>

## Lisensi

MIT License

Copyright (c) 2026 TheBubble11

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
