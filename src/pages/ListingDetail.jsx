import { useState, useEffect } from 'react'
import { Link, useParams, useNavigate, useLocation } from 'react-router-dom'
import {
  Share2,
  Flag,
  Check,
  ArrowLeft,
  Heart,
  Edit3,
  Trash2,
  AlertCircle,
  X,
  ShieldAlert,
} from 'lucide-react'
import ProductCard from '../components/ProductCard'
import { supabase, deleteStorageFiles } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import {
  formatRupiah,
  FALLBACK_DETAIL_IMAGE,
  parseListingDescription,
} from '../lib/formatters'
import {
  REPORT_REASONS,
  normalizeWhatsApp,
  validateReportForm,
  formatSupabaseError,
} from '../lib/validators'

function Badge({ children }) {
  return (
    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
      {children}
    </span>
  )
}

export default function ListingDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { isLoggedIn, user } = useAuth()

  // State data barang & penjual dari Supabase
  const [listing, setListing] = useState(null)
  const [similarProducts, setSimilarProducts] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  // State galeri foto, salin tautan, & notifikasi inline
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [copied, setCopied] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [isSavingBookmark, setIsSavingBookmark] = useState(false)
  const [feedbackBanner, setFeedbackBanner] = useState(null)

  // State modal pelaporan iklan (Sprint 3)
  const [isReportModalOpen, setIsReportModalOpen] = useState(false)
  const [reportReason, setReportReason] = useState('')
  const [reportDetails, setReportDetails] = useState('')
  const [isSubmittingReport, setIsSubmittingReport] = useState(false)
  const [reportError, setReportError] = useState('')
  const [reportSuccess, setReportSuccess] = useState('')

  /*
    ========================================================================
    FETCH REAL DATA BARANG & PENJUAL DARI SUPABASE (Terpisah dari refresh sesi user)
    ========================================================================
  */
  useEffect(() => {
    let cancelled = false
    setActiveImageIndex(0)
    setCopied(false)
    setSimilarProducts([])
    setFeedbackBanner(null)
    setIsReportModalOpen(false)
    setReportReason('')
    setReportDetails('')
    setReportError('')
    setReportSuccess('')
    window.scrollTo({ top: 0, behavior: 'smooth' })

    async function fetchListingDetail() {
      setIsLoading(true)
      try {
        // Mengambil data barang sekaligus join relasi profiles penjual
        const { data, error } = await supabase
          .from('listings')
          .select('*, profiles(full_name, whatsapp_number)')
          .eq('id', id)
          .single()

        if (cancelled) return

        if (error || !data) {
          console.error('Barang tidak ditemukan:', error)
          setListing(null)
        } else {
          setListing(data)

          // Fetch produk serupa berdasarkan kategori
          if (data.category) {
            const { data: similar } = await supabase
              .from('listings')
              .select('*')
              .eq('category', data.category)
              .neq('id', id)
              .limit(6)

            if (!cancelled) {
              setSimilarProducts(similar || [])
            }
          }
        }
      } catch (err) {
        if (cancelled) return
        console.error('Error saat fetch detail barang:', err)
        setListing(null)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    if (id) {
      fetchListingDetail()
    } else {
      setListing(null)
      setIsLoading(false)
    }

    return () => {
      cancelled = true
    }
  }, [id])

  // Cek status simpan (wishlist) tanpa memuat ulang detail barang saat token auth diperbarui
  useEffect(() => {
    let cancelled = false

    async function checkSavedStatus() {
      if (!user?.id || !id) {
        setIsSaved(false)
        return
      }
      try {
        const { data } = await supabase
          .from('saved_listings')
          .select('id')
          .eq('user_id', user.id)
          .eq('listing_id', id)
          .maybeSingle()

        if (!cancelled) setIsSaved(!!data)
      } catch (err) {
        console.error('Error saat cek status simpan:', err)
        if (!cancelled) setIsSaved(false)
      }
    }

    checkSavedStatus()
    return () => {
      cancelled = true
    }
  }, [id, user?.id])

  // Tutup modal pelaporan saat tombol Escape ditekan
  useEffect(() => {
    if (!isReportModalOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsReportModalOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isReportModalOpen])

  // UI saat memuat data dari Supabase
  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-3 border-blue-900 border-t-transparent" />
        <p className="text-sm font-medium text-slate-500">Memuat data barang...</p>
      </div>
    )
  }

  // UI jika barang tidak ditemukan
  if (!listing) {
    return (
      <div className="mx-auto max-w-7xl p-4 py-16 text-center">
        <h1 className="text-xl font-bold text-slate-900">Barang tidak ditemukan</h1>
        <p className="mt-2 text-sm text-slate-500">
          Barang mungkin sudah terjual, dinonaktifkan, atau telah dihapus oleh penjual.
        </p>
        <Link
          to="/katalog"
          className="mt-5 inline-block rounded-md bg-blue-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-800"
        >
          Lihat Semua Katalog
        </Link>
      </div>
    )
  }

  const {
    title,
    price,
    stock = 1,
    description,
    category,
    condition,
    is_cod,
    isCod,
    cod_preference,
    cod_location,
    is_negotiable,
    isNegotiable,
    image_urls = [],
  } = listing

  // Ekstrak data profil penjual hasil join (bisa berupa objek atau array tergantung relasi)
  const seller =
    (Array.isArray(listing.profiles) ? listing.profiles[0] : listing.profiles) || {
      full_name: 'Mahasiswa Polinus',
      whatsapp_number: '',
    }

  const sellerWa = normalizeWhatsApp(seller.whatsapp_number)

  // Pesan WhatsApp ke Penjual
  const waBuyerMessage = `Halo kak ${seller.full_name || 'Penjual'}, saya tertarik dengan barang "${title}" yang dijual di Polinus Preloved.`
  const waSellerLink = sellerWa
    ? `https://wa.me/${sellerWa}?text=${encodeURIComponent(waBuyerMessage)}`
    : ''

  // Opsional eskalasi WhatsApp admin jika dikonfigurasi via env
  const adminWa = normalizeWhatsApp(import.meta.env.VITE_ADMIN_WHATSAPP)
  const waReportMessage = `Halo Admin Polinus Preloved, saya ingin melaporkan iklan ini:\n\nID: ${id}\nJudul: ${title}\nPenjual: ${seller.full_name}`
  const waReportFallbackLink = adminWa
    ? `https://wa.me/${adminWa}?text=${encodeURIComponent(waReportMessage)}`
    : ''

  // Validasi foto galeri
  const images =
    Array.isArray(image_urls) && image_urls.length > 0
      ? image_urls
      : [FALLBACK_DETAIL_IMAGE]
  const activeImage = images[activeImageIndex] || images[0]

  const { description: cleanDescription, codLocation: parsedCodLocation } =
    parseListingDescription(description)
  const resolvedCodLocation = cod_location || parsedCodLocation

  const hasCod = is_cod ?? isCod ?? (cod_preference === 'COD')
  const hasNego = is_negotiable ?? isNegotiable

  /*
    ========================================================================
    HANDLER CTA WHATSAPP DENGAN AUTH GUARD
    ========================================================================
  */
  const handleContactSeller = () => {
    setFeedbackBanner(null)
    if (!isLoggedIn) {
      setFeedbackBanner({
        type: 'info',
        text: 'Silakan masuk ke akun Anda terlebih dahulu untuk menghubungi penjual via WhatsApp.',
        requireAuth: true,
      })
      return
    }

    if (!waSellerLink) {
      setFeedbackBanner({
        type: 'error',
        text: 'Penjual belum mencantumkan nomor WhatsApp aktif di profilnya.',
      })
      return
    }

    window.open(waSellerLink, '_blank', 'noopener,noreferrer')
  }

  // Cek apakah user yang sedang login adalah pemilik iklan ini
  const isOwner = user && listing && user.id === listing.seller_id

  // Handler Hapus Iklan oleh Pemilik (sekaligus menghapus file gambar di Supabase Storage)
  const handleDeleteListing = async () => {
    const konfirmasi = window.confirm(
      `Apakah Anda yakin ingin menghapus iklan "${title}"?\nTindakan ini tidak dapat dibatalkan.`
    )
    if (!konfirmasi) return

    setFeedbackBanner(null)
    try {
      // 1. Hapus baris data di tabel database terlebih dahulu agar gambar tidak rusak jika delete gagal
      const { error } = await supabase
        .from('listings')
        .delete()
        .eq('id', id)
        .eq('seller_id', user.id)

      if (error) throw error

      // 2. Setelah database terhapus, bersihkan file foto dari Supabase Storage
      if (listing && Array.isArray(listing.image_urls) && listing.image_urls.length > 0) {
        await deleteStorageFiles(listing.image_urls)
      }

      navigate('/profile')
    } catch (err) {
      console.error('Gagal menghapus iklan:', err)
      setFeedbackBanner({
        type: 'error',
        text: formatSupabaseError(err, 'Gagal menghapus iklan.'),
      })
    }
  }

  // Handler Salin Tautan (Share)
  const handleShare = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href)
        setCopied(true)
        setTimeout(() => setCopied(false), 2500)
      }
    } catch {
      // Fallback jika clipboard browser dibatasi
    }
  }

  // Handler Simpan / Batal Simpan Barang (Wishlist)
  const handleToggleSave = async () => {
    setFeedbackBanner(null)
    if (!isLoggedIn || !user) {
      setFeedbackBanner({
        type: 'info',
        text: 'Silakan masuk ke akun Anda untuk menyimpan barang ke wishlist.',
        requireAuth: true,
      })
      return
    }

    if (isSavingBookmark) return
    setIsSavingBookmark(true)

    try {
      if (isSaved) {
        // Hapus dari daftar simpanan
        const { error } = await supabase
          .from('saved_listings')
          .delete()
          .eq('user_id', user.id)
          .eq('listing_id', id)

        if (error) throw error
        setIsSaved(false)
        setFeedbackBanner({
          type: 'info',
          text: 'Barang dihapus dari daftar simpanan Anda.',
        })
      } else {
        // Simpan ke daftar simpanan
        const { error } = await supabase
          .from('saved_listings')
          .insert({
            user_id: user.id,
            listing_id: id,
          })

        if (error) throw error
        setIsSaved(true)
        setFeedbackBanner({
          type: 'success',
          text: 'Barang ditambahkan ke wishlist (Profil > Barang Disimpan).',
        })
      }
    } catch (err) {
      console.error('Gagal memperbarui status simpan:', err)
      setFeedbackBanner({
        type: 'error',
        text: formatSupabaseError(err, 'Gagal memperbarui status simpan.'),
      })
    } finally {
      setIsSavingBookmark(false)
    }
  }

  // Handler Buka Modal Pelaporan Iklan
  const handleOpenReportModal = () => {
    setFeedbackBanner(null)
    if (!isLoggedIn || !user) {
      setFeedbackBanner({
        type: 'info',
        text: 'Silakan masuk ke akun Anda terlebih dahulu untuk melaporkan iklan.',
        requireAuth: true,
      })
      return
    }
    if (isOwner) {
      setFeedbackBanner({
        type: 'info',
        text: 'Anda tidak dapat melaporkan iklan milik Anda sendiri.',
      })
      return
    }
    setReportError('')
    setReportSuccess('')
    setIsReportModalOpen(true)
  }

  // Handler Kirim Laporan Iklan ke Supabase (`public.reports`)
  const handleSubmitReport = async (e) => {
    e.preventDefault()
    setReportError('')
    setReportSuccess('')

    const validation = validateReportForm(reportReason, reportDetails)
    if (!validation.valid) {
      setReportError(validation.message)
      return
    }

    setIsSubmittingReport(true)
    try {
      const { error } = await supabase.from('reports').insert({
        listing_id: id,
        reporter_id: user.id,
        reason: validation.value.reason,
        details: validation.value.details,
      })

      if (error) throw error

      setReportSuccess(
        'Terima kasih! Laporan Anda telah dicatat oleh sistem dan akan ditinjau oleh admin.'
      )
      setReportReason('')
      setReportDetails('')
    } catch (err) {
      console.error('Gagal mengirim laporan iklan:', err)
      const msgLower = String(err?.message || '').toLowerCase()
      if (
        err?.code === '42P01' ||
        err?.code === 'PGRST205' ||
        msgLower.includes('schema cache')
      ) {
        setReportError(
          'Tabel "reports" belum dibuat di Supabase SQL Editor. Jalankan file supabase/schema.sql untuk mengaktifkan pelaporan database.'
        )
      } else {
        setReportError(
          formatSupabaseError(err, 'Gagal mengirim laporan. Silakan coba lagi.')
        )
      }
    } finally {
      setIsSubmittingReport(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        {/* Tombol Navigasi Kembali */}
        <Link
          to="/katalog"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-blue-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Katalog
        </Link>

        {/* Layout Detail Dua Kolom */}
        <div className="mt-5 grid gap-8 md:grid-cols-2">
          {/* KOLOM KIRI: Galeri Gambar */}
          <div>
            <div className="relative aspect-square md:aspect-[4/5] w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
              <img
                src={activeImage}
                alt={title}
                decoding="async"
                fetchPriority="high"
                className="h-full w-full object-cover transition-opacity duration-200"
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_DETAIL_IMAGE
                }}
              />
            </div>

            {/* Baris Thumbnail Pilihan Gambar */}
            {images.length > 1 && (
              <div className="mt-3 flex gap-2.5 overflow-x-auto pb-1">
                {images.map((url, idx) => {
                  const isActive = activeImageIndex === idx
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative aspect-square w-16 md:w-20 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                        isActive
                          ? 'border-blue-900 ring-2 ring-blue-900/20 opacity-100'
                          : 'border-slate-200 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={url}
                        alt={`${title} foto ke-${idx + 1}`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_DETAIL_IMAGE
                        }}
                      />
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* KOLOM KANAN: Informasi Produk & Aksi */}
          <div className="flex flex-col">
            <h1 className="text-2xl font-bold text-slate-900 md:text-3xl leading-snug">
              {title}
            </h1>

            {/* Harga & Informasi Sisa Stok */}
            <div className="mt-3">
              <p className="text-3xl font-bold text-blue-900">
                {formatRupiah(price)}
              </p>
              <p className="mt-1 text-xs font-medium text-slate-500">
                Sisa Stok:{' '}
                <span className="font-semibold text-slate-700">{stock} item</span>
              </p>
            </div>

            {/* Badges Info */}
            <div className="mt-4 flex flex-wrap gap-2">
              {condition && <Badge>{condition}</Badge>}
              {category && <Badge>{category}</Badge>}
              {hasCod && (
                <Badge>{resolvedCodLocation ? `Bisa COD (${resolvedCodLocation})` : 'Bisa COD'}</Badge>
              )}
              {hasNego ? (
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                  Boleh Ditawar
                </span>
              ) : (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  Harga Pas
                </span>
              )}
            </div>

            <hr className="my-5 border-slate-200" />

            {/* Deskripsi Barang */}
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Deskripsi Barang</h2>
              <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                {cleanDescription || 'Tidak ada deskripsi tambahan.'}
              </p>
            </div>

            <hr className="my-5 border-slate-200" />

            {/* Kartu Profil Penjual (Mahasiswa Polinus) */}
            <div className="flex items-center gap-3.5 rounded-lg border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-900 text-sm font-bold text-white">
                {seller.full_name?.charAt(0) || 'M'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-slate-400">Penjual Terverifikasi</p>
                <p className="truncate font-semibold text-slate-900 text-sm">
                  {seller.full_name || 'Mahasiswa Polinus'}
                </p>
              </div>
            </div>

            {/* Aksi Utama: Jika Pemilik Barang -> Tombol Edit & Hapus, Jika Pengunjung -> Chat WhatsApp */}
            {isOwner ? (
              <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/70 p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-900">
                  <span className="flex h-2 w-2 rounded-full bg-blue-900 animate-pulse" />
                  Ini adalah iklan milik Anda
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Anda dapat memperbarui rincian atau menghapus iklan ini kapan saja.
                </p>
                <div className="mt-3 flex gap-2">
                  <Link
                    to={`/edit/${id}`}
                    className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-blue-900 py-3 text-center text-sm font-semibold text-white shadow-xs hover:bg-blue-800 transition-colors"
                  >
                    <Edit3 className="h-4 w-4" />
                    Edit Iklan
                  </Link>
                  <button
                    type="button"
                    onClick={handleDeleteListing}
                    className="flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors shadow-xs"
                    title="Hapus Iklan Ini"
                  >
                    <Trash2 className="h-4 w-4" />
                    Hapus
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleContactSeller}
                className="mt-4 block w-full rounded-lg bg-green-600 py-3.5 text-center text-sm font-semibold text-white shadow-xs transition-colors hover:bg-green-700"
              >
                Hubungi Penjual via WhatsApp
              </button>
            )}

            {/* Tombol Aksi Sekunder: Simpan, Bagikan, & Laporkan */}
            <div className="mt-3 grid grid-cols-3 gap-2">
              {/* Tombol 1: Simpan (Wishlist / Bookmark) */}
              <button
                type="button"
                onClick={handleToggleSave}
                disabled={isSavingBookmark}
                className={`flex items-center justify-center gap-1.5 rounded-lg border py-2.5 text-xs font-medium transition-colors ${
                  isSaved
                    ? 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                } disabled:opacity-60`}
                title={isSaved ? 'Hapus dari simpanan' : 'Simpan barang ini'}
              >
                <Heart
                  className={`h-4 w-4 transition-colors ${
                    isSaved ? 'fill-rose-500 text-rose-500' : 'text-slate-400'
                  }`}
                />
                <span>
                  {isSavingBookmark
                    ? 'Memproses...'
                    : isSaved
                    ? 'Tersimpan'
                    : 'Simpan'}
                </span>
              </button>

              {/* Tombol 2: Bagikan */}
              <button
                type="button"
                onClick={handleShare}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white py-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    <span className="text-emerald-700 font-semibold">Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4 text-slate-400" />
                    <span>Bagikan</span>
                  </>
                )}
              </button>

              {/* Tombol 3: Laporkan */}
              <button
                type="button"
                onClick={handleOpenReportModal}
                className="flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50/40 py-2.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 hover:border-red-300"
              >
                <Flag className="h-4 w-4 text-red-400" />
                <span>Laporkan</span>
              </button>
            </div>

            {/* Banner Feedback Inline (Error / Sukses / Auth Guard) */}
            {feedbackBanner && (
              <div
                className={`mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-xs ${
                  feedbackBanner.type === 'error'
                    ? 'border-red-200 bg-red-50 text-red-700'
                    : feedbackBanner.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-blue-200 bg-blue-50 text-blue-900'
                }`}
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{feedbackBanner.text}</span>
                </div>
                {feedbackBanner.requireAuth && (
                  <button
                    type="button"
                    onClick={() => navigate('/login', { state: { from: location } })}
                    className="rounded-md bg-blue-900 px-3 py-1 font-semibold text-white hover:bg-blue-800"
                  >
                    Masuk Sekarang
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* MODAL PELAPORAN IKLAN (SPRINT 3) */}
        {isReportModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-modal-title"
          >
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-red-600">
                    <ShieldAlert className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 id="report-modal-title" className="text-base font-bold text-slate-900">
                      Laporkan Iklan
                    </h2>
                    <p className="text-[11px] text-slate-500 line-clamp-1">
                      {title}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsReportModalOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                  aria-label="Tutup modal pelaporan"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {reportError && (
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  <div className="space-y-1">
                    <p>{reportError}</p>
                    {waReportFallbackLink && (
                      <a
                        href={waReportFallbackLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block font-semibold underline hover:text-red-900"
                      >
                        Kirim laporan via WhatsApp Admin →
                      </a>
                    )}
                  </div>
                </div>
              )}

              {reportSuccess ? (
                <div className="mt-4 space-y-4">
                  <div className="flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-800">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{reportSuccess}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsReportModalOpen(false)}
                    className="w-full rounded-lg bg-blue-900 py-2.5 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    Tutup
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitReport} className="mt-4 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Alasan Pelaporan <span className="text-red-500">*</span>
                    </label>
                    <div className="mt-2 space-y-2">
                      {REPORT_REASONS.map((reasonOption) => (
                        <label
                          key={reasonOption}
                          className={`flex cursor-pointer items-center gap-2.5 rounded-lg border p-2.5 text-xs transition-colors ${
                            reportReason === reasonOption
                              ? 'border-blue-900 bg-blue-50/70 font-semibold text-blue-900'
                              : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="reportReason"
                            value={reasonOption}
                            checked={reportReason === reasonOption}
                            onChange={(e) => {
                              setReportReason(e.target.value)
                              if (reportError) setReportError('')
                            }}
                            className="accent-blue-900"
                          />
                          <span>{reasonOption}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <label htmlFor="reportDetails" className="block text-xs font-semibold text-slate-700">
                        Keterangan Tambahan {reportReason === 'Lainnya' ? '(Wajib)' : '(Opsional)'}
                      </label>
                      <span className="text-[11px] text-slate-400">
                        {reportDetails.trim().length}/500
                      </span>
                    </div>
                    <textarea
                      id="reportDetails"
                      rows={3}
                      maxLength={500}
                      placeholder="Jelaskan secara singkat pelanggaran atau hal mencurigakan pada iklan ini..."
                      value={reportDetails}
                      onChange={(e) => {
                        setReportDetails(e.target.value)
                        if (reportError) setReportError('')
                      }}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 p-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-900"
                    />
                  </div>

                  <div className="flex gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsReportModalOpen(false)}
                      className="flex-1 rounded-lg border border-slate-200 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmittingReport}
                      className="flex-1 rounded-lg bg-red-600 py-2.5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                    >
                      {isSubmittingReport ? 'Mengirim...' : 'Kirim Laporan'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* SECTION: Produk Serupa */}
        {similarProducts.length > 0 && (
          <section className="mt-16 border-t border-slate-200 pt-10">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Produk Serupa</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Barang lain dalam kategori {category}
                </p>
              </div>
              <Link
                to={`/katalog?category=${encodeURIComponent(category)}`}
                className="text-xs font-semibold text-blue-900 hover:underline"
              >
                Lihat di kategori ini →
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-6">
              {similarProducts.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
