import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { BottomNav } from './components/BottomNav';
import { Header } from './components/Header';
import { AboutPage } from './pages/AboutPage';
import { Dashboard } from './pages/Dashboard';
import { ProcedurePage } from './pages/ProcedurePage';
import { ProceduresPage } from './pages/ProceduresPage';
import { ReportsPage } from './pages/ReportsPage';

/** هيكل التطبيق — صفحات عربية RTL مع تنقل سفلي للجوال. */
export function App(): JSX.Element {
  return (
    <BrowserRouter>
      <Header />
      <main className="mx-auto max-w-3xl px-4 pb-28 pt-6">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/procedures" element={<ProceduresPage />} />
          <Route path="/procedures/:slug" element={<ProcedurePage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route
            path="*"
            element={
              <div className="card mt-10 text-center">
                <p className="text-lg font-bold">الصفحة غير موجودة</p>
                <p className="mt-2 text-sm text-slate-400">
                  عُد إلى <Link className="text-amber-300" to="/">الصفحة الرئيسية</Link>.
                </p>
              </div>
            }
          />
        </Routes>
      </main>
      <BottomNav />
    </BrowserRouter>
  );
}
