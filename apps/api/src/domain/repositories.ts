/**
 * عقود المستودعات — عقود النطاق التي تُنفذها البنية التحتية (كتالوج ثابت وSQLite وذاكرة).
 */
import type { Procedure } from '@masar/shared';
import type { CorrectionReport } from './entities';

export interface ProcedureRepository {
  list(): Promise<readonly Procedure[]>;
  findBySlug(slug: string): Promise<Procedure | null>;
  count(): Promise<number>;
}

export interface CorrectionReportFilters {
  readonly procedureSlug?: string;
  readonly status?: 'pending' | 'approved' | 'rejected';
  readonly limit?: number;
}

export interface CorrectionReportRepository {
  create(report: CorrectionReport): Promise<void>;
  findById(id: string): Promise<CorrectionReport | null>;
  list(filters?: CorrectionReportFilters): Promise<readonly CorrectionReport[]>;
  updateStatus(
    id: string,
    status: 'approved' | 'rejected',
    reviewedAt: Date,
    reviewNote: string | null,
  ): Promise<boolean>;
  count(): Promise<number>;
  countByStatus(status: 'pending' | 'approved' | 'rejected'): Promise<number>;
}
