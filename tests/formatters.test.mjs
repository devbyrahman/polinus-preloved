import test from 'node:test'
import assert from 'node:assert/strict'
import {
  formatRupiah,
  formatListingDescription,
  parseListingDescription,
  getPrimaryImage,
  getStoragePathFromUrl,
  formatIndonesianDateTime,
  FALLBACK_SQUARE_IMAGE,
} from '../src/lib/formatters.js'
import { formatBytes } from '../src/lib/imageOptimizer.js'

test('formatRupiah memformat angka valid dan menangani null/NaN secara aman', () => {
  assert.match(formatRupiah(75000), /Rp\s?75\.000/)
  assert.match(formatRupiah(0), /Rp\s?0/)
  assert.match(formatRupiah(null), /Rp\s?0/)
  assert.match(formatRupiah(undefined), /Rp\s?0/)
  assert.match(formatRupiah(NaN), /Rp\s?0/)
})

test('formatListingDescription & parseListingDescription menjaga konsistensi Lokasi COD', () => {
  const combined = formatListingDescription('Kondisi mulus', true, 'Kantin Polinus')
  assert.equal(combined, 'Kondisi mulus\n\nLokasi COD: Kantin Polinus')

  const parsed = parseListingDescription(combined)
  assert.deepEqual(parsed, {
    description: 'Kondisi mulus',
    codLocation: 'Kantin Polinus',
  })

  const nonCod = formatListingDescription('Hanya kirim paket', false, 'Kantin Polinus')
  assert.equal(nonCod, 'Hanya kirim paket')
  assert.deepEqual(parseListingDescription(nonCod), {
    description: 'Hanya kirim paket',
    codLocation: '',
  })
})

test('getPrimaryImage mengembalikan gambar pertama atau fallback SVG', () => {
  assert.equal(getPrimaryImage(['https://example.com/a.webp']), 'https://example.com/a.webp')
  assert.equal(getPrimaryImage([]), FALLBACK_SQUARE_IMAGE)
  assert.equal(getPrimaryImage(null), FALLBACK_SQUARE_IMAGE)
})

test('getStoragePathFromUrl mengekstrak path relatif dengan benar dan menolak URL tidak sesuai', () => {
  assert.equal(
    getStoragePathFromUrl(
      'https://demo.supabase.co/storage/v1/object/public/product_images/user-1/123-foto%20baru.webp?t=1'
    ),
    'user-1/123-foto baru.webp'
  )
  assert.equal(
    getStoragePathFromUrl('https://demo.supabase.co/storage/v1/object/public/other_bucket/a.webp'),
    null
  )
  assert.equal(getStoragePathFromUrl(''), null)
  assert.equal(getStoragePathFromUrl(null), null)
})

test('formatIndonesianDateTime & formatBytes menangani input valid dan batas', () => {
  assert.equal(formatIndonesianDateTime(''), '-')
  assert.equal(formatIndonesianDateTime('bukan-tanggal'), '-')
  assert.match(formatIndonesianDateTime('2026-12-12T09:15:00+08:00'), /2026/)

  assert.equal(formatBytes(0), '0 B')
  assert.equal(formatBytes(1024), '1 KB')
  assert.equal(formatBytes(2.5 * 1024 * 1024), '2.5 MB')
})
