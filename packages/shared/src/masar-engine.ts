/**
 * محرك مسار النقي — يُشغَّل كما هو على الخادم وفي المتصفح وفي الاختبارات.
 * يدخل: كتالوج إجراء + إجابات الأسئلة التمهيدية + الخطوات المكتملة.
 * يخرج: خطة مسار محسوبة بحالات صريحة لكل خطوة ومستندات مجمعة بلا تكرار.
 *
 * قواعد الحل الثابتة:
 * 1. الخطوة الموجودة في بوابة شرطية تُطبق فقط إذا كانت إجابة سؤالها ضمن oneOf.
 * 2. السؤال بلا إجابة يجعل خطته «بحاجة إلى إجابة» — لا خمسة ولا افتراضات.
 * 3. الشرط السابق (requires) يُعد مُستوفى إذا اكتملت الخطوة المطلوبة،
 *    أو إذا استُبعدت بعدم انطباقها على المستخدم (بوابة لم تتحقق).
 * 4. السؤال بلا إجابة يجعل المتطلبات غير مستوفاة (لا يمكن التقدم على فرضية).
 */
import type {
  CatalogIssue,
  Doc,
  PathPlan,
  PlanStep,
  Procedure,
  Question,
  Step,
} from './schemas';

/** خطأ التحقق المحلي — تحوله طبقات العرض إلى استجابة 400 مع التفاصيل. */
export class EngineValidationError extends Error {
  constructor(
    message: string,
    readonly details: readonly string[],
  ) {
    super(message);
    this.name = 'EngineValidationError';
  }
}

function issue(
  issues: CatalogIssue[],
  procedure: string,
  severity: CatalogIssue['severity'],
  message: string,
): void {
  issues.push({ procedure, severity, message });
}

/** تحقق كامل من الكتالوج: تكرارات، مراجع مفقودة، أنواع بوابات، دورات في requires. */
export function validateCatalog(procedures: readonly Procedure[]): CatalogIssue[] {
  const issues: CatalogIssue[] = [];
  const seenProcedureIds = new Set<string>();

  for (const procedure of procedures) {
    const pid = procedure.id;

    if (seenProcedureIds.has(pid)) {
      issue(issues, pid, 'error', `معرف الإجراء مكرر: ${pid}`);
    }
    seenProcedureIds.add(pid);

    if (procedure.steps.length === 0) {
      issue(issues, pid, 'error', 'الإجراء بلا خطوات');
    }
    if (procedure.documents.length === 0 && procedure.steps.some((s) => s.documents.length > 0)) {
      issue(issues, pid, 'error', 'خطوات تشير إلى مستندات لكن مكتبة المستندات فارغة');
    }

    const seenQuestionIds = new Set<string>();
    for (const question of procedure.questions) {
      if (seenQuestionIds.has(question.id)) {
        issue(issues, pid, 'error', `معرف سؤال مكرر: ${question.id}`);
      }
      seenQuestionIds.add(question.id);

      if (question.type === 'boolean' && question.options.length > 0) {
        issue(issues, pid, 'error', `السؤال الثنائي ${question.id} لا يفترض أن يحمل خيارات`);
      }
      if (question.type === 'choice' && question.options.length < 2) {
        issue(issues, pid, 'error', `السؤال الاختياري ${question.id} يحتاج خيارين على الأقل`);
      }
      const seenOptionIds = new Set<string>();
      for (const option of question.options) {
        if (seenOptionIds.has(option.id)) {
          issue(issues, pid, 'error', `خيار مكرر ${option.id} في السؤال ${question.id}`);
        }
        seenOptionIds.add(option.id);
      }
    }

    const seenDocIds = new Set<string>();
    for (const doc of procedure.documents) {
      if (seenDocIds.has(doc.id)) {
        issue(issues, pid, 'error', `معرف مستند مكرر: ${doc.id}`);
      }
      seenDocIds.add(doc.id);
    }

    const seenStepIds = new Set<string>();
    for (const step of procedure.steps) {
      if (seenStepIds.has(step.id)) {
        issue(issues, pid, 'error', `معرف خطوة مكرر: ${step.id}`);
      }
      seenStepIds.add(step.id);
    }

    for (const step of procedure.steps) {
      for (const docId of step.documents) {
        if (!seenDocIds.has(docId)) {
          issue(issues, pid, 'error', `الخطوة ${step.id} تشير إلى مستند غير معرف: ${docId}`);
        }
      }
      for (const requiresId of step.requires) {
        if (!seenStepIds.has(requiresId)) {
          issue(issues, pid, 'error', `الخطوة ${step.id} تشير إلى خطوة غير معرفة: ${requiresId}`);
        }
      }
      if (step.requires.includes(step.id)) {
        issue(issues, pid, 'error', `الخطوة ${step.id} تشترط نفسها`);
      }
      const gate = step.gate;
      if (gate) {
        const question = procedure.questions.find((q) => q.id === gate.questionId);
        if (!question) {
          issue(issues, pid, 'error', `بوابة الخطوة ${step.id} تشير إلى سؤال غير معرف: ${gate.questionId}`);
        } else {
          for (const value of gate.oneOf) {
            if (question.type === 'boolean' && typeof value !== 'boolean') {
              issue(
                issues,
                pid,
                'error',
                `بوابة الخطوة ${step.id} تمرر قيمة نصية لسؤال ثنائي: ${gate.questionId}`,
              );
            }
            if (
              question.type === 'choice' &&
              (typeof value !== 'string' || !question.options.some((o) => o.id === value))
            ) {
              issue(
                issues,
                pid,
                'error',
                `بوابة الخطوة ${step.id} تمرر قيمة ليست من خيارات السؤال: ${gate.questionId}`,
              );
            }
          }
        }
      }
    }

    // كشف الدورات: خطوات تشترط بعضها بشكل دائري تُعطّل الخطة كاملة.
    const state = new Map<string, 'visiting' | 'done'>();
    const visit = (stepId: string, path: string[]): void => {
      const current = state.get(stepId);
      if (current === 'done') {
        return;
      }
      if (current === 'visiting') {
        issue(issues, pid, 'error', `دورة في المتطلبات تمر بالخطوة ${stepId}: ${path.join(' → ')}`);
        return;
      }
      state.set(stepId, 'visiting');
      const step = procedure.steps.find((s) => s.id === stepId);
      for (const requiresId of step?.requires ?? []) {
        visit(requiresId, [...path, stepId]);
      }
      state.set(stepId, 'done');
    };
    for (const step of procedure.steps) {
      visit(step.id, []);
    }
  }

  return issues;
}

