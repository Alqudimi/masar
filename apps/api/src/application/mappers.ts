/**
 * مخططات العرض — التحويل الوحيد من كيانات النطاق إلى DTOs العقود المشتركة.
 */
import type {
  Procedure,
  ProcedureDetailResponse,
  ProcedureSummary,
  ReportDto,
  ReportsListResponse,
} from '@masar/shared';
import type { CorrectionReport } from '../domain/entities';

export function toProcedureSummary(procedure: Procedure): ProcedureSummary {
  return {
    id: procedure.id,
    title: procedure.title,
    authority: procedure.authority,
    summary: procedure.summary,
    audience: procedure.audience,
    stepsCount: procedure.steps.length,
    questionsCount: procedure.questions.length,
  };
}

export function toProcedureDetail(procedure: Procedure): ProcedureDetailResponse {
  return {
    procedure,
    guideNote: procedure.guideNote,
  };
}

export function toReportDto(report: CorrectionReport): ReportDto {
  return {
    id: report.id,
    procedure: report.procedureSlug,
    section: report.section,
    targetId: report.targetId,
    message: report.message,
    contact: report.contact,
    status: report.status,
    createdAt: report.createdAt.toISOString(),
    reviewedAt: report.reviewedAt?.toISOString() ?? null,
    reviewNote: report.reviewNote,
  };
}

export function toReportsListResponse(reports: readonly CorrectionReport[]): ReportsListResponse {
  return {
    reports: reports.map(toReportDto),
    total: reports.length,
  };
}
