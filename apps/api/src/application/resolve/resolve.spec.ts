import { describe, expect, it } from 'vitest';
import { PROCEDURES } from '@masar/shared';
import { ResolvePathUseCase } from './resolve-path.use-case';
import { stubProcedureRepository } from '../../testing/stubs';

describe('حالة استخدام حل المسار عبر الـ API', () => {
  const useCase = new ResolvePathUseCase(stubProcedureRepository(PROCEDURES));

  it('يحل خطة قيد المولود من إجابات صحيحة', async () => {
    const response = await useCase.execute({
      procedure: 'birth-registration',
      answers: { q_child_age: 'under_1y', q_marriage_cert: true, q_home_birth: false },
      completed: [],
    });
    expect(response.plan.procedure.id).toBe('birth-registration');
    expect(response.plan.progress.applicable).toBe(4);
    expect(response.plan.steps.length).toBe(7);
  });

  it('يحول مدخلات فاسدة إلى 400 بتفاصيل عربية', async () => {
    await expect(useCase.execute({ procedure: 'birth-registration', answers: { q_ghost: true }, completed: [] }))
      .rejects.toMatchObject({
        statusCode: 400,
        details: [expect.stringContaining('q_ghost')],
      });
  });

  it('يرفض خطوات مكتملة غير معروفة بـ 400', async () => {
    await expect(
      useCase.execute({
        procedure: 'national-id',
        answers: {},
        completed: ['s_ghost'],
      }),
    ).rejects.toMatchObject({ statusCode: 400 });
  });

  it('إجراء غير معروف يعود 404', async () => {
    await expect(
      useCase.execute({ procedure: 'ghost', answers: {}, completed: [] }),
    ).rejects.toMatchObject({ statusCode: 404 });
  });
});
