# LOGBOOK PROGRESS PROYEK SISTEM INFORMASI

- **Nama Tim / Kelompok :** Kelompok 2 (Abdul Rahman - 13.2410009, Nur Qamariah - 132410005, Resky Arya Putra - 132410001, Andi Aulia Aprilia - 132410003)
- **Judul Proyek :** Polinus Preloved (Marketplace Barang Bekas Khusus Mahasiswa Politeknik Nusantara)
- **Tautan Repositori :** https://github.com/devbyrahman/polinus-preloved
- **Tautan Live Demo :** https://polinus-preloved.netlify.app
- **Pertemuan Ke- :** 13 (Logbook 4)
- **Periode Tanggal :** 06/12/2026 - 12/12/2026

---

### A. Target Sprint Minggu Ini

Target yang direncanakan untuk diselesaikan pada minggu ini:

1. Memperkuat fitur pelaporan iklan dengan menambahkan tampilan **Riwayat Laporan** bagi pelapor di halaman profil pengguna.
2. Menyempurnakan *error handling* sisi klien melalui komponen *Error Boundary* global, halaman cadangan *404 Not Found*, mekanisme muat ulang (*retry*) saat koneksi bermasalah, serta fitur pengurutan harga dan validasi rentang harga pada katalog.
3. Menyusun dan menjalankan pengujian otomatis (*unit test*) untuk seluruh fungsi validasi input dan pemetaan error Supabase, serta memastikan stabilitas aplikasi produksi pada deployment Netlify.

---

### B. Hasil Pengerjaan & Status Fitur (Progress Output)

| Fitur / Tugas yang Dikerjakan | Status (Selesai / On Progress / Tertunda) | Tautan Bukti (Commit / Screenshot / Demo Link) |
| :--- | :---: | :--- |
| Penambahan tab **Riwayat Laporan** terhubung ke `public.reports` beserta status tinjauan di `Profile.jsx` | Selesai | [commit/9e04df8](https://github.com/devbyrahman/polinus-preloved/commit/9e04df8) · [Demo Profil](https://polinus-preloved.netlify.app/profile) |
| Implementasi `ErrorBoundary.jsx` dan halaman `NotFound.jsx` (404) pada `App.jsx` | Selesai | [commit/9faa69d](https://github.com/devbyrahman/polinus-preloved/commit/9faa69d) · [Live Demo](https://polinus-preloved.netlify.app) |
| Penambahan pengurutan (*Terbaru / Termurah / Termahal*), validasi rentang harga, dan pemulihan error jaringan di `Catalog.jsx` & `Home.jsx` | Selesai | [commit/8adc44b](https://github.com/devbyrahman/polinus-preloved/commit/8adc44b) · [Demo Katalog](https://polinus-preloved.netlify.app/katalog) |
| Pembuatan unit test validasi input & error handling di `tests/validators.test.mjs` (7/7 test lulus) dan verifikasi `vite build` | Selesai | [commit/290e6ad](https://github.com/devbyrahman/polinus-preloved/commit/290e6ad) · `npm test` (7 pass, 0 fail) |
| Verifikasi akses publik & stabilitas deployment produksi di Netlify (`Make public` & sinkronisasi Supabase Auth URL) | Selesai | [https://polinus-preloved.netlify.app](https://polinus-preloved.netlify.app) |

---

### C. Kendala Teknis & Solusi (Blockers & Mitigation)

- **Kendala / Masalah yang Dihadapi:**
  - Setelah proses migrasi deployment ke Netlify, situs awalnya berstatus *Private* sehingga membutuhkan login Netlify saat diakses oleh pihak lain, serta *Site URL* pada konfigurasi Supabase Authentication masih mengarah ke alamat domain sebelumnya.
  - Saat terjadi kegagalan jaringan atau akses ke rute URL yang salah, aplikasi sebelumnya berpotensi menampilkan daftar kosong yang membingungkan pengguna atau halaman kosong tanpa navigasi kembali.
- **Solusi / Solusi Alternatif yang Diambil:**
  - Mengubah status akses situs Netlify menjadi *Public* (`Make public`), memverifikasi lewat mode penyamaran (*Incognito*), serta memperbarui *Site URL* pada Supabase Auth menjadi `https://polinus-preloved.netlify.app`.
  - Menerapkan `ErrorBoundary.jsx`, rute wildcard `NotFound.jsx` (*Error 404*), dan banner error *inline* dilengkapi tombol **Coba Lagi** pada halaman Beranda serta Katalog.

---

### D. Rencana Target Sprint Minggu Berikutnya

1. Pengayaan dan kurasi data barang uji di seluruh kategori pada website produksi agar siap digunakan saat sesi demo.
2. Penyusunan laporan akhir proyek sistem informasi dan dokumentasi panduan pengguna (*user guide*).
3. Persiapan materi presentasi dan simulasi demo aplikasi *end-to-end* untuk evaluasi akhir mata kuliah.

---

### E. Lembar Catatan Asistensi & Review Dosen Pengampu

*(Diisi saat sesi asistensi di kelas)*

- **Catatan / Evaluasi Dosen:**
  ................................................................................
  ................................................................................
  ................................................................................
- **Status Approval Progress:** [ ] Memenuhi Target  [ ] Perlu Revisi Minor  [ ] Tertinggal Target
- **Tanda Tangan / Paraf Dosen:** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_
