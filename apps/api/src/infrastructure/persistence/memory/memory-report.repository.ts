import type { CorrectionReport } from '../../../domain/entities';
import type {
  CorrectionReportFilters,
  CorrectionReportRepository,
} from '../../../domain/repositories';

/**
 * مستودع البلاغات في الذاكرة — للاختبارات والتجارب السريعة (PERSISTENCE=memory).
 * تطبيق متزامن لعقد غير متزامن عمدًا؛ لهذا معفى من require-await في ESLint.
 */
export class InMemoryCorrectionReportRepository implements CorrectionReportRepository {
  private readonly reports = new Map<string, CorrectionReport>();

  async create(report: CorrectionReport): Promise<void> {
    this.reports.set(report.id, { ...report });
  }

  async findById(id: string): Promise<CorrectionReport | null> {
    const report = this.reports.get(id);
    return report ? { ...report } : null;
  }

  async list(filters: CorrectionReportFilters = {}): Promise<readonly CorrectionReport[]> {
    let all = [...this.reports.values()];
    if (filters.procedureSlug) {
      all = all.filter((report) => report.procedureSlug === filters.procedureSlug);
    }
    if (filters.status) {
      all = all.filter((report) => report.status === filters.status);
    }
    all.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return all.slice(0, filters.limit ?? 50).map((report) => ({ ...report }));
  }

  async updateStatus(
    id: string,
    status: 'approved' | 'rejected',
    reviewedAt: Date,
    reviewNote: string | null,
  ): Promise<boolean> {
    const report = this.reports.get(id);
    if (!report || report.status !== 'pending') {
      return false;
    }
    this.reports.set(id, { ...report, status, reviewedAt, reviewNote });
    return true;
  }

  async count(): Promise<number> {
    return this.reports.size;
  }

  async countByStatus(status: 'pending' | 'approved' | 'rejected'): Promise<number> {
    let total = 0;
    for (const report of this.reports.values()) {
      if (report.status === status) {
        total += 1;
      }
    }
    return total;
  }
}
