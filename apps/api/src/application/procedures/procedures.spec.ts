import { describe, expect, it } from 'vitest';
import { PROCEDURES } from '@masar/shared';
import { GetProcedureUseCase } from './get-procedure.use-case';
import { ListProceduresUseCase } from './list-procedures.use-case';
import { stubProcedureRepository } from '../../testing/stubs';

describe('حالات استخدام الكتالوج', () => {
  const repository = stubProcedureRepository(PROCEDURES);

  it('قائمة الإجراءات تعود بالملخصات والأعداد الصحيحة', async () => {
    const response = await new ListProceduresUseCase(repository).execute();
    expect(response.total).toBe(7);
    expect(response.procedures.length).toBe(7);
    for (const summary of response.procedures) {
      expect(summary.stepsCount).toBeGreaterThan(0);
      expect(summary.questionsCount).toBeGreaterThan(0);
    }
  });

  it('تفصيل الإجراء يعود بكامل خطواته وتنويهه الإرشادي', async () => {
    const detail = await new GetProcedureUseCase(repository).execute('birth-registration');
    expect(detail.procedure.id).toBe('birth-registration');
    expect(detail.procedure.steps.length).toBe(7);
    expect(detail.guideNote).toContain('إرشادي');
  });

  it('معرف غير معروف يرفض 404 برسالة عربية', async () => {
    await expect(new GetProcedureUseCase(repository).execute('ghost')).rejects.toThrow(
      'الإجراء غير موجود',
    );
  });
});
