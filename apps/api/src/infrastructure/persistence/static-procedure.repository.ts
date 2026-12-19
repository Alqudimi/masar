import type { Procedure } from '@masar/shared';
import { PROCEDURES } from '@masar/shared';
import type { ProcedureRepository } from '../../domain/repositories';

/**
 * مستودع الكتالوج الثابت — الإجراءات المرجعية تُقرأ من الكتالوج المُدار بالنسخ
 * في الكود بدل جدول قاعدة بيانات، لأنها مرجع منقّح يتبع مراجعة بشرية (PR أو بلاغ معتمد)
 * وليست بيانات يكتبها المستخدمون.
 */
export class StaticProcedureRepository implements ProcedureRepository {
  private readonly procedures: readonly Procedure[];

  constructor(procedures: readonly Procedure[] = PROCEDURES) {
    this.procedures = procedures;
  }

  async list(): Promise<readonly Procedure[]> {
    return this.procedures;
  }

  async findBySlug(slug: string): Promise<Procedure | null> {
    return this.procedures.find((procedure) => procedure.id === slug) ?? null;
  }

  async count(): Promise<number> {
    return this.procedures.length;
  }
}
