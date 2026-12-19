import test from 'node:test'
import assert from 'node:assert/strict'
import {
  filterAndSortListings,
  buildCategoryStats,
  buildSafeRedirectPath,
} from '../src/lib/listings.js'

const sampleListings = [
  {
    id: '1',
    title: 'Kalkulus Edisi 9',
    category: 'Buku & ATK',
    condition: 'Masih Bagus',
    price: 85000,
    is_negotiable: true,
    is_cod: true,
    created_at: '2026-12-01T10:00:00Z',
  },
  {
    id: '2',
    title: 'Kipas Angin Mini USB',
    category: 'Barang Elektronik',
    condition: 'Sering Dipakai',
    price: 45000,
    is_negotiable: false,
    is_cod: true,
    created_at: '2026-12-05T10:00:00Z',
  },
  {
    id: '3',
    title: 'Jaket Hoodie Navy',
    category: 'Pakaian & Mode',
    condition: 'Mulus (Like New)',
    price: 120000,
    is_negotiable: true,
    is_cod: false,
    created_at: '2026-12-03T10:00:00Z',
  },
  {
    id: '4',
    title: null,
    category: 'Barang Elektronik',
    condition: 'Masih Bagus',
    price: 60000,
    is_negotiable: false,
    cod_preference: 'COD',
    created_at: '2026-12-02T10:00:00Z',
  },
]

test('filterAndSortListings mengurutkan newest, price_asc, dan price_desc secara akurat', () => {
  assert.deepEqual(
    filterAndSortListings(sampleListings, { sortBy: 'newest' }).map((i) => i.id),
    ['2', '3', '4', '1']
  )
  assert.deepEqual(
    filterAndSortListings(sampleListings, { sortBy: 'price_asc' }).map((i) => i.id),
    ['2', '4', '1', '3']
  )
  assert.deepEqual(
    filterAndSortListings(sampleListings, { sortBy: 'price_desc' }).map((i) => i.id),
    ['3', '1', '4', '2']
  )
})

test('filterAndSortListings menyaring multi-kriteria (AND logic) dan aman terhadap judul null', () => {
  const byCategory = filterAndSortListings(sampleListings, { category: 'Barang Elektronik' })
  assert.deepEqual(byCategory.map((i) => i.id), ['2', '4'])

  const byMethodAndNego = filterAndSortListings(sampleListings, {
    method: 'cod',
    nego: 'nego',
  })
  assert.deepEqual(byMethodAndNego.map((i) => i.id), ['1'])

  const byKirim = filterAndSortListings(sampleListings, { method: 'kirim' })
  assert.deepEqual(byKirim.map((i) => i.id), ['3'])

  const byPriceRange = filterAndSortListings(sampleListings, {
    minPrice: 50000,
    maxPrice: 100000,
  })
  assert.deepEqual(byPriceRange.map((i) => i.id), ['4', '1'])

  const bySearch = filterAndSortListings(sampleListings, { search: '  KIPAS ' })
  assert.deepEqual(bySearch.map((i) => i.id), ['2'])

  assert.deepEqual(filterAndSortListings(null, {}), [])
})

test('buildCategoryStats menghitung distribusi & persentase kategori secara menurun', () => {
  const stats = buildCategoryStats(sampleListings)
  assert.equal(stats[0].name, 'Barang Elektronik')
  assert.equal(stats[0].count, 2)
  assert.equal(stats[0].percent, 50)
  assert.equal(stats.length, 3)

  assert.deepEqual(buildCategoryStats([]), [])
  assert.equal(buildCategoryStats([{}])[0].name, 'Kategori Lainnya')
})

test('buildSafeRedirectPath mempertahankan query string dan mencegah open redirect', () => {
  assert.equal(buildSafeRedirectPath({ pathname: '/katalog', search: '?category=Buku' }), '/katalog?category=Buku')
  assert.equal(buildSafeRedirectPath({ pathname: '/profile' }), '/profile')
  assert.equal(buildSafeRedirectPath({ pathname: '//evil.com' }), '/')
  assert.equal(buildSafeRedirectPath({ pathname: 'https://evil.com' }), '/')
  assert.equal(buildSafeRedirectPath(null), '/')
})
