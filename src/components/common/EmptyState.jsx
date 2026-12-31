export default function EmptyState({ icon, title, description, action }) {
  const Icon = icon
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4 bg-slate-900/60 border border-dashed border-slate-800 rounded-xl">
      {Icon && (
        <div className="w-11 h-11 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center text-slate-400 mb-3">
          <Icon size={20} />
        </div>
      )}
      <h3 className="text-sm font-semibold text-slate-100">{title}</h3>
      {description && <p className="text-xs text-slate-400 mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
