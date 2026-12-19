# LOGBOOK PROGRESS PROYEK SISTEM INFORMASI

- **Nama Tim / Kelompok :** Kelompok 2 (Abdul Rahman - 13.2410009, Nur Qamariah - 132410005, Resky Arya Putra - 132410001, Andi Aulia Aprilia - 132410003)
- **Judul Proyek :** Polinus Preloved (Marketplace Barang Bekas Khusus Mahasiswa Politeknik Nusantara)
- **Tautan Repositori :** https://github.com/devbyrahman/polinus-preloved
- **Tautan Live Demo :** https://polinus-preloved.netlify.app
- **Pertemuan Ke- :** 14 (Logbook 5)
- **Periode Tanggal :** 13/12/2026 - 19/12/2026

---

### A. Target Sprint Minggu Ini

Target yang direncanakan untuk diselesaikan pada minggu ini:

1. Melaksanakan **Black-box Testing** pada aplikasi produksi (`https://polinus-preloved.netlify.app`), memperluas pengujian otomatis, serta menyiapkan lembar **User Acceptance Testing (UAT)** untuk seluruh anggota Kelompok 2.
2. Mengidentifikasi bug fungsional maupun edge-case (*focus loss*, urutan penghapusan storage, *double-submit*, validasi panjang gabungan deskripsi + lokasi COD, *race condition*, dan sinkronisasi dropdown/pencarian) serta menerapkan perbaikannya.
3. Melakukan refaktorisasi kode untuk menghilangkan duplikasi helper/konstanta lintas halaman dan memecah *vendor bundle* agar peringatan ukuran chunk > 500 kB pada `vite build` teratasi.

---

### B. Hasil Pengerjaan & Status Fitur (Progress Output)

| Fitur / Tugas yang Dikerjakan | Status (Selesai / On Progress / Tertunda) | Tautan Bukti (Commit / Screenshot / Demo Link) |
| :--- | :---: | :--- |
| Eksekusi **Black-box Testing** (*read-only*, `BB-01`–`BB-07`) pada situs live `polinus-preloved.netlify.app` (0 console error, 0 failed network request; menemukan **BUG-01** pada `BB-03a`) | Selesai | [commit/8fb94f4](https://github.com/devbyrahman/polinus-preloved/commit/8fb94f4) · [TESTING_LOGBOOK_5.md](./TESTING_LOGBOOK_5.md) |
| Refaktorisasi helper terpusat (`formatters.js`, `listings.js`, `uploadProductImages` di `supabase.js`), penyempurnaan `imageOptimizer.js` & `validators.js`, serta *code-splitting* vendor (`vite.config.js`, `index.js` turun dari `502.33 kB` ke `31.33 kB`) | Selesai | [commit/27a79ee](https://github.com/devbyrahman/polinus-preloved/commit/27a79ee) · `vite build` (0 error, 0 chunk warning) |
| Perbaikan **BUG-01** (hilang fokus input harga `Catalog.jsx`), **BUG-05** (ref dropdown ganda & sinkronisasi pencarian `Navbar.jsx`), dan redirect aman `Login.jsx` / `AuthContext.jsx` | Selesai | [commit/4aee739](https://github.com/devbyrahman/polinus-preloved/commit/4aee739) · [Demo Katalog](https://polinus-preloved.netlify.app/katalog) |
| Perbaikan **BUG-02**, **BUG-03**, **BUG-06**, **BUG-07** (urutan hapus DB → Storage, pencegahan *double-submit* & *memory leak* blob URL, pemisahan `useEffect` detail & parsing badge COD, serta banner error di `Profile.jsx` & `Home.jsx`) | Selesai | [commit/efa12b6](https://github.com/devbyrahman/polinus-preloved/commit/efa12b6) · [Live Demo](https://polinus-preloved.netlify.app) |
| Perluasan unit test otomatis (`validators.test.mjs`, `formatters.test.mjs`, `listings.test.mjs`) — **16/16 test lulus** | Selesai | [commit/4e7b186](https://github.com/devbyrahman/polinus-preloved/commit/4e7b186) · `npm test` (16 pass, 0 fail) |
| Penyusunan & konfirmasi manual **User Acceptance Testing (UAT)** lintas perangkat oleh 4 anggota Kelompok 2 + verifikasi ulang **BUG-01** pasca-deploy | On Progress | [TESTING_LOGBOOK_5.md](./TESTING_LOGBOOK_5.md) (lembar UAT siap dicentang tim setelah deploy) |

---

### C. Kendala Teknis & Solusi (Blockers & Mitigation)

- **Kendala / Masalah yang Dihadapi:**
  - Saat pengujian *black-box* (`BB-03a`) di `/katalog`, input `Harga Minimum` kehilangan fokus setiap pengguna mengetik 1 digit (mengetik `500000` hanya terekam `5`) karena `FilterSidebarContent` dideklarasikan sebagai komponen di dalam render sehingga DOM input di-*unmount/remount* di tiap `onChange`.
  - Ditemukan celah integritas data pada alur hapus iklan (file di Supabase Storage dihapus sebelum baris database dihapus), potensi *double-submit* selama jeda redirect 900 ms, potensi error `CHECK` database (`23514`) jika gabungan deskripsi + `Lokasi COD` melebihi 2.000 karakter, serta peringatan chunk Vite > 500 kB (`index.js` `502.33 kB`).
  - Pada salah satu barang uji lama (`kipas angin duduk`), kolom deskripsi masih berisi `.` karena diunggah sebelum validasi Sprint 3 diterapkan.
- **Solusi / Solusi Alternatif yang Diambil:**
  - Mengubah `FilterSidebarContent` menjadi elemen JSX `filterSidebarContent` dan mengekstrak logika penyaringan ke `src/lib/listings.js`, serta memisahkan `desktopDropdownRef` dan `mobileDropdownRef` di `Navbar.jsx`.
  - Membalik urutan hapus iklan (hapus database dahulu, baru file Storage), menahan status `isSubmitting` hingga navigasi selesai dengan pembersihan timer & `URL.revokeObjectURL` saat *unmount*, memvalidasi panjang gabungan `description + Lokasi COD`, dan memecah vendor `react-vendor` & `supabase-vendor` di `vite.config.js`.
  - Menjadwalkan pembaruan deskripsi barang uji lama pada tahap finalisasi data demo bersama seluruh anggota kelompok.

---

### D. Rencana Target Sprint Minggu Berikutnya

1. Menyelesaikan verifikasi ulang **BUG-01** dan penandatanganan manual lembar **UAT** oleh 4 anggota Kelompok 2 pada versi produksi terbaru di Netlify.
2. Melengkapi dan merapikan deskripsi serta foto barang uji di seluruh kategori (termasuk memperbarui deskripsi iklan lama yang masih berisi `.`).
3. Menyusun laporan akhir proyek sistem informasi (BAB I–V), panduan singkat penggunaan aplikasi, dan menyiapkan materi presentasi/demo *end-to-end* untuk evaluasi akhir mata kuliah.

---

### E. Lembar Catatan Asistensi & Review Dosen Pengampu

*(Diisi saat sesi asistensi di kelas)*

- **Catatan / Evaluasi Dosen:**
  ................................................................................
  ................................................................................
  ................................................................................
- **Status Approval Progress:** [ ] Memenuhi Target  [ ] Perlu Revisi Minor  [ ] Tertinggal Target
- **Tanda Tangan / Paraf Dosen:** \_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_\_
