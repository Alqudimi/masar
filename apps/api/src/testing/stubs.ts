import type { Procedure } from '@masar/shared';
import type { CorrectionReport } from '../domain/entities';
import type { Clock, IdGenerator } from '../application/ports';
import type {
  CorrectionReportRepository,
  ProcedureRepository,
} from '../domain/repositories';

/**
 * بدائل اختبار صريحة — لا Mockito ولا magic: مستودعات بذاكرة وساعة ومعرف مضبوط.
 */
export class StubClock implements Clock {
  private current: Date;

  constructor(initial: Date = new Date('2026-12-20T02:00:00Z')) {
    this.current = new Date(initial.getTime());
  }

  now(): Date {
    return new Date(this.current.getTime());
  }

  advance(ms: number): void {
    this.current = new Date(this.current.getTime() + ms);
  }
}

export class StubIdGenerator implements IdGenerator {
  private counter = 0;

  next(): string {
    this.counter += 1;
    return `id-${this.counter}`;
  }
}

export function makeReport(overrides: Partial<CorrectionReport> = {}): CorrectionReport {
  return {
    id: 'report-1',
    procedureSlug: 'birth-registration',
    section: 'step',
    targetId: 's_notice',
    message: '[تجريبي] ملاحظة اختبار على إعلام الميلاد.',
    contact: null,
    status: 'pending',
    createdAt: new Date('2026-12-19T10:00:00Z'),
    reviewedAt: null,
    reviewNote: null,
    ...overrides,
  };
}

/**
 * مستودع إجراءات مضغوط للاختبارات — إجراءان صغيران يكفيان لاختبار 404 والتعيين.
 */
export function stubProcedureRepository(
  procedures: readonly Procedure[],
): ProcedureRepository {
  return {
    list: async () => procedures,
    findBySlug: async (slug: string) => procedures.find((p) => p.id === slug) ?? null,
    count: async () => procedures.length,
  };
}

/**
 * مستودع بلاغات مضغوط بذاكرة للاختبارات — تطبيق متزامن لعقد غير متزامن عمدًا.
 */
export function stubReportRepository(
  seed: readonly CorrectionReport[] = [],
): CorrectionReportRepository & { all(): readonly CorrectionReport[] } {
  const store = new Map<string, CorrectionReport>(seed.map((report) => [report.id, { ...report }]));
  return {
    create: async (report) => {
      store.set(report.id, { ...report });
    },
    findById: async (id: string) => {
      const report = store.get(id);
      return report ? { ...report } : null;
    },
    list: async (filters = {}) => {
      let all = [...store.values()];
      if (filters.procedureSlug) {
        all = all.filter((report) => report.procedureSlug === filters.procedureSlug);
      }
      if (filters.status) {
        all = all.filter((report) => report.status === filters.status);
      }
      all.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
      return all.slice(0, filters.limit ?? 50).map((report) => ({ ...report }));
    },
    updateStatus: async (id, status, reviewedAt, reviewNote) => {
      const report = store.get(id);
      if (!report || report.status !== 'pending') {
        return false;
      }
      store.set(id, { ...report, status, reviewedAt, reviewNote });
      return true;
    },
    count: async () => store.size,
    countByStatus: async (status) => {
      let total = 0;
      for (const report of store.values()) {
        if (report.status === status) {
          total += 1;
        }
      }
      return total;
    },
    all: () => [...store.values()],
  };
}
