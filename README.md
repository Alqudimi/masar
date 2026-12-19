# مسار — مرشد الإجراءات المدنية اليمنية

> تعرف خطوات معاملتك ومستنداتها قبل أن تقص الخط — خطة شخصية تعمل دون اتصال.

**مسار** منصة يمنية مفتوحة المصدر تحول المتطلبات الإدارية المتفرقة إلى خطة شخصية صريحة:
اختر الإجراء، أجب عن أسئلة قصيرة، فتحصل على خطوات بحالات واضحة (جاهزة الآن / تنتظر خطوات /
لا تنطبق عليك / بحاجة إجابة) وقائمة مستندات مجمعة بلا تكرار — وكل ذلك يُحسب في جهازك
حتى بلا شبكة وبلا خادم.

| | |
|---|---|
| المستودع | https://github.com/Alqudimi/masar |
| الرخصة | MIT |
| الحالة | v0.1.0 — CI أخضر بالكامل |
| الواجهة | PWA عربية RTL (React + Vite + Tailwind) |
| الخدمة | REST API عامة (NestJS + Fastify + SQLite) |
| المحرك | TypeScript صارم + Zod + Vitest (41 خطوة، 7 إجراءات، 31 مستندًا) |

---

## المحتوى المرجعي (v0.1.0)

سبعة إجراءات مدنية موثقة بخطواتها ومستنداتها وأسئلتها التمهيدية:

1. **قيد مولود جديد واستخراج شهادة الميلاد** — بما في ذلك مسار القيد المتأخر بعد السنة.
2. **إصدار بطاقة شخصية لأول مرة** — من شهادة الميلاد إلى البصمة والاستلام.
3. **إصدار جواز سفر لأول مرة** — بطاقة، شهادة ميلاد، صور، مستند داعم، تقديم واستلام.
4. **تجديد جواز سفر** — مع مسار بلاغ الفقدان وتصحيح البيانات قبل التجديد.
5. **قيد الزواج في السجل المدني** — الفحص الطبي والمستندات والقيد والاستلام.
6. **تصحيح بيانات في السجل المدني** — خطأ إملائي / بيانات أساسية / سند قضائي.
7. **إصدار رخصة قيادة جديدة** — بطاقة، شهادة صحية، تدريب، اختباران، استلام.

> **تنويه صريح:** مسار دليل إرشادي مجتمعي ولا يمثل أي جهة رسمية. المتطلبات قد تختلف
> بين الفروع أو تتغير مع الزمن — تحقق دائمًا من الفرع المختص قبل السفر أو دفع أي رسوم،
> وأبلغنا بأي تصحيح عبر صفحة البلاغات أو issue.

## لماذا «خطة» وليست قائمة عامة؟

القوائم العامة تجهل حالتك: قيد المولود بعد سنة يضيف خطوات لا يحتاجها المولود حديثًا؛
الجواز الفاقد يمر ببلاغ فقدان لا يمر به المنتهي؛ التصحيح الجوهري يبدأ من المحكمة لا الفرع.
محرك مسار النقي يجعل هذه الفروق صريحة:

- **بوابات شرطية**: الخطوة تُطبق فقط إذا كانت إجابة سؤالها ضمن قيمها المعلنة.
- **متطلبات معلنة**: الخطوة تنتظر خطواتها السابقة بأسمائها، والمتطلب المستبعد
  بعدم انطباقه على المستخدم لا يعطّل السلسلة أبدًا.
- **بلا افتراضات**: السؤال بلا إجابة يجعل خطته «بحاجة إلى إجابة» — لا نتحكم لحظة أسرع.
- **مستندات مجمعة بلا تكرار**: تعريف واحد للمستند يشاركه عدة خطوات، فالقائمة نظيفة.

## البدء السريع

المتطلبات: Node.js 22+ و npm 10+.

```bash
# 1) تثبيت الاعتماديات
npm ci

# 2) بناء الحزمة المشتركة أولًا (العقود والمحرك والكتالوج)
npm run build -w packages/shared

# 3) تشغيل الخدمة على 3001 (SQLite + بذر بلاغات تجريبية موسومة [تجريبي])
npm run dev:api

# 4) تشغيل الواجهة على 5173 (وكلاء /v1 إلى الخدمة)
npm run dev:web
```

افتح `http://localhost:5173` — ستجد الإجراءات والخطط تعمل فورًا، وبعد أول زيارة
تعمل الواجهة كاملة دون اتصال (Service Worker + حساب محلي).

### الاختبارات والفحوص

```bash
npm run lint        # ESLint بأنواع صارمة (flat config)
npm run typecheck   # tsc لكل مساحة عمل
npm test            # Vitest — 47 اختبارًا (31 مشترك + 16 خادم)
npm run build       # بناء كامل: shared ثم api ثم web (PWA)
```

## واجهة برمجية عامة (API)

مثال: حل خطة شخصية عبر `POST /v1/resolve`:

```bash
curl -X POST http://localhost:3001/v1/resolve \
  -H 'Content-Type: application/json' \
  -d '{
    "procedure": "birth-registration",
    "answers": {"q_child_age": "under_1y", "q_marriage_cert": true, "q_home_birth": false},
    "completed": []
  }'
```

الاستجابة خطة كاملة: `steps` بحالاتها و`missingRequires` لكل خطوة منتظرة،
و`documentsNow` (مستندات الجاهز الآن) و`documentsAll` (المجمعة بلا تكرار)،
و`progress` بالنسبة المئوية.

