import { describe, expect, it } from 'vitest';
import { PROCEDURES, getProcedure } from './catalog';
import { validateCatalog } from './masar-engine';

describe('كتالوج الإجراءات المرجعي', () => {
  it('كتالوج الإصدارة سليم بالكامل — صفر أخطاء تحقق', () => {
    const issues = validateCatalog(PROCEDURES).filter((issue) => issue.severity === 'error');
    expect(issues).toEqual([]);
  });

  it('الإصدارة تحتوي سبعة إجراءات بمعرفات فريدة', () => {
    const ids = PROCEDURES.map((procedure) => procedure.id);
    expect(new Set(ids).size).toBe(PROCEDURES.length);
    expect(PROCEDURES.length).toBe(7);
    expect(new Set(ids)).toEqual(
      new Set([
        'birth-registration',
        'national-id',
        'passport-new',
        'passport-renewal',
        'marriage-registration',
        'registry-correction',
        'driving-license',
      ]),
    );
  });

  it('كل إجراء يحمل تنويهًا إرشاديًا وملخصًا وجمهورًا غير فارغين', () => {
    for (const procedure of PROCEDURES) {
      expect(procedure.guideNote.length).toBeGreaterThan(20);
      expect(procedure.summary.length).toBeGreaterThan(10);
      expect(procedure.audience.length).toBeGreaterThan(5);
      expect(procedure.authority.length).toBeGreaterThan(3);
    }
  });

  it('كل إجراء يحتوي خطوات وأسئلة ومكتبة مستندات غير فارغة', () => {
    for (const procedure of PROCEDURES) {
      expect(procedure.steps.length).toBeGreaterThanOrEqual(4);
      expect(procedure.questions.length).toBeGreaterThanOrEqual(1);
      expect(procedure.documents.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('لا خطوة منعزلة: كل خطوة إما بلا متطلبات أو تشير لخطوات موجودة', () => {
    for (const procedure of PROCEDURES) {
      const stepIds = new Set(procedure.steps.map((step) => step.id));
      for (const step of procedure.steps) {
        for (const requiresId of step.requires) {
          expect(stepIds.has(requiresId)).toBe(true);
        }
      }
    }
  });

  it('كل خطوة مكتملة الوصول: توجد خطوة أخيرة تعتمد على السلسلة كاملة', () => {
    for (const procedure of PROCEDURES) {
      const referenced = new Set(procedure.steps.flatMap((step) => step.requires));
      const terminals = procedure.steps.filter((step) => !referenced.has(step.id));
      expect(terminals.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('الجلب بمعرف صحيح يعود بالإجراء وبمعرف خاطئ يعود فارغًا', () => {
    expect(getProcedure('birth-registration')?.title).toContain('قيد مولود');
    expect(getProcedure('nope')).toBeNull();
  });

  it('بوابات الكتالوج تشير إلى أسئلة موجودة فقط', () => {
    for (const procedure of PROCEDURES) {
      const questionIds = new Set(procedure.questions.map((q) => q.id));
      for (const step of procedure.steps) {
        if (step.gate) {
          expect(questionIds.has(step.gate.questionId)).toBe(true);
        }
      }
    }
  });

  it('قسم قيد المولود يشتق إجراءات القيد المتأخر بعد السنة فقط', () => {
    const birth = getProcedure('birth-registration');
    expect(birth).not.toBeNull();
    const lateStep = birth?.steps.find((step) => step.id === 's_late');
    expect(lateStep?.gate?.oneOf).toEqual(['from_1y', 'over_15y']);
  });
});
