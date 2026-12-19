/**
 * منافذ التطبيق (Ports) — عقود تعتمد عليها حالات الاستخدام،
 * وتوفرها البنية التحتية عبر تطبيقات ملموسة (Adapters).
 * هذه هي نقطة الانعكاس التي تجعل منطق الأعمال قابلاً للاختبار بلا قاعدة بيانات.
 */
export interface Clock {
  now(): Date;
}

export interface IdGenerator {
  next(): string;
}