| المسار | الوصف |
|---|---|
| `GET /health` | نبض الخدمة وإصدارها |
| `GET /v1/meta` | وصف الخدمة والإجراءات والتنويه الإرشادي |
| `GET /v1/pulse` | أعداد حقيقية: إجراءات وخطوات ومستندات وأسئلة وبلاغات |
| `GET /v1/procedures` | قائمة الإجراءات المرجعية بملخصاتها |
| `GET /v1/procedures/:id` | تفصيل إجراء كامل (أسئلة ومستندات وخطوات) |
| `POST /v1/resolve` | حل خطة شخصية (إجابات + خطوات مكتملة) |
| `GET /v1/reports` | بلاغات التصحيح المنشورة بعد المراجعة فقط |
| `POST /v1/reports` | إرسال بلاغ تصحيح (حد معدل لكل IP) |
| `GET /v1/admin/reports` | لوحة المشرف — يتطلب `x-admin-key` |
| `POST /v1/admin/reports/:id/review` | اعتماد/رفض بلاغ — مراجعة مكررة 409 |

مثال نداءات جاهز لتجربة مباشرة في `docs/api.http` (امتداد REST Client في VS Code).
أخطاء موحدة الشكل: `400 VALIDATION_ERROR` بتفاصيل عربية، `404 NOT_FOUND`،
`409 REPORT_ALREADY_REVIEWED`، `403 ADMIN_FORBIDDEN`، `429 RATE_LIMITED`.

## العمل دون اتصال (PWA)

الخطة تُحسب في المتصفح بالمحرك المشترك نفسه الذي يعمل على الخادم، لذلك:

- بعد أول زيارة تُخزن الواجهة كاملة (Service Worker عبر Workbox).
- كتالوج الإجراءات مرجعي محلي بالشيفرة — الخطة تعمل حتى بلا أي اتصال سابق.
- كل إجابة وخطوة تُكملها تعيش في جهازك فقط (`localStorage`) — لا حساب ولا خادم يجمعها.
- بلاغات التصحيح المكتوبة دون شبكة تدخل طابورًا محليًا ويُعاد إرسالها تلقائيًا.

## البنية

```
masar/
├── apps/
│   ├── api/        # NestJS + Fastify + SQLite — معمارية نظيفة رباعية الطبقات
│   └── web/        # React + Vite + Tailwind — PWA عربية RTL
├── packages/
│   └── shared/     # عقود Zod + المحرك النقي + الكتالوج المرجعي + التنسيقات العربية
└── docs/           # أمثلة نداءات API
```

المحرك والكتالوج في `packages/shared` — **مصدر حقيقة واحد** يُستهلك في الخادم
والمتصفح والاختبارات بلا أي نسخة مكررة. التفاصيل في [ARCHITECTURE.md](ARCHITECTURE.md).

## المساهمة

نرحب بأي مساهمة — أهمها تصحيح المحتوى المرجعي: خطوة ناقصة، مستند مكرر، صياغة غير دقيقة.
انظر [CONTRIBUTING.md](CONTRIBUTING.md)؛ البلاغات تُراجع بشرًا قبل النشر، وتعديل الكتالوج
يمر بمراجعة PR عادية. أبلِّغ عن ثغرة أمنية عبر [SECURITY.md](SECURITY.md) لا بـ issue عام.

## الرخصة

MIT — انظر [LICENSE](LICENSE).

---

# Masar — The Yemeni Civil-Procedures Guide (English)

**Masar** (meaning "path") is an open-source Yemeni platform that turns scattered
bureaucratic requirements into an explicit, personal plan: pick a procedure, answer a few
questions, and get steps with clear statuses (ready now / waiting on previous steps /
not applicable to you / needs an answer) plus a deduplicated documents checklist —
computed entirely on your device, offline-first.

### What's inside (v0.1.0)

Seven civil procedures with full step/document/question catalogs: birth registration
(including late registration), first national ID, first passport, passport renewal
(with lost-passport and data-correction branches), marriage registration, civil-registry
data correction, and driving license issuance.

### Architecture

- **`packages/shared`** — single source of truth: Zod contracts, the pure path-resolution
  engine, the code-managed procedures catalog, and Arabic formatters. Runs identically on
  server, browser, and tests.
- **`apps/api`** — NestJS + Fastify + SQLite public REST API in a clean four-layer
  architecture (domain / application / infrastructure / presentation), with rate limiting
  and an admin review flow for community correction reports (review-before-publish,
  `409` on double review, fully locked admin routes when `ADMIN_KEY` is unset).
- **`apps/web`** — Arabic RTL React PWA (Vite + Tailwind). The plan is computed locally
  with the shared engine; answers and completed steps live in the device only.
  An offline queue re-sends community reports written without network.

### Engineering guarantees

- Strict TypeScript everywhere; shared Zod contracts validate every request/response.
- 47 Vitest tests (31 shared + 16 API) + a live smoke script covering the full report
  cycle (`403` guards, `409` conflicts, `400` validations) and SQLite restart survival.
- CI: install → build shared → lint → typecheck → test → build, all green.
- Honest data policy: guidance-only content, no fees/timelines/address claims; the
  catalog changes only through human-reviewed PRs and reports.

### Quick start

```bash
npm ci
npm run build -w packages/shared
npm run dev:api   # http://localhost:3001
npm run dev:web   # http://localhost:5173
```

Public API example — resolve a personal plan:

```bash
curl -X POST http://localhost:3001/v1/resolve \
  -H 'Content-Type: application/json' \
  -d '{"procedure":"birth-registration","answers":{"q_child_age":"under_1y","q_marriage_cert":true,"q_home_birth":false},"completed":[]}'
```

### Disclaimer

Masar is a community guidance tool, not an official source. Requirements differ between
offices and change over time — always verify with the responsible office. Contributions
that improve accuracy are the most valuable ones.

License: MIT.
