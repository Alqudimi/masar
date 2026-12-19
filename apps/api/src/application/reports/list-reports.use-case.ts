import { Inject, Injectable } from '@nestjs/common';
import type { ListReportsQuery, ReportsListResponse } from '@masar/shared';
import type { CorrectionReportRepository } from '../../domain/repositories';
import { toReportsListResponse } from '../mappers';
import { CORRECTION_REPORT_REPOSITORY } from '../tokens';

/**
 * قائمة البلاغات — القراءة العامة تعرض المعتمد المنشور فقط،
 * ولوحة المشرف تقرأ كل الحالات عبر نفس حالة الاستخدام بفلترها.
 */
@Injectable()
export class ListReportsUseCase {
  constructor(
    @Inject(CORRECTION_REPORT_REPOSITORY)
    private readonly reports: CorrectionReportRepository,
  ) {}

  async execute(query: ListReportsQuery): Promise<ReportsListResponse> {
    const reports = await this.reports.list({
      procedureSlug: query.procedure,
      status: query.status ?? 'approved',
      limit: query.limit ?? 50,
    });
    return toReportsListResponse(reports);
  }
}
