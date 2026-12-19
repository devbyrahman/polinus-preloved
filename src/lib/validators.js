import { CONDITION_OPTIONS, formatListingDescription } from './formatters.js'

/**
 * Modul Validasi Input & Error Handling Terpusat (Client-Side)
 * Mendukung konsistensi validasi di seluruh form aplikasi Polinus Preloved.
 */

export const REPORT_REASONS = [
  'Indikasi Penipuan / Barang Fiktif',
  'Barang Terlarang / Tidak Sesuai Aturan Kampus',
  'Harga Tidak Wajar / Menyesatkan',
  'Foto atau Deskripsi Tidak Pantas',
  'Spam atau Iklan Ganda',
  'Lainnya',
]

/**
 * Standarisasi nomor WhatsApp Indonesia ke format internasional 628...
 */
export function normalizeWhatsApp(rawNumber) {
  let digits = String(rawNumber || '').replace(/[^0-9]/g, '')
  if (!digits) return ''
  if (digits.startsWith('0')) {
    digits = '62' + digits.slice(1)
  } else if (digits.startsWith('8')) {
    digits = '62' + digits
  }
  return digits
}

/**
 * Validasi nomor WhatsApp aktif Indonesia (10-15 digit setelah normalisasi)
 */
export function validateWhatsApp(rawNumber) {
  const cleaned = normalizeWhatsApp(rawNumber)
  if (!cleaned) {
    return { valid: false, message: 'Nomor WhatsApp wajib diisi.' }
  }
  if (!cleaned.startsWith('628')) {
    return {
      valid: false,
      message: 'Nomor WhatsApp harus berupa nomor seluler Indonesia yang valid (contoh: 081234567890).',
    }
  }
  if (cleaned.length < 11 || cleaned.length > 15) {
    return {
      valid: false,
      message: 'Panjang nomor WhatsApp tidak valid (minimal 10 digit, maksimal 14 digit).',
    }
  }
  return { valid: true, value: cleaned }
}

/**
 * Validasi nama lengkap pengguna
 */
export function validateFullName(name) {
  const trimmed = String(name || '').trim()
  if (trimmed.length < 3) {
    return { valid: false, message: 'Nama lengkap minimal terdiri dari 3 karakter.' }
  }
  if (trimmed.length > 80) {
    return { valid: false, message: 'Nama lengkap maksimal 80 karakter.' }
  }
  return { valid: true, value: trimmed }
}

/**
 * Validasi email
 */
export function validateEmail(email) {
  const trimmed = String(email || '').trim()
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!trimmed || !emailRegex.test(trimmed)) {
    return { valid: false, message: 'Masukkan alamat email yang valid.' }
  }
  return { valid: true, value: trimmed }
}

/**
 * Validasi kata sandi
 */
export function validatePassword(password) {
  if (!password || password.length < 6) {
    return { valid: false, message: 'Kata sandi minimal terdiri dari 6 karakter.' }
  }
  if (password.length > 72) {
    return { valid: false, message: 'Kata sandi maksimal 72 karakter.' }
  }
  return { valid: true }
}

/**
 * Validasi file gambar sebelum dioptimasi/upload
 */
export function validateImageFiles(files) {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg', 'image/heic', 'image/heif']
  const maxRawSizeBytes = 15 * 1024 * 1024 // 15 MB per foto sebelum kompresi

  for (const file of files) {
    if (!file) {
      return { valid: false, message: 'File foto tidak valid.' }
    }
    const fileType = String(file.type || '').toLowerCase()
    const fileName = String(file.name || '').toLowerCase()
    const hasImageExt = /\.(jpe?g|png|webp|heic|heif)$/.test(fileName)
    if (!fileType.startsWith('image/') && !allowedTypes.includes(fileType) && !hasImageExt) {
      return {
        valid: false,
        message: `File "${file.name || 'tanpa nama'}" bukan format gambar yang didukung (JPG, PNG, WebP).`,
      }
    }
    if (file.size > maxRawSizeBytes) {
      return {
        valid: false,
        message: `Ukuran file "${file.name || 'tanpa nama'}" terlalu besar (maksimal 15 MB per foto).`,
      }
    }
  }
  return { valid: true }
}

/**
 * Validasi form pasang/edit iklan
 */
