import { describe, expect, it } from 'vitest';
import { EngineValidationError, resolveProcedure, validateAnswers } from './masar-engine';
import { getProcedure, PROCEDURES } from './catalog';
import type { Procedure } from './schemas';

const birth = getProcedure('birth-registration') as Procedure;
const nationalId = getProcedure('national-id') as Procedure;
const passportRenewal = getProcedure('passport-renewal') as Procedure;

describe('محرك حل المسار — قيد مولود جديد', () => {
  it('مولود تحت السنة: خطوات القيد المتأخر مستبعدة والخطة جاهزة من أول خطوة', () => {
    const plan = resolveProcedure(
      birth,
      { q_child_age: 'under_1y', q_marriage_cert: true, q_home_birth: false },
      [],
    );
    const statuses = new Map(plan.steps.map((planStep) => [planStep.step.id, planStep.status]));
    expect(statuses.get('s_late')).toBe('skipped');
    expect(statuses.get('s_marriage_cert')).toBe('skipped');
    expect(statuses.get('s_home_birth_doc')).toBe('skipped');
    expect(statuses.get('s_notice')).toBe('ready');
    expect(statuses.get('s_ids')).toBe('ready');
    expect(statuses.get('s_office')).toBe('pending');
    expect(statuses.get('s_collect')).toBe('pending');
    expect(plan.progress.applicable).toBe(4);
    expect(plan.progress.percent).toBe(0);
    expect(plan.documentsNow.map((doc) => doc.id)).toEqual(
      expect.arrayContaining(['d_hospital_notice', 'd_father_id']),
    );
  });

  it('ولادة منزلية مع غياب شهادة الزواج: تُشتق خطوات إضافية وتتطلب أولوية', () => {
    const plan = resolveProcedure(
      birth,
      { q_child_age: 'under_1y', q_marriage_cert: false, q_home_birth: true },
      [],
    );
    const statuses = new Map(plan.steps.map((planStep) => [planStep.step.id, planStep.status]));
    expect(statuses.get('s_home_birth_doc')).toBe('ready');
    expect(statuses.get('s_marriage_cert')).toBe('ready');
    expect(plan.documentsAll.map((doc) => doc.id)).toEqual(
      expect.arrayContaining(['d_home_witness', 'd_marriage_cert']),
    );
  });

  it('قيد متأخر بعد سنة: إجراء القيد المتأخر ينطبق ويجمع مستنداته', () => {
    const plan = resolveProcedure(
      birth,
      { q_child_age: 'from_1y', q_marriage_cert: true, q_home_birth: false },
      ['s_notice', 's_ids', 's_office'],
    );
    const statuses = new Map(plan.steps.map((planStep) => [planStep.step.id, planStep.status]));
    expect(statuses.get('s_late')).toBe('ready');
    expect(statuses.get('s_collect')).toBe('ready');
    expect(plan.progress.completed).toBe(3);
    expect(plan.progress.percent).toBe(60);
    expect(plan.documentsNow.map((doc) => doc.id)).toEqual(
      expect.arrayContaining(['d_late_permission', 'd_parent_birth_certs']),
    );
    expect(plan.remainingCount).toBe(2);
  });

  it('إجابة سؤال البوابة غير معروفة تجعل الخطوة بحاجة إلى إجابة', () => {
    const plan = resolveProcedure(birth, { q_marriage_cert: true, q_home_birth: false }, []);
    const statuses = new Map(plan.steps.map((planStep) => [planStep.step.id, planStep.status]));
    expect(statuses.get('s_late')).toBe('undetermined');
    const latePlan = plan.steps.find((planStep) => planStep.step.id === 's_late');
    expect(latePlan?.gateQuestionId).toBe('q_child_age');
    // الخطوة غير محددة لا تدخل في الانطباق ولا في المستندات المجمعة.
    expect(plan.progress.applicable).toBe(4);
  });
});

