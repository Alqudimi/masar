/**
 * @masar/shared — الثوابت العامة لمنصة مسار.
 * مسار — مرشد الإجراءات المدنية اليمنية المفتوح المصدر.
 */

/** اسم التطبيق بالعربية. */
export const APP_NAME_AR = 'مسار';

/** اسم التطبيق بالإنجليزية (للاستخدام في المستودع والمواد الأجنبية). */
export const APP_NAME_EN = 'Masar';

/** العبارة التعريفية القصيرة. */
export const APP_TAGLINE_AR = 'مرشد الإجراءات المدنية اليمنية';

/** إصدار العقود والـ API — يتغير مع كل إصدار موثق في CHANGELOG.md. */
export const API_VERSION = '0.1.0';

/** بادئة جميع المسارات العامة للـ API (استثناء وحيد: /health). */
export const API_PREFIX = 'v1';

/** رابط المستودع العلني. */
export const REPO_URL = 'https://github.com/Alqudimi/masar';

/** اسم رخصة المشروع. */
export const LICENSE_NAME = 'MIT';

/**
 * التنويه الإرشادي المعتمد — يظهر في الواجهة والـ API والتوثيق.
 * مسار دليل مجتمعي لا يمثل أي جهة رسمية، والمتطلبات تتغير بين الفروع والزمن.
 */
export const GUIDE_NOTE_AR =
  'مسار دليل إرشادي مجتمعي ولا يمثل أي جهة رسمية. المتطلبات قد تختلف بين الفروع أو تتغير مع الزمن — تحقق دائمًا من الفرع المختص قبل السفر أو دفع أي رسوم، وأبلغنا بأي تصحيح عبر صفحة البلاغات.';

/** أقسام البلاغ المتاح (أي جزء من الدليل يمكن تصحيحه). */
export const REPORT_SECTIONS = ['step', 'question', 'document', 'other'] as const;

export type ReportSection = (typeof REPORT_SECTIONS)[number];

/** تسميات عربية لأقسام البلاغ. */
export const REPORT_SECTION_LABELS_AR: Record<ReportSection, string> = {
  step: 'خطوة في إجراء',
  question: 'سؤال تمهيدي',
  document: 'مستند مطلوب',
  other: 'أخرى',
};

/** حالات دورة حياة البلاغ. */
export const REPORT_STATUSES = ['pending', 'approved', 'rejected'] as const;

export type ReportStatus = (typeof REPORT_STATUSES)[number];

/** تسميات عربية لحالات البلاغ. */
export const REPORT_STATUS_LABELS_AR: Record<ReportStatus, string> = {
  pending: 'بانتظار المراجعة',
  approved: 'منشور (معتمد)',
  rejected: 'مرفوض',
};

/** حالات الخطوة في خطة المسار المحسوبة. */
export const STEP_STATUSES = ['done', 'ready', 'pending', 'skipped', 'undetermined'] as const;

export type StepStatus = (typeof STEP_STATUSES)[number];

/** تسميات عربية لحالات الخطوة. */
export const STEP_STATUS_LABELS_AR: Record<StepStatus, string> = {
  done: 'مكتملة',
  ready: 'جاهزة الآن',
  pending: 'تنتظر خطوات سابقة',
  skipped: 'لا تنطبق عليك',
  undetermined: 'بحاجة إلى إجابة',
};
