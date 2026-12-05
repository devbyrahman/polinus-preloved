# Polinus Preloved

Platform marketplace barang bekas layak pakai (*preloved*) khusus lingkungan mahasiswa **Politeknik Nusantara (Polinus)** Makassar. Dikembangkan sebagai proyek mata kuliah **KSI034 - Proyek Sistem Informasi** (Kelompok 2).

---

## Teknologi yang Digunakan

- **Frontend:** React 19, Vite 8, React Router v7, Tailwind CSS v4, Lucide Icons
- **Backend-as-a-Service (BaaS):** Supabase (Authentication, PostgreSQL Database, Storage Bucket)
- **Integrasi & Optimasi:** WhatsApp Click-to-Chat API (`wa.me`), HTML5 Canvas WebP Client-Side Image Optimizer, Route Code-Splitting (`React.lazy`)

---

## Ringkasan Fitur per Sprint

### Sprint 1 — Setup Lingkungan, Database & Autentikasi
- Konfigurasi repositori GitHub, `.env.example`, `netlify.toml` (SPA rewrite), dan kode modular Vite + React.
- Skema database PostgreSQL & Row Level Security (RLS) di [`supabase/schema.sql`](supabase/schema.sql) untuk tabel `profiles`, `listings`, `saved_listings`, `reports`, serta storage bucket `product_images` (`ON DELETE CASCADE`).
- Sistem autentikasi lengkap (`Register.jsx`, `Login.jsx`, `AuthContext.jsx`, `ProtectedRoute.jsx`).
- Navigasi responsif desktop ([`Navbar.jsx`](src/components/Navbar.jsx)) dan bottom navigation mobile ([`BottomNav.jsx`](src/components/BottomNav.jsx)).

### Sprint 2 — Pengembangan Fitur Inti & Integrasi API
- **CRUD Iklan Barang:** Pasang iklan (`CreateListing.jsx`), edit iklan (`EditListing.jsx`), hapus iklan & auto-cleanup file di Supabase Storage (`deleteStorageFiles`).
- **Katalog & Multi-Filter:** Pencarian kata kunci, filter kategori, kondisi barang, metode COD/Kirim, rentang harga, dan negosiasi (`Catalog.jsx`).
- **Wishlist / Barang Disimpan:** Simpan dan kelola barang incaran terhubung ke tabel `saved_listings`.
- **Dashboard Profil Penjual:** Statistik iklan aktif, estimasi nilai dagangan, daftar dagangan, dan pembaruan profil penjual (`Profile.jsx`).

### Sprint 3 — Fitur Lanjutan, Visualisasi & Validasi Bisnis
- **Pelaporan Iklan:** Modal pelaporan produk tervalidasi di `ListingDetail.jsx` yang tercatat ke tabel `public.reports`.
- **Visualisasi Data Real-Time:** Statistik pendaftar dan ketersediaan barang serta grafik batang distribusi kategori di Beranda (`Home.jsx`) dan komposisi kategori dagangan di Profil (`Profile.jsx`).
- **Integrasi Pihak Ketiga & Optimasi Media:** Kompresi foto otomatis ke format WebP (`imageOptimizer.js`) sebelum upload untuk memangkas ukuran foto kamera HP hingga ~90%+, serta integrasi kontak pembeli-penjual via WhatsApp API.
- **Validasi Input & Error Handling:** Validasi sisi klien terpusat di `src/lib/validators.js` dengan banner error/sukses inline, rollback file storage jika insert gagal, serta validasi sisi server melalui `CHECK` constraints dan RLS policies di Supabase.

---

## Panduan Instalasi Lokal

1. **Clone repositori & install dependensi:**
   ```bash
   git clone https://github.com/devbyrahman/polinus-preloved.git
   cd polinus-preloved
   npm install
   ```

2. **Konfigurasi Environment Variables:**
   Salin `.env.example` menjadi `.env.local` dan isi URL & Anon Key Supabase Anda:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
   ```

3. **Setup Database & Storage di Supabase:**
   Buka **SQL Editor** di dashboard Supabase, lalu jalankan isi file [`supabase/schema.sql`](supabase/schema.sql).

4. **Jalankan server development:**
   ```bash
   npm run dev
   ```

5. **Build untuk produksi:**
   ```bash
   npm run build
   ```
