import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react'
import { useApp } from '../../context/useApp'

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp()

  if (!toasts.length) return null

  return (
    <div className="fixed bottom-5 right-5 z-60 flex flex-col gap-2 max-w-xs w-full pointer-events-none">
      {toasts.map((toast) => {
        const isError = toast.type === 'error'
        const isInfo = toast.type === 'info'
        const Icon = isError ? AlertCircle : isInfo ? Info : CheckCircle2
        const color = isError
          ? 'border-rose-500/40 bg-slate-900 text-rose-200'
          : isInfo
            ? 'border-sky-500/40 bg-slate-900 text-sky-100'
            : 'border-emerald-500/40 bg-slate-900 text-emerald-100'
        const iconColor = isError ? 'text-rose-400' : isInfo ? 'text-sky-400' : 'text-emerald-400'

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border shadow-xl text-xs font-medium animate-fade-in ${color}`}
          >
            <Icon size={15} className={`shrink-0 ${iconColor}`} />
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-white transition"
              aria-label="Dismiss notification"
            >
              <X size={13} />
            </button>
          </div>
        )
      })}
    </div>
  )
}
