import { Link } from 'react-router-dom'
import { SearchX, Home, Grid } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-900">
          <SearchX className="h-7 w-7" />
        </div>
        <p className="mt-4 text-xs font-bold uppercase tracking-wider text-blue-900">
          Error 404
        </p>
        <h1 className="mt-1 text-xl font-bold text-slate-900">
          Halaman Tidak Ditemukan
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-slate-500">
          Tautan yang Anda buka mungkin salah ketik, sudah dipindahkan, atau iklan tersebut telah dihapus oleh pemiliknya.
        </p>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
          <Link
            to="/"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 transition-colors"
          >
            <Home className="h-4 w-4" />
            Ke Beranda
          </Link>
          <Link
            to="/katalog"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Grid className="h-4 w-4" />
            Lihat Katalog
          </Link>
        </div>
      </div>
    </div>
  )
}
