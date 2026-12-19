import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  formatPercentAr,
  formatDocumentCountAr,
  type AnswerValue,
  type PlanStep,
  type Procedure,
  type ProcedureDetailResponse,
  type Question,
} from '@masar/shared';
import { resolveProcedure, STEP_STATUS_LABELS_AR } from '@masar/shared';
import { PROCEDURES } from '@masar/shared';
import { masarApi } from '../lib/api';
import { clearLocalState, readCache, readLocalState, writeCache, writeLocalState } from '../lib/cache';
import { useAsync } from '../lib/hooks';
import { ErrorView, LoadingView } from '../components/StateViews';

/** الخطة الشخصية — قلب مسار: أسئلة تمهيدية ثم خطة محسوبة في الجهاز. */
export function ProcedurePage(): JSX.Element {
  const { slug = '' } = useParams();
  const answersKey = `answers:${slug}`;
  const completedKey = `completed:${slug}`;

  const [answers, setAnswers] = useState<Record<string, AnswerValue>>(() =>
    readLocalState(answersKey, {}),
  );
  const [completed, setCompleted] = useState<readonly string[]>(() =>
    readLocalState(completedKey, []),
  );

  const { data, error, loading } = useAsync<ProcedureDetailResponse>(async () => {
    try {
      const detail = await masarApi.procedure(slug);
      writeCache(`procedure:${slug}`, detail);
      return detail;
    } catch {
      const cached = readCache<ProcedureDetailResponse>(`procedure:${slug}`);
      if (cached) {
        return cached;
      }
      // كتالوج مرجعي محلي — الخطة تعمل بلا شبكة وبلا خادم من أول يوم.
      const local = PROCEDURES.find((procedure) => procedure.id === slug);
      if (!local) {
        throw new Error('الإجراء غير موجود في الكتالوج المحلي أو الخدمة');
      }
      return { procedure: local, guideNote: local.guideNote };
    }
  }, [slug]);

  const procedure: Procedure | null = data?.procedure ?? null;
  const plan = useMemo(() => {
    if (!procedure) {
      return null;
    }
    return resolveProcedure(procedure, answers, completed);
  }, [procedure, answers, completed]);

  const docsById = useMemo(() => {
    const map = new Map<string, { label: string; note?: string }>();
    for (const doc of procedure?.documents ?? []) {
      map.set(doc.id, { label: doc.label, note: doc.note });
    }
    return map;
  }, [procedure]);

  if (loading) {
    return <LoadingView label="جارٍ تحميل الإجراء…" />;
  }
  if (error || !procedure || !plan) {
    return (
      <ErrorView
        message={error ?? 'تعذر تحميل الإجراء'}
        hint="تأكد من الرابط ثم أعد المحاولة — أو افتح القائمة واختر إجراءً آخر."
      />
    );
  }

  const setAnswer = (questionId: string, value: AnswerValue | null): void => {
    setAnswers((previous) => {
      const next = { ...previous };
      if (value === null) {
        delete next[questionId];
      } else {
        next[questionId] = value;
      }
      writeLocalState(answersKey, next);
      return next;
    });
  };

  const toggleCompleted = (stepId: string): void => {
    setCompleted((previous) => {
      const next = previous.includes(stepId)
        ? previous.filter((id) => id !== stepId)
        : [...previous, stepId];
      writeLocalState(completedKey, next);
      return next;
    });
  };

  const resetPlan = (): void => {
    clearLocalState(answersKey);
    clearLocalState(completedKey);
    setAnswers({});
    setCompleted([]);
  };

  const byStatus = (status: PlanStep['status']): readonly PlanStep[] =>
    plan.steps.filter((planStep) => planStep.status === status);

  const ready = byStatus('ready');
  const pending = byStatus('pending');
  const done = byStatus('done');
  const undetermined = byStatus('undetermined');
  const skipped = byStatus('skipped');

  return (
    <div className="space-y-5">
      <header>
        <Link to="/procedures" className="text-xs text-amber-300 hover:underline">
          ← كل الإجراءات
        </Link>
        <h1 className="mt-2 text-xl font-bold leading-8">{procedure.title}</h1>
        <div className="mt-2 flex flex-wrap gap-2">
          <span className="chip">الجهة: {procedure.authority}</span>
          <span className="chip">{procedure.audience}</span>
        </div>
      </header>

      <section className="warn-note">
        <p className="leading-6">{data?.guideNote ?? procedure.guideNote}</p>
      </section>

      <section className="card">
        <h2 className="text-base font-bold">أسئلة تمهيدية — تُشكّل خطتك</h2>
        <div className="mt-3 space-y-4">
          {procedure.questions.map((question) => (
            <QuestionRow
              key={question.id}
              question={question}
              answer={answers[question.id] ?? null}
              onAnswer={(value) => setAnswer(question.id, value)}
            />
          ))}
        </div>
      </section>

      <section className="card">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">خطتك الشخصية</h2>
          <span className="text-sm font-bold text-amber-300">
            {formatPercentAr(plan.progress.percent)}
          </span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-amber-400 transition-all"
            style={{ width: `${plan.progress.percent}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-slate-400">
          أكملت {done.length} من {plan.progress.applicable} خطوات تنطبق عليك —
          {' '}{plan.remainingCount} متبقية.
        </p>
        <div className="mt-3 flex gap-2">
          <button type="button" className="btn-ghost" onClick={() => window.print()}>
            اطبع الخطة
          </button>
          <button type="button" className="btn-ghost" onClick={resetPlan}>
            تصفير الخطة
          </button>
        </div>
      </section>

      {undetermined.length > 0 ? (
        <PlanSection title="بحاجة إلى إجابة" tone="undetermined">
          {undetermined.map((planStep) => (
            <PlanCard key={planStep.step.id} planStep={planStep} docsById={docsById}>
              <p className="mt-2 text-xs text-amber-200">
                أجب عن السؤال أعلاه ليعرف مسار هل تنطبق هذه الخطوة عليك.
              </p>
            </PlanCard>
          ))}
        </PlanSection>
      ) : null}

      {ready.length > 0 ? (
        <PlanSection title={`جاهزة الآن (${ready.length})`} tone="ready">
          {ready.map((planStep) => (
            <PlanCard key={planStep.step.id} planStep={planStep} docsById={docsById}>
              <div className="mt-3">
                <button
                  type="button"
                  className="btn-primary text-xs"
                  onClick={() => toggleCompleted(planStep.step.id)}
                >
                  أكملت هذه الخطوة
                </button>
              </div>
            </PlanCard>
          ))}
        </PlanSection>
      ) : null}

      {pending.length > 0 ? (
        <PlanSection title={`تنتظر خطوات سابقة (${pending.length})`} tone="pending">
          {pending.map((planStep) => (
            <PlanCard key={planStep.step.id} planStep={planStep} docsById={docsById}>
              {planStep.missingRequires.length > 0 ? (
                <p className="mt-2 text-xs text-slate-400">
                  تشترط: {planStep.missingRequires.map((missing) => missing.title).join('، ')}
                </p>
              ) : null}
            </PlanCard>
          ))}
        </PlanSection>
      ) : null}

      {done.length > 0 ? (
        <PlanSection title={`مكتملة (${done.length})`} tone="done">
          {done.map((planStep) => (
            <div
              key={planStep.step.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-3 py-2"
            >
              <p className="text-xs text-emerald-200">✓ {planStep.step.title}</p>
              <button
                type="button"
                className="btn-ghost shrink-0"
                onClick={() => toggleCompleted(planStep.step.id)}
              >
                تراجع
              </button>
            </div>
          ))}
        </PlanSection>
      ) : null}

      {skipped.length > 0 ? (
        <PlanSection title={`لا تنطبق عليك (${skipped.length})`} tone="skipped">
          {skipped.map((planStep) => (
            <div
              key={planStep.step.id}
              className="rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2"
            >
              <p className="text-xs text-slate-500">{planStep.step.title}</p>
            </div>
          ))}
        </PlanSection>
      ) : null}

      <section className="card">
        <h2 className="text-base font-bold">مستندات خطواتك الجاهزة الآن</h2>
        {plan.documentsNow.length === 0 ? (
          <p className="mt-2 text-sm text-slate-400">لا توجد مستندات مطلوبة في هذه المرحلة.</p>
        ) : (
          <DocList
            docs={plan.documentsNow}
            note={`${formatDocumentCountAr(plan.documentsNow.length)} — جهّزها قبل زيارة الفرع`}
          />
        )}
        {plan.documentsAll.length > 0 ? (
          <details className="mt-4">
            <summary className="cursor-pointer text-xs font-bold text-amber-300">
              كل مستندات الإجراء المنطبقة عليك ({plan.documentsAll.length})
            </summary>
            <div className="mt-3">
              <DocList
                docs={plan.documentsAll}
                note="القائمة الكاملة مجمعة بلا تكرار من كل الخطوات المنطبقة عليك"
              />
            </div>
          </details>
        ) : null}
      </section>
    </div>
  );
}

function QuestionRow({
  question,
  answer,
  onAnswer,
}: {
  question: Question;
  answer: AnswerValue | null;
  onAnswer: (value: AnswerValue | null) => void;
}): JSX.Element {
  return (
    <div>
      <p className="text-sm font-bold leading-6">{question.label}</p>
      {question.help ? <p className="mt-0.5 text-xs text-slate-500">{question.help}</p> : null}
      <div className="mt-2 flex flex-wrap gap-2">
        {question.type === 'boolean' ? (
          <>
            <AnswerButton
              label="نعم"
              active={answer === true}
              onClick={() => onAnswer(answer === true ? null : true)}
            />
            <AnswerButton
              label="لا"
              active={answer === false}
              onClick={() => onAnswer(answer === false ? null : false)}
            />
          </>
        ) : (
          question.options.map((option) => (
            <AnswerButton
              key={option.id}
              label={option.label}
              title={option.note}
              active={answer === option.id}
              onClick={() => onAnswer(answer === option.id ? null : option.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}

function AnswerButton({
  label,
  active,
  onClick,
  title,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  title?: string;
}): JSX.Element {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`rounded-xl border px-4 py-2 text-xs font-bold transition-colors ${
        active
          ? 'border-amber-400 bg-amber-400/15 text-amber-200'
          : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
      }`}
    >
      {label}
    </button>
  );
}

function PlanSection({
  title,
  tone,
  children,
}: {
  title: string;
  tone: 'ready' | 'pending' | 'done' | 'skipped' | 'undetermined';
  children: React.ReactNode;
}): JSX.Element {
  const toneClass: Record<PlanStep['status'], string> = {
    ready: 'text-amber-300',
    pending: 'text-slate-300',
    done: 'text-emerald-300',
    skipped: 'text-slate-500',
    undetermined: 'text-amber-200',
  };
  return (
    <section>
      <h2 className={`mb-2 text-sm font-bold ${toneClass[tone]}`}>{title}</h2>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function PlanCard({
  planStep,
  docsById,
  children,
}: {
  planStep: PlanStep;
  docsById: Map<string, { label: string; note?: string }>;
  children?: React.ReactNode;
}): JSX.Element {
  const { step } = planStep;
  const stepDocs = step.documents.map((docId) => docsById.get(docId)).filter(isDocInfo);
  return (
    <article className="card">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-bold leading-6">{step.title}</h3>
        <span className="chip shrink-0 text-slate-400">{STEP_STATUS_LABELS_AR[planStep.status]}</span>
      </div>
      <p className="mt-1.5 text-xs leading-6 text-slate-300">{step.description}</p>
      {step.where ? (
        <p className="mt-1.5 text-[11px] text-slate-400">المكان: {step.where}</p>
      ) : null}
      {step.note ? <p className="mt-1.5 text-[11px] text-amber-200/80">ملاحظة: {step.note}</p> : null}
      {stepDocs.length > 0 ? (
        <ul className="mt-2 space-y-1">
          {stepDocs.map((doc) => (
            <li key={doc.label} className="text-[11px] leading-5 text-slate-300">
              <span className="text-amber-300">▪</span> {doc.label}
              {doc.note ? <span className="text-slate-500"> — {doc.note}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
      {children}
    </article>
  );
}

function DocList({ docs, note }: { docs: readonly { label: string; note?: string; issuedBy?: string }[]; note: string }): JSX.Element {
  return (
    <div>
      <p className="mt-1 text-[11px] text-slate-500">{note}</p>
      <ul className="mt-2 space-y-2">
        {docs.map((doc) => (
          <li key={doc.label} className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
            <p className="text-xs font-bold text-slate-200">{doc.label}</p>
            {doc.issuedBy ? (
              <p className="mt-0.5 text-[11px] text-slate-400">تُصدره: {doc.issuedBy}</p>
            ) : null}
            {doc.note ? <p className="mt-0.5 text-[11px] text-slate-500">{doc.note}</p> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function isDocInfo(value: { label: string; note?: string } | undefined): value is { label: string; note?: string } {
  return value !== undefined;
}
