/**
 * Fungsi murni (pure functions) untuk penyaringan, pengurutan, agregasi katalog,
 * serta sanitasi rute redirect agar mudah diuji secara otomatis.
 */

export const ALL_CATEGORY_NAME = 'Semua'

/**
 * Menyaring dan mengurutkan daftar barang berdasarkan kriteria katalog.
 */
export function filterAndSortListings(listings, filters = {}) {
  const {
    category = ALL_CATEGORY_NAME,
    conditions = [],
    nego = 'semua',
    method = 'semua',
    minPrice = null,
    maxPrice = null,
    search = '',
    sortBy = 'newest',
  } = filters

  const minPriceNum =
    minPrice !== null && minPrice !== '' && Number.isFinite(Number(minPrice))
      ? Number(minPrice)
      : 0
  const maxPriceNum =
    maxPrice !== null && maxPrice !== '' && Number.isFinite(Number(maxPrice))
      ? Number(maxPrice)
      : Infinity
  const normalizedSearch = String(search || '').trim().toLowerCase()

  const safeListings = Array.isArray(listings) ? listings : []

  const filtered = safeListings.filter((item) => {
    if (!item) return false

    const matchCategory =
      category === ALL_CATEGORY_NAME || item.category === category

    const matchCondition =
      conditions.length === 0 || conditions.includes(item.condition)

    const isNegotiable = Boolean(item.is_negotiable ?? item.isNegotiable)
    const matchNego =
      nego === 'semua' ||
      (nego === 'nego' && isNegotiable) ||
      (nego === 'pas' && !isNegotiable)

    const isCod = Boolean(
      item.is_cod ?? item.isCod ?? item.cod_preference === 'COD'
    )
    const matchMethod =
      method === 'semua' ||
      (method === 'cod' && isCod) ||
      (method === 'kirim' && !isCod)

    const price = Number(item.price) || 0
    const matchPrice = price >= minPriceNum && price <= maxPriceNum

    const title = String(item.title || '').toLowerCase()
    const matchSearch = !normalizedSearch || title.includes(normalizedSearch)

    return (
      matchCategory &&
      matchCondition &&
      matchNego &&
      matchMethod &&
      matchPrice &&
      matchSearch
    )
  })

  return [...filtered].sort((a, b) => {
    if (sortBy === 'price_asc') {
      return (Number(a.price) || 0) - (Number(b.price) || 0)
    }
    if (sortBy === 'price_desc') {
      return (Number(b.price) || 0) - (Number(a.price) || 0)
    }
    const timeA = new Date(a.created_at || 0).getTime() || 0
    const timeB = new Date(b.created_at || 0).getTime() || 0
    return timeB - timeA
  })
}

/**
 * Menghitung distribusi jumlah dan persentase barang per kategori secara menurun.
 */
export function buildCategoryStats(items, categoryMetaList = [], fallbackIcon = null) {
  const safeItems = Array.isArray(items) ? items : []
  const total = safeItems.length
  if (total === 0) return []

  const countMap = safeItems.reduce((acc, row) => {
    const catName = row?.category || 'Kategori Lainnya'
    acc[catName] = (acc[catName] || 0) + 1
    return acc
  }, {})

  return Object.entries(countMap)
    .map(([name, count]) => {
      const matched = categoryMetaList.find((c) => c.name === name)
      return {
        name,
        count,
        percent: Math.round((count / total) * 100),
        icon: matched?.icon || fallbackIcon,
      }
    })
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

/**
 * Membangun path redirect internal yang aman (mencegah open redirect eksternal)
 * sambil mempertahankan query string (?...).
 */
export function buildSafeRedirectPath(fromLocation) {
  if (!fromLocation || typeof fromLocation !== 'object') return '/'
  const pathname = typeof fromLocation.pathname === 'string' ? fromLocation.pathname : '/'
  const search = typeof fromLocation.search === 'string' ? fromLocation.search : ''

  if (!pathname.startsWith('/') || pathname.startsWith('//')) {
    return '/'
  }
  return `${pathname}${search}`
}
