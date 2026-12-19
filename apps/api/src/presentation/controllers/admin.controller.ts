import { Body, Controller, Get, Inject, Param, Post, Query, UseGuards } from '@nestjs/common';
import {
  ReviewReportDtoSchema,
  type ReportDto,
  type ReportsListResponse,
} from '@masar/shared';
import { ListReportsUseCase } from '../../application/reports/list-reports.use-case';
import { ReviewReportUseCase } from '../../application/reports/review-report.use-case';
import { AdminGuard } from '../guards/admin.guard';

/**
 * مسارات المشرف — مراجعة بلاغات التصحيح قبل نشرها.
 * محمية بمفتاح x-admin-key؛ إن لم يُضبط ADMIN_KEY تظل مقفلة تمامًا.
 */
@Controller('admin')
@UseGuards(AdminGuard)
export class AdminController {
  constructor(
    @Inject(ListReportsUseCase)
    private readonly listReports: ListReportsUseCase,
    @Inject(ReviewReportUseCase)
    private readonly reviewReport: ReviewReportUseCase,
  ) {}

  @Get('reports')
  async list(
    @Query('status') status?: string,
    @Query('procedure') procedure?: string,
    @Query('limit') limit?: string,
  ): Promise<ReportsListResponse> {
    const parsedStatus =
      status === 'pending' || status === 'approved' || status === 'rejected'
        ? status
        : 'pending';
    return this.listReports.execute({
      status: parsedStatus,
      procedure: blankToUndefined(procedure),
      limit: parseLimit(limit),
    });
  }

  @Post('reports/:id/review')
  async review(@Param('id') id: string, @Body() body: unknown): Promise<ReportDto> {
    const dto = ReviewReportDtoSchema.parse(body);
    return this.reviewReport.execute({ id, ...dto });
  }
}

function blankToUndefined(value?: string): string | undefined {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

function parseLimit(value?: string): number | undefined {
  if (!value || value.trim().length === 0) {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? Math.min(parsed, 100) : undefined;
}
