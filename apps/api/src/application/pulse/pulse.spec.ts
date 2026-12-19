import { describe, expect, it } from 'vitest';
import { PROCEDURES } from '@masar/shared';
import { GetPulseUseCase } from './get-pulse.use-case';
import { ReviewReportUseCase } from '../reports/review-report.use-case';
import { SubmitReportUseCase } from '../reports/submit-report.use-case';
import { StubClock, StubIdGenerator, stubProcedureRepository, stubReportRepository } from '../../testing/stubs';

describe('نبض المنصة — أعداد حقيقية بلا افتراضات', () => {
  const reports = stubReportRepository();
  const pulse = new GetPulseUseCase(stubProcedureRepository(PROCEDURES), reports);

  it('يعود بأعداد الكتالوج المرجعي مع صفر بلاغات', async () => {
    const state = await pulse.execute();
    expect(state.procedures).toBe(7);
    expect(state.steps).toBeGreaterThan(30);
    expect(state.documents).toBeGreaterThan(25);
    expect(state.questions).toBeGreaterThan(10);
    expect(state.approvedReports).toBe(0);
    expect(state.pendingReports).toBe(0);
  });

  it('يحصي البلاغات المعتمدة والمعلقة بعد دورة إرسال واعتماد حقيقية', async () => {
    const clock = new StubClock();
    const submit = new SubmitReportUseCase(reports, stubProcedureRepository(PROCEDURES), clock, new StubIdGenerator());
    const review = new ReviewReportUseCase(reports, clock);

    const first = await submit.execute({
      procedure: 'national-id',
      section: 'other',
      message: 'بلاغ سيُعتمد ويُحصى معتمدًا',
    });
    await submit.execute({
      procedure: 'passport-new',
      section: 'other',
      message: 'بلاغ يبقى معلقًا ويُحصى معلقًا',
    });
    await review.execute({ id: first.id, status: 'approved', reviewNote: 'مفيد' });

    const state = await pulse.execute();
    expect(state.pendingReports).toBe(1);
    expect(state.approvedReports).toBe(1);
  });
});
