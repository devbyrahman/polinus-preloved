import test from 'node:test'
import assert from 'node:assert/strict'
import {
  normalizeWhatsApp,
  validateWhatsApp,
  validateFullName,
  validateEmail,
  validatePassword,
  validateImageFiles,
  validateListingForm,
  validateReportForm,
  formatSupabaseError,
  REPORT_REASONS,
} from '../src/lib/validators.js'

test('normalizeWhatsApp menstandarisasi awalan 0, +62, dan 8 menjadi 628...', () => {
  assert.equal(normalizeWhatsApp('0812-3456-7890'), '6281234567890')
  assert.equal(normalizeWhatsApp('+62 812 3456 7890'), '6281234567890')
  assert.equal(normalizeWhatsApp('81234567890'), '6281234567890')
  assert.equal(normalizeWhatsApp(''), '')
})

test('validateWhatsApp menerima nomor seluler valid dan menolak input tidak valid', () => {
  assert.equal(validateWhatsApp('081234567890').valid, true)
  assert.equal(validateWhatsApp('').valid, false)
  assert.equal(validateWhatsApp('0215551234').valid, false)
  assert.equal(validateWhatsApp('08123').valid, false)
})

test('validateFullName, validateEmail, dan validatePassword memvalidasi panjang & format', () => {
  assert.equal(validateFullName('Ab').valid, false)
  assert.equal(validateFullName('Abdul Rahman').valid, true)

  assert.equal(validateEmail('bukan-email').valid, false)
  assert.equal(validateEmail('mahasiswa@polinus.ac.id').valid, true)

  assert.equal(validatePassword('12345').valid, false)
  assert.equal(validatePassword('rahasia123').valid, true)
})

test('validateImageFiles menolak file non-gambar, null, dan file di atas 15 MB', () => {
  assert.equal(
    validateImageFiles([{ name: 'foto.webp', type: 'image/webp', size: 120 * 1024 }]).valid,
    true
  )
  assert.equal(
    validateImageFiles([{ name: 'kamera.HEIC', type: '', size: 200 * 1024 }]).valid,
    true
  )
  assert.equal(validateImageFiles([null]).valid, false)
  assert.equal(
    validateImageFiles([{ name: 'dokumen.pdf', type: 'application/pdf', size: 5000 }]).valid,
    false
  )
  assert.equal(
    validateImageFiles([{ name: 'besar.jpg', type: 'image/jpeg', size: 16 * 1024 * 1024 }]).valid,
    false
  )
})

test('validateListingForm memvalidasi batas foto, judul, harga, kondisi, dan gabungan deskripsi + COD', () => {
  const validForm = {
    title: 'Kipas Angin Miyako',
    category: 'Barang Elektronik',
    condition: 'Masih Bagus',
    price: '75000',
    description: 'Dipakai 1 semester, kondisi normal dan dingin.',
    isCod: true,
    codLocation: 'Kantin Kampus Polinus',
  }

  assert.equal(validateListingForm(validForm, 2).valid, true)
  assert.equal(validateListingForm(validForm, 0).valid, false)
  assert.equal(validateListingForm(validForm, 6).valid, false)
  assert.equal(validateListingForm({ ...validForm, title: 'Meja' }, 1).valid, false)
  assert.equal(validateListingForm({ ...validForm, condition: 'Rusak Berat' }, 1).valid, false)
  assert.equal(validateListingForm({ ...validForm, price: '500' }, 1).valid, false)
  assert.equal(validateListingForm({ ...validForm, price: '200000000' }, 1).valid, false)
  assert.equal(validateListingForm({ ...validForm, description: 'pendek' }, 1).valid, false)
  assert.equal(
    validateListingForm(
      { ...validForm, description: 'a'.repeat(1995), isCod: true, codLocation: 'Depan Perpustakaan' },
      1
    ).valid,
    false
  )
  assert.equal(
    validateListingForm(
      { ...validForm, description: 'a'.repeat(1995), isCod: false, codLocation: 'Depan Perpustakaan' },
      1
    ).valid,
    true
  )
})

test('validateReportForm mewajibkan keterangan minimal 10 karakter untuk alasan Lainnya', () => {
  assert.equal(validateReportForm(REPORT_REASONS[0], '').valid, true)
  assert.equal(validateReportForm('Alasan Tidak Terdaftar', '').valid, false)
  assert.equal(validateReportForm('Lainnya', 'kurang').valid, false)
  assert.equal(
    validateReportForm('Lainnya', 'Penjual mencantumkan alamat COD yang mencurigakan.').valid,
    true
  )
})

test('formatSupabaseError menerjemahkan kode error database ke pesan ramah Bahasa Indonesia', () => {
  assert.match(formatSupabaseError({ message: 'Invalid login credentials' }), /salah/i)
  assert.match(formatSupabaseError({ code: '23505', message: 'duplicate key saved_listings' }), /simpanan/i)
  assert.match(formatSupabaseError({ code: '23505', message: 'duplicate key reports' }), /melaporkan/i)
  assert.match(formatSupabaseError({ code: '42501', message: 'row-level security' }), /keamanan/i)
  assert.match(formatSupabaseError({ message: 'Failed to fetch' }), /jaringan/i)
})
