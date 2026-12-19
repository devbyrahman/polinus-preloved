/**
 * Helper pemformatan dan konstanta domain terpusat untuk Polinus Preloved.
 * Menghilangkan duplikasi `formatRupiah`, fallback SVG, opsi kondisi,
 * serta parsing lokasi COD di berbagai halaman.
 */

export const CONDITION_OPTIONS = [
  '100% Baru',
  'Mulus (Like New)',
  'Masih Bagus',
  'Layak Pakai',
  'Sering Dipakai',
]

const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

/**
 * Memformat angka harga menjadi string Rupiah yang aman terhadap null/NaN.
 */
export function formatRupiah(value) {
  const numeric = Number(value)
  return rupiahFormatter.format(Number.isFinite(numeric) ? numeric : 0)
}

/**
 * Menghasilkan placeholder gambar SVG inline (0 request jaringan eksternal).
 */
export function createFallbackImage(width = 600, height = 600, fontSize = 20) {
  return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}' viewBox='0 0 ${width} ${height}'%3E%3Crect width='${width}' height='${height}' fill='%23f1f5f9'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='${fontSize}' font-weight='600' fill='%2394a3b8'%3EPolinus Preloved%3C/text%3E%3C/svg%3E`
}

export const FALLBACK_CARD_IMAGE = createFallbackImage(400, 500, 16)
export const FALLBACK_SQUARE_IMAGE = createFallbackImage(600, 600, 20)
export const FALLBACK_DETAIL_IMAGE = createFallbackImage(800, 800, 24)

/**
 * Mengambil URL gambar utama dari array `image_urls` dengan fallback aman.
 */
export function getPrimaryImage(imageUrls, fallback = FALLBACK_SQUARE_IMAGE) {
  return Array.isArray(imageUrls) && imageUrls.length > 0 && imageUrls[0]
    ? imageUrls[0]
    : fallback
}

const COD_LOCATION_REGEX = /\n\nLokasi COD:\s*(.+)$/

/**
 * Menggabungkan deskripsi barang dan lokasi COD agar tersimpan konsisten di kolom `description`.
 */
export function formatListingDescription(description, isCod, codLocation) {
  const cleanDesc = String(description || '').trim()
  const cleanCod = String(codLocation || '').trim()
  if (isCod && cleanCod) {
    return `${cleanDesc}\n\nLokasi COD: ${cleanCod}`
  }
  return cleanDesc
}

/**
 * Memisahkan teks deskripsi utama dan catatan `Lokasi COD:` dari data tersimpan.
 */
export function parseListingDescription(rawDescription) {
  const text = String(rawDescription || '')
  const match = text.match(COD_LOCATION_REGEX)
  if (!match) {
    return { description: text.trim(), codLocation: '' }
  }
  return {
    description: text.replace(COD_LOCATION_REGEX, '').trim(),
    codLocation: match[1].trim(),
  }
}

/**
 * Mengekstrak relative path file dari Supabase Storage Public URL.
 * Contoh:
 * "https://...supabase.co/storage/v1/object/public/product_images/uid/foto.webp"
 * -> "uid/foto.webp"
 */
export function getStoragePathFromUrl(url, bucketName = 'product_images') {
  if (!url || typeof url !== 'string') return null
  const marker = `/${bucketName}/`
  const index = url.indexOf(marker)
  if (index === -1) return null
  const fullPath = url.slice(index + marker.length).split('?')[0]
  if (!fullPath) return null
  try {
    return decodeURIComponent(fullPath)
  } catch {
    return fullPath
  }
}

/**
 * Memformat tanggal ISO menjadi format lokal Indonesia (contoh: 12 Des 2026, 09.15).
 */
export function formatIndonesianDateTime(isoDate) {
  if (!isoDate) return '-'
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}
