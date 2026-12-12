import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { BarChart3, ArrowRight, AlertCircle, RefreshCw } from 'lucide-react'
import ListingSection from '../components/ListingSection'
import { supabase } from '../lib/supabase'
import { categoryList } from '../data/categories'
import { formatSupabaseError } from '../lib/validators'

export default function Home() {
  const [listings, setListings] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [fetchError, setFetchError] = useState('')

  // State statistik real-time & distribusi kategori dari Supabase
  const [stats, setStats] = useState({
    userCount: 0,
    listingCount: 0,
    categoryStats: [],
    isLoading: true,
  })

  /*
    ========================================================================
    FETCH REAL DATA & REAL STATS DARI SUPABASE
    ========================================================================
  */
  const fetchHomeData = useCallback(async () => {
    setIsLoading(true)
    setFetchError('')
    try {
      // Ambil 6 barang terbaru, jumlah pendaftar, dan distribusi kategori secara paralel
      const [newestRes, usersRes, allCategoriesRes] = await Promise.all([
        supabase
          .from('listings')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(6),
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('listings').select('category'),
      ])

      if (newestRes.error) {
        throw newestRes.error
      }
      setListings(newestRes.data || [])

      const categoryRows = allCategoriesRes.data || []
      const totalListings = categoryRows.length

      // Agregasi jumlah barang per kategori untuk visualisasi data
      const countMap = categoryRows.reduce((acc, row) => {
        const catName = row.category || 'Kategori Lainnya'
        acc[catName] = (acc[catName] || 0) + 1
        return acc
      }, {})

      const formattedCategories = Object.entries(countMap)
        .map(([name, count]) => {
          const matchedMeta = categoryList.find((c) => c.name === name)
          return {
            name,
            count,
            percent: totalListings > 0 ? Math.round((count / totalListings) * 100) : 0,
            icon: matchedMeta?.icon || BarChart3,
          }
        })
        .sort((a, b) => b.count - a.count)

      setStats({
        userCount: usersRes.count ?? 0,
        listingCount: totalListings,
        categoryStats: formattedCategories,
        isLoading: false,
      })
    } catch (err) {
      console.error('Error saat fetch data beranda:', err)
      setListings([])
      setFetchError(
        formatSupabaseError(err, 'Gagal terhubung ke server Supabase. Periksa koneksi internet Anda.')
      )
      setStats((prev) => ({ ...prev, isLoading: false }))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchHomeData()
  }, [fetchHomeData])

  return (
    <>
      {/* ===== HERO: 2 kolom di desktop, menumpuk di mobile ===== */}
      <section className="bg-blue-900">
        <div className="mx-auto grid max-w-6xl items-center gap-8 p-4 py-12 md:grid-cols-2 md:py-16">
          {/* Kolom kiri: headline + CTA */}
          <div>
            <h1 className="text-3xl font-bold leading-tight text-white md:text-4xl">
              Marketplace Preloved Khusus Mahasiswa Polinus
            </h1>
            <p className="mt-4 text-slate-300">
              Cari perlengkapan kos, buku, atau elektronik bekas layak pakai dari sesama mahasiswa. Hemat dan praktis.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/katalog"
                className="rounded-md bg-sky-500 px-6 py-3 text-sm font-semibold text-white hover:bg-sky-400"
              >
                Mulai Jelajah
              </Link>
              <Link
                to="/jual"
                className="rounded-md border border-white px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                Jual Barang
              </Link>
            </div>
          </div>

          {/* Kolom kanan: counter stats real-time dari database */}
          <div className="relative overflow-hidden rounded-xl border border-white/20 bg-blue-950/90 shadow-md">
            {/* Ambient pattern tanpa membebani jaringan eksternal */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-sky-400/15 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-12 -left-12 h-44 w-44 rounded-full bg-blue-400/15 blur-2xl"
            />
            <div className="relative grid grid-cols-2 gap-4 p-8">
              <div>
                <p className="text-4xl font-bold text-white">
                  {stats.isLoading ? (
                    <span className="inline-block h-9 w-12 animate-pulse rounded bg-blue-800/60" />
                  ) : (
                    stats.userCount
                  )}
                </p>
                <p className="mt-1 text-xs font-medium uppercase tracking-wide text-slate-300">
                  Mahasiswa Terdaftar
                </p>
              </div>

              <div>
                <p className="text-4xl font-bold text-white">
                  {stats.isLoading ? (
                    <span className="inline-block h-9 w-12 animate-pulse rounded bg-blue-800/60" />
                  ) : (
                    stats.listingCount
                  )}
                </p>
                <p className="mt-1 text-xs font-medium uppercase tracking-wide text-slate-300">
                  Barang Tersedia
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SECTION KATALOG REAL SUPABASE ===== */}
      <div className="bg-slate-50 min-h-[40vh]">
        <div className="mx-auto max-w-7xl px-4 py-6">
          {fetchError ? (
            <div className="my-10 rounded-xl border border-red-200 bg-red-50 p-6 text-center">
              <AlertCircle className="mx-auto h-7 w-7 text-red-500" />
              <h3 className="mt-2 text-sm font-bold text-slate-900">
                Tidak Dapat Memuat Barang Terbaru
              </h3>
              <p className="mt-1 text-xs text-red-700">{fetchError}</p>
              <button
                type="button"
                onClick={fetchHomeData}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Coba Muat Ulang
              </button>
            </div>
          ) : isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-3 border-blue-900 border-t-transparent" />
              <p className="text-sm font-medium text-slate-500">Memuat data barang...</p>
            </div>
          ) : listings.length > 0 ? (
            <ListingSection
              title="Koleksi Terbaru"
              subtitle="Baru saja diunggah mahasiswa Polinus"
              listings={listings}
            />
          ) : (
            <div className="my-12 rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <h3 className="text-base font-bold text-slate-900">Belum ada barang diiklankan</h3>
              <p className="mt-1 text-xs text-slate-500">
                Jadilah mahasiswa pertama yang menjual barang preloved di Polinus!
              </p>
              <Link
                to="/jual"
                className="mt-4 inline-block rounded-md bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
              >
                Pasang Iklan Sekarang
              </Link>
            </div>
          )}

          {/* ===== VISUALISASI DATA: SEBARAN BARANG PER KATEGORI (SPRINT 3) ===== */}
          {!stats.isLoading && stats.categoryStats.length > 0 && (
            <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-900">
                    <BarChart3 className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Distribusi Kategori Katalog
                    </h2>
                    <p className="text-xs text-slate-500">
                      Ringkasan real-time {stats.listingCount} barang tersedia di seluruh kategori
                    </p>
                  </div>
                </div>
                <Link
                  to="/katalog"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-900 hover:underline"
                >
                  <span>Eksplor Semua Kategori</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {stats.categoryStats.map((cat) => {
                  const Icon = cat.icon
                  return (
                    <Link
                      key={cat.name}
                      to={`/katalog?category=${encodeURIComponent(cat.name)}`}
                      className="group rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 transition hover:border-blue-900/30 hover:bg-blue-50/40"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="flex items-center gap-2 font-semibold text-slate-800 group-hover:text-blue-900 truncate">
                          <Icon className="h-4 w-4 shrink-0 text-blue-900" />
                          <span className="truncate">{cat.name}</span>
                        </span>
                        <span className="shrink-0 font-bold text-blue-900">
                          {cat.count} <span className="font-normal text-slate-500">({cat.percent}%)</span>
                        </span>
                      </div>
                      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-blue-900 transition-all duration-500 group-hover:bg-sky-500"
                          style={{ width: `${Math.max(cat.percent, 6)}%` }}
                        />
                      </div>
                    </Link>
                  )
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </>
  )
}
