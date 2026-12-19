/**
 * عقود Zod المشتركة — المصدر الوحيد للحقيقة للـ API والواجهة والاختبارات.
 * كل استجابة وكل طلب يمر من هنا؛ لا تشكيلات مكررة في أي مكان آخر.
 */
import { z } from 'zod';

// ============================================================
// كتالوج الإجراءات
// ============================================================

/** سؤال تمهيدي — إجابته تغيّر شكل الخطة (يشتق خطوات أو يلغيها). */
export const QuestionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  type: z.enum(['boolean', 'choice']),
  /** خيارات السؤال الاختياري فقط — يجب أن تكون فارغة للسؤال الثنائي. */
  options: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        note: z.string().optional(),
      }),
    )
    .default([]),
  /** شرح مساعد يظهر تحت السؤال في الواجهة. */
  help: z.string().optional(),
});
export type Question = z.infer<typeof QuestionSchema>;
export type QuestionOption = Question['options'][number];

/** مستند مطلوب — تعريف واحد يُشارك بين عدة خطوات ثم يُجمَّع بلا تكرار. */
export const DocSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  note: z.string().optional(),
  /** الجهة التي تصدر المستند. */
  issuedBy: z.string().optional(),
});
export type Doc = z.infer<typeof DocSchema>;

/** بوابة شرطية: الخطوة تُطبق فقط إن كانت إجابة السؤال ضمن القيم المسموحة. */
export const StepGateSchema = z.object({
  questionId: z.string().min(1),
  oneOf: z.array(z.union([z.boolean(), z.string()])).min(1),
});
export type StepGate = z.infer<typeof StepGateSchema>;

/** خطوة في الإجراء — الوحدة الأساسية التي تُبنى منها الخطة. */
export const StepSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1),
  /** مكان تنفيذ الخطوة (فرع/جهة). */
  where: z.string().optional(),
  gate: StepGateSchema.optional(),
  /** خطوات يجب اكتمالها (أو استبعادها بعدم الانطباق) قبل هذه الخطوة. */
  requires: z.array(z.string()).default([]),
  /** معرفات المستندات المطلوبة لهذه الخطوة من مكتبة المستندات في الإجراء. */
  documents: z.array(z.string()).default([]),
  note: z.string().optional(),
});
export type Step = z.infer<typeof StepSchema>;

/** الإجراء المدني الكامل — أسئلة تمهيدية + مكتبة مستندات + خطوات مرتبطة. */
export const ProcedureSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  /** الجهة الرسمية المسؤولة عن الإجراء. */
  authority: z.string().min(1),
  summary: z.string().min(1),
  /** من يحتاج هذا الإجراء. */
  audience: z.string().min(1),
  guideNote: z.string().min(1),
  documents: z.array(DocSchema),
  questions: z.array(QuestionSchema),
  steps: z.array(StepSchema),
});
export type Procedure = z.infer<typeof ProcedureSchema>;

// ============================================================
// طلب حل المسار (من الواجهة أو أي مستهلك للـ API)
// ============================================================

/** قيمة إجابة مسموحة: ثنائية (نعم/لا) أو معرف خيار للسؤال الاختياري. */
export const AnswerValueSchema = z.union([z.boolean(), z.string()]);
export type AnswerValue = z.infer<typeof AnswerValueSchema>;

export const ResolveRequestSchema = z.object({
  procedure: z.string().min(1),
  /** إجابات الأسئلة التمهيدية — المفقود يعني «لم يُحدَّد بعد». */
  answers: z.record(AnswerValueSchema).default({}),
  /** الخطوات التي أكملها المستخدم — معرفات خطوات حقيقية. */
  completed: z.array(z.string()).default([]),
});
export type ResolveRequest = z.infer<typeof ResolveRequestSchema>;

// ============================================================
// خطة المسار المحسوبة
// ============================================================

export const StepStatusSchema = z.enum(['done', 'ready', 'pending', 'skipped', 'undetermined']);
export type StepStatusOut = z.infer<typeof StepStatusSchema>;

export const MissingRequirementSchema = z.object({
  id: z.string(),
  title: z.string(),
});
export type MissingRequirement = z.infer<typeof MissingRequirementSchema>;

export const PlanStepSchema = z.object({
  step: StepSchema,
  status: StepStatusSchema,
  /** الخطوات السابقة غير المكتملة التي تحجب هذه الخطوة (لحالة pending). */
  missingRequires: z.array(MissingRequirementSchema).default([]),
  /** السؤال الذي لم تُحدَّد إجابته بعد (لحالة undetermined). */
  gateQuestionId: z.string().optional(),
});
export type PlanStep = z.infer<typeof PlanStepSchema>;

export const PlanProgressSchema = z.object({
  /** الخطوات المنطبقة على المستخدم (مكتملة + جاهزة + منتظرة). */
  applicable: z.number().int().nonnegative(),
  completed: z.number().int().nonnegative(),
  percent: z.number().min(0).max(100),
});
export type PlanProgress = z.infer<typeof PlanProgressSchema>;