/** تحقق إجابات المستخدم: مفاتيح وأنواع وقيم صحيحة فقط. */
export function validateAnswers(
  procedure: Procedure,
  answers: Readonly<Record<string, boolean | string>>,
): void {
  const errors: string[] = [];
  const questionsById = new Map<string, Question>(procedure.questions.map((q) => [q.id, q]));

  for (const [questionId, value] of Object.entries(answers)) {
    const question = questionsById.get(questionId);
    if (!question) {
      errors.push(`إجابة لسؤال غير موجود في هذا الإجراء: ${questionId}`);
      continue;
    }
    if (question.type === 'boolean' && typeof value !== 'boolean') {
      errors.push(`السؤال ${questionId} ثنائي وقيمته يجب أن تكون نعم/لا`);
      continue;
    }
    if (question.type === 'choice') {
      if (typeof value !== 'string') {
        errors.push(`السؤال ${questionId} اختياري وقيمته يجب أن تكون معرف خيار`);
        continue;
      }
      if (!question.options.some((option) => option.id === value)) {
        errors.push(`القيمة ${value} ليست خيارًا معرفًا للسؤال ${questionId}`);
      }
    }
  }

  if (errors.length > 0) {
    throw new EngineValidationError('إجابات الأسئلة التمهيدية غير صالحة', errors);
  }
}

function docsForSteps(procedure: Procedure, steps: readonly Step[]): Doc[] {
  const docsById = new Map<string, Doc>(procedure.documents.map((d) => [d.id, d]));
  const ordered: Doc[] = [];
  const seen = new Set<string>();
  for (const step of steps) {
    for (const docId of step.documents) {
      if (seen.has(docId)) {
        continue;
      }
      const doc = docsById.get(docId);
      if (!doc) {
        // الكتالوج يتحقق مسبقًا؛ هذا حاجز دفاعي يمنع خطأ كتالوجًا من أن يكسر الخطة.
        throw new EngineValidationError(`مستند غير معرف في الكتالوج: ${docId}`, [docId]);
      }
      seen.add(docId);
      ordered.push(doc);
    }
  }
  return ordered;
}

