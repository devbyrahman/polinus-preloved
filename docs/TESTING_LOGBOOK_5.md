# Dokumentasi Pengujian, Identifikasi Bug & Refaktorisasi — Logbook 5

- **Aplikasi:** Polinus Preloved (https://polinus-preloved.netlify.app)
- **Kelompok:** Kelompok 2 (`KSI034 — Proyek Sistem Informasi`)
- **Tanggal Pengujian:** 18 Desember 2026
- **Baseline Live yang Diuji di Browser:** Commit `b4d18d8` (sebelum deploy perbaikan Logbook 5)
- **Cakupan:** Black-box Testing UI (*read-only* publik & *auth guard*), Pengujian Otomatis (`node --test`), Audit Bug & Refaktorisasi Kode, serta Lembar User Acceptance Testing (UAT).

---

## 1. Hasil Black-box Testing (Live UI — `polinus-preloved.netlify.app`)

Pengujian dilakukan langsung pada situs publik https://polinus-preloved.netlify.app tanpa mutasi data (*read-only*). Selama pengujian tercatat **0 console error** dan **0 permintaan jaringan gagal** (`status >= 400`).

| Kode | Skenario Pengujian | Input / Langkah | Hasil yang Diharapkan | Hasil Aktual (Observasi) | Status |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **BB-01** | Akses publik halaman Beranda | Buka `/` tanpa login | Halaman tampil publik (bukan layar *Private* Netlify), statistik & 6 produk terbaru muncul | Tampil publik. Statistik: `1` Mahasiswa Terdaftar, `6` Barang Tersedia, `6` kartu Koleksi Terbaru, dan `Distribusi Kategori Katalog` (6 kategori aktif, masing-masing `1 (17%)`) | **PASS** |
| **BB-02** | Katalog & Pengurutan Harga | Buka `/katalog`, ubah dropdown *Urutkan* ke `Harga Terendah` | Seluruh barang terurut naik berdasarkan harga | `Menampilkan 6 barang`, urutan menjadi `Rp 2.000 → Rp 30.000 → Rp 45.000 → Rp 50.000 → Rp 75.000 → Rp 500.000` | **PASS** |
| **BB-03a** | Ketik keyboard pada input rentang harga | Klik input `Harga Minimum`, ketik `5`, `0`, `0000` berurutan | Kursor tetap fokus hingga `500000` terbaca utuh | **Hanya terekam `5`** karena `FilterSidebarContent` dideklarasikan di dalam render sehingga DOM input di-*unmount/remount* tiap ketikan (**BUG-01**) | **FAIL** *(diperbaiki di lokal, menunggu verifikasi pasca-deploy)* |
| **BB-03b** | Validasi `minPrice > maxPrice` | Isi `Harga Minimum = 500000`, `Harga Maksimum = 100000`, klik `Terapkan` | Muncul pesan error validasi *inline* dan daftar tidak berubah | Muncul pesan merah `"Harga minimum tidak boleh lebih besar dari harga maksimum."` dan daftar tetap `Menampilkan 6 barang` | **PASS** |
| **BB-04** | Pencarian kata kunci valid & kosong | Cari `kipas` lalu `zzzznotfound` di kotak pencarian navbar | Menampilkan barang yang cocok; tampilkan *empty state* jika tidak ada | `kipas` → `/katalog?search=kipas` (`1` barang: `kipas angin duduk`); `zzzznotfound` → `0` barang dengan pesan kosong yang jelas | **PASS** |
| **BB-05** | Detail produk & *Auth Guard* | Buka `/listing/d76dea52-...`, klik `Simpan` dan `Laporkan` tanpa login | Tampil detail lengkap; aksi privat menampilkan banner ajakan masuk | Detail tampil (`kipas angin duduk`, `Rp 75.000`, penjual `Abdul Rahman`). Klik `Simpan` & `Laporkan` memunculkan banner *inline* dengan tombol `Masuk Sekarang` | **PASS** |
| **BB-06** | Proteksi rute privat `/profile` | Akses langsung `/profile` tanpa sesi login | Otomatis dialihkan ke `/login` | Dialihkan ke `/login` (*"Masuk ke Akun Anda"*) | **PASS** |
| **BB-07** | Penanganan rute tidak dikenal (404) | Akses `/rute-tidak-ditemukan` | Menampilkan halaman 404 dengan tombol kembali | Menampilkan halaman `Error 404 — Halaman Tidak Ditemukan` dengan tautan `Ke Beranda` dan `Lihat Katalog` | **PASS** |

> **Catatan Data Uji (`BB-05`):** Pada barang lama `kipas angin duduk` (diunggah sebelum aturan validasi Sprint 3), isi deskripsi masih berupa `.`. Akan dilengkapi bersama pengayaan data demo pada pekan berikutnya.

---

## 2. Hasil Pengujian Otomatis (`node --test`)

Dijalankan terhadap seluruh helper murni dan modul validasi (`npm test`): **16 / 16 test lulus** (`pass: 16`, `fail: 0`, durasi `~1.69 detik`).

- `tests/validators.test.mjs` — 7 kasus uji: normalisasi & validasi WhatsApp, nama, email, kata sandi, validasi file gambar (termasuk `null`, non-image, `.HEIC`, batas 15 MB), validasi form iklan (termasuk batas gabungan `description + Lokasi COD <= 2.000` karakter), validasi form pelaporan, dan pemetaan error Supabase.
- `tests/formatters.test.mjs` — 5 kasus uji: `formatRupiah` (aman terhadap `null`/`NaN`), *round-trip* `formatListingDescription`/`parseListingDescription`, `getPrimaryImage`, `getStoragePathFromUrl`, `formatIndonesianDateTime`, dan `formatBytes`.
- `tests/listings.test.mjs` — 4 kasus uji: pengurutan (`newest`, `price_asc`, `price_desc`), multi-filter (*AND logic*, judul `null`), `buildCategoryStats`, dan `buildSafeRedirectPath` (anti *open redirect*).

---

## 3. Daftar Identifikasi Bug & Perbaikan (*Bug Log*)

| ID | Lokasi File | Deskripsi Bug / Cacat | Dampak | Perbaikan yang Diterapkan | Status |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **BUG-01** | `src/pages/Catalog.jsx` | `FilterSidebarContent` dideklarasikan sebagai komponen di dalam render dan dipanggil `<FilterSidebarContent />` | Input `Harga Minimum`/`Maksimum` kehilangan fokus setiap mengetik 1 digit (terkonfirmasi di **BB-03a**) | Mengubahnya menjadi elemen JSX `filterSidebarContent` sehingga DOM tidak di-*remount* saat state berubah | **Diperbaiki** *(siap verifikasi pasca-deploy)* |
| **BUG-02** | `src/pages/ListingDetail.jsx`, `src/pages/Profile.jsx` | File gambar di Supabase Storage dihapus **sebelum** baris `listings` di database dihapus | Jika `DELETE` ke database gagal, iklan tetap ada dengan gambar rusak permanen | Membalik urutan: hapus baris database terlebih dahulu, lalu hapus file storage setelah berhasil (sekaligus sinkronkan state wishlist) | **Diperbaiki** |
| **BUG-03** | `src/pages/CreateListing.jsx`, `src/pages/EditListing.jsx` | `setIsSubmitting(false)` dijalankan di `finally` sebelum `setTimeout(..., 900)` redirect selesai, dan tombol submit tidak dinonaktifkan saat `isOptimizingImages` aktif | Pengguna berisiko klik ganda dan membuat iklan duplikat; Object URL pratinjau tidak di-*revoke* saat *unmount* | Menahan `isSubmitting` sampai redirect selesai, menonaktifkan tombol saat kompresi foto, membersihkan timer & `URL.revokeObjectURL` saat *unmount*, serta mereset `removedExistingImages` saat ID edit berubah | **Diperbaiki** |
| **BUG-04** | `src/lib/validators.js` | Panjang `description` dan `codLocation` dicek terpisah | Gabungan `description + "\n\nLokasi COD: ..."` bisa > 2.000 karakter dan melanggar constraint `CHECK` server PostgreSQL (`23514`) | Memvalidasi panjang hasil gabungan `formatListingDescription(...) <= 2000` serta validasi `CONDITION_OPTIONS` dan cek aman `file?.type` | **Diperbaiki** |
| **BUG-05** | `src/components/Navbar.jsx` | Dropdown kategori desktop dan mobile berbagi satu `dropdownRef` | Setelah drawer mobile ditutup, deteksi *click-outside* dropdown desktop tidak lagi akurat; tombol profil di drawer mobile juga terduplikasi | Memisahkan `desktopDropdownRef` & `mobileDropdownRef`, menambah dukungan tombol `Escape`, sinkronisasi input pencarian dengan `?search=`, dan menghapus tombol profil ganda serta class `animate-in` yang tak terpasang | **Diperbaiki** |
| **BUG-06** | `src/pages/ListingDetail.jsx` | `useEffect` fetch detail bergantung pada `[id, user]`, tidak mereset `similarProducts`, dan `cod_location` tidak diparsing dari deskripsi | Refresh token Supabase memuat ulang seluruh halaman dan menggulir ke atas; badge lokasi COD spesifik tidak tampil | Memisahkan `useEffect` fetch produk (`[id]`) dan status simpan (`[id, user?.id]`) dengan *cancellation guard*, mereset `similarProducts`, menampilkan badge COD via `parseListingDescription`, dan menutup modal via `Escape` | **Diperbaiki** |
| **BUG-07** | `src/pages/Profile.jsx`, `src/pages/Home.jsx` | Error fetch `myListings` / `savedListings` di Profil dan `allCategoriesRes` di Beranda tidak ditangani | Gangguan jaringan tampak seperti daftar kosong/jumlah `0` | Menambahkan state `listingsError` & `savedError` dengan banner merah, serta fallback aman saat agregasi kategori gagal | **Diperbaiki** |
| **BUG-08** | `src/lib/imageOptimizer.js`, `src/components/ProductCard.jsx`, `src/pages/Login.jsx` | Gambar kecil bisa membesar saat re-encode WebP; `formatRupiah` di kartu produk tidak kebal `NaN`; redirect login membuang *query string* | Potensi ukuran file naik, tampilan `Rp NaN`, dan hilangnya filter URL pasca-login | Mempertahankan file asli jika tidak di-*resize* dan hasil kompresi `>=` ukuran awal, menyeragamkan `formatRupiah`, serta memakai `buildSafeRedirectPath` | **Diperbaiki** |

---

## 4. Ringkasan Refaktorisasi Kode & Optimasi Build

1. **Konsolidasi Helper Bersama:** Membuat `src/lib/formatters.js` (`formatRupiah`, `CONDITION_OPTIONS`, placeholder SVG, `formatListingDescription`, `parseListingDescription`, `getStoragePathFromUrl`, `formatIndonesianDateTime`) dan `src/lib/listings.js` (`filterAndSortListings`, `buildCategoryStats`, `buildSafeRedirectPath`) untuk menghapus duplikasi kode lintas 6 file.
2. **Helper Upload Storage Terpusat:** Menambahkan `uploadProductImages()` di `src/lib/supabase.js` dengan akhiran unik (`index` + `crypto.randomUUID()`) dan *rollback* otomatis jika salah satu file gagal diunggah.
3. **Pemisahan Chunk Vendor (`vite.config.js`):** Menambahkan `build.rolldownOptions.output.codeSplitting.groups` untuk memisahkan `react-vendor` (`257.93 kB`) dan `supabase-vendor` (`214.38 kB`). Ukuran entry utama `index.js` turun dari `502.33 kB` menjadi **`31.33 kB`** (`gzip 11.09 kB`) dan **peringatan chunk > 500 kB hilang** (`vite build` sukses, `2011 modules transformed`, 0 error).

---

## 5. Lembar User Acceptance Testing (UAT) — Kelompok 2

*(Tabel berikut disiapkan untuk verifikasi manual akhir oleh seluruh anggota Kelompok 2 pada perangkat masing-masing setelah versi perbaikan tayang di Netlify. Ubah `[ ]` menjadi `[x]` setelah diuji langsung.)*

| No | Alur Uji UAT (End-to-End) | Penguji | Perangkat | Status | Catatan |
| :---: | :--- | :--- | :--- | :---: | :--- |
| 1 | Registrasi akun baru, login, dan edit profil (nama & nomor WA) | Abdul Rahman | Desktop / HP | `[ ]` Belum dikonfirmasi | — |
| 2 | Pasang iklan baru dengan foto kamera HP (kompresi WebP) + Lokasi COD | Nur Qamariah | HP | `[ ]` Belum dikonfirmasi | — |
| 3 | Pencarian, filter multi-kriteria, ketik `Harga Minimum/Maksimum` (verifikasi ulang **BUG-01**), dan pengurutan | Resky Arya Putra | Desktop | `[ ]` Belum dikonfirmasi | — |
| 4 | Simpan ke wishlist, hubungi penjual via WhatsApp, kirim laporan iklan & cek tab **Riwayat Laporan** | Andi Aulia Aprilia | HP | `[ ]` Belum dikonfirmasi | — |
| 5 | Edit iklan (ganti/hapus foto) dan hapus iklan serta cek penghapusan file di Supabase Storage | Abdul Rahman | Desktop | `[ ]` Belum dikonfirmasi | — |
