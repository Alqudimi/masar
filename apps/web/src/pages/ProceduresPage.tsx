import { Link } from 'react-router-dom';
import type { ProceduresListResponse } from '@masar/shared';
import { readCache, writeCache } from '../lib/cache';
import { useAsync } from '../lib/hooks';
import { masarApi } from '../lib/api';
import { ErrorView, LoadingView } from '../components/StateViews';
import { PROCEDURES } from '@masar/shared';

/** قائمة الإجراءات المرجعية — من الكتالوج المخزن أو المرجعي المحلي دون اتصال. */
export function ProceduresPage(): JSX.Element {
  const { data, error, loading } = useAsync<ProceduresListResponse>(async () => {
    try {
      const response = await masarApi.procedures();
      writeCache('procedures', response);
      return response;
    } catch {
      const cached = readCache<ProceduresListResponse>('procedures');
      if (cached) {
        return cached;
      }
      // كتالوج مرجعي محلي بالشيفرة — الخطة تعمل حتى بلا شبكة وبلا خادم.
      return {
        procedures: PROCEDURES.map((procedure) => ({
          id: procedure.id,
          title: procedure.title,
          authority: procedure.authority,
          summary: procedure.summary,
          audience: procedure.audience,
          stepsCount: procedure.steps.length,
          questionsCount: procedure.questions.length,
        })),
        total: PROCEDURES.length,
      };
    }
  }, []);

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-xl font-bold">الإجراءات المرجعية</h1>
        <p className="mt-1 text-sm text-slate-400">
          اختر إجراءك لتفتح خطته الشخصية — الأسئلة القصيرة أولًا ثم الخطوات والمستندات.
        </p>
      </header>

      {loading ? <LoadingView /> : null}
      {error ? <ErrorView message={error} hint="ستعمل القائمة من النسخة المحلية إن توافرت." /> : null}
      {data ? (
        <ul className="space-y-3">
          {data.procedures.map((procedure) => (
            <li key={procedure.id}>
              <Link
                to={`/procedures/${procedure.id}`}
                className="card block transition-colors hover:border-amber-400/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold leading-6">{procedure.title}</p>
                    <p className="mt-1 text-xs leading-6 text-slate-400">{procedure.summary}</p>
                  </div>
                  <span className="chip shrink-0 text-amber-200">{procedure.stepsCount} خطوات</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="chip">الجهة: {procedure.authority}</span>
                  <span className="chip">{procedure.questionsCount} أسئلة تمهيدية</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
