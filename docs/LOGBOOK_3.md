# Laporan Progress Proyek — Logbook 3 (Sprint 3)

## 1. Identitas Proyek & Kelompok

| Keterangan | Detail |
| :--- | :--- |
| **Mata Kuliah** | KSI034 — Proyek Sistem Informasi (KSI24 Reguler, 2 SKS) |
| **Dosen Pengampu** | Asrarul Ikram, S.Kom. M.T. |
| **Institusi** | Politeknik Nusantara Makassar |
| **Nama Kelompok** | Kelompok 2 |
| **Nama Aplikasi** | **Polinus Preloved** (Marketplace Barang Bekas Khusus Mahasiswa Polinus) |
| **Periode Logbook** | Logbook 3 — Pertemuan 12 / Sprint 3 (`03 Des 2026 – 06 Des 2026`) *(disertai rekap Sprint 1 & 2)* |
| **Aplikasi Live (Netlify)** | https://polinus-preloved.netlify.app |
| **Repositori GitHub** | https://github.com/devbyrahman/polinus-preloved |
| **Riwayat Commit** | https://github.com/devbyrahman/polinus-preloved/commits/main |

### Daftar Anggota Kelompok 2

| No | Nama Mahasiswa | NIM | Peran / Pembagian Tugas |
| :---: | :--- | :--- | :--- |
| 1 | Abdul Rahman | 13.2410009 | Lead Developer, Integrasi Backend Supabase & Deployment |
| 2 | Nur Qamariah | 132410005 | Analisis Sistem, Perancangan Basis Data & Dokumentasi UML |
| 3 | Resky Arya Putra | 132410001 | Pengembangan Antarmuka (UI/UX) & Pengujian Fungsional Desktop |
| 4 | Andi Aulia Aprilia | 132410003 | Pengujian Validasi, Pengujian Perangkat Mobile & Penyusunan Laporan |

---

## 2. Apa yang Sudah Dikerjakan

Karena pengumpulan Logbook 1 dan Logbook 2 telah berakhir sebelum laporan ini diunggah, bagian ini merangkum **rekapitulasi pekerjaan Sprint 1 & Sprint 2** yang telah diselesaikan lebih awal beserta **capaian utama Sprint 3** pada pekan ini.

### A. Rekapitulasi Sprint 1 — Setup Lingkungan, Skema Database & Autentikasi *(Status: Selesai)*
1. **Konfigurasi Repositori & Environment:**
   - Inisialisasi proyek **React 19 + Vite 8 + Tailwind CSS v4** serta konfigurasi Git/GitHub, `.gitignore`, `.env.example`, `netlify.toml` (SPA rewrite), dan `README.md`.
2. **Implementasi Skema Basis Data & Data Awal:**
   - Merancang dan menjalankan skema database PostgreSQL di **Supabase** (tabel `profiles`, `listings`, `saved_listings`) yang terdokumentasi di [`supabase/schema.sql`](../supabase/schema.sql), mengonfigurasi Storage Bucket publik `product_images`, serta menyediakan referensi kategori (`src/data/categories.js`) dan data sampel awal (`src/data/mockListings.js`).
3. **Modul Autentikasi Pengguna:**
   - Membangun fitur pendaftaran mahasiswa (`Register.jsx`), masuk akun (`Login.jsx`), manajemen sesi *real-time* berbasis JWT (`AuthContext.jsx`), serta proteksi halaman khusus pengguna terautentikasi (`ProtectedRoute.jsx`).
4. **Struktur Navigasi & Dashboard Utama:**
   - Menyusun navigasi responsif Desktop (`Navbar.jsx`), bilah navigasi bawah khusus layar ponsel (`BottomNav.jsx`), halaman Beranda (`Home.jsx`), dan dashboard Profil Penjual (`Profile.jsx`).

### B. Rekapitulasi Sprint 2 — Pengembangan Fitur Inti & Integrasi API *(Status: Selesai)*
1. **CRUD Barang Preloved & Integrasi Supabase Storage:**
   - **Create (`CreateListing.jsx`):** Pemasangan iklan dengan unggah hingga 5 foto ke Supabase Storage, harga, kategori, kondisi barang, opsi nego, dan lokasi COD.
   - **Read (`Home.jsx`, `Catalog.jsx`, `ListingDetail.jsx`):** Halaman beranda dengan statistik *real-time* jumlah pendaftar & barang tersedia, katalog dengan multi-filter (kategori, kondisi, COD/kirim paket, negosiasi, rentang harga, pencarian kata kunci), dan halaman detail produk lengkap dengan galeri foto serta produk serupa.
   - **Update (`EditListing.jsx`):** Pembaruan detail iklan, penggantian/penambahan foto, serta pembersihan foto lama yang dihapus.
   - **Delete (`Profile.jsx`, `ListingDetail.jsx`):** Penghapusan iklan sekaligus penghapusan otomatis file fisik foto di bucket `product_images` (`deleteStorageFiles()`).
2. **Dashboard Profil Penjual & Wishlist:**
   - Pembaruan biodata (nama lengkap & nomor WhatsApp), statistik iklan aktif serta total estimasi nilai dagangan, dan fitur **Simpan Barang / Wishlist** yang terhubung ke tabel `saved_listings`.

