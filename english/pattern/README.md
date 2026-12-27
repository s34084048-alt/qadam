# قدم الگو

یک قالب ثابت با یک جای خالی: «How's your ___?». پنج سطح A1 تا C1 و ۶۱ واحد، در هر واحد ۳ قالب؛ در مجموع ۱۸۳ قالب. هر قالب یک درس با ۳۰ مثال است (۵۴۹۰ جمله) و هر جمله یک بار هم عوض می‌شود: سؤالی، منفی، گذشته، درباره‌ی او و... (۳۶۶۰ جمله‌ی دیگر).

- درس هفت‌مرحله‌ای: ببین و بشنو، قطعه را پیدا کن، جمله را بچین، جمله را عوض کن، سریع بشنو (با تایمر)، بگو، جواب بده و جمله‌ی خودت
- درس نیمه‌کاره از همان مرحله ادامه پیدا می‌کند
- ضبط صدای زبان‌آموز: توقف، نوار زمان، پخش و مکث، ضبط دوباره، و پخش «نمونه و من» پشت هم
- گجت تلفظ (`speech.js`): جمله با تشخیص گفتار مرورگر به متن تبدیل و کلمه‌به‌کلمه مقایسه می‌شود. نمره یعنی «چند کلمه فهمیده شد»، نه تحلیل آوایی. هر جا این سرویس نباشد، ضبط و مقایسه با نمونه جای آن را می‌گیرد
- تست شنیداری (`listening.js`): برای هر سطح ۲۰ سؤال (۶ تصویر یا معنی، ۶ جای خالی، ۲ گفت‌وگو با ۸ سؤال)، هر صدا دو بار، نتیجه و متن‌ها در پایان. ۵۰ گفت‌وگو در `tools/listening.txt` و `listening-2.txt`؛ ساخت: `python3 tools/build_listening.py data` و `audio <kokoro> <voices>`
- گفت‌وگو (`talk.js`): ۱۰ گفت‌وگوی صوتی با اِما و جک. با `ANTHROPIC_API_KEY` روی سرور جواب‌ها آزاد و زنده است؛ بدون آن، واکنش‌های ضبط‌شده بر اساس کلمه‌های کاربر انتخاب می‌شوند. متن در `tools/talks.txt`؛ ساخت: `python3 tools/build_talks.py data` و `audio <kokoro> <voices>`
- کتابخانه (`library.js`): ۱۰ داستان و ۳۰ پادکست با متن و ترجمه‌ی جمله‌به‌جمله، و مکث بعد از هر جمله برای تکرار. متن‌ها در `tools/library.txt` و `tools/library-podcasts.txt`؛ ساخت: `python3 tools/build_library.py audio <kokoro> <voices>` و بعد `data`. فایل ضبط‌شده‌ی دیگران را فقط با مجوز اضافه کنید؛ مجوز در ستون پنجم نوشته و در برنامه نشان داده می‌شود (روش در بالای همان فایل پایتون)
- چالش ترکیبی: ۱۰ جمله از قالب‌های مختلف سطح
- مرور با فاصله و پیشرفت در localStorage (`olgoo.v1`)

## ساختارها

۷۴ ساختار از am/is/are تا C1. هر ساختار با هفت فاعل (I, you, he, she, it, we, they) در سه شکل و تا شش مثال؛ در مجموع ۷۶۶۸ جمله. دوازده ساختار بدون فاعل، هر کدام ۲۴ مثال دارند. فهرست در `tools/grammar-list.py` و `tools/grammar-more.py`، موتور صرف انگلیسی و فارسی در `tools/build_grammar.py` و درس در `structures.js` است. ساخت: `python3 tools/build_grammar.py check | data <piper> | audio <kokoro> <voices>` (بعد از `build.py data`).

## ساخت

محتوا در `tools/content-*.txt` است؛ مثال‌های ۹ تا ۳۰ در `content-set2-*.txt` تا `content-set4-*.txt` و الگوهای «عوض کن» در `content-set2-*.txt`. صدای جمله‌های عوض‌شده‌ی هر درس در یک فایل `audio/p….bin` است تا تعداد فایل‌های سایت از سقف Vercel نگذرد. بعد از هر تغییر:

```
python3 tools/build.py data  <piper en-us-lessac-medium.onnx> <fluent-emoji-3d assets>
python3 tools/build.py audio <kokoro-v1.0.onnx> <voices-v1.0.bin>
node tools/test_speech.cjs
```

دستور `audio` فقط صداهایی را می‌سازد که وجود ندارند و فایل‌های بی‌استفاده را پاک می‌کند.

صدا: Kokoro-82M، گوینده‌ی af_heart (Apache 2.0). تصویرها: Microsoft Fluent Emoji 3D (MIT).
- لمس کلمه (`lookup.js`): معنی و تلفظ هر کلمه. معنی‌ها در `tools/meanings-*.txt`؛ ساخت: `python3 tools/build_words.py check`، بعد `audio <kokoro> <voices>` و `data <piper>` (بعد از هر تغییر متن‌ها)
- حافظه (`memory.js`): زمان برگشت هر جمله، کلمه و ساختار، «تمرین امروز»، سه قدم روز و پشتیبان. جواب درست فقط وقتی یک پله جلو می‌برد که موعدش رسیده باشد (۱، ۳، ۷، ۱۶ و ۴۰ روز). آزمون: `node tools/test_memory.cjs`
- آزمایش صدا و میکروفون (`check.js`، نشانی `#/check`): می‌گوید کدام راه پخش یا ضبط روی همین گوشی کار نمی‌کند و گزارش قابل کپی می‌دهد
- تست تلفظ (`say.js`): کلمه‌هایی که با صدای غلط کلمه‌ی دیگری می‌شوند، در `tools/say.txt`؛ ساخت: `python3 tools/build_say.py audio <kokoro> <voices>` و `data <piper>`
- واژگان، خواندن و نوشتن (`study.js`): ۷۴۴ کلمه در ۶۲ موضوع، ۲۰ متن و ۲۰ تمرین نوشتن. متن‌ها در `tools/vocab-*.txt` و `tools/readings-*.txt`؛ ساخت: `python3 tools/build_study.py data <piper> <fluent-emoji-3d assets>` و `audio <kokoro> <voices>`.
- تست تعیین سطح، تنظیم‌ها، یادآور و صفحه‌ی «درباره» (`place.js`)
