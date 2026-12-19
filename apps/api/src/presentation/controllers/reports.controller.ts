import { Body, Controller, Get, Inject, Post, Query, UseGuards } from '@nestjs/common';
import {
  SubmitReportDtoSchema,
  type ReportDto,
  type ReportsListResponse,
  type SubmitReportDto,
} from '@masar/shared';
import { ListReportsUseCase } from '../../application/reports/list-reports.use-case';
import { SubmitReportUseCase } from '../../application/reports/submit-report.use-case';
import { RateLimitGuard } from '../guards/rate-limit.guard';

/**
 * مسارات بلاغات التصحيح المجتمعية — القراءة العامة تعرض المنشور المعتمد فقط،
 * والكتابة محمية بحد المعدل لكل IP وتبقى البلاغات بانتظار المراجعة البشرية.
 */
@Controller('reports')
export class ReportsController {
  constructor(
    @Inject(ListReportsUseCase)
    private readonly listReports: ListReportsUseCase,
    @Inject(SubmitReportUseCase)
    private readonly submitReport: SubmitReportUseCase,
  ) {}

  @Get()
  async list(
    @Query('procedure') procedure?: string,
    @Query('limit') limit?: string,
  ): Promise<ReportsListResponse> {
    return this.listReports.execute({
      procedure: blankToUndefined(procedure),
      status: 'approved',
      limit: parseLimit(limit),
    });
  }

  @Post()
  @UseGuards(RateLimitGuard)
  async submit(@Body() body: unknown): Promise<ReportDto> {
    const dto: SubmitReportDto = SubmitReportDtoSchema.parse(body);
    return this.submitReport.execute(dto);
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
