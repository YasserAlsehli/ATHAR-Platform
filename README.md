# ATHAR · Regional Analysis of Saudi Nonprofits

<div dir="rtl"><strong>أثر | تحليل توزيع الجهات غير الربحية والمستفيدين في مناطق المملكة</strong></div>

**[Live platform · استعرض منصة أثر](https://yasseralsehli.github.io/ATHAR-Platform/)**

Python · K-Means · JavaScript · GitHub Pages

---

<details>
<summary><strong>🇬🇧 English — Click to expand</strong></summary>

<div dir="ltr">

I developed ATHAR to compare how nonprofit organizations and beneficiaries with disabilities are distributed across Saudi Arabia’s 13 regions.

I entered the project in Data Analysis Hackathon 2 (هاكاثون تحليل البيانات 2). It advanced through the first two stages and was one of **10 finalists** selected for a live presentation to the judging panel.

## What decision does ATHAR support?

The platform helps decision-makers identify which regions warrant closer review. It compares each region’s share of beneficiaries with its share of nonprofit organizations.

## My role

I helped prepare and analyze the data, developed the interactive platform and contributed to the presentation for the judges.

## Workflow

1. Cleaned the source files, standardized region names and aggregated the records by region in Python.
2. Calculated each region’s share of each national total and ranked regions by the size of the gap between those shares.
3. Built an interactive view for exploring and comparing regions.

The analysis notebook is stored on Google Drive and is separate from this repository.

## How to read the gap

**Gap in percentage points = regional share of beneficiaries − regional share of organizations**

Review priority depends on the absolute size of the gap. A gap above 3 percentage points has high priority, a gap above 1 and up to 3 has medium priority, and a gap of 1 or less has low priority. I used K-means clustering for a separate exploratory analysis.

## Key findings

- **Eastern Province** accounted for 14.97% of beneficiaries and 8.19% of organizations, a gap of **+6.78 percentage points**.
- **Qassim** had a gap of **−4.08 percentage points**.
- **Riyadh** had a gap of **−3.73 percentage points**.

The sign shows which share is larger. The size guides the order of review. The figures alone cannot establish service quality, a shortage or a surplus.

## Tools

- Python for data preparation and analysis.
- HTML, CSS and JavaScript for the interactive platform.
- CSV and JSON for aggregate data and reference files.
- GitHub Pages for hosting.

## Data sources

- Disability statistics for 2025.
- Regional beneficiary statistics for 2025.
- Data on nonprofit associations in Saudi Arabia.
- Nonprofit organization statistics for 2024.

[Map source](MAP_SOURCE.md) documents the regional boundaries.

## Repository contents

- `index.html` and `assets/` contain the website.
- `data/`, CSV and JSON files provide the data and references.
- `sa_regions.geojson` contains the regional boundaries.
- [QA report](QA_REPORT.md) records the site checks.
- `DejaVuSans.ttf` and `FONT_LICENSE.txt` contain the font and its license.

</div>

</details>

<details>
<summary><strong>🇸🇦 العربية — اضغط لاستعراض التفاصيل</strong></summary>

<div dir="rtl">

طوّرت منصة أثر لعرض تحليل توزيع الجهات غير الربحية والمستفيدين من الأشخاص ذوي الإعاقة في مناطق المملكة العربية السعودية.

مشروع تحليلي لدعم اتخاذ القرار في القطاع غير الربحي، شاركت به في هاكاثون تحليل البيانات 2، واجتزت المرحلتين الأولى والثانية، وصولًا إلى المرحلة النهائية ضمن 10 مشاريع متأهلة للعرض المباشر أمام لجنة التحكيم.

## نبذة وهدف المشروع

تساعد أثر على استكشاف الاختلاف بين التوزيع النسبي للجهات غير الربحية والمستفيدين من الأشخاص ذوي الإعاقة في مناطق المملكة، وتحديد المناطق التي تستحق مراجعة إضافية لدعم القرار.

## دوري في المشروع

شاركت في تحليل البيانات وتجهيزها وتطوير منصة أثر لعرض النتائج والمساهمة في العرض أمام لجنة التحكيم.

## منهجية العمل

1. جرى إعداد البيانات وتجميعها على مستوى المناطق ثم حساب حصة الجهات وحصة المستفيدين لكل منطقة.
2. تُحسب فجوة الحصتين بالنقاط المئوية وتُرتب المناطق للمراجعة حسب مقدار الفجوة.
3. تعرض المنصة النتائج في واجهة تفاعلية تتيح استكشاف المناطق ومقارنتها.

استُخدم Python في فحص البيانات وتوحيد أسماء المناطق وتجميع البيانات ومقارنتها، وتعرض المنصة مخرجات التحليل. دفتر التحليل محفوظ على Google Drive وغير مرفق بهذا المستودع.

## طريقة التحليل

يشمل التحليل 13 منطقة، ويقارن بين نسبة المستفيدين ونسبة الجهات في كل منطقة. حسبت الفجوة بالنقاط المئوية وفق المعادلة التالية.

**نسبة المستفيدين − نسبة الجهات**

وصنفت أولوية مراجعة المنطقة حسب القيمة المطلقة للفجوة. تكون الأولوية مرتفعة إذا تجاوزت 3 نقاط مئوية، ومتوسطة إذا تجاوزت نقطة وحتى 3 نقاط، ومنخفضة إذا كانت نقطة واحدة أو أقل. واستخدمت K-Means كتجميع استكشافي مستقل عن تصنيف الأولويات.

هذه المؤشرات تصف فرق التوزيع في البيانات المتاحة، ولا تثبت وحدها وجود نقص في الخدمات أو تقيس جودتها.

## أبرز النتائج

- **المنطقة الشرقية:** حصة المستفيدين 14.97٪ مقابل 8.19٪ للجهات، بفجوة **+6.78 نقطة مئوية**.
- **القصيم:** فجوة **−4.08 نقاط مئوية**.
- **الرياض:** فجوة **−3.73 نقاط مئوية**.

تُستخدم القيم المطلقة في تحديد أولوية المراجعة، بينما توضح الإشارة اتجاه الفرق بين الحصتين. لا تعني الفجوة السالبة أو الموجبة وحدها وجود فائض أو نقص في الخدمات.

## الأدوات والتقنيات

- **Python:** تحليل البيانات وإعداد مخرجات التحليل.
- **HTML وCSS وJavaScript:** بناء واجهة المنصة التفاعلية.
- **CSV وJSON:** تخزين البيانات المجمعة والمراجع التي تستخدمها المنصة.
- **GitHub Pages:** نشر المنصة.

## مصادر البيانات

اعتمد المشروع على أربعة ملفات بيانات:

- إحصاءات ذوي الإعاقة لعام 2025.
- إحصائية المستفيدين حسب مناطق المملكة لعام 2025.
- بيانات الجمعيات الأهلية في السعودية.
- إحصاءات منظمات القطاع غير الربحي لعام 2024.

مصدر بيانات الخريطة موضح في [ملف مصدر الخريطة](MAP_SOURCE.md).

## محتويات المستودع

- `index.html` و`assets/`: ملفات الموقع.
- `data/` وملفات CSV وJSON: بيانات ومراجع تستخدمها المنصة.
- `sa_regions.geojson`: بيانات حدود مناطق المملكة.
- [تقرير الفحص](QA_REPORT.md): توثيق فحوصات الموقع.
- `DejaVuSans.ttf` و`FONT_LICENSE.txt`: الخط المستخدم ومعلومات ترخيصه.

الموقع منشور على GitHub Pages، ويُفتح من الرابط الموجود في بداية الملف.

</div>

</details>
