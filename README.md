# نِبراس | Nibras — منصة الاختبارات التفاعلية (AR / EN)

![Nibras Preview](./Prev_Img.png)

منصة اختبارات معرفية تفاعلية ثنائية اللغة (**العربية / English**) مبنية باستخدام **React 18** و**Vite 6** و**Supabase**، تتيح للمستخدمين اختبار معلوماتهم بدون تكرار للأسئلة، ومنافسة أصدقائهم بنفس الاختبار، والتسجيل الفوري في لوحة متصدرين عالمية حية.

**رابط المعاينة المباشرة | Live Demo:** [https://quiz-app-23.vercel.app](https://quiz-app-23.vercel.app/)

---

## أبرز المميزات | Key Features

- **دعم كامل للعربية والإنجليزية (`RTL / LTR`)**: تبديل فوري للغة والاتجاه والخطوط (`Cairo` & `Plus Jakarta Sans`).
- **محرك ذكي لمنع تكرار الأسئلة (`Zero-Repeat Engine`)**: مخزون مدمج يضم **332+ سؤالاً محققاً** (172 بالعربية + 160 بالإنجليزية مع شرح معرفي لكل سؤال) إلى جانب ربط `OpenTDB Session Token` بحيث لا يتكرر أي سؤال سبق عرضه.
- **لوحة متصدرين عالمية حية (`Supabase PostgreSQL + Realtime`)**: تسجيل تلقائي ومؤمّن عبر سياسات `Row Level Security (RLS)` لعرض ترتيب جميع اللاعبين لحظياً.
- **تحدي الأصدقاء بنفس الأسئلة (`Challenge Link`)**: مشاركة رابط قصير مشفر يتيح لصديقك خوض نفس الأسئلة تماماً ومقارنة النتيجة وجهاً لوجه.
- **وسائل مساعدة أثناء الاختبار**: حذف إجابتين خاطئتين (`50/50`)، وتجميد المؤقت (`-15` ثانية إضافية قبل استكمال العداد الأصلي)، مع عداد سلسلة الإجابات الصحيحة المتتالية.
- **شهادة نتيجة عالية الدقة (`Canvas 2D PNG`)**: توليد وتحميل شهادة النتيجة بالعربية والإنجليزية بدقة `1400×920` في الوضعين الداكن والفاتح.

---

## التقنيات المستخدمة | Tech Stack

- **Frontend:** React 18, Vite 6, React Router v6, Framer Motion
- **Database & Realtime:** Supabase (PostgreSQL, Row-Level Security, Realtime Channels)
- **Graphics & Export:** Native HTML5 Canvas 2D Certificate Renderer, Canvas Confetti

---

## التشغيل محلياً | Getting Started

```bash
npm install
npm run dev
```

لبناء ومعاينة نسخة الإنتاج:

```bash
npm run build
npm run preview
```

---

Developed by **Mohamed Saleh**
