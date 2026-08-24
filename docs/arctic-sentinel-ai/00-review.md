# Arctic Sentinel AI — بررسی کارشناسی طرح اولیه

وضعیت: بازبینی نقادانه blueprint، پیش از شروع پیاده‌سازی
تاریخ بازبینی: ۲۰۲۶-۰۸

---

## ۱. جمع‌بندی در یک پاراگراف

انتخاب مسئله (شکاف «دادهٔ علمی ← تصمیم مدیریتی») و انتخاب منطقه (Longyearbyen)
درست است. اما طرح فعلی سه اشکال ساختاری دارد: فرمول ریسک از نظر آماری قابل دفاع
نیست، برنامهٔ ارزیابی به‌دلیل نبود رویداد برچسب‌خورده اجراشدنی نیست، و بخش بزرگی از
سامانه هم‌اکنون توسط نهادهای نروژی در حال ساخت است. طرح باید از «پلتفرم جامع» به
«موتور باز و ممیزی‌پذیر شاخص ریسک» بازتعریف شود.

---

## ۲. اشکالات روش‌شناختی

### ۲.۱ هم‌خطی و دوبار شمردن در فرمول ریسک

طرح فعلی:

    Total Risk = 0.35*Climate + 0.35*Permafrost + 0.20*Infrastructure + 0.10*HumanExposure

مشکلات:

1. تخریب پرمافراست معلول دما و رژیم برف است. Climate و Permafrost همبستهٔ قوی‌اند؛
   جمع وزنی یعنی یک عامل دو بار شمرده می‌شود.
2. Model 3 ضربی تعریف شده (Exposure × Importance × Vulnerability) ولی در جمع کل
   به‌صورت جمعی وارد می‌شود — دو منطق ناسازگار.
3. Human Exposure در شهری با ~۲۴۰۰ نفر تقریباً ثابت است و واریانس اطلاعاتی ندارد.
4. وزن‌ها منبع ندارند.

جایگزین پیشنهادی — چارچوب استاندارد UNDRR/IPCC:

    Risk(zone) = Hazard(zone, t) × Exposure(zone) × Vulnerability(zone)

که در آن Hazard خودش از شاخص‌های فیزیکی ساخته می‌شود (نه از «امتیاز اقلیم»).
وزن‌ها در فایل کانفیگ باز + تحلیل حساسیت اجباری.

### ۲.۲ برنامهٔ ارزیابی اجراشدنی نیست

`Prediction accuracy` و `False alarm rate` نیازمند رویداد برچسب‌خورده‌اند.
Longyearbyen حدود پنج رویداد خسارت‌بار مستند دارد (بهمن ۱۹ دسامبر ۲۰۱۵،
رویدادهای پاییز ۲۰۱۶، بهمن ۲۰۱۷). با n≈5 نه آموزش ML ممکن است نه اعتبارسنجی.

معیارهای جایگزین که واقعاً قابل محاسبه‌اند:

- hindcast: آیا شاخص پیش از رویدادهای شناخته‌شده بالا می‌رود؟
- توافق با ارزیابی کارشناسی/نقشه‌های مخاطره موجود
- skill در برابر baseline ساده روی متغیرهای پیوستهٔ دارای برچسب:
  دمای زمین در گمانه، ضخامت لایه فعال، نرخ نشست InSAR

### ۲.۳ Model 3 با دادهٔ در دسترس قفل است

صفات سازه‌ای ساختمان (عمق و نوع شمع، تهویهٔ زیر کف، سال ساخت، بازسازی‌ها) دادهٔ باز
نیست. خروجی سطح‌ساختمان بدون این داده، تولید عدد بی‌پشتوانه است.

اقدام: در MVP واحد تحلیل = zone/بلوک. صفات دارایی ورودی دستی کاربر، با نمایش صریح
«این عدد از ورودی شماست، نه از داده».

### ۲.۴ مهار لایهٔ LLM

مدل زبانی نباید رتبه‌بندی ریسک تولید کند؛ فقط باید خروجی لایهٔ قطعی را روایت کند.
همان الگوی evidence layer در qadam: وقتی پیش‌شرط‌ها برقرار نیست، سیستم باید از
اظهارنظر امتناع کند نه اینکه حدس بزند.

### ۲.۵ مسئلهٔ نهادی و حقوقی (در طرح غایب بود)

NVE از ۲۰۱۵ مسئولیت قانونی هشدار مخاطرات زمینی Longyearbyen را دارد و سرویس
عملیاتی فعال دارد. خروجی این پروژه باید صراحتاً «ابزار پژوهشی تصمیم‌یار / کاوش
سناریو» برچسب بخورد، نه سرویس هشدار.

