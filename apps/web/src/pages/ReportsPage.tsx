import { useState } from 'react';
import {
  REPORT_SECTION_LABELS_AR,
  REPORT_SECTIONS,
  REPORT_STATUS_LABELS_AR,
  type ReportDto,
  type ReportsListResponse,
  type SubmitReportDto,
} from '@masar/shared';
import { masarApi } from '../lib/api';
import { readCache, writeCache } from '../lib/cache';
import { useAsync } from '../lib/hooks';
import { pushPending, pendingCount, syncPendingReports } from '../lib/offline-queue';
import { ErrorView, LoadingView } from '../components/StateViews';

/** بلاغات التصحيح — قائمة المنشور المعتمد + نموذج بلاغ بطابور مؤجل دون اتصال. */
export function ReportsPage(): JSX.Element {
  const [form, setForm] = useState<SubmitReportDto>({
    procedure: 'birth-registration',
    section: 'other',
    message: '',
    contact: '',
  });
  const [sent, setSent] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [queuedNote, setQueuedNote] = useState<string | null>(null);
  const [pendingNow, setPendingNow] = useState<number>(() => pendingCount());

  const { data, error, loading, reload } = useAsync<ReportsListResponse>(async () => {
    try {
      const response = await masarApi.listReports({ limit: 30 });
      writeCache('reports', response);
      return response;
    } catch {
      const cached = readCache<ReportsListResponse>('reports');
      if (cached) {
        return cached;
      }
      throw new Error('لا توجد نسخة مخزنة من البلاغات المنشورة.');
    }
  }, []);

  const submit = async (): Promise<void> => {
    setSendError(null);
    setSent(null);
    setQueuedNote(null);
    const dto: SubmitReportDto = {
      procedure: form.procedure,
      section: form.section,
      targetId: form.targetId?.trim() ? form.targetId.trim() : undefined,
      message: form.message.trim(),
      contact: form.contact?.trim() ? form.contact.trim() : undefined,
    };
    try {
      const report = await masarApi.submitReport(dto);
      setSent('وصل بلاغك وبانتظار المراجعة البشرية قبل النشر — شكرًا لك.');
      setForm((previous) => ({ ...previous, message: '', targetId: undefined }));
      reload();
      void report;
    } catch {
      // الشبكة أو الخادم غير متاح — يدخل الطابور المحلي ويُعاد الإرسال لاحقًا.
      pushPending(dto);
      setPendingNow(pendingCount());
      setQueuedNote('تعذر الوصول الآن — حُفظ بلاغك في جهازك وسيُرسل تلقائيًا عند عودة الاتصال.');
    }
  };

  const syncNow = async (): Promise<void> => {
    const result = await syncPendingReports();
    setPendingNow(result.remaining);
    if (result.synced > 0) {
      setSent(`أُعيد إرسال ${result.synced} بلاغ مؤجل من جهازك.`);
      reload();
    } else {
      setSendError('ما زال الاتصال غير متاح — البلاغات المؤجلة في جهازك بانتظار المحاولة القادمة.');
    }
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-xl font-bold">بلاغات تصحيح الدليل</h1>
        <p className="mt-1 text-sm leading-7 text-slate-400">
          المتطلبات تتغير بين الفروع والزمن، والكتالوج المرجعي لا يُعدَّل إلا بمراجعة بشرية.
          بلاغك يبقى بانتظار المراجعة ولا يُنشر تلقائيًا أبدًا.
        </p>
      </header>

      <section className="card">
        <h2 className="text-base font-bold">أرسل بلاغًا</h2>
        <div className="mt-3 space-y-3">
          <div>
            <label className="label-text" htmlFor="procedure">الإجراء</label>
            <select
              id="procedure"
              className="input-field"
              value={form.procedure}
              onChange={(event) => setForm({ ...form, procedure: event.target.value })}
            >
              <option value="birth-registration">قيد مولود جديد</option>
              <option value="national-id">بطاقة شخصية لأول مرة</option>
              <option value="passport-new">جواز سفر — إصدار جديد</option>
              <option value="passport-renewal">جواز سفر — تجديد</option>
              <option value="marriage-registration">قيد زواج</option>
              <option value="registry-correction">تصحيح بيانات السجل المدني</option>
              <option value="driving-license">رخصة قيادة جديدة</option>
            </select>
          </div>
          <div>
            <label className="label-text" htmlFor="section">ما الذي يتعلق به البلاغ؟</label>
            <select
              id="section"
              className="input-field"
              value={form.section}
              onChange={(event) => {
                const section = event.target.value as SubmitReportDto['section'];
                setForm({ ...form, section, targetId: section === 'other' ? undefined : form.targetId });
              }}
            >
              {REPORT_SECTIONS.map((section) => (
                <option key={section} value={section}>
                  {REPORT_SECTION_LABELS_AR[section]}
                </option>
              ))}
            </select>
          </div>
          {form.section !== 'other' ? (
            <div>
              <label className="label-text" htmlFor="target">معرف العنصر (اختياري)</label>
              <input
                id="target"
                className="input-field"
                placeholder="مثال: s_notice أو d_hospital_notice"
                value={form.targetId ?? ''}
                onChange={(event) => setForm({ ...form, targetId: event.target.value })}
              />
            </div>
          ) : null}
          <div>
            <label className="label-text" htmlFor="message">وصف البلاغ</label>
            <textarea
              id="message"
              className="input-field min-h-24"
              placeholder="ما الذي تغيّر أو ما الخطأ الذي رصدته؟ اذكر الفرع أو التنظيم إن أمكن."
              value={form.message}
              onChange={(event) => setForm({ ...form, message: event.target.value })}
            />
          </div>
          <div>
            <label className="label-text" htmlFor="contact">وسيلة تواصل (اختياري)</label>
            <input
              id="contact"
              className="input-field"
              placeholder="بريد أو معرف تواصل — لا يُنشر إلا بعد الاعتماد"
              value={form.contact ?? ''}
              onChange={(event) => setForm({ ...form, contact: event.target.value })}
            />
          </div>
          <button
            type="button"
            className="btn-primary"
            disabled={form.message.trim().length < 5}
            onClick={() => void submit()}
          >
            إرسال البلاغ
          </button>
          {sent ? <p className="text-xs text-emerald-300">{sent}</p> : null}
          {sendError ? <p className="text-xs text-red-300">{sendError}</p> : null}
          {queuedNote ? (
            <p className="rounded-lg border border-amber-400/30 bg-amber-400/10 p-2 text-xs text-amber-200">
              {queuedNote}
            </p>
          ) : null}
          {pendingNow > 0 ? (
            <div className="flex items-center justify-between rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2">
              <p className="text-xs text-amber-200">{pendingNow} بلاغ مؤجل في جهازك</p>
              <button type="button" className="btn-ghost" onClick={() => void syncNow()}>
                حاول الإرسال الآن
              </button>
            </div>
          ) : null}
        </div>
      </section>

      {loading ? <LoadingView /> : null}
      {error ? <ErrorView message={error} /> : null}
      {data ? (
        <section>
          <h2 className="mb-2 text-sm font-bold text-slate-300">
            المنشور بعد المراجعة ({data.total})
          </h2>
          {data.reports.length === 0 ? (
            <p className="card text-center text-sm text-slate-400">
              لا بلاغات منشورة بعد — كن أول من يساهم في دقة الدليل.
            </p>
          ) : (
            <ul className="space-y-3">
              {data.reports.map((report) => (
                <ReportCard key={report.id} report={report} />
              ))}
            </ul>
          )}
        </section>
      ) : null}
    </div>
  );
}

function ReportCard({ report }: { report: ReportDto }): JSX.Element {
  return (
    <li className="card">
      <div className="flex items-center justify-between gap-2">
        <span className="chip text-emerald-300">{REPORT_STATUS_LABELS_AR.approved}</span>
        <span className="chip">{REPORT_SECTION_LABELS_AR[report.section]}</span>
      </div>
      <p className="mt-2 text-sm leading-7 text-slate-200">{report.message}</p>
      <p className="mt-1.5 text-[11px] text-slate-500">
        الإجراء: {report.procedure}
        {report.targetId ? ` — العنصر: ${report.targetId}` : ''}
        {report.reviewNote ? ` — ملاحظة المراجع: ${report.reviewNote}` : ''}
      </p>
    </li>
  );
}
