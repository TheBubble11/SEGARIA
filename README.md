# 🍃 SEGARIA — Sistem Penjualan Toko Buah

**SEGARIA** adalah aplikasi berbasis web yang dirancang untuk membantu pengelolaan operasional toko buah, mulai dari transaksi penjualan, manajemen stok, hingga pemantauan laporan penjualan.

Aplikasi ini dikembangkan untuk mendukung dua jenis pengguna, yaitu **Admin** dan **Kasir**, dengan hak akses dan kebutuhan operasional yang berbeda.

---

## 📌 Tentang Proyek

SEGARIA merupakan proyek pengembangan aplikasi Point of Sale (POS) untuk mempermudah proses penjualan dan pengelolaan toko buah secara terintegrasi.

Melalui SEGARIA, pengguna dapat mengelola data buah, memantau ketersediaan stok, melakukan transaksi penjualan, serta melihat informasi operasional toko melalui satu aplikasi.

**Tujuan utama:**
- Mempermudah proses transaksi penjualan.
- Membantu pengelolaan data buah dan persediaan stok.
- Menyediakan informasi penjualan secara terstruktur.
- Mempermudah pemantauan aktivitas toko.
- Menerapkan pembagian hak akses berdasarkan peran pengguna.

## ✨ Fitur Aplikasi

### 🔐 1. Autentikasi
- Halaman login pengguna.
- Pengelolaan sesi pengguna.
- Pembagian hak akses Admin dan Kasir.
- Fitur logout.

### 📊 2. Dashboard
- Ringkasan informasi operasional toko.
- Informasi total penjualan dan transaksi.
- Ringkasan data buah dan persediaan stok.
- Grafik penjualan.
- Informasi stok menipis.
- Daftar transaksi terbaru.

### 🍎 3. Manajemen Data Buah
- Menampilkan data buah.
- Mengelola informasi produk.
- Pengelompokan buah berdasarkan kategori.

### 📦 4. Manajemen Stok
- Memantau ketersediaan stok buah.
- Mengelola jumlah persediaan.
- Membantu mengidentifikasi stok yang menipis.

### 🛒 5. Transaksi Penjualan
- Mengelola proses transaksi.
- Memilih produk yang dijual.
- Menghitung jumlah dan harga pembelian.
- Mengelola informasi pembayaran.

### 🧾 6. Riwayat Transaksi
- Menampilkan catatan transaksi.
- Membantu penelusuran transaksi sebelumnya.

### 📈 7. Laporan
- Menyajikan informasi penjualan.
- Membantu pemantauan aktivitas operasional toko.

### 👥 8. Manajemen Pengguna
- Menampilkan data pengguna.
- Mengelola informasi pengguna sesuai hak akses.

> Catatan: Daftar fitur merupakan cakupan pengembangan aplikasi. Ketersediaan dan status implementasi setiap fitur mengikuti kondisi kode terbaru.

## 🛠️ Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| Next.js | Framework aplikasi web |
| React | Pembangunan antarmuka pengguna |
| TypeScript | Pengembangan JavaScript dengan sistem tipe |
| Tailwind CSS | Styling dan pengaturan tampilan |
| Node.js | Runtime JavaScript |
| npm | Pengelolaan dependensi |

## 💻 Persyaratan Sistem

Sebelum menjalankan proyek, pastikan perangkat telah memiliki:

- Node.js versi LTS.
- npm.
- Git.
- Code editor seperti Visual Studio Code.

## 🚀 Instalasi dan Menjalankan Proyek

### 1. Clone Repository

```bash
git clone https://github.com/TheBubble11/SEGARIA.git
```

### 2. Masuk ke Direktori Proyek

```bash
cd SEGARIA
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Jalankan Development Server

```bash
npm run dev
```

### 5. Buka Aplikasi

Buka browser dan akses:

```text
http://localhost:3000
```

## 📁 Struktur Proyek

Struktur direktori utama SEGARIA:

```text
SEGARIA/
├── public/
├── src/
│   ├── app/
│   │   ├── login/
│   │   ├── dashboard/
│   │   ├── buah/
│   │   ├── stok/
│   │   ├── transaksi/
│   │   ├── riwayat/
│   │   ├── laporan/
│   │   ├── pengguna/
│   │   ├── pengaturan/
│   │   └── logout/
│   │
│   ├── components/
│   │   ├── auth/
│   │   ├── layout/
│   │   ├── pos/
│   │   └── ui/
│   │
│   ├── context/
│   ├── hooks/
│   ├── lib/
│   └── types/
│
├── .gitattributes
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── LICENSE
```

*Catatan: Struktur di atas merupakan gambaran direktori utama. Detail file dapat berubah mengikuti pengembangan proyek.*

## 🎨 Desain Antarmuka

Desain antarmuka SEGARIA dirancang menggunakan Figma sebagai acuan visual dan pengalaman pengguna.

Implementasi aplikasi mengacu pada desain tersebut agar konsistensi tampilan dan interaksi tetap terjaga.

## 👨‍💻 Tim Pengembang

SEGARIA dikembangkan secara kolaboratif sebagai proyek pengembangan perangkat lunak.

Setiap anggota tim bertanggung jawab terhadap bagian pengembangan dan integrasi fitur sesuai pembagian tugas.

Repository GitHub:

https://github.com/TheBubble11/SEGARIA

## 📄 Lisensi

Informasi lisensi proyek dapat dilihat pada file [LICENSE](./LICENSE) di repository ini.

---

<p align="center">
  <strong>SEGARIA</strong><br/>
  Sistem Penjualan dan Manajemen Toko Buah
</p>
