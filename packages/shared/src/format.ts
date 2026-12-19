/**
 * تنسيقات عربية مشتركة — صياغات جمع وقوائم صحيحة تُستخدم في الواجهة والـ API.
 */

/** نسبة مئوية بالعلامة العربية: 75٪. */
export function formatPercentAr(percent: number): string {
  return `${Math.round(percent)}٪`;
}

/**
 * صياغة عدد الخطوات بقواعد الفصيلة:
 * 0 «لا خطوات» · 1 «خطوة واحدة» · 2 «خطوتان» · 3–10 «خطوات» · ما بعدها «خطوة».
 */
export function formatStepCountAr(count: number): string {
  if (count === 0) return 'لا خطوات';
  if (count === 1) return 'خطوة واحدة';
  if (count === 2) return 'خطوتان';
  if (count <= 10) return `${count} خطوات`;
  return `${count} خطوة`;
}

/**
 * صياغة عدد المستندات بقواعد الفصيلة:
 * 0 «لا مستندات» · 1 «مستند واحد» · 2 «مستندان» · 3–10 «مستندات» · ما بعدها «مستند».
 */
export function formatDocumentCountAr(count: number): string {
  if (count === 0) return 'لا مستندات';
  if (count === 1) return 'مستند واحد';
  if (count === 2) return 'مستندان';
  if (count <= 10) return `${count} مستندات`;
  return `${count} مستند`;
}

/** صياغة عدد الأسئلة بقواعد الفصيلة. */
export function formatQuestionCountAr(count: number): string {
  if (count === 0) return 'لا أسئلة';
  if (count === 1) return 'سؤال واحد';
  if (count === 2) return 'سؤالان';
  if (count <= 10) return `${count} أسئلة`;
  return `${count} سؤالًا`;
}

/**
 * وصل قائمة بأداة العطف العربية: «أ» / «أ و ب» / «أ، ب و ج».
 */
export function joinAr(items: readonly string[]): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  const head = items.slice(0, -1).join('، ');
  return `${head} و${items[items.length - 1]}`;
}

/**
 * تاريخ عربي مقروء من نص ISO — سقوط آمن إلى النص الأصلي إن لم تتوفر بيئة Intl.
 */
export function formatArabicDate(isoDate: string): string {
  try {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) {
      return isoDate;
    }
    return new Intl.DateTimeFormat('ar-EG', { dateStyle: 'long' }).format(date);
  } catch {
    return isoDate;
  }
}
