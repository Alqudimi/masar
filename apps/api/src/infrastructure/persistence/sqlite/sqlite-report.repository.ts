import type { CorrectionReport } from '../../../domain/entities';
import type {
  CorrectionReportFilters,
  CorrectionReportRepository,
} from '../../../domain/repositories';
import type { SqliteConnection } from './sqlite-connection';

/**
 * مستودع البلاغات على SQLite — تطبيق متزامن لعقد غير متزامن عمدًا
 * (واجهة المستودعات غير متزامنة لتبقى قابلة للتبديل)؛ لهذا معفى من require-await.
 */
export class SqliteCorrectionReportRepository implements CorrectionReportRepository {
  constructor(private readonly connection: SqliteConnection) {}

  async create(report: CorrectionReport): Promise<void> {
    this.connection
      .prepare(
        `INSERT INTO correction_reports
         (id, procedure_slug, section, target_id, message, contact, status, review_note, created_at, reviewed_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        report.id,
        report.procedureSlug,
        report.section,
        report.targetId,
        report.message,
        report.contact,
        report.status,
        report.reviewNote,
        report.createdAt.toISOString(),
        report.reviewedAt?.toISOString() ?? null,
      );
  }

  async findById(id: string): Promise<CorrectionReport | null> {
    const row = this.connection
      .prepare('SELECT * FROM correction_reports WHERE id = ?')
      .get(id) as ReportRow | undefined;
    return row ? fromRow(row) : null;
  }

  async list(filters: CorrectionReportFilters = {}): Promise<readonly CorrectionReport[]> {
    const conditions: string[] = [];
    const params: (string | number)[] = [];
    if (filters.procedureSlug) {
      conditions.push('procedure_slug = ?');
      params.push(filters.procedureSlug);
    }
    if (filters.status) {
      conditions.push('status = ?');
      params.push(filters.status);
    }
    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const limit = filters.limit ?? 50;
    params.push(limit);
    const rows = this.connection
      .prepare(
        `SELECT * FROM correction_reports ${where} ORDER BY created_at DESC LIMIT ?`,
      )
      .all(...params) as ReportRow[];
    return rows.map(fromRow);
  }

  async updateStatus(
    id: string,
    status: 'approved' | 'rejected',
    reviewedAt: Date,
    reviewNote: string | null,
  ): Promise<boolean> {
    const result = this.connection
      .prepare(
        `UPDATE correction_reports
         SET status = ?, reviewed_at = ?, review_note = ?
         WHERE id = ? AND status = 'pending'`,
      )
      .run(status, reviewedAt.toISOString(), reviewNote, id);
    return result.changes > 0;
  }

  async count(): Promise<number> {
    const row = this.connection
      .prepare('SELECT COUNT(*) AS total FROM correction_reports')
      .get() as { total: number };
    return row.total;
  }

  async countByStatus(status: 'pending' | 'approved' | 'rejected'): Promise<number> {
    const row = this.connection
      .prepare('SELECT COUNT(*) AS total FROM correction_reports WHERE status = ?')
      .get(status) as { total: number };
    return row.total;
  }
}

interface ReportRow {
  id: string;
  procedure_slug: string;
  section: 'step' | 'question' | 'document' | 'other';
  target_id: string | null;
  message: string;
  contact: string | null;
  status: 'pending' | 'approved' | 'rejected';
  review_note: string | null;
  created_at: string;
  reviewed_at: string | null;
}

function fromRow(row: ReportRow): CorrectionReport {
  return {
    id: row.id,
    procedureSlug: row.procedure_slug,
    section: row.section,
    targetId: row.target_id,
    message: row.message,
    contact: row.contact,
    status: row.status,
    createdAt: new Date(row.created_at),
    reviewedAt: row.reviewed_at ? new Date(row.reviewed_at) : null,
    reviewNote: row.review_note,
  };
}
