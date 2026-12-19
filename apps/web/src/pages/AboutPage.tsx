import { API_VERSION, GUIDE_NOTE_AR, REPO_URL, PROCEDURES } from '@masar/shared';

/** عن مسار — الفكرة والحدود الصريحة وواجهة الـ API العامة والرخصة. */
export function AboutPage(): JSX.Element {
  const totalSteps = PROCEDURES.reduce((total, procedure) => total + procedure.steps.length, 0);
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-xl font-bold">عن مسار</h1>
        <p className="mt-2 text-sm leading-7 text-slate-300">
          مسار مرشد مفتوح المصدر للإجراءات المدنية اليمنية: يحول المتطلبات الإدارية المتفرقة
          إلى خطة شخصية صريحة — خطوات بحالات واضحة ومستندات مجمعة بلا تكرار — تعمل دون اتصال.
          {totalSteps} خطوة موثقة في {PROCEDURES.length} إجراءً في هذه الإصدارة، وكلها إرشادية
          قابلة للتصحيح عبر البلاغات.
        </p>
      </header>

      <section className="warn-note">
        <p className="font-bold">حدود الدليل — صراحةً وبلا غموض</p>
        <p className="mt-1 leading-6">{GUIDE_NOTE_AR}</p>
      </section>

      <section className="card">
        <h2 className="text-base font-bold">مبادئ التصميم</h2>
        <ul className="mt-3 space-y-2 text-sm leading-7 text-slate-300">
          <li>▪ المحرك النقي واحد: نفس القواعد تحسب الخطة في الخادم والمتصفح والاختبارات.</li>
          <li>▪ الحالات معلنة لا مخفية: جاهزة الآن، تنتظر خطوات، لا تنطبق عليك، بحاجة إجابة.</li>
          <li>▪ لا افتراضات: السؤال بلا إجابة يجعل خطته «بحاجة إلى إجابة» ولا نتحكم لحظة أسرع.</li>
          <li>▪ الكتالوج بمراجعة بشرية: بلاغات التصحيح لا تُنشر تلقائيًا أبدًا.</li>
          <li>▪ الخصوصية بالتصميم: خطتك وإجاباتك تعيش في جهازك فقط — لا حساب ولا خادم يجمعها.</li>
        </ul>
      </section>

      <section className="card">
        <h2 className="text-base font-bold">واجهة برمجية عامة</h2>
        <p className="mt-2 text-sm leading-7 text-slate-300">
          كل محتوى الدليل والخطة متاح عبر REST API موثق بعقود Zod مشتركة:
          <code className="mx-1 rounded bg-white/10 px-1.5 py-0.5 text-xs">GET /v1/procedures</code>
          و
          <code className="mx-1 rounded bg-white/10 px-1.5 py-0.5 text-xs">GET /v1/procedures/:id</code>
          و
          <code className="mx-1 rounded bg-white/10 px-1.5 py-0.5 text-xs">POST /v1/resolve</code>
          — انظر docs/api.http في المستودع.
        </p>
      </section>

      <section className="card">
        <h2 className="text-base font-bold">المستودع والمساهمة</h2>
        <p className="mt-2 text-sm leading-7 text-slate-300">
          الكود رخصة MIT والبيانات المرجعية تُعدَّل بمساهمات مُراجعة:
        </p>
        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-block text-sm font-bold text-amber-300 hover:underline"
        >
          {REPO_URL}
        </a>
        <p className="mt-2 text-xs text-slate-500">الإصدار {API_VERSION} — رخصة MIT.</p>
      </section>
    </div>
  );
}
