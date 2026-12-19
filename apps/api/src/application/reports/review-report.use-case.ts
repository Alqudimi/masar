import { Inject, Injectable } from '@nestjs/common';
import type { ReviewReportDto } from '@masar/shared';
import { RecordNotFoundError, ReportStateConflictError } from '../../domain/errors';
import { isReviewable } from '../../domain/entities';
import type { Clock } from '../ports';
import type { CorrectionReportRepository } from '../../domain/repositories';
import { toReportDto } from '../mappers';
import { CLOCK, CORRECTION_REPORT_REPOSITORY } from '../tokens';

/**
 * مراجعة بلاغ — القرار البشري الذي ينقل البلاغ من الانتظار إلى النشر أو الرفض.
 * مراجعة بلاغ سبق مراجعته تعارض 409 صراحةً بلا إعادة كتابة للتاريخ.
 */
@Injectable()
export class ReviewReportUseCase {
  constructor(
    @Inject(CORRECTION_REPORT_REPOSITORY)
    private readonly reports: CorrectionReportRepository,
    @Inject(CLOCK)
    private readonly clock: Clock,
  ) {}

  async execute(input: { id: string } & ReviewReportDto): Promise<ReturnType<typeof toReportDto>> {
    const report = await this.reports.findById(input.id);
    if (!report) {
      throw new RecordNotFoundError('البلاغ');
    }
    if (!isReviewable(report)) {
      throw new ReportStateConflictError(report.id);
    }
    const now = this.clock.now();
    const updated = await this.reports.updateStatus(
      report.id,
      input.status,
      now,
      input.reviewNote?.trim() ?? null,
    );
    if (!updated) {
      throw new ReportStateConflictError(report.id);
    }
    const refreshed = await this.reports.findById(report.id);
    if (!refreshed) {
      throw new RecordNotFoundError('البلاغ');
    }
    return toReportDto(refreshed);
  }
}
