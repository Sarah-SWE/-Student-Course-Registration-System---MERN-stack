export function PageHeader({ title, subtitle }) {
  return (
    <header className="mb-6">
      <h1 className="font-display text-3xl font-bold">{title}</h1>
      {subtitle && <p className="mt-1 text-slate-600">{subtitle}</p>}
    </header>
  );
}

export function Field({ label, ...props }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{label}</span>
      <input className="input" {...props} />
    </label>
  );
}

// Feedback after every operation (requirement 9).
export function Notice({ notice }) {
  if (!notice) return null;
  const ok = notice.type === 'success';
  return (
    <div
      role="status"
      className={`mb-5 rounded-md border px-4 py-3 text-sm ${
        ok ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-red-200 bg-red-50 text-red-900'
      }`}
    >
      {notice.text}
    </div>
  );
}

export function SeatBar({ taken, max }) {
  const left = max - taken;
  const color = left === 0 ? 'bg-red-500' : left <= 3 ? 'bg-amber-500' : 'bg-pine';
  return (
    <div className="min-w-36">
      <div className="h-1.5 rounded-full bg-slate-200">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.min(100, (taken / max) * 100)}%` }} />
      </div>
      <p className="mt-1 text-xs text-slate-500">{left === 0 ? 'Full' : `${left} of ${max} seats left`}</p>
    </div>
  );
}

export function EmptyRow({ cols, text }) {
  return (
    <tr>
      <td colSpan={cols} className="px-4 py-10 text-center text-sm text-slate-500">{text}</td>
    </tr>
  );
}
