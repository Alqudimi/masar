import { Injectable } from '@nestjs/common';
import type { PulseResponse } from '@masar/shared';
import type { CorrectionReportRepository, ProcedureRepository } from '../../domain/repositories';

/** نبض المنصة — أعداد مرجعية حقيقية من الكتالوج والبلاغات المعتمدة والمعلقة. */
@Injectable()
export class GetPulseUseCase {
  constructor(
    private readonly procedures: ProcedureRepository,
    private readonly reports: CorrectionReportRepository,
  ) {}

  async execute(): Promise<PulseResponse> {
    const procedures = await this.procedures.list();
    let steps = 0;
    let documents = 0;
    let questions = 0;
    const seenDocIds = new Set<string>();
    for (const procedure of procedures) {
      steps += procedure.steps.length;
      questions += procedure.questions.length;
      for (const doc of procedure.documents) {
        seenDocIds.add(`${procedure.id}:${doc.id}`);
      }
    }
    documents = seenDocIds.size;
    return {
      procedures: procedures.length,
      steps,
      documents,
      questions,
      approvedReports: await this.reports.countByStatus('approved'),
      pendingReports: await this.reports.countByStatus('pending'),
    };
  }
}
