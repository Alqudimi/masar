import { Link } from 'react-router-dom';
import { GUIDE_NOTE_AR, formatDocumentCountAr, formatStepCountAr, formatQuestionCountAr } from '@masar/shared';
import { readCache, writeCache } from '../lib/cache';
import { useAsync } from '../lib/hooks';
import { masarApi } from '../lib/api';
import { ErrorView, LoadingView } from '../components/StateViews';
import type { PulseResponse } from '@masar/shared';

/** لوحة البداية — نبض الدليل وكيف يعمل والتنويه الإرشادي المعتمد. */
export function Dashboard(): JSX.Element {
  const { data, error, loading } = useAsync<PulseResponse>(async () => {
    try {
      const pulse = await masarApi.pulse();
      writeCache('pulse', pulse);
      return pulse;
    } catch {
      const cached = readCache<PulseResponse>('pulse');
      if (cached) {
        return cached;
      }
      throw new Error('لا توجد نسخة مخزنة بعد — افتح الإجراءات للعمل دون اتصال.');
    }
  }, []);

  return (
    <div className="space-y-5">
      <section className="card border-amber-400/20 bg-gradient-to-l from-ink-800 to-ink-950">
        <h1 className="text-xl font-bold leading-8">
          تعرف خطوات معاملتك ومستنداتها قبل أن تقص الخط
        </h1>
        <p className="mt-2 text-sm leading-7 text-slate-300">
          اختر الإجراء، أجب عن أسئلة قصيرة، وستحصل على خطة شخصية: ما هو جاهز الآن،
          ما ينتظر خطوات سابقة، وما لا ينطبق عليك — مع قائمة مستندات مجمعة بلا تكرار.
          الخطة تُحسب في جهازك وتعمل دون اتصال.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/procedures" className="btn-primary">
            ابدأ من الإجراءات
          </Link>
          <Link to="/reports" className="btn-ghost self-center">
            بلّغ عن تصحيح
          </Link>
        </div>
      </section>

      <section className="warn-note">
        <p className="font-bold">تنويه مهم</p>
        <p className="mt-1 leading-6">{GUIDE_NOTE_AR}</p>
      </section>

      {loading ? <LoadingView label="جارٍ قراءة نبض الدليل…" /> : null}
      {error ? <ErrorView message={error} /> : null}
      {data ? (
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard value={String(data.procedures)} label="إجراء مرجعي" />
          <StatCard value={formatStepCountAr(data.steps)} label="خطوات موثقة" />
          <StatCard value={formatDocumentCountAr(data.documents)} label="مستند مرجعي" />
          <StatCard value={formatQuestionCountAr(data.questions)} label="سؤال تمهيدي" />
        </section>
      ) : null}

      <section className="card">
        <h2 className="text-base font-bold">كيف يعمل مسار؟</h2>
        <ol className="mt-3 space-y-3 text-sm leading-7 text-slate-300">
          <li className="flex gap-3">
            <StepNumber n={1} />
            <span>
              <span className="font-bold text-slate-100">اختر إجراءك</span> — من شهادة الميلاد إلى
              الجواز والرخصة، كل إجراء صفحة واحدة بكل خطواته.
            </span>
          </li>
          <li className="flex gap-3">
            <StepNumber n={2} />
            <span>
              <span className="font-bold text-slate-100">أجب عن الأسئلة التمهيدية</span> — عمرك،
              ما لديك وما ليس لديك؛ كل إجابة تشتق خطوات أو تلغيها من خطتك.
            </span>
          </li>
          <li className="flex gap-3">
            <StepNumber n={3} />
            <span>
              <span className="font-bold text-slate-100">تابع خطتك</span> — علّم كل خطوة تكملها،
              انسخ قائمة مستنداتك، واطبع الخطة وتصوّرها قبل زيارة الفرع.
            </span>
          </li>
        </ol>
      </section>

      <section className="card">
        <h2 className="text-base font-bold">ليست قائمة عامة — خطة تختلف من شخص لآخر</h2>
        <p className="mt-2 text-sm leading-7 text-slate-300">
          قيد المولود بعد سنة يضيف خطوات لا يحتاجها المولود حديثًا؛ جواز فاقد يمر ببلاغ
          فقدان لا يمر به الجواز المنتهي؛ تصحيح بيانات جوهري يبدأ من المحكمة لا من الفرع.
          مسار يحول هذه الفروق إلى خطة صريحة بحالات واضحة، بدل فقرات نصية طويلة قد تجهل حالتك.
        </p>
      </section>
    </div>
  );
}

function StatCard({ value, label }: { value: string; label: string }): JSX.Element {
  return (
    <div className="card text-center">
      <p className="text-2xl font-bold text-amber-300">{value}</p>
      <p className="mt-1 text-[11px] text-slate-400">{label}</p>
    </div>
  );
}

function StepNumber({ n }: { n: number }): JSX.Element {
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-amber-400/15 text-xs font-bold text-amber-300">
      {n}
    </span>
  );
}
