import { Inject, Injectable } from '@nestjs/common';
import type { Procedure, SubmitReportDto } from '@masar/shared';
import { ValidationError } from '../../domain/errors';
import type { Clock, IdGenerator } from '../ports';
import type { CorrectionReportRepository, ProcedureRepository } from '../../domain/repositories';
import { CorrectionReport } from '../../domain/entities';
import { toReportDto } from '../mappers';
import { ID_GENERATOR, CLOCK, CORRECTION_REPORT_REPOSITORY, PROCEDURE_REPOSITORY } from '../tokens';

/**
 * إرسال بلاغ تصحيح — يبقى بانتظار المراجعة البشرية ولا يُنشر تلقائيًا أبدًا.
 * الإجراء غير المعروف يُرفض 400 فورًا (لا بلاغات على إجراءات غير موجودة).
 */
@Injectable()
export class SubmitReportUseCase {
  constructor(
    @Inject(CORRECTION_REPORT_REPOSITORY)
    private readonly reports: CorrectionReportRepository,
    @Inject(PROCEDURE_REPOSITORY)
    private readonly procedures: ProcedureRepository,
    @Inject(CLOCK)
    private readonly clock: Clock,
    @Inject(ID_GENERATOR)
    private readonly ids: IdGenerator,
  ) {}

  async execute(dto: SubmitReportDto): Promise<ReturnType<typeof toReportDto>> {
    const procedure = await this.procedures.findBySlug(dto.procedure);
    if (!procedure) {
      throw new ValidationError('الإجراء المُبلَّغ عنه غير معروف', { procedure: dto.procedure });
    }
    if (dto.section !== 'other' && dto.targetId) {
      this.assertKnownTarget(procedure, dto.section, dto.targetId);
    }
    const report: CorrectionReport = {
      id: this.ids.next(),
      procedureSlug: dto.procedure,
      section: dto.section,
      targetId: dto.targetId ?? null,
      message: dto.message.trim(),
      contact: dto.contact?.trim() ?? null,
      status: 'pending',
      createdAt: this.clock.now(),
      reviewedAt: null,
      reviewNote: null,
    };
    await this.reports.create(report);
    return toReportDto(report);
  }

  private assertKnownTarget(
    procedure: Procedure,
    section: 'step' | 'question' | 'document',
    targetId: string,
  ): void {
    const known =
      section === 'step'
        ? procedure.steps.some((step) => step.id === targetId)
        : section === 'question'
          ? procedure.questions.some((question) => question.id === targetId)
          : procedure.documents.some((doc) => doc.id === targetId);
    if (!known) {
      throw new ValidationError(`المعرف المُبلَّغ عنه ليس ${section === 'step' ? 'خطوة' : section === 'question' ? 'سؤالًا' : 'مستندًا'} معروفًا في هذا الإجراء`, {
        targetId,
      });
    }
  }
}
