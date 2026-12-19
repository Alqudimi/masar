/** مشاهد الحالات المشتركة — تحميل وخطأ وفراغ بشكل موحد في كل الصفحات. */
export function LoadingView({ label = 'جارٍ التحميل…' }: { label?: string }): JSX.Element {
  return (
    <div className="card mt-6 text-center text-sm text-slate-400">
      <span className="inline-block animate-pulse">{label}</span>
    </div>
  );
}

export function ErrorView({ message, hint }: { message: string; hint?: string }): JSX.Element {
  return (
    <div className="card mt-6 border-red-400/30 bg-red-400/5 text-center">
      <p className="text-sm font-bold text-red-300">تعذر إكمال العملية</p>
      <p className="mt-1 text-xs leading-6 text-slate-400">{message}</p>
      {hint ? <p className="mt-1 text-[11px] text-slate-500">{hint}</p> : null}
    </div>
  );
}

export function EmptyView({ message }: { message: string }): JSX.Element {
  return (
    <div className="card mt-6 text-center text-sm text-slate-400">{message}</div>
  );
}
