import { describe, expect, it } from 'vitest';
import {
  formatArabicDate,
  formatDocumentCountAr,
  formatPercentAr,
  formatQuestionCountAr,
  formatStepCountAr,
  joinAr,
} from './format';

describe('التنسيقات العربية المشتركة', () => {
  it('نسب مئوية بالعلامة العربية', () => {
    expect(formatPercentAr(75)).toBe('75٪');
    expect(formatPercentAr(100)).toBe('100٪');
    expect(formatPercentAr(33.4)).toBe('33٪');
  });

  it('عدد الخطوات بقواعد الفصيلة', () => {
    expect(formatStepCountAr(0)).toBe('لا خطوات');
    expect(formatStepCountAr(1)).toBe('خطوة واحدة');
    expect(formatStepCountAr(2)).toBe('خطوتان');
    expect(formatStepCountAr(7)).toBe('7 خطوات');
    expect(formatStepCountAr(15)).toBe('15 خطوة');
  });

  it('عدد المستندات بقواعد الفصيلة', () => {
    expect(formatDocumentCountAr(0)).toBe('لا مستندات');
    expect(formatDocumentCountAr(1)).toBe('مستند واحد');
    expect(formatDocumentCountAr(2)).toBe('مستندان');
    expect(formatDocumentCountAr(6)).toBe('6 مستندات');
    expect(formatDocumentCountAr(13)).toBe('13 مستند');
  });

  it('عدد الأسئلة بقواعد الفصيلة', () => {
    expect(formatQuestionCountAr(0)).toBe('لا أسئلة');
    expect(formatQuestionCountAr(1)).toBe('سؤال واحد');
    expect(formatQuestionCountAr(2)).toBe('سؤالان');
    expect(formatQuestionCountAr(5)).toBe('5 أسئلة');
    expect(formatQuestionCountAr(12)).toBe('12 سؤالًا');
  });

  it('وصل القوائم بأداة العطف العربية المتصلة', () => {
    expect(joinAr([])).toBe('');
    expect(joinAr(['أ'])).toBe('أ');
    expect(joinAr(['أ', 'ب'])).toBe('أ وب');
    expect(joinAr(['أ', 'ب', 'ج'])).toBe('أ، ب وج');
    expect(joinAr(['أ', 'ب', 'ج', 'د'])).toBe('أ، ب، ج ود');
  });

  it('تاريخ عربي من نص ISO مع سقوط آمن للنص الفاسد', () => {
    const formatted = formatArabicDate('2026-12-20T02:00:00Z');
    expect(formatted.length).toBeGreaterThan(4);
    expect(formatted).not.toContain('Invalid');
    expect(formatArabicDate('not-a-date')).toBe('not-a-date');
  });
});
