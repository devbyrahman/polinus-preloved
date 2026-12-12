import { Component } from 'react'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'

/**
 * Error Boundary global untuk menangani error tak terduga (runtime atau gagal muat chunk)
 * agar aplikasi tidak menampilkan layar putih (blank screen).
 */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, errorMessage: '' }
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Terjadi gangguan teknis saat memuat halaman.',
    }
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary] Kesalahan aplikasi tertangkap:', error, errorInfo)
  }

  handleReload = () => {
    window.location.reload()
  }

  handleResetHome = () => {
    this.setState({ hasError: false, errorMessage: '' })
    window.location.href = '/'
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-[70vh] items-center justify-center bg-slate-50 px-4 py-12">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm md:p-8">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-lg font-bold text-slate-900">
              Terjadi Gangguan Saat Memuat Halaman
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              {this.state.errorMessage}
            </p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={this.handleReload}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-900 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 transition-colors"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Muat Ulang
              </button>
              <button
                type="button"
                onClick={this.handleResetHome}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Home className="h-3.5 w-3.5" />
                Ke Beranda
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