### C. Progres Pekerjaan Pekan Ini — Sprint 3 *(Fitur Lanjutan & Validasi Bisnis)*
1. **Implementasi Fitur Pelaporan Iklan (`public.reports`):**
   - Membangun **Modal Pelaporan Iklan** interaktif di `ListingDetail.jsx` dengan 6 pilihan alasan terstandar (`REPORT_REASONS`), kolom keterangan tambahan, pencegahan pelaporan diri sendiri oleh pemilik iklan, serta penyimpanan langsung ke tabel `public.reports` di Supabase dengan perlindungan Row Level Security (RLS).
2. **Visualisasi Data Real-Time:**
   - Menambahkan section **Distribusi Kategori Katalog** di halaman Beranda (`Home.jsx`) berupa grafik batang horizontal persentase jumlah barang per kategori secara langsung dari database yang terhubung ke filter katalog.
   - Menambahkan **Komposisi Kategori Dagangan** pada Dashboard Profil (`Profile.jsx`) untuk memvisualisasikan sebaran inventaris barang milik penjual.
3. **Integrasi Pihak Ketiga & Optimasi Performa Media:**
   - Integrasi komunikasi pembeli–penjual melalui **WhatsApp Click-to-Chat API** (`wa.me`) dengan normalisasi format nomor Indonesia (`628...`).
   - Pembuatan modul kompresi gambar otomatis sisi klien ke format **WebP** (`imageOptimizer.js`) untuk memperkecil foto kamera ponsel (2–5 MB menjadi ~80–150 KB) sebelum diunggah ke Supabase Storage, disertai *lazy loading* gambar dan *route code-splitting* (`React.lazy`).
4. **Error Handling & Validasi Input (Sisi Klien dan Server):**
   - **Sisi Klien (`src/lib/validators.js`):** Validasi terpusat untuk panjang nama (3–80 karakter), format nomor WhatsApp (10–14 digit Indonesia), format email, panjang kata sandi (min. 6 karakter), tipe & batas ukuran file foto (maks. 15 MB sebelum kompresi), panjang judul (5–100 karakter), harga (Rp 1.000 – Rp 100.000.000), dan deskripsi (10–2.000 karakter). Mengganti popup `alert()` validasi menjadi banner error/sukses *inline* serta menambahkan rollback file di storage apabila simpan ke database gagal.
   - **Sisi Server (`supabase/schema.sql`):** Penerapan `CHECK` constraints (validasi panjang teks, rentang harga, dan status laporan), `NOT NULL`, `UNIQUE`, relasi `ON DELETE CASCADE`, dan kebijakan **Row Level Security (RLS)** pada seluruh tabel serta bucket storage.
5. **Deployment Produksi ke Netlify:**
   - Menambahkan konfigurasi `netlify.toml` (build Vite + SPA redirect `/* -> /index.html`) dan memublikasikan aplikasi secara *live* di `https://polinus-preloved.netlify.app`.

---

## 3. Kendala / Blocker yang Dihadapi & Solusinya

1. **Konflik Kebijakan Keamanan Database (RLS) & Relasi Akun di Supabase:**
   - *Kendala:* Saat integrasi awal, muncul error penolakan kebijakan RLS saat unggah foto/iklan, kendala verifikasi email saat registrasi uji coba, serta error relasi *foreign key* ketika mencoba menghapus pengguna di dashboard Supabase.
   - *Solusi:* Menyelaraskan policy RLS berbasis `auth.uid()`, menyesuaikan alur auto-login pada registrasi, membersihkan sisa kolom `nim` yang tidak lagi digunakan, dan menerapkan `ON DELETE CASCADE` pada seluruh relasi antar tabel (`profiles`, `listings`, `saved_listings`, `reports`).
2. **Ukuran File Foto Kamera HP yang Besar & Penumpukan File Sampah Storage:**
   - *Kendala:* Foto langsung dari kamera smartphone berukuran 2–3+ MB membuat pemuatan halaman menjadi berat dan boros kuota, sedangkan penghapusan iklan di database awalnya tidak menghapus file fisik di Supabase Storage (*orphaned files*).
   - *Solusi:* Menerapkan kompresi otomatis ke format WebP di sisi browser (`imageOptimizer.js`) sebelum proses upload serta menambahkan fungsi auto-cleanup (`deleteStorageFiles()`) setiap kali iklan dihapus atau foto diganti saat edit.
3. **Konsistensi Navigasi Mobile & Penyelarasan Tampilan:**
   - *Kendala:* Pada layar ponsel, menu profil sebelumnya sulit ditemukan dan tombol navigasi bawah "+ Jual" tampak menonjol tidak sejajar dengan ikon lain.
   - *Solusi:* Menambahkan akses profil langsung di navigasi mobile (`Navbar.jsx`) serta merombak `BottomNav.jsx` menjadi grid 4 kolom yang rata dan proporsional.

---

## 4. Rencana Pekerjaan Sepekan Ke Depan (Menuju Finalisasi / Sprint 4)

