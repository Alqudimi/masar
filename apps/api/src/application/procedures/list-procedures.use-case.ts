import { Injectable } from '@nestjs/common';
import type { ProceduresListResponse } from '@masar/shared';
import type { ProcedureRepository } from '../../domain/repositories';
import { toProcedureSummary } from '../mappers';

/** قائمة الإجراءات المرجعية — قراءة خالصة من الكتالوج المنقّح بالشيفرة. */
@Injectable()
export class ListProceduresUseCase {
  constructor(private readonly procedures: ProcedureRepository) {}

  async execute(): Promise<ProceduresListResponse> {
    const procedures = await this.procedures.list();
    return {
      procedures: procedures.map(toProcedureSummary),
      total: procedures.length,
    };
  }
}
