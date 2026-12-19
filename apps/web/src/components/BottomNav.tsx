import { NavLink } from 'react-router-dom';

const NAV_ITEMS: readonly { to: string; label: string; icon: string }[] = [
  { to: '/', label: 'الرئيسية', icon: '◆' },
  { to: '/procedures', label: 'الإجراءات', icon: '≡' },
  { to: '/reports', label: 'البلاغات', icon: '✎' },
  { to: '/about', label: 'عن مسار', icon: '؟' },
];

/** التنقل السفلي — أربع محطات تكفي تجربة الجوال كاملة. */
export function BottomNav(): JSX.Element {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-white/10 bg-ink-950/95 backdrop-blur">
      <div className="mx-auto grid max-w-3xl grid-cols-4 px-2 py-1.5">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 rounded-lg py-1.5 text-[11px] transition-colors ${
                isActive ? 'bg-white/10 text-amber-300' : 'text-slate-400 hover:text-slate-200'
              }`
            }
          >
            <span className="text-base leading-5" aria-hidden>
              {item.icon}
            </span>
            {item.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
