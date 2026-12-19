import { useState, useEffect, useRef, useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Phone,
  Mail,
  Package,
  PlusCircle,
  Edit3,
  Trash2,
  ExternalLink,
  ShieldCheck,
  Check,
  LogOut,
  Sparkles,
  Heart,
  AlertCircle,
  BarChart3,
  Flag,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase, deleteStorageFiles } from '../lib/supabase'
import {
  validateFullName,
  validateWhatsApp,
  formatSupabaseError,
} from '../lib/validators'

import {
  formatRupiah,
  FALLBACK_SQUARE_IMAGE,
  formatIndonesianDateTime,
} from '../lib/formatters'
import { buildCategoryStats } from '../lib/listings'

const FALLBACK_PROFILE_IMG = FALLBACK_SQUARE_IMAGE

const REPORT_STATUS_META = {
  pending: {
    label: 'Menunggu Tinjauan',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  reviewed: {
    label: 'Sedang Ditinjau',
    badgeClass: 'border-blue-200 bg-blue-50 text-blue-700',
  },
  resolved: {
    label: 'Selesai Ditindaklanjuti',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
}

const formatReportDate = formatIndonesianDateTime

export default function Profile() {
  const { user, profile, logout, refreshProfile } = useAuth()

  // State tab aktif ('my_listings' | 'saved_listings')
  const [activeTab, setActiveTab] = useState('my_listings')

  // State daftar iklan milik mahasiswa yang sedang login
  const [myListings, setMyListings] = useState([])
  const [isLoadingListings, setIsLoadingListings] = useState(true)
  const [listingsError, setListingsError] = useState('')

  // State daftar barang yang disimpan (Wishlist)
  const [savedListings, setSavedListings] = useState([])
  const [isLoadingSaved, setIsLoadingSaved] = useState(true)
  const [savedError, setSavedError] = useState('')

  // State riwayat laporan iklan yang pernah dikirim pengguna (Logbook 4)
  const [myReports, setMyReports] = useState([])
  const [isLoadingReports, setIsLoadingReports] = useState(true)
  const [reportsError, setReportsError] = useState('')

  // State modal / form edit profil
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [editForm, setEditForm] = useState({
    fullName: '',
    whatsappNumber: '',
  })
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('')
  const [profileErrorMsg, setProfileErrorMsg] = useState('')
  const [actionFeedback, setActionFeedback] = useState(null)
  const profileTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (profileTimerRef.current) clearTimeout(profileTimerRef.current)
    }
  }, [])

  // Inisialisasi form edit profil saat data profil dimuat
  useEffect(() => {
    if (profile || user) {
      setEditForm({
        fullName: profile?.full_name || user?.user_metadata?.full_name || '',
        whatsappNumber: profile?.whatsapp_number || user?.user_metadata?.whatsapp_number || '',
      })
    }
  }, [profile, user])

  /*
    ========================================================================
    FETCH DAFTAR BARANG YANG DIJUAL OLEH MAHASISWA INI
    ========================================================================
  */
  useEffect(() => {
    let cancelled = false
    async function fetchUserListings() {
      if (!user?.id) return
      setIsLoadingListings(true)
      setListingsError('')
      try {
        const { data, error } = await supabase
          .from('listings')
          .select('*')
          .eq('seller_id', user.id)
          .order('created_at', { ascending: false })

        if (cancelled) return
        if (error) {
          throw error
        }
        setMyListings(data || [])
      } catch (err) {
        if (cancelled) return
        console.error('Error saat fetch listings user:', err)
        setMyListings([])
        setListingsError(
          formatSupabaseError(err, 'Gagal memuat daftar barang dagangan Anda.')
        )
      } finally {
        if (!cancelled) setIsLoadingListings(false)
      }
    }

    fetchUserListings()
    return () => {
      cancelled = true
    }
  }, [user?.id])

  /*
    ========================================================================
    FETCH DAFTAR BARANG YANG DISIMPAN (WISHLIST)
    ========================================================================
  */
  useEffect(() => {
    let cancelled = false
    async function fetchSavedListings() {
      if (!user?.id) return
      setIsLoadingSaved(true)
      setSavedError('')
      try {
        const { data, error } = await supabase
          .from('saved_listings')
          .select('id, listing_id, created_at, listings(*, profiles(full_name, whatsapp_number))')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })

        if (cancelled) return
        if (error) {
          throw error
        }
        // Filter out null listings (jika barang asli sudah terhapus)
        const validSaved = (data || [])
          .filter((item) => item.listings !== null)
          .map((item) => ({
            savedRelationId: item.id,
            savedAt: item.created_at,
            ...item.listings,
          }))
        setSavedListings(validSaved)
      } catch (err) {
        if (cancelled) return
        console.error('Error saat fetch saved listings:', err)
        setSavedListings([])
        setSavedError(
          formatSupabaseError(err, 'Gagal memuat daftar barang yang Anda simpan.')
        )
      } finally {
        if (!cancelled) setIsLoadingSaved(false)
      }
    }

    fetchSavedListings()
    return () => {
      cancelled = true
    }
  }, [user?.id])

  /*
    ========================================================================
    FETCH RIWAYAT LAPORAN IKLAN MILIK PENGGUNA
    ========================================================================
  */
  useEffect(() => {
    let cancelled = false
    async function fetchMyReports() {
      if (!user?.id) return
      setIsLoadingReports(true)
      setReportsError('')
      try {
        const { data, error } = await supabase
          .from('reports')
          .select('id, listing_id, reason, details, status, created_at, listings(id, title, price, category)')
          .eq('reporter_id', user.id)
          .order('created_at', { ascending: false })

        if (cancelled) return
        if (error) {
          throw error
        }
        setMyReports(data || [])
      } catch (err) {
        if (cancelled) return
        console.error('Error saat fetch riwayat laporan:', err)
        setMyReports([])
        setReportsError(
          formatSupabaseError(err, 'Gagal memuat riwayat laporan Anda.')
        )
      } finally {
        if (!cancelled) setIsLoadingReports(false)
      }
    }

    fetchMyReports()
    return () => {
      cancelled = true
    }
  }, [user?.id])

  // Handler Hapus Iklan Milik Sendiri (hapus DB dulu, baru file Storage agar gambar tidak yatim/rusak)
  const handleDeleteListing = async (listingId, title) => {
    const konfirmasi = window.confirm(
      `Apakah Anda yakin ingin menghapus iklan "${title}"?\nTindakan ini permanen dan tidak dapat dibatalkan.`
    )
    if (!konfirmasi) return

    setActionFeedback(null)
    try {
      const listingToDelete = myListings.find((item) => item.id === listingId)

      // 1. Hapus baris data iklan dari tabel database terlebih dahulu
      const { error } = await supabase
        .from('listings')
        .delete()
        .eq('id', listingId)
        .eq('seller_id', user.id)

      if (error) {
        throw error
      }

      // 2. Setelah database berhasil dihapus, bersihkan file fisik foto dari Supabase Storage
      if (listingToDelete && Array.isArray(listingToDelete.image_urls) && listingToDelete.image_urls.length > 0) {
        await deleteStorageFiles(listingToDelete.image_urls)
      }

      setMyListings((prev) => prev.filter((item) => item.id !== listingId))
      setSavedListings((prev) => prev.filter((item) => item.id !== listingId))
      setActionFeedback({
        type: 'success',
        text: `Iklan "${title}" dan file fotonya berhasil dihapus.`,
      })
    } catch (err) {
      console.error('Gagal menghapus iklan:', err)
      setActionFeedback({
        type: 'error',
        text: formatSupabaseError(err, 'Gagal menghapus iklan.'),
      })
    }
  }

  // Handler Hapus Barang dari Wishlist / Simpanan
  const handleRemoveSaved = async (listingId, title) => {
    setActionFeedback(null)
    try {
      const { error } = await supabase
        .from('saved_listings')
        .delete()
        .eq('user_id', user.id)
        .eq('listing_id', listingId)

      if (error) throw error

      setSavedListings((prev) => prev.filter((item) => item.id !== listingId))
      setActionFeedback({
        type: 'info',
        text: `"${title}" dihapus dari daftar simpanan.`,
      })
    } catch (err) {
      console.error('Gagal menghapus barang dari simpanan:', err)
      setActionFeedback({
        type: 'error',
        text: formatSupabaseError(err, 'Gagal menghapus dari simpanan.'),
      })
    }
  }

  // Handler Simpan Perubahan Profil (Nama & WhatsApp)
  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setProfileErrorMsg('')
    setProfileSuccessMsg('')

    const nameCheck = validateFullName(editForm.fullName)
    if (!nameCheck.valid) {
      setProfileErrorMsg(nameCheck.message)
      return
    }

    const waCheck = validateWhatsApp(editForm.whatsappNumber)
    if (!waCheck.valid) {
      setProfileErrorMsg(waCheck.message)
      return
    }

    setIsSavingProfile(true)
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          full_name: nameCheck.value,
          whatsapp_number: waCheck.value,
        })

      if (error) {
        throw error
      }

      if (refreshProfile) {
        await refreshProfile()
      }

      setProfileSuccessMsg('Profil berhasil diperbarui!')
      if (profileTimerRef.current) clearTimeout(profileTimerRef.current)
      profileTimerRef.current = setTimeout(() => {
        setProfileSuccessMsg('')
        setIsEditingProfile(false)
      }, 1500)
    } catch (err) {
      console.error('Gagal memperbarui profil:', err)
      setProfileErrorMsg(
        formatSupabaseError(err, 'Gagal memperbarui profil. Silakan coba lagi.')
      )
    } finally {
      setIsSavingProfile(false)
    }
  }

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'Mahasiswa Polinus'

  const displayWa = profile?.whatsapp_number || user?.user_metadata?.whatsapp_number || ''

  // Total estimasi nilai barang yang sedang dijual
  const totalNilaiBarang = myListings.reduce((acc, curr) => acc + (Number(curr.price) || 0), 0)

  // Agregasi kategori dagangan milik penjual untuk visualisasi ringkas
  const categoryBreakdown = useMemo(() => buildCategoryStats(myListings), [myListings])

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="mx-auto max-w-6xl px-4">
        {/* KARTU PROFIL UTAMA PENJUAL */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs md:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
            {/* Sisi Kiri: Avatar & Biodata */}
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 md:h-20 md:w-20 shrink-0 items-center justify-center rounded-full bg-blue-900 text-2xl md:text-3xl font-bold text-white shadow-xs">
                {displayName.charAt(0).toUpperCase()}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl md:text-2xl font-bold text-slate-900">
                    {displayName}
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                    <ShieldCheck className="h-3 w-3" />
                    Terverifikasi
                  </span>
                </div>

                <div className="mt-1.5 flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    {user?.email}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {displayWa ? `+${displayWa}` : 'Belum isi nomor WA'}
                  </span>
                </div>
              </div>
            </div>

            {/* Sisi Kanan: Tombol Aksi Profil */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsEditingProfile((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Edit3 className="h-3.5 w-3.5 text-blue-900" />
                {isEditingProfile ? 'Tutup Edit' : 'Edit Profil'}
              </button>

              <Link
                to="/jual"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors shadow-xs"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                Pasang Iklan Baru
              </Link>

              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50/50 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
                title="Keluar"
              >
                <LogOut className="h-3.5 w-3.5" />
                Keluar
              </button>
            </div>
          </div>

          {/* FORM EDIT PROFIL (ACCORDION TOGGLE) */}
          {isEditingProfile && (
            <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/40 p-5">
              <h2 className="text-sm font-bold text-slate-900">
                Ubah Informasi Kontak & Nama
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Data nomor WhatsApp digunakan pembeli untuk menghubungi Anda secara langsung.
              </p>

              {profileErrorMsg && (
                <div className="mt-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
                  <span>{profileErrorMsg}</span>
                </div>
              )}

              {profileSuccessMsg && (
                <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 p-2.5 text-xs text-emerald-800">
                  <Check className="h-4 w-4 text-emerald-600" />
                  {profileSuccessMsg}
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.fullName}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, fullName: e.target.value }))
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900"
                    placeholder="Nama Lengkap Mahasiswa"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Nomor WhatsApp Aktif
                  </label>
                  <input
                    type="tel"
                    required
                    value={editForm.whatsappNumber}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, whatsappNumber: e.target.value }))
                    }
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-900"
                    placeholder="Contoh: 081234567890"
                  />
                </div>

                <div className="sm:col-span-2 flex justify-end gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="rounded-md bg-blue-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
                  >
                    {isSavingProfile ? 'Menyimpan...' : 'Simpan Perubahan'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* KARTU STATISTIK PENJUAL */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('my_listings')}
              className={`text-left rounded-xl border p-4 transition-all ${
                activeTab === 'my_listings'
                  ? 'border-blue-900/40 bg-blue-50/60 ring-2 ring-blue-900/10'
                  : 'border-slate-100 bg-slate-50/70 hover:bg-slate-100/60'
              }`}
            >
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Package className="h-4 w-4 text-blue-900" />
                Iklan Aktif
              </span>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {myListings.length}
              </p>
            </button>

            <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Sparkles className="h-4 w-4 text-emerald-600" />
                Nilai Dagangan
              </span>
              <p className="mt-2 text-2xl font-bold text-blue-900">
                {formatRupiah(totalNilaiBarang)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('saved_listings')}
              className={`col-span-2 sm:col-span-1 text-left rounded-xl border p-4 transition-all ${
                activeTab === 'saved_listings'
                  ? 'border-rose-900/40 bg-rose-50/60 ring-2 ring-rose-900/10'
                  : 'border-slate-100 bg-slate-50/70 hover:bg-slate-100/60'
              }`}
            >
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Heart className="h-4 w-4 text-rose-500" />
                Barang Disimpan
              </span>
              <p className="mt-2 text-2xl font-bold text-rose-600">
                {savedListings.length}
              </p>
            </button>
          </div>

          {/* VISUALISASI SEBARAN KATEGORI DAGANGAN PENJUAL */}
          {categoryBreakdown.length > 0 && (
            <div className="mt-5 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <BarChart3 className="h-4 w-4 text-blue-900" />
                <span>Komposisi Kategori Dagangan Anda</span>
              </div>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {categoryBreakdown.map((cat) => (
                  <div key={cat.name} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-medium text-slate-700 truncate pr-2">{cat.name}</span>
                      <span className="shrink-0 font-bold text-blue-900">
                        {cat.count} item ({cat.percent}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-blue-900 transition-all duration-500"
                        style={{ width: `${Math.max(cat.percent, 8)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* BANNER FEEDBACK INLINE AKSI HAPUS / SIMPAN */}
        {actionFeedback && (
          <div
            className={`mt-5 flex items-center justify-between rounded-xl border p-3.5 text-xs shadow-xs ${
              actionFeedback.type === 'error'
                ? 'border-red-200 bg-red-50 text-red-700'
                : actionFeedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-blue-200 bg-blue-50 text-blue-900'
            }`}
          >
            <div className="flex items-center gap-2">
              {actionFeedback.type === 'error' ? (
                <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
              ) : (
                <Check className="h-4 w-4 shrink-0" />
              )}
              <span>{actionFeedback.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setActionFeedback(null)}
              className="text-[11px] font-semibold underline opacity-80 hover:opacity-100"
            >
              Tutup
            </button>
          </div>
        )}

        {/* TAB NAVIGATION: DAGANGAN SAYA, BARANG DISIMPAN, & RIWAYAT LAPORAN */}
        <div className="mt-8">
          <div className="flex overflow-x-auto border-b border-slate-200 bg-white rounded-t-xl px-2">
            <button
              type="button"
              onClick={() => setActiveTab('my_listings')}
              className={`flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 py-3.5 px-4 text-xs sm:text-sm font-semibold transition-colors ${
                activeTab === 'my_listings'
                  ? 'border-blue-900 text-blue-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Package className="h-4 w-4" />
              <span>Dagangan Saya</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  activeTab === 'my_listings'
                    ? 'bg-blue-100 text-blue-900'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {myListings.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('saved_listings')}
              className={`flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 py-3.5 px-4 text-xs sm:text-sm font-semibold transition-colors ${
                activeTab === 'saved_listings'
                  ? 'border-rose-500 text-rose-600'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Heart
                className={`h-4 w-4 ${
                  activeTab === 'saved_listings' ? 'fill-rose-500 text-rose-500' : ''
                }`}
              />
              <span>Barang Disimpan</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  activeTab === 'saved_listings'
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {savedListings.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('my_reports')}
              className={`flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 py-3.5 px-4 text-xs sm:text-sm font-semibold transition-colors ${
                activeTab === 'my_reports'
                  ? 'border-amber-600 text-amber-700'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Flag className="h-4 w-4" />
              <span>Riwayat Laporan</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  activeTab === 'my_reports'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {myReports.length}
              </span>
            </button>
          </div>

          {/* KONTEN TAB 1: BARANG DAGANGAN SAYA */}
          {activeTab === 'my_listings' && (
            <div className="rounded-b-xl border-x border-b border-slate-200 bg-white p-5 md:p-6 shadow-xs">
              <div className="flex items-center justify-between pb-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Daftar Barang yang Anda Jual
                  </h2>
                  <p className="text-xs text-slate-500">
                    Kelola dan perbarui iklan preloved yang Anda tawarkan ke sesama mahasiswa.
                  </p>
                </div>

                <Link
                  to="/jual"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-900 hover:underline"
                >
                  <PlusCircle className="h-4 w-4" />
                  Tambah Iklan
                </Link>
              </div>

              {listingsError ? (
                <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  <span>{listingsError}</span>
                </div>
              ) : isLoadingListings ? (
                <div className="flex flex-col items-center justify-center py-16 gap-2">
                  <div className="h-7 w-7 animate-spin rounded-full border-2 border-blue-900 border-t-transparent" />
                  <p className="text-xs font-medium text-slate-500">
                    Memuat barang dagangan Anda...
                  </p>
                </div>
              ) : myListings.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {myListings.map((item) => {
                    const thumbnail =
                      item.image_urls && item.image_urls.length > 0
                        ? item.image_urls[0]
                        : FALLBACK_PROFILE_IMG

                    return (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs transition hover:shadow-sm"
                      >
                        <div>
                          {/* Gambar dan Badges */}
                          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-slate-100">
                            <img
                              src={thumbnail}
                              alt={item.title}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                e.currentTarget.src = FALLBACK_PROFILE_IMG
                              }}
                            />
                            <span className="absolute top-2 left-2 rounded-full bg-blue-900/80 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                              {item.category}
                            </span>
                          </div>

                          {/* Detail Judul dan Harga */}
                          <div className="mt-3">
                            <h3 className="line-clamp-2 text-sm font-semibold text-slate-900">
                              {item.title}
                            </h3>
                            <p className="mt-1 text-base font-bold text-blue-900">
                              {formatRupiah(item.price)}
                            </p>
                            <p className="mt-1 text-[11px] text-slate-500">
                              Kondisi:{' '}
                              <span className="font-medium text-slate-700">
                                {item.condition}
                              </span>
                            </p>
                          </div>
                        </div>

                        {/* Tombol Aksi: Lihat, Edit, Hapus */}
                        <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                          <Link
                            to={`/listing/${item.id}`}
                            className="flex-1 inline-flex items-center justify-center gap-1 rounded-md border border-slate-200 bg-white py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                            title="Lihat Iklan"
                          >
                            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                            Lihat
                          </Link>

                          <Link
                            to={`/edit/${item.id}`}
                            className="flex-1 inline-flex items-center justify-center gap-1 rounded-md bg-blue-900 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 transition-colors"
                            title="Edit Iklan"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            Edit
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleDeleteListing(item.id, item.title)}
                            className="rounded-md border border-red-200 p-1.5 text-red-600 hover:bg-red-50 transition-colors"
                            title="Hapus Iklan"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-900">
                    <Package className="h-6 w-6" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-slate-900">
                    Anda Belum Memiliki Barang Dagangan
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Punya buku, pakaian, kipas angin, atau barang preloved yang tidak terpakai? Tawarkan sekarang ke sesama mahasiswa!
                  </p>
                  <Link
                    to="/jual"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 shadow-xs"
                  >
                    <PlusCircle className="h-4 w-4" />
                    Mulai Pasang Iklan
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* KONTEN TAB 2: BARANG DISIMPAN (WISHLIST) */}
          {activeTab === 'saved_listings' && (
            <div className="rounded-b-xl border-x border-b border-slate-200 bg-white p-5 md:p-6 shadow-xs">
              <div className="flex items-center justify-between pb-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Barang yang Anda Simpan
                  </h2>
                  <p className="text-xs text-slate-500">
                    Daftar barang impian atau incaran yang Anda simpan untuk dibeli nanti.
                  </p>
                </div>

                <Link
                  to="/katalog"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-900 hover:underline"
                >
                  Jelajahi Katalog
                </Link>
              </div>

              {savedError ? (
                <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  <span>{savedError}</span>
                </div>
              ) : isLoadingSaved ? (
                <div className="flex flex-col items-center justify-center py-16 gap-2">
                  <div className="h-7 w-7 animate-spin rounded-full border-2 border-rose-500 border-t-transparent" />
                  <p className="text-xs font-medium text-slate-500">
                    Memuat barang yang disimpan...
                  </p>
                </div>
              ) : savedListings.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {savedListings.map((item) => {
                    const thumbnail =
                      item.image_urls && item.image_urls.length > 0
                        ? item.image_urls[0]
                        : FALLBACK_PROFILE_IMG

                    const sellerName =
                      item.profiles?.full_name || 'Mahasiswa Polinus'

                    return (
                      <div
                        key={item.id}
                        className="flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs transition hover:shadow-sm"
                      >
                        <div>
                          {/* Gambar dan Badges */}
                          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-slate-100">
                            <img
                              src={thumbnail}
                              alt={item.title}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover"
                              onError={(e) => {
                                e.currentTarget.src = FALLBACK_PROFILE_IMG
                              }}
                            />
                            <span className="absolute top-2 left-2 rounded-full bg-blue-900/80 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-xs">
                              {item.category}
                            </span>
                            <span className="absolute top-2 right-2 rounded-full bg-white/90 p-1 text-rose-500 shadow-xs">
                              <Heart className="h-3.5 w-3.5 fill-rose-500" />
                            </span>
                          </div>

                          {/* Detail Judul dan Harga */}
                          <div className="mt-3">
                            <h3 className="line-clamp-2 text-sm font-semibold text-slate-900">
                              {item.title}
                            </h3>
                            <p className="mt-1 text-base font-bold text-blue-900">
                              {formatRupiah(item.price)}
                            </p>
                            <p className="mt-1 text-[11px] text-slate-500">
                              Penjual: <span className="font-medium text-slate-700">{sellerName}</span>
                            </p>
                          </div>
                        </div>

                        {/* Tombol Aksi: Lihat Detail & Hapus dari Simpanan */}
                        <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                          <Link
                            to={`/listing/${item.id}`}
                            className="flex-1 inline-flex items-center justify-center gap-1 rounded-md bg-blue-900 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 transition-colors"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Lihat Detail
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleRemoveSaved(item.id, item.title)}
                            className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50/60 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-100 transition-colors"
                            title="Hapus dari Simpanan"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Hapus
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-500">
                    <Heart className="h-6 w-6" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-slate-900">
                    Belum Ada Barang yang Disimpan
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Bila menemukan barang yang Anda sukai di katalog, tekan tombol "Simpan" agar tersimpan di sini.
                  </p>
                  <Link
                    to="/katalog"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 shadow-xs"
                  >
                    Jelajahi Katalog Sekarang
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* KONTEN TAB 3: RIWAYAT LAPORAN IKLAN */}
          {activeTab === 'my_reports' && (
            <div className="rounded-b-xl border-x border-b border-slate-200 bg-white p-5 md:p-6 shadow-xs">
              <div className="flex items-center justify-between pb-4">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    Riwayat Laporan Iklan Anda
                  </h2>
                  <p className="text-xs text-slate-500">
                    Pantau status pelaporan iklan bermasalah yang pernah Anda kirim ke sistem.
                  </p>
                </div>
              </div>

              {reportsError ? (
                <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  <span>{reportsError}</span>
                </div>
              ) : isLoadingReports ? (
                <div className="flex flex-col items-center justify-center py-16 gap-2">
                  <div className="h-7 w-7 animate-spin rounded-full border-2 border-amber-600 border-t-transparent" />
                  <p className="text-xs font-medium text-slate-500">
                    Memuat riwayat laporan Anda...
                  </p>
                </div>
              ) : myReports.length > 0 ? (
                <div className="space-y-3">
                  {myReports.map((report) => {
                    const statusInfo =
                      REPORT_STATUS_META[report.status] || REPORT_STATUS_META.pending
                    const targetListing = Array.isArray(report.listings)
                      ? report.listings[0]
                      : report.listings

                    return (
                      <div
                        key={report.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:flex-row sm:items-center"
                      >
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusInfo.badgeClass}`}
                            >
                              {statusInfo.label}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {formatReportDate(report.created_at)}
                            </span>
                          </div>

                          <p className="text-sm font-bold text-slate-900">
                            {targetListing?.title || 'Iklan telah dihapus'}
                          </p>
                          <p className="text-xs font-medium text-slate-700">
                            Alasan: <span className="text-red-600">{report.reason}</span>
                          </p>
                          {report.details && (
                            <p className="text-xs text-slate-500">
                              Catatan: "{report.details}"
                            </p>
                          )}
                        </div>

                        {targetListing?.id && (
                          <Link
                            to={`/listing/${targetListing.id}`}
                            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-blue-900 hover:bg-blue-50 transition-colors"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Lihat Iklan
                          </Link>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                    <Flag className="h-6 w-6" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-slate-900">
                    Belum Ada Laporan yang Dikirim
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Jika menemukan iklan yang mencurigakan atau melanggar aturan kampus, gunakan tombol "Laporkan" pada halaman detail barang.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
