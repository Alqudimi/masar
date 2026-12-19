import type { Clock, IdGenerator } from '../application/ports';
import type { CorrectionReport } from '../domain/entities';
import type { CorrectionReportRepository } from '../domain/repositories';

/**
 * بيانات تجريبية موسومة — تُزرع عند أول إقلاع على قاعدة فارغة فقط
 * حتى تظهر لوحة المجتمع حيّة فورًا في بيئة التطوير.
 * كل رسالة تحمل الوسم [تجريبي] صراحةً ولا تُمثل بلاغات حقيقية.
 */
export interface DemoSeedResult {
  readonly reports: number;
  readonly approved: number;
  readonly pending: number;
}

export interface DemoSeedContext {
  readonly reports: CorrectionReportRepository;
  readonly clock: Clock;
  readonly ids: IdGenerator;
}

interface DemoReportSeed {
  readonly procedureSlug: string;
  readonly section: 'step' | 'question' | 'document' | 'other';
  readonly targetId: string | null;
  readonly message: string;
  readonly status: 'pending' | 'approved';
  readonly reviewNote: string | null;
}

const DEMO_REPORTS: readonly DemoReportSeed[] = [
  {
    procedureSlug: 'birth-registration',
    section: 'document',
    targetId: 'd_home_witness',
    message: '[تجريبي] محضر الولادة المنزلية يُستخرج من الفرع نفسه — يمكن توضيح ذلك في الملاحظة.',
    status: 'approved',
    reviewNote: 'ملاحظة معقولة ومضافة للسياق.',
  },
  {
    procedureSlug: 'passport-renewal',
    section: 'step',
    targetId: 's_photos',
    message: '[تجريبي] مواصفات الصور تختلف بين الفروع — يُفضل الإشارة للاستفسار المسبق.',
    status: 'approved',
    reviewNote: 'صحيح؛ نص الإرشاد يغطيها لكن الملاحظة مفيدة.',
  },
  {
    procedureSlug: 'driving-license',
    section: 'other',
    targetId: null,
    message: '[تجريبي] يقترح إضافة مسار تجديد رخصة قيادة إلى الكتالوج.',
    status: 'pending',
    reviewNote: null,
  },
  {
    procedureSlug: 'national-id',
    section: 'step',
    targetId: 's_collect',
    message: '[تجريبي] الاستلام قد يتطلب إحضار بطاقة مؤقتة أو إيصال التقديم في بعض الفروع.',
    status: 'pending',
    reviewNote: null,
  },
];

export async function seedDemoData(context: DemoSeedContext): Promise<DemoSeedResult> {
  let approved = 0;
  let pending = 0;
  const now = context.clock.now();
  for (const seed of DEMO_REPORTS) {
    const createdAt = new Date(now.getTime() - (seed.status === 'approved' ? 3 : 1) * 86_400_000);
    const report: CorrectionReport =
      seed.status === 'approved'
        ? {
            id: context.ids.next(),
            procedureSlug: seed.procedureSlug,
            section: seed.section,
            targetId: seed.targetId,
            message: seed.message,
            contact: null,
            status: 'approved',
            createdAt,
            reviewedAt: new Date(createdAt.getTime() + 86_400_000),
            reviewNote: seed.reviewNote,
          }
        : {
            id: context.ids.next(),
            procedureSlug: seed.procedureSlug,
            section: seed.section,
            targetId: seed.targetId,
            message: seed.message,
            contact: null,
            status: 'pending',
            createdAt,
            reviewedAt: null,
            reviewNote: null,
          };
    await context.reports.create(report);
    if (seed.status === 'approved') {
      approved += 1;
    } else {
      pending += 1;
    }
  }
  return { reports: DEMO_REPORTS.length, approved, pending };
}