describe('محرك حل المسار — المتطلبات والاكتمال', () => {
  it('المتطلب المستبعد بعدم انطباقه يُعد مستوفى فلا تعطل السلسلة', () => {
    const plan = resolveProcedure(
      nationalId,
      { q_has_birth_cert: true, q_family_doc: false },
      [],
    );
    const statuses = new Map(plan.steps.map((planStep) => [planStep.step.id, planStep.status]));
    expect(statuses.get('s_birth')).toBe('skipped');
    expect(statuses.get('s_family_doc')).toBe('skipped');
    expect(statuses.get('s_form')).toBe('ready');
    expect(statuses.get('s_fingerprint')).toBe('pending');
    expect(statuses.get('s_collect')).toBe('pending');
  });

  it('إتمام خطوة يدفع التالية إلى الجاهزية وترفع النسبة', () => {
    const first = resolveProcedure(nationalId, { q_has_birth_cert: true, q_family_doc: true }, []);
    const afterForm = resolveProcedure(
      nationalId,
      { q_has_birth_cert: true, q_family_doc: true },
      ['s_form'],
    );
    expect(afterForm.progress.percent).toBeGreaterThan(first.progress.percent);
    const statuses = new Map(afterForm.steps.map((planStep) => [planStep.step.id, planStep.status]));
    expect(statuses.get('s_fingerprint')).toBe('ready');
    expect(statuses.get('s_collect')).toBe('pending');
    expect(afterForm.steps.find((planStep) => planStep.step.id === 's_collect')?.missingRequires).toEqual([
      { id: 's_fingerprint', title: 'التوقيع والبصمة' },
      { id: 's_photos', title: 'تجهيز الصور الشخصية' },
    ]);
  });

  it('اكتمال كل الخطوات المنطبقة يعطي 100٪ ولا مستندات جاهزة الآن', () => {
    const plan = resolveProcedure(
      passportRenewal,
      { q_old_available: true, q_data_changed: false },
      ['s_photos', 's_submit', 's_collect'],
    );
    expect(plan.progress.percent).toBe(100);
    expect(plan.remainingCount).toBe(0);
    expect(plan.documentsNow).toEqual([]);
  });

  it('المستندات المجمعة بلا تكرار حتى لو شاركتها خطوات', () => {
    const plan = resolveProcedure(
      passportRenewal,
      { q_old_available: true, q_data_changed: false },
      [],
    );
    const docIds = plan.documentsAll.map((doc) => doc.id);
    expect(new Set(docIds).size).toBe(docIds.length);
  });
});

describe('محرك حل المسار — رفض المدخلات الفاسدة', () => {
  it('يرفض إجابة لسؤال غير موجود', () => {
    expect(() => resolveProcedure(birth, { q_unknown: true }, [])).toThrow(EngineValidationError);
  });

  it('يرفض قيمة نصية لسؤال ثنائي', () => {
    expect(() => resolveProcedure(birth, { q_marriage_cert: 'yes' }, [])).toThrow(EngineValidationError);
  });

  it('يرفض خيارًا غير معرف للسؤال الاختياري', () => {
    expect(() => resolveProcedure(birth, { q_child_age: 'twenty' }, [])).toThrow(EngineValidationError);
  });

  it('يرفض خطوة مكتملة غير معروفة', () => {
    expect(() =>
      resolveProcedure(birth, { q_child_age: 'under_1y', q_marriage_cert: true, q_home_birth: false }, [
        's_ghost',
      ]),
    ).toThrow(EngineValidationError);
  });

  it('يرفض خطوة مكتملة من إجراء آخر', () => {
    expect(() =>
      resolveProcedure(nationalId, { q_has_birth_cert: true, q_family_doc: true }, ['s_notice']),
    ).toThrow(EngineValidationError);
  });

  it('تحقق الإجابات المستقل يعود هادئًا مع إدخالات صحيحة', () => {
    expect(() =>
      validateAnswers(birth, { q_child_age: 'under_1y', q_marriage_cert: true, q_home_birth: false }),
    ).not.toThrow();
  });
});

describe('محرك حل المسار — تشغيل على الكتالوج كاملًا', () => {
  it('كل إجراء يُحل دون خطأ بأقل إجابات (كل البوابات بلا إجابة)', () => {
    for (const procedure of PROCEDURES) {
      const plan = resolveProcedure(procedure, {}, []);
      expect(plan.steps.length).toBe(procedure.steps.length);
      expect(plan.progress.applicable).toBeGreaterThan(0);
      // كل الخطوات المبوابة غير محددة والباقي جاهزة أو منتظرة.
      const expectedApplicable = procedure.steps.filter((step) => !step.gate).length;
      expect(plan.progress.applicable).toBe(expectedApplicable);
    }
  });

  it('كل إجراء يُحل بإجابات كاملة صحيحة دون غير محدد وبنسبة صفر', () => {
    for (const procedure of PROCEDURES) {
      const answers: Record<string, boolean | string> = {};
      for (const question of procedure.questions) {
        answers[question.id] = question.type === 'boolean' ? false : question.options[0].id;
      }
      const plan = resolveProcedure(procedure, answers, []);
      expect(plan.steps.length).toBe(procedure.steps.length);
      expect(plan.progress.applicable).toBeGreaterThan(0);
      expect(plan.progress.percent).toBe(0);
      const statuses = plan.steps.map((planStep) => planStep.status);
      for (const status of statuses) {
        expect(['done', 'ready', 'pending', 'skipped']).toContain(status);
      }
    }
  });
});
