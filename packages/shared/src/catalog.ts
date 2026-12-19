/**
 * كتالوج الإجراءات المدنية المرجعي — بيانات منقّحة بالشيفرة تتبع مراجعة بشرية
 * (مساهمة عادية عبر PR أو بلاغ تصحيح تُراجع قبل النشر)، وليست بيانات يكتبها المستخدمون.
 *
 * قاعدة تحرير ثابتة: كل إدخال إرشادي عام — لا رسوم ولا مواعيد ولا عناوين فروع،
 * لأنها تتغير بين الفروع وبين الزمن، ومسار لا يمثل جهة رسمية.
 */
import type { z } from 'zod';
import { ProcedureSchema, type Procedure } from './schemas';
import { GUIDE_NOTE_AR } from './constants';

/** شكل التأليف: الحقول ذات الافتراضات (requires/documents/options) اختيارية عند الكتابة. */
export type ProcedureSeed = z.input<typeof ProcedureSchema>;

/** بذور الكتالوج كما يكتبها المحرر البشري — تُطبَّع عبر مخطط Zod عند التحميل. */
const PROCEDURE_SEEDS: readonly ProcedureSeed[] = [
  // ============================================================
  // 1) قيد مولود جديد
  // ============================================================
  {
    id: 'birth-registration',
    title: 'قيد مولود جديد واستخراج شهادة الميلاد',
    authority: 'السجل المدني والوجود العام',
    summary: 'تسجيل المولود في السجل المدني واستخراج شهادة ميلاد موثقة تُبنى عليها كل معاملاته لاحقًا.',
    audience: 'الأب أو الأم أو من ينوب عنهما قانونًا',
    guideNote: GUIDE_NOTE_AR,
    questions: [
      {
        id: 'q_child_age',
        label: 'كم عمر المولود الآن؟',
        type: 'choice',
        help: 'التأخر في القيد بعد سنة من الميلاد يضيف خطوات إضافية.',
        options: [
          { id: 'under_1y', label: 'أقل من سنة' },
          { id: 'from_1y', label: 'من سنة إلى 15 سنة' },
          { id: 'over_15y', label: 'أكثر من 15 سنة' },
        ],
      },
      {
        id: 'q_marriage_cert',
        label: 'هل شهادة الزواج موثقة ومتوافرة لديك؟',
        type: 'boolean',
        help: 'قيد المولود يعتمد على شهادة زواج موثقة للوالدين.',
      },
      {
        id: 'q_home_birth',
        label: 'هل كانت الولادة منزلية (خارج مستشفى أو مطبة)؟',
        type: 'boolean',
      },
    ],
    documents: [
      {
        id: 'd_hospital_notice',
        label: 'إعلام ميلاد من المستشفى أو المطبة',
        note: 'يصدر عادة خلال ساعات الولادة وهو أساس القيد.',
        issuedBy: 'المستشفى أو المطبة حيث حدثت الولادة',
      },
      {
        id: 'd_home_witness',
        label: 'محضر ولادة منزلية موثق',
        note: 'للولادات المنزلية: شهادة شاهدين أو تعهد موثق قبل المراجعة.',
        issuedBy: 'السجل المدني',
      },
      {
        id: 'd_marriage_cert',
        label: 'شهادة الزواج الموثقة للوالدين',
        issuedBy: 'محكمة شرعية أو مكتب زواج موثق',
      },
      {
        id: 'd_father_id',
        label: 'بطاقة شخصية للأب (أو الوصي القانوني)',
      },
      {
        id: 'd_mother_id',
        label: 'بطاقة شخصية للأم',
        note: 'تُرفق عند توافرها أو عند التقديم نيابة عن الأب.',
      },
      {
        id: 'd_late_permission',
        label: 'إذن قيد متأخر من مدير الفرع',
        note: 'يُطلب عند تجاوز سنة من الميلاد دون قيد.',
        issuedBy: 'مكتب السجل المدني',
      },
      {
        id: 'd_parent_birth_certs',
        label: 'شهادات ميلاد الوالدين',
        note: 'تُطلب عادة في القيود المتأخرة لإثبات الصلة.',
      },
    ],
    steps: [
      {
        id: 's_notice',
        title: 'استخراج إعلام الميلاد',
        description: 'اطلب إعلام الميلاد من المستشفى أو المطبة التي حدثت فيها الولادة، وتحقق من صحة الاسم والتاريخ عليه قبل مغادرتك.',
        where: 'مستشفى أو مطبة الولادة',
        documents: ['d_hospital_notice'],
      },
      {
        id: 's_home_birth_doc',
        title: 'توثيق الولادة المنزلية',
        description: 'إن كانت الولادة منزلية فأعدّ محضر ولادة موثقًا (شهادة شاهدين أو تعهد) قبل المراجعة، فهو بديل إعلام المستشفى.',
        where: 'مكتب السجل المدني',
        gate: { questionId: 'q_home_birth', oneOf: [true] },
        documents: ['d_home_witness'],
      },
      {
        id: 's_marriage_cert',
        title: 'استكمال توثيق شهادة الزواج',
        description: 'إن لم تكن شهادة الزواج موثقة فاستكمل توثيقها أولًا؛ قيد المولود لا يتم بدونها.',
        where: 'المحكمة الشرعية أو مكتب الزواج الموثق',
        gate: { questionId: 'q_marriage_cert', oneOf: [false] },
        documents: ['d_marriage_cert'],
      },
      {
        id: 's_ids',
        title: 'تجهيز بطاقات الهوية',
        description: 'بطاقة الأب شرط أساس للطلب، وأرفق بطاقة الأم عند توافرها.',
        documents: ['d_father_id', 'd_mother_id'],
      },
      {
        id: 's_office',
        title: 'مراجعة مكتب السجل المدني وتقديم طلب القيد',
        description: 'قدّم طلب القيد مع إعلام الميلاد والمستندات، وراجع الفرع البيانات أمامك قبل الاعتماد.',
        where: 'مكتب السجل المدني في محل السكن',
        requires: ['s_notice', 's_ids'],
      },
      {
        id: 's_late',
        title: 'استكمال إجراءات القيد المتأخر',
        description: 'بعد سنة من الميلاد يُطلب إذن قيد متأخر من مدير الفرع، وقد تشمل المراجعة تحقيقًا موقعيًا أو تعهدًا وفق تعليمات الفرع.',
        gate: { questionId: 'q_child_age', oneOf: ['from_1y', 'over_15y'] },
        requires: ['s_office'],
        documents: ['d_late_permission', 'd_parent_birth_certs'],
        note: 'مدة الدورة تزيد هنا؛ استفسر من الفرع عن مستندات التحقيق المطلوبة مسبقًا.',
      },
      {
        id: 's_collect',
        title: 'استلام شهادة الميلاد والتحقق منها',
        description: 'راجع كل بيانات الشهادة (الاسم بالكامل، تاريخ الميلاد، أسماء الوالدين) قبل الاستلام؛ تصحيح الخطأ لاحقًا يمر بمسار منفصل أطول.',
        requires: ['s_office'],
      },
    ],
  },

  // ============================================================
  // 2) بطاقة شخصية لأول مرة
  // ============================================================
  {
    id: 'national-id',
    title: 'إصدار بطاقة شخصية لأول مرة',
    authority: 'السجل المدني والوجود العام',
    summary: 'قيد البالغ في السجل المدني واستخراج بطاقة شخصية سارية.',
    audience: 'كل من بلغ سن البطاقة ولا يحمل بطاقة سارية',
    guideNote: GUIDE_NOTE_AR,
    questions: [
      {
        id: 'q_has_birth_cert',
        label: 'هل لديك شهادة ميلاد موثقة؟',
        type: 'boolean',
        help: 'شهادة الميلاد أساس قيد البطاقة الشخصية.',
      },
      {
        id: 'q_family_doc',
        label: 'هل لديك مستند عائلي داعم (دفتر عائلة أو شهادة قيد والدين)؟',
        type: 'boolean',
      },
    ],
    documents: [
      { id: 'd_birth_cert', label: 'شهادة الميلاد الموثقة' },
      {
        id: 'd_family_doc',
        label: 'مستند عائلي داعم (دفتر عائلة أو قيد والدين)',
        note: 'يُطلب عادة عند القيد لأول مرة.',
      },
      { id: 'd_photos_id', label: 'صور شخصية حديثة', note: 'وفق مواصفات الفرع (خلفية وحجم) — استفسر عن العدد.' },
    ],
    steps: [
      {
        id: 's_birth',
        title: 'استخراج شهادة الميلاد',
        description: 'إن لم تكن لديك شهادة ميلاد موثقة فابدأ بقيد المولود في السجل المدني ثم عد لهذا المسار.',
        where: 'مكتب السجل المدني',
        gate: { questionId: 'q_has_birth_cert', oneOf: [false] },
        documents: ['d_birth_cert'],
      },
      {
        id: 's_family_doc',
        title: 'تجهيز المستند العائلي الداعم',
        description: 'أعدّ دفتر العائلة أو شهادة قيد الوالدين إن توافرت؛ تسرّع مراجعة القيد.',
        gate: { questionId: 'q_family_doc', oneOf: [true] },
        documents: ['d_family_doc'],
      },
      {
        id: 's_photos',
        title: 'تجهيز الصور الشخصية',
        description: 'صور حديثة وفق مواصفات الفرع المعلنة في مدينتك.',
        documents: ['d_photos_id'],
      },
      {
        id: 's_form',
        title: 'تعبئة استمارة القيد في الفرع',
        description: 'تعبئة الاستمارة ومراجعة البيانات أمام الموظف قبل اعتمادها.',
        where: 'مكتب السجل المدني في محل السكن',
      },
      {
        id: 's_fingerprint',
        title: 'التوقيع والبصمة',
        description: 'إتمام التوقيع والبصمة في الفرع بعد التحقق من الاستمارة.',
        requires: ['s_form'],
      },
      {
        id: 's_collect',
        title: 'متابعة الطلب واستلام البطاقة',
        description: 'تابع جاهزية البطاقة ثم راجع بياناتها كاملة عند الاستلام.',
        requires: ['s_form', 's_fingerprint', 's_photos'],
      },
    ],
  },

  // ============================================================
  // 3) جواز سفر — إصدار جديد
  // ============================================================
  {
    id: 'passport-new',
    title: 'إصدار جواز سفر لأول مرة',
    authority: 'مصلحة الجوازات والسفر والتصاريح',
    summary: 'تجهيز مستندات الإصدار الأول لجواز سفر يمني وتقديمها في مصلحة الجوازات.',
    audience: 'المواطن الحامل لبطاقة شخصية أو المستعد لإصدارها',
    guideNote: GUIDE_NOTE_AR,
    questions: [
      { id: 'q_has_national_id', label: 'هل لديك بطاقة شخصية سارية؟', type: 'boolean' },
      { id: 'q_has_birth_cert', label: 'هل لديك شهادة ميلاد موثقة؟', type: 'boolean' },
    ],
    documents: [
      { id: 'd_national_id', label: 'بطاقة شخصية سارية' },
      { id: 'd_birth_cert_pass', label: 'شهادة الميلاد الموثقة' },
      { id: 'd_photos_pass', label: 'صور شخصية حديثة', note: 'وفق مواصفات المصلحة (خلفية بيضاء عادةً) — تأكد من العدد المعلن.' },
      { id: 'd_work_proof', label: 'مستند داعم حسب حالتك (تعهد/إفادة جهة عمل أو دراسة)', note: 'تختلف حسب الحالة والفرع — استفسر مسبقًا.' },
    ],
    steps: [
      {
        id: 's_id',
        title: 'إصدار بطاقة الشخصية',
        description: 'إن لم تكن لديك بطاقة سارية فابدأ بمسار إصدار البطاقة الشخصية؛ إنها أول مستند يطلبه الجواز.',
        where: 'مكتب السجل المدني',
        gate: { questionId: 'q_has_national_id', oneOf: [false] },
        documents: ['d_national_id'],
      },
      {
        id: 's_birth',
        title: 'تجهيز شهادة الميلاد',
        description: 'أصل شهادة الميلاد الموثقة جاهزًا مع نسخة.',
        gate: { questionId: 'q_has_birth_cert', oneOf: [false] },
        documents: ['d_birth_cert_pass'],
      },
      {
        id: 's_photos',
        title: 'تجهيز الصور الشخصية',
        description: 'التزم بمواصفات صور الجواز المعلنة حتى لا يُرفض الطلب للشكل فقط.',
        documents: ['d_photos_pass'],
      },
      {
        id: 's_support',
        title: 'تجهيز المستند الداعم حسب الحالة',
        description: 'جهّز التعهد أو إفادة جهة العمل أو الدراسة وفق ما يطلبه الفرع لحالتك.',
        documents: ['d_work_proof'],
      },
      {
        id: 's_submit',
        title: 'تقديم الطلب في مصلحة الجوازات',
        description: 'قدّم الملف كاملًا في فرع محافظتك وأكمل تعبئة النموذج الرسمي هناك.',
        where: 'فرع مصلحة الجوازات في محافظتك',
        requires: ['s_id', 's_birth', 's_photos', 's_support'],
      },
      {
        id: 's_collect',
        title: 'متابعة الجواز واستلامه',
        description: 'تابع جاهزية الجواز ثم راجع البيانات وصلاحيته عند الاستلام قبل مغادرة الفرع.',
        requires: ['s_submit'],
      },
    ],
  },

  // ============================================================
  // 4) جواز سفر — تجديد
  // ============================================================
  {
    id: 'passport-renewal',
    title: 'تجديد جواز سفر',
    authority: 'مصلحة الجوازات والسفر والتصاريح',
    summary: 'تجديد جواز منتهٍ أو قارب على الانتهاء أو تالف أو فاقد.',
    audience: 'حامل جواز سفر يمني سابق',
    guideNote: GUIDE_NOTE_AR,
    questions: [
      {
        id: 'q_old_available',
        label: 'هل الجواز القديم متوافر لديك (وليس فاقدًا)؟',
        type: 'boolean',
      },
      {
        id: 'q_data_changed',
        label: 'هل تغيّرت بياناتك الأساسية عن الجواز القديم (اسم أو صياغة)؟',
        type: 'boolean',
      },
    ],
    documents: [
      { id: 'd_old_passport', label: 'الجواز الحالي (المنتهي أو التالف)' },
      {
        id: 'd_lost_report',
        label: 'بلاغ فقدان وبيان من الفرع',
        note: 'يُستبدل بالجواز عند فقدانه.',
        issuedBy: 'مكتب السجل المدني أو الجهة الأمنية المختصة',
      },
      { id: 'd_national_id_renew', label: 'بطاقة شخصية سارية' },
      { id: 'd_correction_doc', label: 'مستند تصحيح البيانات في السجل المدني', note: 'إن تغيّرت البيانات، فالتصحيح يبدأ من السجل المدني لا من الجوازات.' },
      { id: 'd_photos_renew', label: 'صور شخصية حديثة', note: 'وفق مواصفات المصلحة المعلنة.' },
    ],
    steps: [
      {
        id: 's_lost',
        title: 'استكمال بلاغ الفقدان',
        description: 'عند فقدان الجواز أعدّ بلاغ فقدان وبيان الفرع بدل الجواز القديم قبل التقديم.',
        gate: { questionId: 'q_old_available', oneOf: [false] },
        documents: ['d_lost_report'],
        note: 'الفقدان يضيف تعهدًا عادةً — استفسر عن صيغته في الفرع.',
      },
      {
        id: 's_correct_data',
        title: 'تصحيح البيانات في السجل المدني أولًا',
        description: 'إن تغيّرت بياناتك فصحّحها في السجل المدني قبل التجديد حتى تتطابق بيانات الجواز الجديد مع البطاقة.',
        where: 'مكتب السجل المدني',
        gate: { questionId: 'q_data_changed', oneOf: [true] },
        documents: ['d_correction_doc'],
      },
      {
        id: 's_photos',
        title: 'تجهيز الصور الشخصية',
        description: 'صور حديثة وفق مواصفات المصلحة.',
        documents: ['d_photos_renew'],
      },
      {
        id: 's_submit',
        title: 'تقديم طلب التجديد في مصلحة الجوازات',
        description: 'قدّم الجواز القديم (أو بلاغ الفقدان) مع البطاقة والصور واملأ نموذج التجديد.',
        where: 'فرع مصلحة الجوازات في محافظتك',
        requires: ['s_lost', 's_correct_data', 's_photos'],
        documents: ['d_old_passport', 'd_national_id_renew'],
      },
      {
        id: 's_collect',
        title: 'استلام الجواز الجديد',
        description: 'راجع البيانات المطبوعة عند الاستلام فورًا؛ الخطأ المكتشف لاحقًا يعني دورة جديدة.',
        requires: ['s_submit'],
      },
    ],
  },

  // ============================================================
  // 5) قيد زواج
  // ============================================================
  {
    id: 'marriage-registration',
    title: 'قيد الزواج في السجل المدني',
    authority: 'السجل المدني والوجود العام',
    summary: 'توثيق الزواج واستخراج شهادة القيد الرسمية بعد إتمام الفحص الطبي والمستندات.',
    audience: 'الزوجان (أو أحد الطرفين بتفويض)',
    guideNote: GUIDE_NOTE_AR,
    questions: [
      {
        id: 'q_medical_done',
        label: 'هل أتم الطرفان فحص ما قبل الزواج؟',
        type: 'boolean',
      },
      {
        id: 'q_docs_ready',
        label: 'هل بطاقتا الهوية وشهادتا الميلاد متوافرتان للطرفين؟',
        type: 'boolean',
      },
    ],
    documents: [
      {
        id: 'd_medical_cert',
        label: 'شهادة الفحص الطبي لكل طرف',
        issuedBy: 'مركز صحي معتمد للفحص قبل الزواج',
      },
      { id: 'd_id_each', label: 'بطاقة شخصية لكل طرف' },
      { id: 'd_birth_each', label: 'شهادة ميلاد لكل طرف' },
      {
        id: 'd_guardian_id',
        label: 'هوية ولي الأمر أو الوكيل',
        note: 'تُطلب عند التوقيع بالوكالة أو وفق تنظيمات الفرع.',
      },
    ],
    steps: [
      {
        id: 's_medical',
        title: 'إجراء الفحص الطبي للطرفين',
        description: 'احرص على أن الفحص من مركز معتمد وأن الشهادتين سارتان وقت التقديم.',
        where: 'مركز صحي معتمد للفحص قبل الزواج',
        gate: { questionId: 'q_medical_done', oneOf: [false] },
        documents: ['d_medical_cert'],
      },
      {
        id: 's_docs',
        title: 'تجهيز بطاقات الهوية وشهادات الميلاد',
        description: 'أصل المستندات مع نسخ لكل طرف.',
        gate: { questionId: 'q_docs_ready', oneOf: [false] },
        documents: ['d_id_each', 'd_birth_each'],
      },
      {
        id: 's_guardian',
        title: 'توفير هوية ولي الأمر أو الوكيل عند الحاجة',
        description: 'إن كان التوقيع بالوكالة أو طلب الفرع ذلك، جهّز هوية الوكيل ووثيقة الوكالة.',
        documents: ['d_guardian_id'],
        note: 'ليست مطلوبة دائمًا — استفسر من الفرع عن حالتك.',
      },
      {
        id: 's_office',
        title: 'مراجعة مكتب السجل المدني لإتمام القيد',
        description: 'قدّم المستندات كاملة وراجع بيانات الزوجين أمام الموظف قبل الاعتماد.',
        where: 'مكتب السجل المدني',
        requires: ['s_medical', 's_docs'],
      },
      {
        id: 's_collect',
        title: 'استلام شهادة قيد الزواج',
        description: 'راجع أسماء الطرفين وتاريخ القيد عند الاستلام واحتفظ بنسخة مع أوراق العائلة.',
        requires: ['s_office'],
      },
    ],
  },

  // ============================================================
  // 6) تصحيح بيانات في السجل المدني
  // ============================================================
  {
    id: 'registry-correction',
    title: 'تصحيح بيانات في السجل المدني',
    authority: 'السجل المدني والوجود العام',
    summary: 'تصحيح خطأ إملائي أو بيانات أساسية أو تغيير يتطلب سندًا في قيودك.',
    audience: 'من اكتشف خطأ في بطاقته أو شهادته أو قيوده',
    guideNote: GUIDE_NOTE_AR,
    questions: [
      {
        id: 'q_correction_type',
        label: 'ما نوع التصحيح المطلوب؟',
        type: 'choice',
        help: 'نوع التصحيح يحدد السند المطلوب ومدة الدورة.',
        options: [
          { id: 'spelling', label: 'خطأ إملائي في الاسم أو التاريخ', note: 'الأسهل والأسرع عادةً.' },
          { id: 'core', label: 'خطأ في بيانات أساسية (اسم والد/تاريخ/قيد)', note: 'يحتاج سندًا موثقًا.' },
          { id: 'legal', label: 'تغيير يتطلب سندًا قضائيًا', note: 'يبدأ من المحكمة المختصة.' },
        ],
      },
      {
        id: 'q_has_support',
        label: 'هل لديك مستند سند يدعم التصحيح؟',
        type: 'boolean',
      },
    ],
    documents: [
      { id: 'd_support_doc', label: 'مستند السند (شهادة أو مستند رسمي موثق)' },
      { id: 'd_court_order', label: 'حكم أو قرار قضائي', note: 'لتصحيحات التغيير الجوهري.', issuedBy: 'المحكمة المختصة' },
      { id: 'd_affidavit', label: 'تعهد تصحيح بيانات', issuedBy: 'مكتب السجل المدني' },
      { id: 'd_my_id', label: 'بطاقة شخصية سارية' },
    ],
    steps: [
      {
        id: 's_legal',
        title: 'استكمال السند القضائي',
        description: 'التصحيحات التي تغير الجوهر (مثل تغيير اسم كامل) تبدأ بحكم أو قرار من المحكمة المختصة.',
        where: 'المحكمة المختصة',
        gate: { questionId: 'q_correction_type', oneOf: ['legal'] },
        documents: ['d_court_order'],
      },
      {
        id: 's_support',
        title: 'تجهيز مستند السند',
        description: 'جهّز المستند الذي يثبت التصحيح الصحيح (شهادة أصل، قيد أقدم، مستند رسمي).',
        gate: { questionId: 'q_has_support', oneOf: [false] },
        documents: ['d_support_doc'],
      },
      {
        id: 's_affidavit',
        title: 'تعبئة تعهد التصحيح',
        description: 'تعبئة تعهد التصحيح في الفرع وتوقيعه وفق الصيغة المعتمدة.',
        where: 'مكتب السجل المدني',
        documents: ['d_affidavit'],
      },
      {
        id: 's_submit',
        title: 'تقديم طلب التصحيح في الفرع',
        description: 'قدّم التعهد مع السند وبطاقتك، واطلب رقم مرجعي لمتابعة الطلب.',
        where: 'مكتب السجل المدني الذي سُجل فيه القيد',
        requires: ['s_affidavit', 's_support', 's_legal'],
        documents: ['d_my_id'],
      },
      {
        id: 's_follow',
        title: 'متابعة القرار حتى صدوره',
        description: 'تابع دوريًا حتى صدور قرار التصحيح؛ بعض التصحيحات تُحال للمراجعة فتطول الدورة.',
        requires: ['s_submit'],
      },
      {
        id: 's_update_docs',
        title: 'تحديث المستندات المرتبطة',
        description: 'بعد صدور التصحيح حدّث البطاقة والجواز وما يرتبط بها ليتطابق الجميع وضمن نفس الصياغة.',
        requires: ['s_follow'],
        note: 'التطابق بين المستندات يمنع رفض معاملاتك لاحقًا.',
      },
    ],
  },

  // ============================================================
  // 7) رخصة قيادة جديدة
  // ============================================================
  {
    id: 'driving-license',
    title: 'إصدار رخصة قيادة جديدة',
    authority: 'إدارة المرور',
    summary: 'التدريب والفحوص المطلوبة لإصدار رخصة قيادة سارية.',
    audience: 'المتقدم للحصول على رخصة قيادة لأول مرة',
    guideNote: GUIDE_NOTE_AR,
    questions: [
      { id: 'q_has_national_id_dl', label: 'هل لديك بطاقة شخصية سارية؟', type: 'boolean' },
      { id: 'q_trained', label: 'هل أكملت التدريب في مدرسة قيادة معتمدة؟', type: 'boolean' },
    ],
    documents: [
      { id: 'd_national_id_dl', label: 'بطاقة شخصية سارية' },
      { id: 'd_medical_dl', label: 'شهادة صحية من جهة معتمدة', issuedBy: 'مركز صحي معتمد' },
      { id: 'd_training_dl', label: 'إفادة إتمام التدريب من مدرسة القيادة', issuedBy: 'مدرسة قيادة معتمدة' },
      { id: 'd_photos_dl', label: 'صور شخصية حديثة', note: 'وفق مواصفات إدارة المرور.' },
    ],
    steps: [
      {
        id: 's_id',
        title: 'إصدار بطاقة الشخصية',
        description: 'بطاقة الشخصية السارية شرط التسجيل؛ إن لم تكن لديك فابدأ بمسار البطاقة الشخصية.',
        where: 'مكتب السجل المدني',
        gate: { questionId: 'q_has_national_id_dl', oneOf: [false] },
        documents: ['d_national_id_dl'],
      },
      {
        id: 's_medical',
        title: 'إجراء الشهادة الصحية',
        description: 'من جهة صحية معتمدة وفق نموذج إدارة المرور.',
        documents: ['d_medical_dl'],
      },
      {
        id: 's_training',
        title: 'إتمام التدريب في مدرسة قيادة معتمدة',
        description: 'التسجيل والحضور الكامل للحصص حتى إفادة الإتمام.',
        where: 'مدرسة قيادة معتمدة',
        gate: { questionId: 'q_trained', oneOf: [false] },
        documents: ['d_training_dl'],
      },
      {
        id: 's_theory',
        title: 'اختبار النظري',
        description: 'اختبار قواعد المرور في إدارة المرور بعد استكمال المستندات.',
        where: 'إدارة المرور في محافظتك',
        requires: ['s_id', 's_medical'],
        documents: ['d_photos_dl'],
      },
      {
        id: 's_practical',
        title: 'اختبار العملي',
        description: 'اختبار القيادة الفعلي بعد نجاح النظري وإتمام التدريب.',
        where: 'إدارة المرور في محافظتك',
        requires: ['s_theory', 's_training'],
      },
      {
        id: 's_collect',
        title: 'استلام الرخصة',
        description: 'راجع فصيلة الرخصة وبياناتها عند الاستلام واحتفظ بأرقام المرجعية.',
        requires: ['s_practical'],
      },
    ],
  },
];

/** كتالوج الإجراءات المعتمد في هذه الإصدارة (7 إجراءات) — مطبَّع عبر مخطط Zod. */
export const PROCEDURES: readonly Procedure[] = PROCEDURE_SEEDS.map(
  (seed) => ProcedureSchema.parse(seed),
);

/** جلب إجراء بمعرفه — null إن لم يوجد. */
export function getProcedure(id: string): Procedure | null {
  return PROCEDURES.find((procedure) => procedure.id === id) ?? null;
}
