import { describe, expect, it } from 'vitest';
import { PROCEDURES } from '@masar/shared';
import { ListReportsUseCase } from './list-reports.use-case';
import { ReviewReportUseCase } from './review-report.use-case';
import { SubmitReportUseCase } from './submit-report.use-case';
import { StubClock, StubIdGenerator, stubProcedureRepository, stubReportRepository } from '../../testing/stubs';

describe('دورة بلاغ التصحيح كاملة', () => {
  const reports = stubReportRepository();
  const clock = new StubClock();
  const submit = new SubmitReportUseCase(reports, stubProcedureRepository(PROCEDURES), clock, new StubIdGenerator());
  const list = new ListReportsUseCase(reports);
  const review = new ReviewReportUseCase(reports, clock);

  it('إرسال بلاغ على خطوة معروفة يعود بانتظار المراجعة', async () => {
    const report = await submit.execute({
      procedure: 'birth-registration',
      section: 'step',
      targetId: 's_notice',
      message: 'ملاحظة تصحيحية على صياغة الخطوة',
    });
    expect(report.status).toBe('pending');
    expect(report.reviewedAt).toBeNull();
  });

  it('بلاغ على إجراء غير معروف يرفض 400', async () => {
    await expect(
      submit.execute({ procedure: 'ghost', section: 'other', message: 'بلاغ عن إجراء غير موجود' }),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('بلاغ على خطوة غير معروفة داخل إجراء معروف يرفض 400', async () => {
    await expect(
      submit.execute({
        procedure: 'national-id',
        section: 'step',
        targetId: 's_ghost',
        message: 'بلاغ على خطوة غير موجودة',
      }),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('القراءة العامة تعرض المعتمد فقط ولا تعرض المعلق', async () => {
    const approved = await submit.execute({
      procedure: 'registry-correction',
      section: 'other',
      message: 'ملاحظة ستصبح منشورة بعد الاعتماد',
    });
    const publicList = await list.execute({});
    expect(publicList.reports.some((report) => report.id === approved.id)).toBe(false);

    await review.execute({ id: approved.id, status: 'approved', reviewNote: 'صحيح ومفيد' });
    const afterApproval = await list.execute({});
    expect(afterApproval.reports.some((report) => report.id === approved.id)).toBe(true);
    const refreshed = afterApproval.reports.find((report) => report.id === approved.id);
    expect(refreshed?.reviewNote).toBe('صحيح ومفيد');
    expect(refreshed?.reviewedAt).not.toBeNull();
  });

  it('مراجعة بلاغ سبق مراجعته تعارض 409', async () => {
    const report = await submit.execute({
      procedure: 'passport-new',
      section: 'other',
      message: 'بلاغ سيُعتمد ثم يُعاد مراجعته',
    });
    await review.execute({ id: report.id, status: 'approved' });
    await expect(review.execute({ id: report.id, status: 'rejected' })).rejects.toMatchObject({
      statusCode: 409,
      code: 'REPORT_ALREADY_REVIEWED',
    });
  });

  it('بلاغ غير معروف في المراجعة يرفض 404', async () => {
    await expect(review.execute({ id: 'ghost-id', status: 'approved' })).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it('الرفض يوثق السبب ولا يظهر عامًا', async () => {
    const report = await submit.execute({
      procedure: 'marriage-registration',
      section: 'other',
      message: 'بلاغ غير دقيق سيُرفض',
    });
    const rejected = await review.execute({
      id: report.id,
      status: 'rejected',
      reviewNote: 'لا يستند إلى تنظيم معلوم',
    });
    expect(rejected.status).toBe('rejected');
    const publicList = await list.execute({});
    expect(publicList.reports.some((entry) => entry.id === report.id)).toBe(false);
  });
});
