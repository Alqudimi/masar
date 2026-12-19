import { Injectable } from '@nestjs/common';
import type { ProcedureDetailResponse } from '@masar/shared';
import { RecordNotFoundError } from '../../domain/errors';
import type { ProcedureRepository } from '../../domain/repositories';
import { toProcedureDetail } from '../mappers';

/** تفصيل إجراء واحد بكل خطواته وأسئلته ومستنداته — 404 للمعرف غير المعروف. */
@Injectable()
export class GetProcedureUseCase {
  constructor(private readonly procedures: ProcedureRepository) {}

  async execute(slug: string): Promise<ProcedureDetailResponse> {
    const procedure = await this.procedures.findBySlug(slug);
    if (!procedure) {
      throw new RecordNotFoundError('الإجراء');
    }
    return toProcedureDetail(procedure);
  }
}
