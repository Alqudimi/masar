/**
 * كيانات النطاق — أشكال صافية بلا أطر عمل ولا قاعدة بيانات.
 */
import type { Procedure, Step } from '@masar/shared';

/**
 * كيان الإجراء — الكتالوج المرجعي المنقّح بالشيفرة.
 * يُحمل من الحزمة المشتركة ويُقدَّم للمستخدمين عبر مستودع ثابت.
 */
export type ProcedureRecord = Procedure;

/** كيان بلاغ تصحيح مجتمعي — ما شاهده مستخدم في الدليل ويعتقد أنه بحاجة تحديث. */
export interface CorrectionReport {
  readonly id: string;
  readonly procedureSlug: string;
  readonly section: 'step' | 'question' | 'document' | 'other';
  readonly targetId: string | null;
  readonly message: string;
  readonly contact: string | null;
  readonly status: 'pending' | 'approved' | 'rejected';
  readonly createdAt: Date;
  readonly reviewedAt: Date | null;
  readonly reviewNote: string | null;
}

/** البلاغ قابل للمراجعة فقط إذا كان بانتظار المراجعة. */
export function isReviewable(report: CorrectionReport): boolean {
  return report.status === 'pending';
}

/** ملخص قابل للنشر لخطوة داخل الإجراء (للتقارير الحاكمة). */
export function describeStep(step: Step): string {
  return step.title;
}