/** حساب الخطة الكاملة — الدالة الوحيدة التي تحول الإجابات إلى مسار شخصي. */
export function resolveProcedure(
  procedure: Procedure,
  answers: Readonly<Record<string, boolean | string>>,
  completedStepIds: readonly string[],
): PathPlan {
  validateAnswers(procedure, answers);

  const errors: string[] = [];
  const stepsById = new Map<string, Step>(procedure.steps.map((s) => [s.id, s]));
  for (const stepId of completedStepIds) {
    if (!stepsById.has(stepId)) {
      errors.push(`خطوة مكتملة غير معروفة في هذا الإجراء: ${stepId}`);
    }
  }
  if (errors.length > 0) {
    throw new EngineValidationError('الخطوات المكتملة غير صالحة', errors);
  }

  const completed = new Set<string>(completedStepIds);
  const plans: PlanStep[] = [];
  const applicableIds = new Set<string>();

  // المرحلة الأولى: تصنيف الانطباق (بوابات) دون النظر إلى المتطلبات.
  const gateDecision = new Map<string, { applies: boolean; questionId?: string }>();
  for (const step of procedure.steps) {
    const gate = step.gate;
    if (!gate) {
      gateDecision.set(step.id, { applies: true });
      applicableIds.add(step.id);
      continue;
    }
    const answer = answers[gate.questionId];
    if (answer === undefined) {
      gateDecision.set(step.id, { applies: false, questionId: gate.questionId });
      continue;
    }
    if (!gate.oneOf.includes(answer)) {
      gateDecision.set(step.id, { applies: false });
      continue;
    }
    gateDecision.set(step.id, { applies: true });
    applicableIds.add(step.id);
  }

  // المتطلب مُستوفى إذا اكتمل أو استُبعد بعدم الانطباق (لا إذا كان بحاجة إجابة).
  const requirementSatisfied = (requiresId: string): boolean => {
    const decision = gateDecision.get(requiresId);
    if (decision && !decision.applies) {
      return decision.questionId === undefined;
    }
    return completed.has(requiresId);
  };

  for (const step of procedure.steps) {
    const decision = gateDecision.get(step.id);
    const gate = step.gate;

    if (gate && decision && !decision.applies && decision.questionId !== undefined) {
      plans.push({ step, status: 'undetermined', missingRequires: [], gateQuestionId: decision.questionId });
      continue;
    }
    if (gate && decision && !decision.applies) {
      plans.push({ step, status: 'skipped', missingRequires: [] });
      continue;
    }
    if (completed.has(step.id)) {
      plans.push({ step, status: 'done', missingRequires: [] });
      continue;
    }
    const missingRequires = step.requires
      .filter((requiresId) => !requirementSatisfied(requiresId))
      .map((requiresId) => {
        const required = stepsById.get(requiresId);
        return { id: requiresId, title: required?.title ?? requiresId };
      });
    plans.push({
      step,
      status: missingRequires.length === 0 ? 'ready' : 'pending',
      missingRequires,
    });
  }

  const documentsNow = docsForSteps(
    procedure,
    plans.filter((plan) => plan.status === 'ready').map((plan) => plan.step),
  );
  const documentsAll = docsForSteps(
    procedure,
    plans
      .filter((plan) => plan.status === 'done' || plan.status === 'ready' || plan.status === 'pending')
      .map((plan) => plan.step),
  );

  const applicable = applicableIds.size;
  const doneCount = plans.filter((plan) => plan.status === 'done').length;
  const percent = applicable > 0 ? Math.round((doneCount / applicable) * 100) : 0;

  return {
    procedure: {
      id: procedure.id,
      title: procedure.title,
      authority: procedure.authority,
      summary: procedure.summary,
    },
    steps: plans,
    documentsNow,
    documentsAll,
    progress: { applicable, completed: doneCount, percent },
    remainingCount: applicable - doneCount,
  };
}

/** عدد الأسئلة التي ما زالت بلا إجابة من بين الأسئلة المؤثرة على الخطط. */
export function unansweredQuestionIds(
  procedure: Procedure,
  answers: Readonly<Record<string, boolean | string>>,
): readonly string[] {
  const gatedQuestionIds = new Set<string>();
  for (const step of procedure.steps) {
    if (step.gate) {
      gatedQuestionIds.add(step.gate.questionId);
    }
  }
  return [...gatedQuestionIds].filter((questionId) => answers[questionId] === undefined);
}