### ۲.۶ معماری بیش از حد سنگین برای MVP

PostgreSQL+PostGIS در گام اول لازم نیست. DuckDB + GeoParquet (یا SQLite+SpatiaLite)
کافی است و سرعت تکرار را چند برابر می‌کند.

---

## ۳. وضعیت پیشینه (prior art)

| لایه در طرح | آنچه موجود است |
|---|---|
| کل سامانه | ThawingLYR (۲۰۲۵–۲۰۲۷، UNIS + Nordland Research Institute، Research Council of Norway): ساخت «permafrost response system» برای همین شهر |
| حرکت زمین | InSAR Svalbard Ground Motion Service (NGU + NORCE + Norwegian Space Agency)، از فوریه ۲۰۲۶، پایلوت شامل Longyearbyen، Sentinel-1/SBAS، ۲۰۱۶–۲۰۲۴ |
| هشدار مخاطره | NVE / Varsom، تیم عملیاتی Longyearbyen از ۲۰۱۵، API باز regObs (NLOD / CC-BY) |
| پایش پرمافراست | cryo.met.no، گمانه‌های UNIS، PermaMeteoCommunity، PermaRICH |
| یکپارچه‌سازی داده | SIOS (Spatial Data Management System، ۲۶ شریک، داده باز) |
| شاخص ریسک زیرساخت | Hjort et al. 2018, Nature Communications — اجماع سه شاخص ژئوهزارد |
| دستیار زبانی | ClimSight (AWI/CliDyn، Nature Comms Earth & Env 2024)، متن‌باز |

نتیجه: هیچ لایه‌ای به‌تنهایی نوآوری نیست. مزیت رقابتی نمی‌تواند «داده» باشد.

---

## ۴. بازتعریف پیشنهادی

به‌جای «پلتفرم جامع»، هدف شود:

> موتور باز و ممیزی‌پذیر شاخص ریسک قطبی — لایهٔ ترجمهٔ شفاف و آزمون‌پذیر.

سؤال پژوهشی قابل انتشار که از دل آن درمی‌آید:

> آیا شاخص با کاهش کیفیت داده آبرومندانه افت می‌کند؟
> کالیبره روی Longyearbyen (دادهٔ عالی) → اجرا روی سکونتگاه پرمافراستی کم‌داده →
> اندازه‌گیری افت.

این سؤال هنوز پاسخ عمومی روشنی ندارد، و برخلاف طرح اصلی، توسط یک نفر قابل انجام است.

---

## ۵. نقشهٔ ۶ هفته‌ای (جایگزین ۶ ماه / ۵ نفره)

- هفته ۱ — ingestion + data manifest با provenance و لایسنس:
  Frost API (MET Norway)، InSAR Svalbard، cryo.met.no، regObs
- هفته ۲ — شاخص‌های فیزیکی: FDD/TDD، تقریب لایه فعال (Stefan)،
  زمان شروع پوشش برف، روزهای rain-on-snow، نرخ نشست InSAR تجمیع‌شده به zone
- هفته ۳ — موتور شاخص: وزن‌ها در YAML، تحلیل حساسیت، انتشار عدم‌قطعیت
- هفته ۴ — hindcast رویدادهای ۲۰۱۵/۲۰۱۶/۲۰۱۷ + انتشار صادقانهٔ شکست‌ها
- هفته ۵ — داشبورد + شبیه‌ساز سناریو که زنجیرهٔ فیزیکی را نشان دهد
- هفته ۶ — white paper + limitations + دیتاست باز

معیار پذیرش MVP: هر عدد روی صفحه در دو کلیک تا منبع و فرمولش قابل ردیابی باشد.

---

## ۶. منابع

- ThawingLYR — https://thawinglyr.com/about/ ، https://www.unis.no/project/permameteocommunity/
- Nordland Research Institute — https://nordlandsforskning.no/en/news/2025/research-help-longyearbyen-thawing-permafrost
- InSAR Svalbard (NGU) — https://www.ngu.no/en/geological-mapping/insar-svalbard
- InSAR Svalbard user manual — https://svalbard.insar.no/docs/User-manual-InSAR-Svalbard.pdf
- NVE regObs API — https://api.nve.no/doc/regobs/ ، https://www.varsom.no/en/about/regobs/
- MET Norway Frost API — https://frost.met.no/
- cryo.met.no permafrost — https://cryo.met.no/en/permafrost
- SIOS — https://sios-svalbard.org/
- Hjort et al. 2018 — https://www.nature.com/articles/s41467-018-07557-4
- ClimSight — https://github.com/CliDyn/climsight ، https://www.nature.com/articles/s43247-023-01199-1
