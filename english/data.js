// Qadam English — curriculum.
// Each level has thematic units. Each unit = one sentence pattern (p),
// a vocabulary chunk (w) and pattern sentences (s). Lines are "English|فارسی".
const COURSE = [
{
id: 'A1', fa: 'مبتدی', en: 'Beginner',
desc: 'اولین قدم‌ها: سلام، خانواده، خانه، غذا و کارهای روزانه.',
units: [
{en: 'Hello & you', fa: 'سلام و معرفی',
p: "My name is … · I'm from …|معرفی خود: نام و اهل کجا بودن",
w: `hello|سلام
hi|سلام (خودمانی)
goodbye|خداحافظ
bye|خداحافظ (خودمانی)
please|لطفاً
thank you|متشکرم
thanks|مرسی
sorry|ببخشید؛ متأسفم
excuse me|ببخشید (برای جلب توجه)
yes|بله
no|نه
name|اسم
friend|دوست
nice to meet you|از آشنایی‌ات خوشوقتم
good morning|صبح بخیر
good night|شب بخیر
welcome|خوش آمدید`,
s: `Hello, my name is Sara.|سلام، اسم من سارا است.
Hi, how are you?|سلام، حالت چطوره؟
I'm fine, thank you.|خوبم، ممنون.
What's your name?|اسمت چیه؟
I'm from Iran.|من اهل ایران هستم.
Nice to meet you.|از آشنایی با شما خوشوقتم.
This is my friend, Ali.|این دوستم، علی است.
See you tomorrow!|فردا می‌بینمت!
Good morning, everyone.|صبح همگی بخیر.`},

{en: 'Family & people', fa: 'خانواده و آدم‌ها',
p: 'This is my … · I have …|معرفی اعضای خانواده',
w: `mother|مادر
father|پدر
parents|والدین
sister|خواهر
brother|برادر
son|پسر (فرزند)
daughter|دختر (فرزند)
baby|نوزاد
family|خانواده
husband|شوهر
wife|همسر (زن)
child|بچه؛ کودک
children|بچه‌ها
man|مرد
woman|زن
grandmother|مادربزرگ
grandfather|پدربزرگ`,
s: `This is my mother.|این مادر من است.
I have two brothers.|من دو برادر دارم.
My sister is a student.|خواهرم دانشجوست.
Do you have any children?|بچه داری؟
My father works in a bank.|پدرم در بانک کار می‌کند.
Her husband is very kind.|شوهرش خیلی مهربان است.
We are a big family.|ما خانواده‌ی بزرگی هستیم.
My grandmother lives with us.|مادربزرگم با ما زندگی می‌کند.`},

{en: 'Time & days', fa: 'زمان و روزها',
p: "It's … o'clock · on Monday / at five|گفتن ساعت و روز: on برای روز، at برای ساعت",
w: `time|زمان؛ ساعت
today|امروز
tomorrow|فردا
yesterday|دیروز
day|روز
week|هفته
month|ماه
year|سال
hour|ساعت (مدت)
minute|دقیقه
Monday|دوشنبه
Friday|جمعه
weekend|آخر هفته
morning|صبح
afternoon|بعدازظهر
evening|عصر؛ سر شب
now|الان
late|دیر
early|زود`,
s: `What time is it?|ساعت چنده؟
It's seven o'clock.|ساعت هفت است.
See you on Monday.|دوشنبه می‌بینمت.
The class starts at nine.|کلاس ساعت نه شروع می‌شود.
I'm sorry, I'm late.|ببخشید، دیر کردم.
Today is Friday.|امروز جمعه است.
I work five days a week.|من هفته‌ای پنج روز کار می‌کنم.
Let's meet tomorrow afternoon.|بیا فردا بعدازظهر همدیگر را ببینیم.`},

{en: 'Home', fa: 'خانه',
p: 'There is … · There are …|برای گفتن «وجود دارد»: is برای مفرد، are برای جمع',
w: `house|خانه
apartment|آپارتمان
room|اتاق
kitchen|آشپزخانه
bedroom|اتاق خواب
bathroom|حمام؛ دستشویی
living room|اتاق نشیمن
door|در
window|پنجره
table|میز
chair|صندلی
bed|تخت
sofa|مبل
key|کلید
light|چراغ؛ نور
floor|کف؛ طبقه
garden|باغچه؛ حیاط`,
s: `There is a table in the kitchen.|یک میز در آشپزخانه هست.
There are two bedrooms.|دو اتاق خواب هست.
My apartment is small but nice.|آپارتمانم کوچک است ولی قشنگ.
Please close the window.|لطفاً پنجره را ببند.
Where are my keys?|کلیدهایم کجاست؟
Turn off the light, please.|لطفاً چراغ را خاموش کن.
The bathroom is on the left.|حمام سمت چپ است.
I live on the third floor.|من در طبقه‌ی سوم زندگی می‌کنم.`},

{en: 'Food & drink', fa: 'غذا و نوشیدنی',
p: "I'd like … · Can I have …?|سفارش مؤدبانه‌ی غذا و نوشیدنی",
w: `water|آب
bread|نان
rice|برنج
egg|تخم‌مرغ
milk|شیر
tea|چای
coffee|قهوه
apple|سیب
chicken|مرغ
cheese|پنیر
meat|گوشت
fruit|میوه
vegetables|سبزیجات
breakfast|صبحانه
lunch|ناهار
dinner|شام
hungry|گرسنه
thirsty|تشنه
delicious|خوشمزه`,
s: `I'd like a cup of tea, please.|یک فنجان چای می‌خواهم، لطفاً.
Can I have some water?|می‌شه کمی آب بگیرم؟
I'm hungry. Let's eat.|گرسنه‌ام. بیا غذا بخوریم.
We have rice and chicken for dinner.|برای شام برنج و مرغ داریم.
I don't drink coffee.|من قهوه نمی‌خورم.
This soup is delicious!|این سوپ خوشمزه است!
What do you want for breakfast?|برای صبحانه چی می‌خوای؟
Can I have the bill, please?|می‌شه صورت‌حساب را بیاورید؟`},

{en: 'Daily routine', fa: 'کارهای روزانه',
p: 'I usually … at …|کارهای روزمره با حال ساده: قید تکرار قبل از فعل می‌آید',
w: `wake up|بیدار شدن
get up|از رختخواب بلند شدن
take a shower|دوش گرفتن
brush my teeth|مسواک زدن
get dressed|لباس پوشیدن
have breakfast|صبحانه خوردن
go to work|سر کار رفتن
go to school|به مدرسه رفتن
cook|آشپزی کردن
walk|راه رفتن؛ پیاده‌روی کردن
read|خواندن
watch TV|تلویزیون دیدن
go to bed|به رختخواب رفتن
sleep|خوابیدن
usually|معمولاً
always|همیشه
never|هرگز`,
s: `I usually wake up at seven.|من معمولاً ساعت هفت بیدار می‌شوم.
I take a shower every morning.|هر صبح دوش می‌گیرم.
She always has breakfast at home.|او همیشه صبحانه را در خانه می‌خورد.
I go to work by bus.|من با اتوبوس سر کار می‌روم.
He never watches TV.|او هرگز تلویزیون نمی‌بیند.
We cook dinner together.|ما با هم شام درست می‌کنیم.
I read a book before bed.|قبل از خواب کتاب می‌خوانم.
What time do you go to bed?|ساعت چند می‌خوابی؟`},

{en: 'Colours & clothes', fa: 'رنگ‌ها و لباس‌ها',
p: 'a + colour + thing|صفت قبل از اسم می‌آید: a red bag (نه a bag red)',
w: `red|قرمز
blue|آبی
green|سبز
yellow|زرد
black|مشکی؛ سیاه
white|سفید
brown|قهوه‌ای
shirt|پیراهن
T-shirt|تی‌شرت
pants|شلوار
dress|لباس زنانه؛ پیراهن بلند
shoes|کفش
jacket|کت؛ کاپشن
hat|کلاه
bag|کیف
big|بزرگ
small|کوچک
new|نو؛ جدید
old|کهنه؛ پیر`,
s: `I like your blue shirt.|پیراهن آبی‌ات را دوست دارم.
She is wearing a black dress.|او یک لباس مشکی پوشیده است.
These shoes are too small.|این کفش‌ها خیلی کوچک هستند.
My bag is brown.|کیف من قهوه‌ای است.
What's your favorite color?|رنگ مورد علاقه‌ات چیه؟
I need a new jacket.|یک کت جدید لازم دارم.
Is this hat yours?|این کلاه مال توست؟
He has a big white car.|او یک ماشین سفید بزرگ دارد.`},

{en: 'Around the city', fa: 'شهر و نشانی',
p: 'Where is the …? · Go straight / Turn left|پرسیدن و گفتن نشانی',
w: `street|خیابان
shop|مغازه
supermarket|سوپرمارکت
bank|بانک
hospital|بیمارستان
school|مدرسه
park|پارک
station|ایستگاه
bus|اتوبوس
taxi|تاکسی
left|چپ
right|راست
straight|مستقیم
near|نزدیک
far|دور
next to|کنارِ
map|نقشه`,
s: `Excuse me, where is the bank?|ببخشید، بانک کجاست؟
Go straight and turn left.|مستقیم برو و به چپ بپیچ.
The hospital is near the park.|بیمارستان نزدیک پارک است.
Is the station far from here?|ایستگاه از اینجا دور است؟
The shop is next to the school.|مغازه کنار مدرسه است.
I take a taxi to work.|من با تاکسی سر کار می‌روم.
Turn right at the supermarket.|کنار سوپرمارکت به راست بپیچ.
Can you show me on the map?|می‌تونی روی نقشه نشانم بدهی؟`},

{en: 'Everyday phrases', fa: 'عبارت‌های هر روز',
p: 'Short replies · Me too|پاسخ‌های کوتاهی که انگلیسی‌زبان‌ها هر روز می‌گویند',
w: `of course|البته
no problem|مشکلی نیست
me too|من هم همین‌طور
I don't know|نمی‌دانم
let's go|بریم
really?|واقعاً؟
wait a minute|یک لحظه صبر کن
be careful|مراقب باش
take care|مراقب خودت باش
good job|آفرین؛ کارت عالی بود
come in|بفرمایید داخل
help|کمک
I'm ready|آماده‌ام
don't worry|نگران نباش
have a nice day|روز خوبی داشته باشی`,
s: `Of course I can help you.|البته که می‌توانم کمکت کنم.
Me too! I love this song.|من هم همین‌طور! عاشق این آهنگم.
Don't worry, it's no problem.|نگران نباش، مشکلی نیست.
Wait a minute, I'm coming.|یک لحظه صبر کن، دارم میام.
Be careful, the floor is wet.|مراقب باش، زمین خیس است.
Good job! That's perfect.|آفرین! عالیه.
I don't know where he is.|نمی‌دانم او کجاست.
Thanks, have a nice day!|ممنون، روز خوبی داشته باشید!`}
]},

{
id: 'A2', fa: 'پایه', en: 'Elementary',
desc: 'زندگی واقعی: خرید، سفر، سلامت، کار، سرگرمی و گذشته.',
units: [
{en: 'Shopping', fa: 'خرید',
p: 'How much is …? · How much are …?|پرسیدن قیمت: is برای مفرد، are برای جمع',
w: `price|قیمت
cheap|ارزان
expensive|گران
buy|خریدن
sell|فروختن
pay|پرداختن
cash|پول نقد
card|کارت
size|سایز؛ اندازه
try on|پرو کردن
receipt|رسید
discount|تخفیف
sale|حراج
customer|مشتری
change|بقیه‌ی پول؛ پول خرد
fitting room|اتاق پرو`,
s: `How much is this jacket?|این کت چند است؟
How much are these shoes?|این کفش‌ها چند هستند؟
Can I try it on?|می‌تونم پروش کنم؟
Do you have this in a smaller size?|این را در سایز کوچک‌تر دارید؟
Can I pay by card?|می‌تونم با کارت پرداخت کنم؟
It's too expensive for me.|برای من خیلی گران است.
Is there a discount on this?|این تخفیف دارد؟
Here's your receipt and your change.|این رسید و بقیه‌ی پول شماست.`},

{en: 'Weather & seasons', fa: 'آب‌وهوا و فصل‌ها',
p: "It's going to … · It's + adjective|پیش‌بینی آینده با be going to",
w: `weather|آب‌وهوا
sunny|آفتابی
rainy|بارانی
cloudy|ابری
windy|بادی
snow|برف؛ برف باریدن
hot|داغ؛ خیلی گرم
warm|گرم
cool|خنک
cold|سرد
spring|بهار
summer|تابستان
autumn|پاییز
winter|زمستان
temperature|دما
umbrella|چتر
forecast|پیش‌بینی هوا`,
s: `What's the weather like today?|امروز هوا چطور است؟
It's sunny and warm.|هوا آفتابی و گرم است.
It's going to rain tomorrow.|فردا قرار است باران ببارد.
Take an umbrella with you.|چتر با خودت ببر.
It's very hot in Dubai in summer.|تابستان در دبی هوا خیلی گرم است.
The temperature is below zero.|دما زیر صفر است.
I love autumn. It's so beautiful.|عاشق پاییزم. خیلی زیباست.
The forecast says it will be windy.|پیش‌بینی هوا می‌گوید باد خواهد آمد.`},

{en: 'Health & body', fa: 'سلامت و بدن',
p: 'I have a … · My … hurts|گفتن علائم بیماری',
w: `head|سر
stomach|معده؛ شکم
back|کمر؛ پشت
tooth|دندان
throat|گلو
fever|تب
cough|سرفه
cold|سرماخوردگی
headache|سردرد
pain|درد
medicine|دارو
doctor|پزشک
appointment|وقت ملاقات؛ نوبت
pharmacy|داروخانه
sick|مریض
tired|خسته
better|بهتر`,
s: `I have a headache.|سردرد دارم.
My back hurts.|کمرم درد می‌کند.
I think I have a cold.|فکر کنم سرما خورده‌ام.
I'd like to make an appointment.|می‌خواهم یک نوبت بگیرم.
Take this medicine twice a day.|این دارو را روزی دو بار مصرف کن.
She has a fever and a cough.|او تب و سرفه دارد.
You should rest at home.|باید در خانه استراحت کنی.
I feel much better today.|امروز خیلی بهترم.`},

{en: 'Travel', fa: 'سفر و حمل‌ونقل',
p: 'What time does … leave / arrive?|پرسیدن زمان حرکت و رسیدن',
w: `trip|سفر (کوتاه)
journey|سفر؛ مسیر
ticket|بلیت
airport|فرودگاه
flight|پرواز
passport|گذرنامه
luggage|بار؛ چمدان‌ها
hotel|هتل
reservation|رزرو
platform|سکو
seat|صندلی؛ جا
arrive|رسیدن
leave|حرکت کردن؛ ترک کردن
delay|تأخیر
return ticket|بلیت رفت‌وبرگشت
one-way|یک‌طرفه
abroad|خارج از کشور`,
s: `What time does the train leave?|قطار ساعت چند حرکت می‌کند؟
The flight arrives at ten.|پرواز ساعت ده می‌رسد.
I'd like a return ticket to London.|یک بلیت رفت‌وبرگشت به لندن می‌خواهم.
I have a reservation for two nights.|برای دو شب رزرو دارم.
Our flight has a two-hour delay.|پرواز ما دو ساعت تأخیر دارد.
Can I see your passport, please?|می‌تونم پاسپورت شما را ببینم؟
The train leaves from platform four.|قطار از سکوی چهار حرکت می‌کند.
Is this seat free?|این صندلی خالی است؟`},

{en: 'Work & jobs', fa: 'کار و شغل',
p: "I work as a … · I'm in charge of …|صحبت درباره‌ی شغل",
w: `job|شغل
office|دفتر کار؛ اداره
boss|رئیس
colleague|همکار
manager|مدیر
meeting|جلسه
salary|حقوق
interview|مصاحبه
experience|تجربه
busy|سرشلوغ؛ مشغول
schedule|برنامه‌ی زمانی
email|ایمیل
deadline|مهلت انجام کار
teacher|معلم
nurse|پرستار
engineer|مهندس
part-time|پاره‌وقت`,
s: `What do you do?|شغلت چیه؟
I work as a nurse.|من به عنوان پرستار کار می‌کنم.
I have a meeting at ten.|ساعت ده جلسه دارم.
My boss is very busy today.|رئیسم امروز خیلی سرش شلوغ است.
The deadline is next Friday.|مهلت، جمعه‌ی آینده است.
I'll send you an email.|برایت ایمیل می‌فرستم.
She has five years of experience.|او پنج سال تجربه دارد.
I have a job interview tomorrow.|فردا مصاحبه‌ی کاری دارم.`},

{en: 'Free time', fa: 'اوقات فراغت',
p: "I enjoy + verb-ing · I'm into …|بعد از enjoy و love فعل ing‌دار می‌آید",
w: `hobby|سرگرمی
free time|وقت آزاد
music|موسیقی
movie|فیلم
sport|ورزش
football|فوتبال
swimming|شنا
painting|نقاشی
photography|عکاسی
concert|کنسرت
gym|باشگاه ورزشی
dance|رقصیدن؛ رقص
play the guitar|گیتار زدن
enjoy|لذت بردن
favorite|مورد علاقه
hang out|با دوستان وقت گذراندن
relax|استراحت کردن`,
s: `What do you do in your free time?|در وقت آزادت چه کار می‌کنی؟
I enjoy swimming and reading.|از شنا و کتاب خواندن لذت می‌برم.
I go to the gym three times a week.|هفته‌ای سه بار باشگاه می‌روم.
My favorite movie is a comedy.|فیلم مورد علاقه‌ام یک کمدی است.
She plays the guitar very well.|او خیلی خوب گیتار می‌زند.
Let's hang out this weekend.|بیا این آخر هفته با هم بیرون برویم.
I'm really into photography.|من واقعاً به عکاسی علاقه دارم.
I just want to relax tonight.|امشب فقط می‌خواهم استراحت کنم.`},

{en: 'Past stories', fa: 'تعریف گذشته',
p: 'Subject + past verb · Did you …?|گذشته‌ی ساده: سؤال با Did و فعل ساده',
w: `last night|دیشب
last week|هفته‌ی گذشته
ago|پیش (… قبل)
went|رفت (گذشته‌ی go)
saw|دید (گذشته‌ی see)
ate|خورد (گذشته‌ی eat)
met|ملاقات کرد (گذشته‌ی meet)
bought|خرید (گذشته‌ی buy)
had|داشت (گذشته‌ی have)
made|ساخت؛ درست کرد (گذشته‌ی make)
took|گرفت؛ برد (گذشته‌ی take)
visited|دیدن کرد
stayed|ماند
remember|به یاد آوردن
forget|فراموش کردن
happen|اتفاق افتادن
holiday|تعطیلات`,
s: `I went to the beach last weekend.|آخر هفته‌ی گذشته به ساحل رفتم.
We saw a great movie last night.|دیشب یک فیلم عالی دیدیم.
I met her two years ago.|دو سال پیش با او آشنا شدم.
Did you have a good holiday?|تعطیلات خوبی داشتی؟
What happened yesterday?|دیروز چه اتفاقی افتاد؟
I forgot my phone at home.|گوشی‌ام را در خانه جا گذاشتم.
We stayed at a small hotel.|ما در یک هتل کوچک ماندیم.
She bought a new car last month.|او ماه گذشته یک ماشین نو خرید.`},

{en: 'Feelings & character', fa: 'احساس و شخصیت',
p: "I feel … because … · I'm … about …|بیان احساس و دلیل آن",
w: `happy|خوشحال
sad|ناراحت؛ غمگین
angry|عصبانی
worried|نگران
excited|هیجان‌زده
bored|بی‌حوصله
nervous|مضطرب
scared|ترسیده
proud|سربلند؛ مفتخر
surprised|متعجب
kind|مهربان
friendly|خونگرم؛ صمیمی
funny|بامزه؛ خنده‌دار
shy|خجالتی
lazy|تنبل
honest|صادق
polite|مؤدب`,
s: `I feel happy because it's Friday.|خوشحالم چون جمعه است.
Why are you so sad?|چرا این‌قدر ناراحتی؟
I'm nervous about the exam.|برای امتحان استرس دارم.
She's very excited about her trip.|او برای سفرش خیلی هیجان‌زده است.
Don't be angry with me.|از دستم عصبانی نباش.
He's shy but very friendly.|او خجالتی است ولی خیلی خونگرم.
I'm so proud of you!|خیلی بهت افتخار می‌کنم!
I was surprised to see him there.|از دیدن او آنجا تعجب کردم.`},

{en: 'Everyday phrases', fa: 'عبارت‌های هر روز',
p: "Let me … · It's up to …|عبارت‌های پرکاربرد محاوره",
w: `it depends|بستگی دارد
never mind|مهم نیست؛ بی‌خیال
I'm on my way|تو راهم
just a moment|یک لحظه
it's up to you|هرچی تو بگی
what's up?|چه خبر؟
no way!|امکان ندارد!؛ نه بابا!
I'm not sure|مطمئن نیستم
that sounds good|به نظر خوب است
go ahead|بفرما؛ ادامه بده
hurry up|عجله کن
how's it going?|اوضاع چطوره؟
I'm just looking|فقط دارم نگاه می‌کنم
let me know|خبرم کن
make yourself at home|راحت باش؛ خانه‌ی خودت است`,
s: `I'm on my way. See you in ten minutes.|تو راهم. ده دقیقه دیگه می‌بینمت.
Pizza or pasta? It's up to you.|پیتزا یا پاستا؟ هرچی تو بگی.
Never mind, it's not important.|بی‌خیال، مهم نیست.
Let me know if you need anything.|اگر چیزی لازم داشتی خبرم کن.
That sounds good to me.|به نظرم خوب است.
Hurry up, we're going to be late!|عجله کن، دیرمان می‌شود!
Come in and make yourself at home.|بیا تو و راحت باش.
I'm just looking, thank you.|فقط دارم نگاه می‌کنم، ممنون.`}
]},

{
id: 'B1', fa: 'میانی', en: 'Intermediate',
desc: 'استقلال در گفتگو: تلفن، تحصیل، فناوری، پول، روابط و رسانه.',
units: [
{en: 'Phone & messages', fa: 'تلفن و پیام',
p: 'Could you …? · Would you mind + verb-ing?|درخواست مؤدبانه',
w: `call back|دوباره زنگ زدن
hang up|قطع کردن تلفن
hold on|گوشی دستت باشد؛ صبر کن
get through|ارتباط تلفنی برقرار کردن
leave a message|پیغام گذاشتن
reply|جواب دادن
text|پیامک دادن؛ پیامک
contact|تماس گرفتن با؛ مخاطب
available|در دسترس؛ آزاد
signal|آنتن؛ سیگنال
charger|شارژر
explain|توضیح دادن
mention|اشاره کردن
misunderstand|بد فهمیدن
repeat|تکرار کردن
speak up|بلندتر صحبت کردن`,
s: `Could you call me back later?|می‌تونی بعداً به من زنگ بزنی؟
Hold on a second, please.|یک لحظه گوشی دستتان باشد، لطفاً.
I tried to call, but I couldn't get through.|سعی کردم زنگ بزنم ولی ارتباط برقرار نشد.
Would you mind speaking up a bit?|ممکن است کمی بلندتر صحبت کنید؟
Sorry, I think I misunderstood you.|ببخشید، فکر کنم منظورت را بد فهمیدم.
Can I leave a message for her?|می‌تونم برایش پیغام بگذارم؟
I'll text you when I arrive.|وقتی رسیدم بهت پیام می‌دهم.
My phone has no signal here.|گوشی‌ام اینجا آنتن ندارد.`},

{en: 'Study & learning', fa: 'تحصیل و یادگیری',
p: "I've been + verb-ing + for / since …|حال کامل استمراری: کاری که از گذشته شروع شده و ادامه دارد",
w: `course|دوره‌ی آموزشی
degree|مدرک دانشگاهی
exam|امتحان
grade|نمره
subject|درس؛ موضوع
lecture|کلاس درس دانشگاه؛ سخنرانی
assignment|تکلیف؛ پروژه
pass|قبول شدن
fail|رد شدن
improve|بهتر کردن؛ پیشرفت کردن
revise|مرور کردن برای امتحان
knowledge|دانش
skill|مهارت
scholarship|بورسیه
graduate|فارغ‌التحصیل شدن
take notes|یادداشت برداشتن`,
s: `I've been learning English for two years.|دو سال است که دارم انگلیسی یاد می‌گیرم.
She passed all her exams.|او همه‌ی امتحاناتش را قبول شد.
I need to revise for the test.|باید برای امتحان مرور کنم.
He got a scholarship to study abroad.|او برای تحصیل در خارج بورسیه گرفت.
What subject do you enjoy most?|از کدام درس بیشتر لذت می‌بری؟
Practice is the best way to improve your skills.|تمرین بهترین راه برای بهتر کردن مهارت‌هایت است.
I graduated from university last year.|پارسال از دانشگاه فارغ‌التحصیل شدم.
Don't forget to take notes in the lecture.|یادت نرود سر کلاس یادداشت برداری.`},

{en: 'Technology', fa: 'فناوری',
p: 'If + present, … will …|شرطی نوع اول: نتیجه‌ی واقعی و محتمل',
w: `device|دستگاه
app|اپلیکیشن
download|دانلود کردن
update|به‌روزرسانی (کردن)
password|رمز عبور
account|حساب کاربری
screen|صفحه‌نمایش
battery|باتری
connection|اتصال
online|آنلاین
website|وب‌سایت
search|جستجو کردن
delete|حذف کردن
save|ذخیره کردن
upload|بارگذاری کردن
log in|وارد حساب شدن
install|نصب کردن`,
s: `If you update the app, it will work better.|اگر اپ را به‌روز کنی، بهتر کار می‌کند.
I forgot my password again.|دوباره رمز عبورم را فراموش کردم.
My battery is almost dead.|باتری‌ام تقریباً تمام شده.
The internet connection is very slow.|اتصال اینترنت خیلی کند است.
Don't forget to save your work.|یادت نرود کارت را ذخیره کنی.
I can't log in to my account.|نمی‌تونم وارد حسابم شوم.
If you delete this file, you will lose everything.|اگر این فایل را حذف کنی، همه‌چیز را از دست می‌دهی.
You can download it from the website.|می‌توانی آن را از وب‌سایت دانلود کنی.`},

{en: 'Money', fa: 'پول و بانک',
p: "I can't afford (to) … · It's (not) worth …|توان مالی و ارزش چیزها",
w: `budget|بودجه
save|پس‌انداز کردن
spend|خرج کردن
afford|از پسِ هزینه برآمدن
loan|وام
debt|بدهی
bill|قبض؛ صورت‌حساب
income|درآمد
invest|سرمایه‌گذاری کردن
interest|بهره؛ سود بانکی
withdraw|برداشت کردن پول
transfer|انتقال دادن پول
borrow|قرض گرفتن
lend|قرض دادن
waste|هدر دادن
worth|ارزشش را داشتن`,
s: `I can't afford a new car right now.|الان توان خرید ماشین جدید را ندارم.
We need to make a monthly budget.|باید یک بودجه‌ی ماهانه بنویسیم.
I'm trying to save money for a trip.|دارم برای یک سفر پول پس‌انداز می‌کنم.
Can I borrow some money until Friday?|می‌تونم تا جمعه کمی پول قرض بگیرم؟
Don't waste your money on that.|پولت را برای آن هدر نده.
I need to pay the electricity bill.|باید قبض برق را بپردازم.
It's expensive, but it's worth it.|گران است، ولی می‌ارزد.
He invested all his savings in gold.|او همه‌ی پس‌اندازش را در طلا سرمایه‌گذاری کرد.`},

{en: 'Environment', fa: 'محیط زیست',
p: "We should … · We shouldn't …|توصیه و پیشنهاد با should",
w: `environment|محیط زیست
pollution|آلودگی
climate change|تغییرات اقلیمی
recycle|بازیافت کردن
plastic|پلاستیک
waste|زباله؛ پسماند
energy|انرژی
renewable|تجدیدپذیر
protect|محافظت کردن
reduce|کاهش دادن
species|گونه‌ی جانوری یا گیاهی
forest|جنگل
ocean|اقیانوس
drought|خشکسالی
flood|سیل
sustainable|پایدار`,
s: `We should recycle more plastic.|باید پلاستیک بیشتری بازیافت کنیم.
Air pollution is a big problem in big cities.|آلودگی هوا مشکل بزرگی در شهرهای بزرگ است.
We shouldn't waste water.|نباید آب را هدر بدهیم.
Solar energy is clean and renewable.|انرژی خورشیدی پاک و تجدیدپذیر است.
Climate change affects everyone.|تغییرات اقلیمی روی همه اثر می‌گذارد.
Many species are in danger.|گونه‌های زیادی در خطر هستند.
The drought lasted for three years.|خشکسالی سه سال طول کشید.
Small changes can reduce waste.|تغییرات کوچک می‌توانند زباله را کاهش دهند.`},

{en: 'Relationships', fa: 'روابط',
p: 'I get along (well) with … · I can rely on …|توصیف روابط با افعال چندکلمه‌ای',
w: `relationship|رابطه
get along with|رابطه‌ی خوب داشتن با
argue|بحث و دعوا کردن
trust|اعتماد (کردن)
support|حمایت (کردن)
respect|احترام (گذاشتن)
apologize|عذرخواهی کردن
forgive|بخشیدن
break up|از هم جدا شدن
partner|شریک زندگی؛ همکار
neighbor|همسایه
invite|دعوت کردن
share|به اشتراک گذاشتن
rely on|حساب کردن روی
fall out with|قهر کردن با
make up|آشتی کردن`,
s: `I get along well with my colleagues.|با همکارانم رابطه‌ی خوبی دارم.
You can always rely on me.|همیشه می‌توانی روی من حساب کنی.
They argued, but later they made up.|آن‌ها دعوا کردند، ولی بعداً آشتی کردند.
Trust is the most important thing in a relationship.|اعتماد مهم‌ترین چیز در یک رابطه است.
I want to apologize for yesterday.|می‌خواهم بابت دیروز عذرخواهی کنم.
Thanks for your support.|ممنون از حمایتت.
We invited our neighbors for dinner.|همسایه‌هایمان را برای شام دعوت کردیم.
She fell out with her best friend.|او با بهترین دوستش قهر کرد.`},

{en: 'Problems & solutions', fa: 'مشکل و راه‌حل',
p: "Why don't we …? · If I were you, I'd …|پیشنهاد دادن و نصیحت کردن",
w: `problem|مشکل
solution|راه‌حل
suggest|پیشنهاد دادن
advice|نصیحت؛ توصیه
option|گزینه
decide|تصمیم گرفتن
mistake|اشتباه
fix|درست کردن؛ تعمیر کردن
deal with|رسیدگی کردن به
handle|از پس چیزی برآمدن
avoid|اجتناب کردن
cause|علت؛ باعث شدن
result|نتیجه
risk|خطر؛ ریسک
figure out|سر درآوردن؛ فهمیدن
sort out|حل‌وفصل کردن`,
s: `Why don't we try a different solution?|چرا یک راه‌حل دیگر را امتحان نکنیم؟
If I were you, I'd talk to the manager.|اگر جای تو بودم، با مدیر صحبت می‌کردم.
Don't worry, we'll sort it out.|نگران نباش، حلش می‌کنیم.
I can't figure out what the problem is.|نمی‌تونم بفهمم مشکل چیست.
Everyone makes mistakes.|همه اشتباه می‌کنند.
Can you give me some advice?|می‌تونی کمی راهنمایی‌ام کنی؟
We need to deal with this right away.|باید فوراً به این رسیدگی کنیم.
What do you suggest?|تو چه پیشنهادی داری؟`},

{en: 'News & media', fa: 'اخبار و رسانه',
p: 'According to … · In my opinion, …|نقل از منبع و بیان نظر',
w: `news|اخبار
article|مقاله
headline|تیتر
journalist|روزنامه‌نگار
report|گزارش (دادن)
channel|کانال؛ شبکه
advertisement|آگهی؛ تبلیغ
social media|شبکه‌های اجتماعی
post|پست (گذاشتن)
comment|نظر؛ کامنت
opinion|نظر؛ عقیده
source|منبع
fake news|اخبار جعلی
trend|روند؛ ترند
audience|مخاطبان
go viral|فراگیر شدن در فضای مجازی`,
s: `According to the news, the roads are closed.|طبق اخبار، جاده‌ها بسته هستند.
In my opinion, social media wastes our time.|به نظر من، شبکه‌های اجتماعی وقت ما را هدر می‌دهند.
Did you read the article about AI?|مقاله‌ی مربوط به هوش مصنوعی را خواندی؟
Always check the source before you share.|همیشه قبل از به اشتراک گذاشتن، منبع را بررسی کن.
Her video went viral overnight.|ویدیوی او یک‌شبه فراگیر شد.
Don't believe everything you see online.|هر چیزی را که آنلاین می‌بینی باور نکن.
The journalist reported from the scene.|روزنامه‌نگار از محل حادثه گزارش داد.
I left a comment under his post.|زیر پستش یک کامنت گذاشتم.`},

{en: 'Everyday phrases', fa: 'عبارت‌های هر روز',
p: 'To be honest, … · By the way, …|عبارت‌های ربط‌دهنده‌ی گفتگو',
w: `as far as I know|تا جایی که می‌دانم
to be honest|راستش را بخواهی
by the way|راستی؛ ضمناً
it's not a big deal|چیز مهمی نیست
I'm in a hurry|عجله دارم
keep me posted|در جریانم بگذار
it slipped my mind|از یادم رفت
I'll get back to you|بعداً بهت خبر می‌دهم
fair enough|منطقی است؛ قبول
that makes sense|منطقی است؛ حالا فهمیدم
I can't make it|نمی‌توانم بیایم
what's the point?|چه فایده‌ای دارد؟
sounds like a plan|فکر خوبیه؛ قبول
take your time|عجله نکن؛ سر فرصت
I'm all ears|سراپا گوشم`,
s: `To be honest, I didn't like the movie.|راستش را بخواهی، فیلم را دوست نداشتم.
By the way, did you call your mother?|راستی، به مادرت زنگ زدی؟
Sorry, it completely slipped my mind.|ببخشید، کاملاً از یادم رفت.
I can't make it tonight. Maybe tomorrow?|امشب نمی‌توانم بیایم. شاید فردا؟
Let me check and I'll get back to you.|بگذار بررسی کنم و بعد بهت خبر می‌دهم.
Take your time, there's no rush.|سر فرصت، عجله‌ای نیست.
As far as I know, the shop is closed today.|تا جایی که می‌دانم، مغازه امروز تعطیل است.
That makes sense. Thanks for explaining.|حالا فهمیدم. ممنون که توضیح دادی.`}
]},

{
id: 'B2', fa: 'فوق‌میانی', en: 'Upper-intermediate',
desc: 'روان و دقیق: استدلال، کسب‌وکار، جامعه، علم، اصطلاحات و نامه‌ی رسمی.',
units: [
{en: 'Opinions & debate', fa: 'نظر و استدلال',
p: "While I see your point, … · I'd argue that …|مخالفت مؤدبانه و استدلال",
w: `claim|ادعا (کردن)
evidence|شواهد؛ مدرک
argument|استدلال
perspective|دیدگاه
point of view|نقطه‌نظر
assume|فرض کردن
convince|متقاعد کردن
disagree|مخالف بودن
issue|مسئله؛ موضوع
controversial|بحث‌برانگیز
bias|سوگیری
valid|معتبر؛ منطقی
emphasize|تأکید کردن
on the other hand|از طرف دیگر
nevertheless|با این وجود
whereas|در حالی که`,
s: `While I see your point, I don't completely agree.|با اینکه منظورت را می‌فهمم، کاملاً موافق نیستم.
There's no evidence to support that claim.|هیچ مدرکی برای پشتیبانی از آن ادعا وجود ندارد.
I'd argue that education is the key issue.|به نظر من آموزش، مسئله‌ی اصلی است.
It's a controversial topic, so let's be careful.|موضوع بحث‌برانگیزی است، پس بیا محتاط باشیم.
You've convinced me. That's a valid argument.|مرا متقاعد کردی. استدلال منطقی‌ای است.
From my perspective, the plan is too risky.|از دیدگاه من، این طرح بیش از حد پرریسک است.
It's expensive; nevertheless, it's worth trying.|گران است؛ با این وجود، ارزش امتحان کردن دارد.
Don't assume that everyone thinks like you.|فرض نکن که همه مثل تو فکر می‌کنند.`},

{en: 'Career & business', fa: 'شغل و کسب‌وکار',
p: "I'm responsible for + verb-ing · We're aiming to …|توصیف نقش و هدف در محیط کار",
w: `negotiate|مذاکره کردن
promotion|ترفیع
resign|استعفا دادن
candidate|نامزد؛ متقاضی
strategy|راهبرد
profit|سود
revenue|درآمد شرکت
competitor|رقیب
launch|عرضه کردن؛ راه‌اندازی
client|مشتری؛ موکل
contract|قرارداد
achieve|دست یافتن
responsibility|مسئولیت
target|هدف؛ هدف‌گذاری
stakeholder|ذی‌نفع
follow up|پیگیری کردن`,
s: `I'm responsible for managing our key clients.|من مسئول مدیریت مشتریان کلیدی‌مان هستم.
We're aiming to launch the product in March.|هدفمان این است که محصول را در مارس عرضه کنیم.
She negotiated a better contract.|او بر سر یک قرارداد بهتر مذاکره کرد.
Our revenue grew by twenty percent this year.|درآمد ما امسال بیست درصد رشد کرد.
He resigned to start his own business.|او استعفا داد تا کسب‌وکار خودش را راه بیندازد.
We need a clear strategy to beat our competitors.|برای پیشی گرفتن از رقبا به یک راهبرد روشن نیاز داریم.
I'll follow up with the client tomorrow.|فردا موضوع را با مشتری پیگیری می‌کنم.
She finally got the promotion she deserved.|او بالاخره ترفیعی را که لیاقتش را داشت گرفت.`},

{en: 'Society & culture', fa: 'جامعه و فرهنگ',
p: 'It is widely believed that … · … tend(s) to …|بیان باورهای عمومی به شکل رسمی',
w: `tradition|سنت
custom|رسم؛ آداب
culture|فرهنگ
diversity|تنوع
community|جامعه‌ی محلی
generation|نسل
values|ارزش‌ها
identity|هویت
heritage|میراث
inequality|نابرابری
prejudice|پیش‌داوری
citizen|شهروند
volunteer|داوطلب (شدن)
influence|تأثیر (گذاشتن)
lifestyle|سبک زندگی
integrate|جا افتادن؛ ادغام شدن`,
s: `It is widely believed that family comes first.|به طور گسترده باور دارند که خانواده در اولویت است.
Younger generations tend to spend more time online.|نسل‌های جوان‌تر معمولاً وقت بیشتری آنلاین می‌گذرانند.
Dubai is famous for its cultural diversity.|دبی به خاطر تنوع فرهنگی‌اش مشهور است.
We should protect our cultural heritage.|باید از میراث فرهنگی‌مان محافظت کنیم.
She volunteers at a local charity every week.|او هر هفته در یک خیریه‌ی محلی داوطلبانه کار می‌کند.
It takes time to integrate into a new culture.|جا افتادن در یک فرهنگ جدید زمان می‌برد.
Social media has a huge influence on young people.|شبکه‌های اجتماعی تأثیر زیادی بر جوانان دارند.
Inequality is still a serious issue in many countries.|نابرابری هنوز مسئله‌ای جدی در بسیاری از کشورهاست.`},

{en: 'Wellbeing', fa: 'سلامت و سبک زندگی',
p: "I used to … · I've been trying to …|عادت‌های گذشته و تلاش‌های اخیر",
w: `wellbeing|سلامت جسم و روان
nutrition|تغذیه
stress|استرس
burnout|فرسودگی شغلی
habit|عادت
routine|روال روزانه
mindset|طرز فکر
cope with|کنار آمدن با
recover|بهبود یافتن
balance|تعادل
prevent|پیشگیری کردن
symptom|علامت بیماری
treatment|درمان
sedentary|کم‌تحرک
mental health|سلامت روان
cut down on|کم کردن مصرف`,
s: `I used to drink a lot of coffee, but I cut down on it.|قبلاً زیاد قهوه می‌خوردم، ولی مصرفش را کم کردم.
I've been trying to sleep earlier.|مدتی است سعی می‌کنم زودتر بخوابم.
A sedentary lifestyle can cause health problems.|سبک زندگی کم‌تحرک می‌تواند مشکلات سلامتی ایجاد کند.
It's important to find a work-life balance.|پیدا کردن تعادل بین کار و زندگی مهم است.
How do you cope with stress?|چطور با استرس کنار می‌آیی؟
Prevention is better than cure.|پیشگیری بهتر از درمان است.
Building good habits takes time.|ساختن عادت‌های خوب زمان می‌برد.
Mental health is as important as physical health.|سلامت روان به اندازه‌ی سلامت جسم مهم است.`},

{en: 'Science & innovation', fa: 'علم و نوآوری',
p: 'It has been shown that … · … is being developed|مجهول در زبان علمی',
w: `research|پژوهش
discovery|کشف
experiment|آزمایش
data|داده‌ها
artificial intelligence|هوش مصنوعی
breakthrough|دستاورد بزرگ
theory|نظریه
develop|توسعه دادن
analyze|تحلیل کردن
impact|تأثیر
innovation|نوآوری
prototype|نمونه‌ی اولیه
automate|خودکار کردن
ethical|اخلاقی
reliable|قابل اعتماد
significant|قابل توجه`,
s: `It has been shown that exercise improves memory.|نشان داده شده که ورزش حافظه را تقویت می‌کند.
A new vaccine is being developed.|یک واکسن جدید در حال ساخت است.
Artificial intelligence is changing every industry.|هوش مصنوعی در حال تغییر همه‌ی صنایع است.
The results of the experiment were significant.|نتایج آزمایش قابل توجه بود.
We need more reliable data before we decide.|قبل از تصمیم‌گیری به داده‌های قابل اعتمادتری نیاز داریم.
This discovery was a real breakthrough.|این کشف یک دستاورد واقعی بود.
Many tasks will be automated in the future.|بسیاری از کارها در آینده خودکار خواهند شد.
We must consider the ethical impact of new technology.|باید تأثیر اخلاقی فناوری جدید را در نظر بگیریم.`},

{en: 'Idioms & phrasal verbs', fa: 'اصطلاحات و افعال چندکلمه‌ای',
p: 'look forward to + verb-ing · verb + particle|معنی کل اصطلاح را به خاطر بسپارید، نه تک‌تک کلمه‌ها',
w: `break the ice|یخ جمع را شکستن
piece of cake|مثل آب خوردن
under the weather|کمی ناخوش
call it a day|کار را برای امروز تمام کردن
hit the sack|رفتن به رختخواب
once in a blue moon|خیلی به‌ندرت
on the same page|هم‌نظر بودن
keep in touch|در ارتباط ماندن
come up with|به ایده‌ای رسیدن
put off|به تعویق انداختن
run out of|تمام کردن؛ ته کشیدن
look forward to|مشتاقانه منتظر بودن
get over|کنار آمدن با؛ پشت سر گذاشتن
give up|دست کشیدن؛ ترک کردن
the last straw|تیر آخر؛ لبریز شدن کاسه‌ی صبر`,
s: `The exam was a piece of cake.|امتحان مثل آب خوردن بود.
I'm feeling a bit under the weather today.|امروز کمی ناخوشم.
It's late. Let's call it a day.|دیر است. بیا کار را برای امروز تمام کنیم.
I'm looking forward to seeing you.|مشتاقانه منتظر دیدنت هستم.
We've run out of milk.|شیرمان تمام شده.
Stop putting off your homework!|این‌قدر تکالیفت را عقب نینداز!
She came up with a brilliant idea.|او به یک ایده‌ی درخشان رسید.
Let's keep in touch after the course.|بیا بعد از دوره با هم در ارتباط بمانیم.
I only eat fast food once in a blue moon.|خیلی به‌ندرت فست‌فود می‌خورم.`},

{en: 'Formal emails', fa: 'ایمیل و نامه‌ی رسمی',
p: 'I would appreciate it if you could … · Please find attached …|درخواست رسمی در نامه و ایمیل',
w: `regarding|در خصوصِ
inquiry|استعلام؛ پرس‌وجو
request|درخواست (کردن)
appreciate|قدردانی کردن
inform|اطلاع دادن
attached|پیوست
convenient|مناسب
further|بیشتر؛ تکمیلی
confirm|تأیید کردن
assistance|کمک؛ مساعدت
inconvenience|زحمت؛ ناراحتی ایجادشده
prompt|سریع؛ به‌موقع
sincerely|با احترام (پایان نامه)
at your earliest convenience|در اولین فرصت
on behalf of|از طرفِ
enclose|ضمیمه کردن`,
s: `I am writing regarding your recent inquiry.|در خصوص استعلام اخیر شما می‌نویسم.
Please find attached the report you requested.|گزارش درخواستی شما پیوست است.
I would appreciate it if you could reply by Friday.|ممنون می‌شوم اگر تا جمعه پاسخ دهید.
We apologize for any inconvenience caused.|بابت هرگونه زحمتی که ایجاد شده عذرخواهی می‌کنیم.
Could you please confirm the meeting time?|لطفاً زمان جلسه را تأیید کنید.
Thank you for your prompt response.|از پاسخ سریع شما سپاسگزارم.
Please let me know if you need further information.|اگر به اطلاعات بیشتری نیاز داشتید، لطفاً به من اطلاع دهید.
I am writing on behalf of our team.|از طرف تیممان می‌نویسم.`},

{en: 'Regrets & what-ifs', fa: 'حسرت و فرض‌ها',
p: 'If I had …, I would have … · I wish I had …|شرطی نوع سوم و حسرت درباره‌ی گذشته',
w: `regret|پشیمان بودن
opportunity|فرصت
consequence|پیامد
decision|تصمیم
wish|ای کاش؛ آرزو کردن
imagine|تصور کردن
otherwise|وگرنه
unless|مگر اینکه
as long as|به شرطی که
in case|محض احتیاط؛ در صورتی که
take the chance|از فرصت استفاده کردن
miss out on|از دست دادن فرصت
look back|به گذشته نگاه کردن
turning point|نقطه‌ی عطف
in hindsight|با نگاه به گذشته
eventually|سرانجام`,
s: `If I had studied harder, I would have passed.|اگر بیشتر درس خوانده بودم، قبول می‌شدم.
I wish I had taken that opportunity.|ای کاش از آن فرصت استفاده کرده بودم.
Take an umbrella in case it rains.|محض احتیاط چتر ببر، شاید باران ببارد.
You can borrow my car as long as you're careful.|می‌توانی ماشینم را قرض بگیری به شرطی که مراقب باشی.
I won't go unless you come with me.|نمی‌روم مگر اینکه تو هم با من بیایی.
Moving abroad was a turning point in my life.|مهاجرت به خارج نقطه‌ی عطفی در زندگی‌ام بود.
Don't miss out on this chance.|این فرصت را از دست نده.
In hindsight, it was the right decision.|حالا که به گذشته نگاه می‌کنم، تصمیم درستی بود.`},

{en: 'Natural conversation', fa: 'گفتگوی طبیعی',
p: "Let's face it, … · Long story short, …|عبارت‌های طبیعی سطح پیشرفته در گفتگو",
w: `I couldn't agree more|کاملاً موافقم
that's beside the point|این ربطی به موضوع ندارد
let's face it|بیایید قبول کنیم
it's a long story|داستانش طولانی است
I'll take your word for it|حرفت را قبول می‌کنم
it goes without saying|ناگفته پیداست
better safe than sorry|احتیاط شرط عقل است
speak of the devil|حلال‌زاده است
no hard feelings|دلخوری نباشد
off the top of my head|همین‌طوری که به ذهنم می‌رسد
long story short|خلاصه‌اش اینکه
I see where you're coming from|می‌فهمم چرا این را می‌گویی
bear with me|کمی صبر کنید
fingers crossed|امیدوارم؛ دعا کن
easier said than done|گفتنش آسان است، انجامش سخت`,
s: `Let's face it, we need more time.|بیایید قبول کنیم، ما زمان بیشتری لازم داریم.
Long story short, we missed the flight.|خلاصه‌اش اینکه، پرواز را از دست دادیم.
Speak of the devil, here he comes!|حلال‌زاده است، دارد می‌آید!
I couldn't agree more with you.|کاملاً با شما موافقم.
Bear with me for a moment, please.|لطفاً یک لحظه صبر کنید.
It goes without saying that safety comes first.|ناگفته پیداست که ایمنی در اولویت است.
Fingers crossed for your interview tomorrow!|برای مصاحبه‌ی فردایت دعا می‌کنم!
Quitting sugar is easier said than done.|ترک قند گفتنش آسان است، انجامش سخت.`}
]}
];