export const PathPlanSchema = z.object({
  procedure: z.object({
    id: z.string(),
    title: z.string(),
    authority: z.string(),
    summary: z.string(),
  }),
  /** كل خطوات الإجراء بحالتها المحسوبة — الواجهة تفصلها بالحالة. */
  steps: z.array(PlanStepSchema),
  /** مستندات الخطوات الجاهزة الآن فقط. */
  documentsNow: z.array(DocSchema),
  /** مستندات كل الخطوات المنطبقة مجمعة بلا تكرار. */
  documentsAll: z.array(DocSchema),
  progress: PlanProgressSchema,
  /** عدد الخطوات المنطبقة التي لم تُكمل بعد. */
  remainingCount: z.number().int().nonnegative(),
});
export type PathPlan = z.infer<typeof PathPlanSchema>;

// ============================================================
// استجابات الـ API
// ============================================================

export const HealthResponseSchema = z.object({
  status: z.literal('ok'),
  version: z.string(),
  uptimeSeconds: z.number().int().nonnegative(),
});
export type HealthResponse = z.infer<typeof HealthResponseSchema>;

export const ProcedureSummarySchema = z.object({
  id: z.string(),
  title: z.string(),
  authority: z.string(),
  summary: z.string(),
  audience: z.string(),
  stepsCount: z.number().int().nonnegative(),
  questionsCount: z.number().int().nonnegative(),
});
export type ProcedureSummary = z.infer<typeof ProcedureSummarySchema>;

export const ProceduresListResponseSchema = z.object({
  procedures: z.array(ProcedureSummarySchema),
  total: z.number().int().nonnegative(),
});
export type ProceduresListResponse = z.infer<typeof ProceduresListResponseSchema>;

export const ProcedureDetailResponseSchema = z.object({
  procedure: ProcedureSchema,
  guideNote: z.string(),
});
export type ProcedureDetailResponse = z.infer<typeof ProcedureDetailResponseSchema>;

export const ResolveResponseSchema = z.object({
  plan: PathPlanSchema,
});
export type ResolveResponse = z.infer<typeof ResolveResponseSchema>;

export const PulseResponseSchema = z.object({
  procedures: z.number().int().nonnegative(),
  steps: z.number().int().nonnegative(),
  documents: z.number().int().nonnegative(),
  questions: z.number().int().nonnegative(),
  approvedReports: z.number().int().nonnegative(),
  pendingReports: z.number().int().nonnegative(),
});
export type PulseResponse = z.infer<typeof PulseResponseSchema>;

export const MetaResponseSchema = z.object({
  app: z.string(),
  version: z.string(),
  repoUrl: z.string(),
  guideNote: z.string(),
  procedures: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      authority: z.string(),
    }),
  ),
  reportSections: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
    }),
  ),
});
export type MetaResponse = z.infer<typeof MetaResponseSchema>;

// ============================================================
// بلاغات التصحيح المجتمعية
// ============================================================

export const SubmitReportDtoSchema = z.object({
  procedure: z.string().min(1, 'معرف الإجراء مطلوب'),
  section: z.enum(['step', 'question', 'document', 'other']),
  /** معرف الخطوة أو السؤال أو المستند المُبلَّغ عنه — اختياري لقسم other. */
  targetId: z.string().min(1).optional(),
  message: z.string().min(5, 'الوصف قصير جدًا — اكتب 5 أحرف على الأقل').max(1000),
  /** وسيلة تواصل اختيارية (بريد أو معرف) — لا تُنشر إلا بعد الاعتماد. */
  contact: z.string().max(200).optional(),
});
export type SubmitReportDto = z.infer<typeof SubmitReportDtoSchema>;

export const ReportDtoSchema = z.object({
  id: z.string(),
  procedure: z.string(),
  section: z.enum(['step', 'question', 'document', 'other']),
  targetId: z.string().nullable(),
  message: z.string(),
  contact: z.string().nullable(),
  status: z.enum(['pending', 'approved', 'rejected']),
  createdAt: z.string(),
  reviewedAt: z.string().nullable(),
  reviewNote: z.string().nullable(),
});
export type ReportDto = z.infer<typeof ReportDtoSchema>;

export const ListReportsQuerySchema = z.object({
  procedure: z.string().optional(),
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
  limit: z.number().int().positive().max(100).optional(),
});
export type ListReportsQuery = z.infer<typeof ListReportsQuerySchema>;

export const ReportsListResponseSchema = z.object({
  reports: z.array(ReportDtoSchema),
  total: z.number().int().nonnegative(),
});
export type ReportsListResponse = z.infer<typeof ReportsListResponseSchema>;

export const ReviewReportDtoSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  reviewNote: z.string().max(500).optional(),
});
export type ReviewReportDto = z.infer<typeof ReviewReportDtoSchema>;

// ============================================================
// أخطاء التحقق المحلية للمحرك والكتالوج
// ============================================================

export const CatalogIssueSchema = z.object({
  severity: z.enum(['error', 'warning']),
  procedure: z.string(),
  message: z.string(),
});
export type CatalogIssue = z.infer<typeof CatalogIssueSchema>;
