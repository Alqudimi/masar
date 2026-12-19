import { Link } from 'react-router-dom';
import { APP_NAME_AR, APP_TAGLINE_AR, API_VERSION } from '@masar/shared';
import { useOnlineStatus } from '../lib/hooks';

/** الترويسة — الاسم والعبارة التعريفية وشارة الاتصال الحية. */
export function Header(): JSX.Element {
  const online = useOnlineStatus();
  return (
    <header className="border-b border-white/10 bg-ink-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2.5">
          <img src="/logo.svg" alt={APP_NAME_AR} width={36} height={36} className="rounded-lg" />
          <div>
            <p className="text-base font-bold leading-5">{APP_NAME_AR}</p>
            <p className="text-[11px] text-slate-400">{APP_TAGLINE_AR}</p>
          </div>
        </Link>
        <div className="flex items-center gap-2">
          <span className="chip" title={`الإصدار ${API_VERSION}`}>v{API_VERSION}</span>
          <span
            className={`chip ${online ? 'text-emerald-300' : 'text-amber-300'}`}
            title={online ? 'متصل — البيانات تُحدّث من الخدمة' : 'دون اتصال — الخطة تُحسب محليًا'}
          >
            {online ? 'متصل' : 'دون اتصال'}
          </span>
        </div>
      </div>
    </header>
  );
}