export function validateListingForm(formData, totalImagesCount) {
  if (!totalImagesCount || totalImagesCount < 1) {
    return { valid: false, message: 'Mohon unggah minimal 1 foto barang.' }
  }
  if (totalImagesCount > 5) {
    return { valid: false, message: 'Maksimal 5 foto barang per iklan.' }
  }

  const title = String(formData.title || '').trim()
  if (title.length < 5) {
    return { valid: false, message: 'Judul barang minimal 5 karakter agar jelas bagi pembeli.' }
  }
  if (title.length > 100) {
    return { valid: false, message: 'Judul barang maksimal 100 karakter.' }
  }

  if (!formData.category) {
    return { valid: false, message: 'Mohon pilih kategori barang yang sesuai.' }
  }

  if (!formData.condition || !CONDITION_OPTIONS.includes(formData.condition)) {
    return { valid: false, message: 'Mohon pilih kondisi barang yang valid.' }
  }

  const priceNum = Number(formData.price)
  if (!Number.isFinite(priceNum) || priceNum < 1000) {
    return { valid: false, message: 'Harga barang minimal Rp 1.000.' }
  }
  if (priceNum > 100_000_000) {
    return { valid: false, message: 'Harga barang maksimal Rp 100.000.000.' }
  }

  const description = String(formData.description || '').trim()
  if (description.length < 10) {
    return {
      valid: false,
      message: 'Deskripsi barang minimal 10 karakter. Jelaskan kondisi atau kelengkapan barang.',
    }
  }
  if (description.length > 2000) {
    return { valid: false, message: 'Deskripsi barang maksimal 2.000 karakter.' }
  }

  const codLocation = String(formData.codLocation || '').trim()
  if (codLocation.length > 100) {
    return { valid: false, message: 'Lokasi COD maksimal 100 karakter.' }
  }

  // Pastikan gabungan deskripsi + catatan Lokasi COD tidak melebihi batas CHECK server (2.000 karakter)
  const combinedDescription = formatListingDescription(
    description,
    Boolean(formData.isCod),
    codLocation
  )
  if (combinedDescription.length > 2000) {
    return {
      valid: false,
      message: 'Total panjang deskripsi beserta lokasi COD melebihi batas 2.000 karakter.',
    }
  }

  return { valid: true }
}

/**
 * Validasi form pelaporan iklan
 */
export function validateReportForm(reason, details) {
  if (!reason || !REPORT_REASONS.includes(reason)) {
    return { valid: false, message: 'Mohon pilih alasan pelaporan terlebih dahulu.' }
  }
  const trimmedDetails = String(details || '').trim()
  if (reason === 'Lainnya' && trimmedDetails.length < 10) {
    return {
      valid: false,
      message: 'Untuk alasan "Lainnya", mohon tuliskan keterangan minimal 10 karakter.',
    }
  }
  if (trimmedDetails.length > 500) {
    return { valid: false, message: 'Keterangan laporan maksimal 500 karakter.' }
  }
  return { valid: true, value: { reason, details: trimmedDetails } }
}

/**
 * Menerjemahkan error teknis dari Supabase / PostgreSQL / Network menjadi pesan ramah
 */
export function formatSupabaseError(error, fallbackMessage = 'Terjadi kesalahan pada sistem.') {
  if (!error) return fallbackMessage
  const msg = String(error.message || '').toLowerCase()
  const code = String(error.code || '')

  if (msg.includes('invalid login credentials')) {
    return 'Email atau kata sandi salah. Silakan periksa kembali.'
  }
  if (msg.includes('email not confirmed')) {
    return 'Email akun belum terkonfirmasi. Hubungi admin atau cek verifikasi email Supabase.'
  }
  if (msg.includes('user already registered') || code === '23505') {
    if (msg.includes('saved_listings')) {
      return 'Barang ini sudah ada di daftar simpanan Anda.'
    }
    if (msg.includes('reports')) {
      return 'Anda sudah pernah melaporkan iklan ini sebelumnya.'
    }
    return 'Data atau email ini sudah terdaftar di sistem.'
  }
  if (msg.includes('row-level security') || code === '42501') {
    return 'Akses ditolak oleh kebijakan keamanan server (RLS). Pastikan Anda sudah login dengan akun yang sesuai.'
  }
  if (code === '23514') {
    return 'Data tidak memenuhi aturan validasi database (cek harga, judul, atau panjang teks).'
  }
  if (msg.includes('failed to fetch') || msg.includes('networkerror')) {
    return 'Koneksi jaringan terputus. Periksa koneksi internet Anda lalu coba lagi.'
  }

  return error.message || fallbackMessage
}
