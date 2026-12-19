import { Injectable } from '@nestjs/common';
import type { ResolveRequest, ResolveResponse } from '@masar/shared';
import { EngineValidationError, resolveProcedure } from '@masar/shared';
import { RecordNotFoundError, ValidationError } from '../../domain/errors';
import type { ProcedureRepository } from '../../domain/repositories';

/**
 * حل مسار شخصي: إجابات الأسئلة التمهيدية + الخطوات المكتملة → خطة كاملة.
 * الإجراء غير المعروف 404، والمدخلات الفاسدة 400 بتفاصيل عربية واضحة.
 */
@Injectable()
export class ResolvePathUseCase {
  constructor(private readonly procedures: ProcedureRepository) {}

  async execute(request: ResolveRequest): Promise<ResolveResponse> {
    const procedure = await this.procedures.findBySlug(request.procedure);
    if (!procedure) {
      throw new RecordNotFoundError('الإجراء');
    }
    try {
      const plan = resolveProcedure(procedure, request.answers, request.completed);
      return { plan };
    } catch (error) {
      if (error instanceof EngineValidationError) {
        throw new ValidationError(error.message, error.details);
      }
      throw error;
    }
  }
}