1. **User Acceptance Testing (UAT) & Pengujian Lintas Perangkat:**
   - Melakukan uji coba menyeluruh seluruh alur (Registrasi → Login → Pasang Iklan Kompresi WebP → Filter Katalog → Simpan Wishlist → Hubungi WhatsApp → Laporkan Iklan → Edit & Hapus Iklan) oleh seluruh anggota Kelompok 2 pada perangkat Android/iOS dan desktop.
2. **Pengayaan Data Katalog & Pemantauan Stabilitas Live Netlify:**
   - Memastikan data produk per kategori terisi dengan rapi sebagai bahan demo serta memverifikasi tidak ada error konsol atau kegagalan respons API pada versi produksi di Netlify (`https://polinus-preloved.netlify.app`).
3. **Penyusunan Laporan Akhir & Persiapan Presentasi Proyek:**
   - Menyusun dokumen laporan akhir lengkap, merapikan dokumentasi arsitektur UML, dan menyiapkan skenario presentasi/demo aplikasi untuk evaluasi akhir mata kuliah.

---

## 5. Lampiran Diagram Arsitektur & Ringkasan Pengujian

### A. Use Case Diagram

```mermaid
flowchart LR
    Guest["Pengunjung (Tamu)"]
    Student["Mahasiswa (Pengguna Terdaftar)"]

    subgraph System ["Sistem Polinus Preloved"]
        UC1["Melihat Katalog dan Detail Produk"]
        UC2["Pencarian dan Multi-Filter Produk"]
        UC3["Registrasi Akun"]
        UC4["Login dan Logout"]
        UC5["Menyimpan Barang ke Wishlist"]
        UC6["Memasang Iklan Jual Barang"]
        UC7["Mengedit Iklan Barang"]
        UC8["Menghapus Iklan dan Foto Storage"]
        UC9["Menghubungi Penjual via WhatsApp"]
        UC10["Mengelola Profil dan Kontak WA"]
        UC11["Melaporkan Iklan Bermasalah"]
    end

    Guest --> UC1
    Guest --> UC2
    Guest --> UC3
    Guest --> UC4

    Student --> UC1
    Student --> UC2
    Student --> UC4
    Student --> UC5
    Student --> UC6
    Student --> UC7
    Student --> UC8
    Student --> UC9
    Student --> UC10
    Student --> UC11
```

### B. Class Diagram

```mermaid
classDiagram
    class Profile {
        +UUID id
        +String full_name
        +String whatsapp_number
        +DateTime created_at
        +DateTime updated_at
    }

    class Listing {
        +UUID id
        +UUID seller_id
        +String title
        +String category
        +String condition
        +Numeric price
        +Text description
        +Boolean is_cod
        +Boolean is_negotiable
        +Array~String~ image_urls
        +DateTime created_at
        +DateTime updated_at
    }

    class SavedListing {
        +UUID id
        +UUID user_id
        +UUID listing_id
        +DateTime created_at
    }

    class Report {
        +UUID id
        +UUID listing_id
        +UUID reporter_id
        +String reason
        +Text details
        +String status
        +DateTime created_at
    }

    Profile "1" --> "0..*" Listing : menjual
    Profile "1" --> "0..*" SavedListing : menyimpan
    Listing "1" <-- "0..*" SavedListing : disimpan_di
    Profile "1" --> "0..*" Report : melaporkan
    Listing "1" <-- "0..*" Report : dilaporkan_pada
```

### C. Sequence Diagram — Pelaporan Iklan & Validasi

```mermaid
sequenceDiagram
    autonumber
    actor Pengguna as Mahasiswa
    participant DetailUI as ListingDetail UI
    participant Validator as validators.js
    participant DB as Supabase DB (reports)

    Pengguna->>DetailUI: Klik tombol "Laporkan"
    DetailUI->>DetailUI: Cek sesi login & bukan pemilik iklan
    Pengguna->>DetailUI: Pilih alasan & isi keterangan, klik "Kirim Laporan"
    DetailUI->>Validator: validateReportForm(reason, details)
    alt Input Tidak Valid
        Validator-->>DetailUI: Error validasi inline
        DetailUI-->>Pengguna: Tampilkan pesan error di modal
    else Input Valid
        DetailUI->>DB: insert({ listing_id, reporter_id, reason, details })
        DB-->>DetailUI: Sukses tersimpan (RLS & CHECK lolos)
        DetailUI-->>Pengguna: Tampilkan konfirmasi laporan diterima
    end
```

### D. Ringkasan Verifikasi Build & Deployment

| Komponen Verifikasi | Status | Keterangan |
| :--- | :--- | :--- |
| **Build Produksi (`vite build`)** | Lulus | Seluruh modul & *code-splitting* berhasil di-bundle tanpa error |
| **Deployment Live (`Netlify`)** | Aktif | Tersedia di https://polinus-preloved.netlify.app |
| **Database & Storage (`Supabase`)** | Aktif | Tabel `profiles`, `listings`, `saved_listings`, `reports` beserta RLS aktif |
| **Skema Database Terdokumentasi** | Tersedia | [`supabase/schema.sql`](../supabase/schema.sql) |
