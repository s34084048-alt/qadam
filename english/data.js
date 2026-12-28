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
Good morning, everyone.|صبح همگی بخیر.
Where are you from?|اهل کجایی؟
She's my friend.|او (زن) دوست من است.
Is he your friend?|او (مرد) دوست توست؟
I'm not from Dubai.|من اهل دبی نیستم.
We're from Iran.|ما اهل ایران هستیم.`},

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
wife|زن؛ همسر
child|بچه؛ کودک
children|بچه‌ها
man|مرد
woman|زن
grandmother|مادربزرگ
grandfather|پدربزرگ`,
s: `This is my mother.|این مادر من است.
I have two brothers.|من دو برادر دارم.
My sister is a student.|خواهرم دانشجوست.
Do you have children?|بچه داری؟
My father is a doctor.|پدرم دکتر است.
Her husband is very kind.|شوهرش خیلی مهربان است.
We are a big family.|ما خانواده‌ی بزرگی هستیم.
His wife is a teacher.|همسرش معلم است.
She has a brother.|او یک برادر دارد.
Our son is a baby.|پسر ما نوزاد است.
Their daughter is my friend.|دخترشان دوست من است.
Ali's sister is a student.|خواهر علی دانشجوست.
What's your brother's name?|اسم برادرت چیه؟
I don't have a sister.|من خواهر ندارم.`},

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
The class is at nine.|کلاس ساعت نه است.
I'm sorry, I'm late.|ببخشید، دیر کردم.
Today is Friday.|امروز جمعه است.
My birthday is in May.|تولدم در ماه مه است.
The meeting is tomorrow afternoon.|جلسه فردا بعدازظهر است.
I have a class in the morning.|صبح کلاس دارم.
Is the class today or tomorrow?|کلاس امروز است یا فردا؟
When is your birthday?|تولدت کی است؟
We have a class on Friday evening.|جمعه عصر کلاس داریم.
It isn't late. It's early.|دیر نیست. زود است.`},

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
The key is on the table.|کلید روی میز است.
Where are my keys?|کلیدهایم کجاست؟
Where is your room?|اتاقت کجاست؟
The bathroom is on the left.|دستشویی سمت چپ است.
There isn't a sofa in his room.|در اتاق او (مرد) مبل نیست.
Is there a garden?|باغچه دارد؟
Are there windows in the kitchen?|آشپزخانه پنجره دارد؟
It's an old house.|خانه‌ی قدیمی‌ای است.
The chairs are next to the door.|صندلی‌ها کنار در هستند.
Her bag is under the bed.|کیفش زیر تخت است.
There are three chairs in our kitchen.|سه صندلی در آشپزخانه‌ی ما هست.`},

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
Can I have some water?|می‌شود کمی آب بگیرم؟
I'm hungry. I want some soup.|گرسنه‌ام. کمی سوپ می‌خواهم.
We have rice and chicken for dinner.|برای شام برنج و مرغ داریم.
I don't drink coffee.|من قهوه نمی‌خورم.
This soup is delicious!|این سوپ خوشمزه است!
What do you want for breakfast?|برای صبحانه چی می‌خوای؟
Can I have the bill, please?|می‌شود صورت‌حساب را بیاورید؟
I like fruit.|من میوه دوست دارم.
Do you like cheese?|پنیر دوست داری؟
They don't eat meat.|آن‌ها گوشت نمی‌خورند.
There are some apples on the table.|چند سیب روی میز هست.
We don't have any milk.|اصلاً شیر نداریم.
Is there any bread?|نان هست؟`},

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
She always has breakfast at home.|او (زن) همیشه صبحانه را در خانه می‌خورد.
I go to work by bus.|من با اتوبوس سر کار می‌روم.
He never watches TV.|او (مرد) هرگز تلویزیون نمی‌بیند.
We cook dinner together.|ما با هم شام درست می‌کنیم.
I read a book before bed.|قبل از خواب کتاب می‌خوانم.
What time do you go to bed?|ساعت چند می‌خوابی؟
My father works in a bank.|پدرم در بانک کار می‌کند.
Her brother goes to school by bus.|برادرش با اتوبوس به مدرسه می‌رود.
She doesn't drink coffee.|او (زن) قهوه نمی‌خورد.
Does he work on Friday?|او (مرد) جمعه کار می‌کند؟
They don't work at night.|آن‌ها شب کار نمی‌کنند.
When does your class start?|کلاست کی شروع می‌شود؟`},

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
dress|پیراهن زنانه
shoes|کفش
jacket|کت؛ کاپشن
hat|کلاه
bag|کیف
big|بزرگ
small|کوچک
new|نو؛ جدید
old|کهنه؛ پیر`,
s: `I like your blue shirt.|پیراهن آبی‌ات را دوست دارم.
She is wearing a black dress.|او (زن) یک لباس مشکی پوشیده است.
These shoes are too small.|این کفش‌ها زیادی کوچک هستند.
My bag is brown.|کیف من قهوه‌ای است.
What's your favorite color?|رنگ مورد علاقه‌ات چیه؟
I need a new jacket.|یک کت جدید لازم دارم.
Is this your hat?|این کلاه توست؟
He has a big white car.|او (مرد) یک ماشین سفید بزرگ دارد.
That red bag is her bag.|آن کیف قرمز، کیف اوست.
Those pants are old.|آن شلوار قدیمی است.
What are you wearing today?|امروز چی پوشیده‌ای؟
They are buying new shoes.|آن‌ها دارند کفش نو می‌خرند.
He isn't wearing a jacket.|او (مرد) کت نپوشیده است.
Are these your shoes?|این کفش‌ها مال توست؟`},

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
Can you show me on the map?|می‌توانی روی نقشه نشانم بدهی؟
Don't turn left here.|اینجا به چپ نپیچ.
The bank is between the shop and the hospital.|بانک بین مغازه و بیمارستان است.
She can walk to the station.|او (زن) می‌تواند پیاده تا ایستگاه برود.
We can't find their street.|نمی‌توانیم خیابانشان را پیدا کنیم.
Is there a supermarket near your house?|نزدیک خانه‌ات سوپرمارکت هست؟
Can he take a bus?|او (مرد) می‌تواند با اتوبوس برود؟`},

{en: 'Everyday phrases', fa: 'عبارت‌های هر روز',
p: 'Short replies · Me too|پاسخ‌های کوتاهی که انگلیسی‌زبان‌ها هر روز می‌گویند',
w: `of course|البته
no problem|مشکلی نیست
me too|من هم همین‌طور
I don't know|نمی‌دانم
let's go|برویم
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
Wait a minute, I'm coming.|یک لحظه صبر کن، دارم می‌آیم.
Be careful, the floor is wet.|مراقب باش، زمین خیس است.
Good job! That's perfect.|آفرین! عالی است.
I don't know him.|او (مرد) را نمی‌شناسم.
Thanks, have a nice day!|ممنون، روز خوبی داشته باشید!
Can you help us?|می‌توانی کمکمان کنی؟
Call me tomorrow.|فردا به من زنگ بزن.
I want to go with them.|می‌خواهم با آن‌ها بروم.
She wants to come in.|او (زن) می‌خواهد بیاید تو.
Let's go! They're waiting for us.|برویم! منتظر ما هستند.
I like her, and she likes me.|من او (زن) را دوست دارم و او من را.`}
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
s: `How much is this jacket?|این کت چنده؟
How much are these shoes?|این کفش‌ها چنده؟
Can I try it on?|می‌توانم امتحانش کنم؟
Do you have this in a smaller size?|سایز کوچک‌ترش را دارید؟
Can I pay by card?|می‌توانم با کارت پرداخت کنم؟
It's too expensive for me.|برای من زیادی گران است.
Is there a discount on this?|این تخفیف دارد؟
Here's your receipt and your change.|این رسید و بقیه‌ی پولتان.
This bag is cheaper than that one.|این کیف از آن یکی ارزان‌تر است.
The black shoes are more expensive.|کفش‌های مشکی گران‌ترند.
How many shirts do you want?|چند تا پیراهن می‌خوای؟
This size isn't big enough.|این سایز به اندازه‌ی کافی بزرگ نیست.`},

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
s: `What's the weather like today?|امروز هوا چطوره؟
It's sunny and warm.|آفتابی و گرم است.
It's going to rain tomorrow.|فردا باران می‌بارد.
Take an umbrella with you.|چتر با خودت ببر.
It's very hot in Dubai in summer.|دبی در تابستان خیلی گرم است.
The temperature is below zero.|دما زیر صفر است.
I love autumn. It's so beautiful.|عاشق پاییزم. خیلی قشنگ است.
The forecast says it will be windy.|پیش‌بینی می‌گوید باد می‌آید.
We aren't going to walk in the snow.|ما قرار نیست در برف راه برویم.
Is it going to be cold tonight?|امشب سرد می‌شود؟
Winter is colder than autumn.|زمستان از پاییز سردتر است.
It won't snow in Dubai.|در دبی برف نمی‌بارد.
I'm cold. I'll close the window.|سردم است. پنجره را می‌بندم.`},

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
I'd like to make an appointment.|می‌خواهم وقت بگیرم.
Take this medicine twice a day.|این دارو را روزی دو بار بخورید.
She has a fever and a cough.|او (زن) تب و سرفه دارد.
You should rest at home.|بهتر است در خانه استراحت کنی.
I feel much better today.|امروز خیلی بهترم.
You shouldn't go to work today.|امروز نباید سر کار بروی.
He has to see a doctor.|او (مرد) باید دکتر برود.
You don't have to pay.|لازم نیست پول بدهی.
What should I do?|چه‌کار کنم؟
Does she have to stay in bed?|او (زن) باید در تخت بماند؟`},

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
s: `What time does the train leave?|قطار چه ساعتی حرکت می‌کند؟
The flight arrives at ten.|پرواز ساعت ده می‌رسد.
I'd like a return ticket to London.|یک بلیت رفت‌وبرگشت به لندن می‌خواهم.
I have a reservation for two nights.|برای دو شب رزرو دارم.
Our flight has a two-hour delay.|پرواز ما دو ساعت تأخیر دارد.
Can I see your passport, please?|می‌شود گذرنامه‌تان را ببینم؟
The train leaves from platform four.|قطار از سکوی چهار حرکت می‌کند.
Is this seat free?|این صندلی خالی است؟
I'm flying to Dubai tomorrow.|فردا به دبی پرواز دارم.
When are you coming back?|کی برمی‌گردی؟
How long does the trip take?|سفر چقدر طول می‌کشد؟
We aren't staying in a hotel.|ما در هتل نمی‌مانیم.
How do I get to the airport?|چطور به فرودگاه بروم؟`},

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
s: `What do you do?|شغلتان چیست؟
I work as a nurse.|من به‌عنوان پرستار کار می‌کنم.
I have a meeting at ten.|ساعت ده جلسه دارم.
My boss is very busy today.|رئیسم امروز خیلی سرش شلوغ است.
The deadline is next Friday.|مهلت، جمعه‌ی آینده است.
I'll send you an email.|برایتان ایمیل می‌فرستم.
She has five years of experience.|او (زن) پنج سال سابقه دارد.
I have a job interview tomorrow.|فردا مصاحبه‌ی شغلی دارم.
I usually work in the office, but today I'm working at home.|معمولاً در دفتر کار می‌کنم، ولی امروز در خانه کار می‌کنم.
She speaks English very well.|او (زن) انگلیسی را خیلی خوب حرف می‌زند.
He is writing an email now.|او (مرد) الان دارد ایمیل می‌نویسد.
Please speak slowly.|لطفاً آرام صحبت کنید.
My manager drives carefully.|مدیرم با احتیاط رانندگی می‌کند.`},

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
s: `What do you do in your free time?|وقت آزادت چه‌کار می‌کنی؟
I enjoy swimming and reading.|از شنا و مطالعه لذت می‌برم.
I go to the gym three times a week.|هفته‌ای سه بار باشگاه می‌روم.
My favorite movie is a comedy.|فیلم مورد علاقه‌ام کمدی است.
She plays the guitar very well.|او (زن) خیلی خوب گیتار می‌زند.
Let's hang out this weekend.|بیا این آخر هفته با هم وقت بگذرانیم.
I'm really into photography.|خیلی به عکاسی علاقه دارم.
I just want to relax tonight.|امشب فقط می‌خواهم استراحت کنم.
Would you like to go to a concert?|دوست داری به کنسرت برویم؟
He doesn't like dancing.|او (مرد) رقصیدن را دوست ندارد.
This is the best gym in the city.|این بهترین باشگاه شهر است.
Football is the most popular sport here.|فوتبال محبوب‌ترین ورزش اینجاست.
Who is the tallest player?|قدبلندترین بازیکن کیست؟`},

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
s: `I went to the beach last weekend.|آخر هفته‌ی پیش به ساحل رفتم.
We saw a great movie last night.|دیشب یک فیلم عالی دیدیم.
I met her two years ago.|دو سال پیش با او (زن) آشنا شدم.
Did you have a good holiday?|تعطیلات خوب بود؟
What happened yesterday?|دیروز چه اتفاقی افتاد؟
I forgot my phone at home.|گوشی‌ام را خانه جا گذاشتم.
We stayed at a small hotel.|در یک هتل کوچک ماندیم.
She bought a new car last month.|او (زن) ماه پیش یک ماشین نو خرید.
It was cold, but we were happy.|سرد بود، ولی ما خوشحال بودیم.
Where were you last night?|دیشب کجا بودی؟
I didn't eat breakfast.|صبحانه نخوردم.
Who did you visit?|به دیدن کی رفتی؟
They weren't at home yesterday.|آن‌ها دیروز خانه نبودند.`},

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
She's very excited about her trip.|او (زن) برای سفرش خیلی هیجان دارد.
Don't be angry with me.|از دستم عصبانی نباش.
He's shy but very friendly.|او (مرد) خجالتی است ولی خیلی صمیمی.
I'm so proud of you!|خیلی به تو افتخار می‌کنم!
I was surprised to see him there.|از دیدنش در آنجا تعجب کردم.
The movie was boring, so we left.|فیلم خسته‌کننده بود، پس رفتیم.
I was sleeping when you called.|وقتی زنگ زدی خواب بودم.
What were you doing at eight?|ساعت هشت داشتی چه‌کار می‌کردی؟
We were worried because she was late.|نگران بودیم چون او (زن) دیر کرده بود.
He wasn't listening to me.|او (مرد) به من گوش نمی‌داد.`},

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
s: `I'm on my way. See you in ten minutes.|در راهم. ده دقیقه‌ی دیگر می‌بینمت.
Pizza or pasta? It's up to you.|پیتزا یا پاستا؟ به انتخاب خودت.
Never mind, it's not important.|بی‌خیال، مهم نیست.
Let me know if you need anything.|اگر چیزی لازم داشتی خبرم کن.
That sounds good to me.|به نظرم خوب است.
Hurry up, we're going to be late!|عجله کن، دیر می‌رسیم!
Come in and make yourself at home.|بفرمایید تو، راحت باشید.
I'm just looking, thank you.|فقط نگاه می‌کنم، ممنون.
Have you ever been to London?|تا حالا لندن رفته‌ای؟
I've already finished my work.|کارم را تمام کرده‌ام.
She hasn't called me yet.|او (زن) هنوز به من زنگ نزده است.
If you're tired, sit down.|اگر خسته‌ای، بنشین.
I've never eaten sushi.|من هیچ‌وقت سوشی نخورده‌ام.`}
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
s: `Could you call me back later?|می‌شود بعداً به من زنگ بزنید؟
Hold on a second, please.|یک لحظه گوشی خدمتتان.
I tried to call, but I couldn't get through.|سعی کردم زنگ بزنم، ولی خط وصل نشد.
Would you mind speaking up a bit?|می‌شود کمی بلندتر صحبت کنید؟
Sorry, I think I misunderstood you.|ببخشید، فکر کنم منظورتان را اشتباه فهمیدم.
Can I leave a message for her?|می‌توانم برایش پیغام بگذارم؟
I'll text you when I arrive.|وقتی رسیدم پیام می‌دهم.
My phone has no signal here.|گوشی‌ام اینجا آنتن ندارد.
I couldn't hear you very well.|صدایتان را خوب نمی‌شنیدم.
As soon as I find my charger, I'll call you.|به محض این‌که شارژرم را پیدا کنم، زنگ می‌زنم.
Would you mind if I called you tomorrow?|اشکالی ندارد فردا به شما زنگ بزنم؟`},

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
s: `I've been learning English for two years.|دو سال است که انگلیسی یاد می‌گیرم.
She passed all her exams.|او (زن) در همه‌ی امتحان‌هایش قبول شد.
I need to revise for the test.|باید برای امتحان مرور کنم.
He got a scholarship to study abroad.|او (مرد) برای تحصیل در خارج بورسیه گرفت.
What subject do you enjoy most?|از کدام درس بیشتر لذت می‌بری؟
Practice is the best way to improve your skills.|تمرین بهترین راه بهتر شدن مهارت‌هاست.
I graduated from university last year.|پارسال از دانشگاه فارغ‌التحصیل شدم.
Don't forget to take notes in the lecture.|یادت نرود سر کلاس یادداشت برداری.
I've lived here since 2020.|از سال ۲۰۲۰ اینجا زندگی می‌کنم.
How long have you been waiting?|چند وقت است که منتظری؟
She has taken three exams this week.|او (زن) این هفته سه امتحان داده است.`},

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
s: `If you update the app, it will work better.|اگر برنامه را به‌روز کنی، بهتر کار می‌کند.
I forgot my password again.|باز رمزم را فراموش کردم.
My battery is almost dead.|باتری‌ام تقریباً تمام است.
The internet connection is very slow.|اینترنت خیلی کند است.
Don't forget to save your work.|یادت نرود کارت را ذخیره کنی.
I can't log in to my account.|نمی‌توانم وارد حسابم شوم.
If you delete this file, you will lose everything.|اگر این فایل را پاک کنی، همه چیز را از دست می‌دهی.
You can download it from the website.|می‌توانی از وب‌سایت دانلودش کنی.
You mustn't share your password.|نباید رمزت را به کسی بدهی.
If it doesn't work, I'll restart my phone.|اگر کار نکند، گوشی‌ام را دوباره روشن می‌کنم.
You must install the update today.|باید امروز به‌روزرسانی را نصب کنی.`},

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
s: `I can't afford a new car right now.|الان توان خرید ماشین نو را ندارم.
We need to make a monthly budget.|باید بودجه‌ی ماهانه درست کنیم.
I'm trying to save money for a trip.|دارم سعی می‌کنم برای سفر پول پس‌انداز کنم.
Can I borrow some money until Friday?|می‌توانم تا جمعه کمی پول قرض بگیرم؟
Don't waste your money on that.|پولت را سر آن هدر نده.
I need to pay the electricity bill.|باید قبض برق را پرداخت کنم.
It's expensive, but it's worth it.|گران است، ولی ارزشش را دارد.
He invested all his savings in gold.|او (مرد) همه‌ی پس‌اندازش را در طلا سرمایه‌گذاری کرد.
I've decided to spend less.|تصمیم گرفته‌ام کمتر خرج کنم.
We can't afford to eat out every week.|پولش را نداریم هر هفته بیرون غذا بخوریم.
This phone is worth buying.|این گوشی ارزش خریدن دارد.
She lent me fifty dollars.|او (زن) پنجاه دلار به من قرض داد.`},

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
Air pollution is a big problem in big cities.|آلودگی هوا در شهرهای بزرگ مشکل بزرگی است.
We shouldn't waste water.|نباید آب را هدر بدهیم.
Solar energy is clean and renewable.|انرژی خورشیدی پاک و تجدیدپذیر است.
Climate change affects everyone.|تغییر اقلیم روی همه اثر می‌گذارد.
Many species are in danger.|گونه‌های زیادی در خطرند.
The drought lasted for three years.|خشکسالی سه سال طول کشید.
Small changes can reduce waste.|تغییرهای کوچک می‌توانند زباله را کم کنند.
This bag is made of recycled plastic.|این کیف از پلاستیک بازیافتی ساخته شده است.
Millions of trees are cut down every year.|هر سال میلیون‌ها درخت قطع می‌شوند.
There is too much plastic in the ocean.|پلاستیک زیادی در اقیانوس است.
We should use fewer plastic bags.|باید کیسه‌ی پلاستیکی کمتری استفاده کنیم.`},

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
s: `I get along well with my colleagues.|با همکارانم خوب کنار می‌آیم.
You can always rely on me.|همیشه می‌توانی روی من حساب کنی.
They argued, but later they made up.|دعوا کردند، ولی بعد آشتی کردند.
Trust is the most important thing in a relationship.|اعتماد مهم‌ترین چیز در رابطه است.
I want to apologize for yesterday.|می‌خواهم بابت دیروز عذرخواهی کنم.
Thanks for your support.|از حمایتت ممنونم.
We invited our neighbors for dinner.|همسایه‌ها را برای شام دعوت کردیم.
She fell out with her best friend.|او (زن) با بهترین دوستش قهر کرد.
He's the friend who helped me most.|او (مرد) دوستی است که بیشتر از همه کمکم کرد.
This is the café where we first met.|این کافه‌ای است که اولین بار آنجا همدیگر را دیدیم.
She gave me a present that I love.|او (زن) هدیه‌ای به من داد که عاشقش هستم.`},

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
s: `Why don't we try a different solution?|چرا راه‌حل دیگری را امتحان نکنیم؟
If I were you, I'd talk to the manager.|اگر جای تو بودم، با مدیر حرف می‌زدم.
Don't worry, we'll sort it out.|نگران نباش، حلش می‌کنیم.
I can't figure out what the problem is.|نمی‌فهمم مشکل چیست.
Everyone makes mistakes.|همه اشتباه می‌کنند.
Can you give me some advice?|می‌توانی کمی راهنمایی‌ام کنی؟
We need to deal with this right away.|باید همین الان به این رسیدگی کنیم.
What do you suggest?|چه پیشنهادی داری؟
What would you do if you lost your job?|اگر کارت را از دست می‌دادی چه‌کار می‌کردی؟
It might be a problem with the cable.|شاید مشکل از کابل باشد.
Do you know where the manager is?|می‌دانی مدیر کجاست؟
If we had more time, we would fix everything.|اگر وقت بیشتری داشتیم، همه چیز را درست می‌کردیم.`},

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
s: `According to the news, the roads are closed.|طبق اخبار، جاده‌ها بسته‌اند.
In my opinion, social media wastes our time.|به نظر من شبکه‌های اجتماعی وقتمان را هدر می‌دهد.
Did you read the article about AI?|مقاله‌ی درباره‌ی هوش مصنوعی را خواندی؟
Always check the source before you share.|همیشه قبل از هم‌رسانی، منبع را بررسی کن.
Her video went viral overnight.|ویدیویش یک‌شبه همه‌جا پخش شد.
Don't believe everything you see online.|هر چیزی را که در اینترنت می‌بینی باور نکن.
The journalist reported from the scene.|خبرنگار از محل حادثه گزارش داد.
I left a comment under his post.|زیر پستش نظر گذاشتم.
She said she was tired.|او (زن) گفت خسته است.
He told me that he had a new job.|به من گفت کار جدیدی دارد.
The story was published yesterday.|این خبر دیروز منتشر شد.
Two people were injured in the accident.|دو نفر در تصادف زخمی شدند.`},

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
s: `To be honest, I didn't like the movie.|راستش، فیلم را دوست نداشتم.
By the way, did you call your mother?|راستی، به مادرت زنگ زدی؟
Sorry, it completely slipped my mind.|ببخشید، کاملاً یادم رفت.
I can't make it tonight. Maybe tomorrow?|امشب نمی‌توانم بیایم. شاید فردا؟
Let me check and I'll get back to you.|بگذار بررسی کنم، خبرت می‌کنم.
Take your time, there's no rush.|عجله نکن، وقت هست.
As far as I know, the shop is closed today.|تا جایی که می‌دانم، مغازه امروز بسته است.
That makes sense. Thanks for explaining.|منطقی است. ممنون که توضیح دادی.
You're coming tonight, aren't you?|امشب می‌آیی، مگر نه؟
It wasn't expensive, was it?|گران نبود، بود؟
Although I was tired, I finished the work.|با این‌که خسته بودم، کار را تمام کردم.
The food was great. However, the service was slow.|غذا عالی بود. با این حال، سرویس کند بود.`}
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
s: `While I see your point, I don't completely agree.|گرچه منظورت را می‌فهمم، کاملاً موافق نیستم.
There's no evidence to support that claim.|هیچ مدرکی برای تأیید آن ادعا نیست.
I'd argue that education is the key issue.|به نظر من آموزش مسئله‌ی اصلی است.
It's a controversial topic, so let's be careful.|موضوع بحث‌برانگیزی است، پس محتاط باشیم.
You've convinced me. That's a valid argument.|قانعم کردی. استدلال درستی است.
From my perspective, the plan is too risky.|از دید من، این برنامه خیلی پرخطر است.
It's expensive; nevertheless, it's worth trying.|گران است؛ با این حال ارزش امتحان کردن دارد.
Don't assume that everyone thinks like you.|فرض نکن همه مثل تو فکر می‌کنند.
He must be joking.|حتماً شوخی می‌کند.
That can't be true.|امکان ندارد درست باشد.
Some people love big cities, whereas others prefer quiet towns.|بعضی‌ها شهر بزرگ دوست دارند، در حالی که بعضی دیگر شهرهای کوچک و آرام را ترجیح می‌دهند.`},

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
s: `I'm responsible for managing our key clients.|مسئول مدیریت مشتریان کلیدی هستم.
We're aiming to launch the product in March.|هدفمان عرضه‌ی محصول در ماه مارس است.
She negotiated a better contract.|او (زن) با مذاکره قرارداد بهتری گرفت.
Our revenue grew by twenty percent this year.|درآمدمان امسال بیست درصد رشد کرد.
He resigned to start his own business.|او (مرد) استعفا داد تا کسب‌وکار خودش را راه بیندازد.
We need a clear strategy to beat our competitors.|برای شکست رقبا به راهبرد روشنی نیاز داریم.
I'll follow up with the client tomorrow.|فردا پیگیر مشتری می‌شوم.
She finally got the promotion she deserved.|او (زن) بالاخره ترفیعی را که سزاوارش بود گرفت.
By June, we will have finished the project.|تا ژوئن پروژه را تمام کرده‌ایم.
This time next week, I'll be flying to Berlin.|هفته‌ی بعد همین موقع در راه برلین هستم.
The meeting had already started when I arrived.|وقتی رسیدم، جلسه شروع شده بود.`},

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
s: `It is widely believed that family comes first.|باور عمومی این است که خانواده در اولویت است.
Younger generations tend to spend more time online.|نسل‌های جوان‌تر معمولاً وقت بیشتری آنلاین می‌گذرانند.
Dubai is famous for its cultural diversity.|دبی به تنوع فرهنگی‌اش معروف است.
We should protect our cultural heritage.|باید از میراث فرهنگی‌مان محافظت کنیم.
She volunteers at a local charity every week.|او (زن) هر هفته در خیریه‌ای محلی داوطلب است.
It takes time to integrate into a new culture.|سازگار شدن با فرهنگ جدید زمان می‌برد.
Social media has a huge influence on young people.|شبکه‌های اجتماعی تأثیر بزرگی روی جوانان دارد.
Inequality is still a serious issue in many countries.|نابرابری هنوز در بسیاری از کشورها مسئله‌ای جدی است.
The festival is said to be the oldest in the region.|گفته می‌شود این جشنواره قدیمی‌ترین در منطقه است.
People who live abroad often miss their traditions.|کسانی که خارج زندگی می‌کنند، اغلب دلتنگ سنت‌هایشان می‌شوند.`},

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
s: `I used to drink a lot of coffee, but I cut down on it.|قبلاً زیاد قهوه می‌خوردم، ولی کمش کردم.
I've been trying to sleep earlier.|مدتی است سعی می‌کنم زودتر بخوابم.
A sedentary lifestyle can cause health problems.|سبک زندگی کم‌تحرک می‌تواند باعث مشکلات سلامتی شود.
It's important to find a work-life balance.|پیدا کردن تعادل کار و زندگی مهم است.
How do you cope with stress?|با استرس چطور کنار می‌آیی؟
Prevention is better than cure.|پیشگیری بهتر از درمان است.
Building good habits takes time.|ساختن عادت‌های خوب زمان می‌برد.
Mental health is as important as physical health.|سلامت روان به اندازه‌ی سلامت جسم مهم است.
I'm used to getting up early.|به زود بیدار شدن عادت دارم.
I'm getting used to my new routine.|دارم به برنامه‌ی جدیدم عادت می‌کنم.
Did you use to exercise more?|قبلاً بیشتر ورزش می‌کردی؟`},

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
s: `It has been shown that exercise improves memory.|نشان داده شده که ورزش حافظه را بهتر می‌کند.
A new vaccine is being developed.|واکسن جدیدی در حال ساخت است.
Artificial intelligence is changing every industry.|هوش مصنوعی دارد هر صنعتی را تغییر می‌دهد.
The results of the experiment were significant.|نتایج آزمایش چشمگیر بود.
We need more reliable data before we decide.|پیش از تصمیم به داده‌ی قابل‌اعتمادتری نیاز داریم.
This discovery was a real breakthrough.|این کشف واقعاً پیشرفت بزرگی بود.
Many tasks will be automated in the future.|در آینده بسیاری از کارها خودکار می‌شوند.
We must consider the ethical impact of new technology.|باید تأثیر اخلاقی فناوری جدید را در نظر بگیریم.
Data must be collected carefully.|داده‌ها باید با دقت جمع‌آوری شوند.
They repeated the test in order to check the results.|آزمایش را تکرار کردند تا نتایج را بررسی کنند.
I wrote it down so that I wouldn't forget it.|نوشتمش تا یادم نرود.`},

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
the last straw|چیزی که کاسه‌ی صبر را لبریز می‌کند`,
s: `The exam was a piece of cake.|امتحان مثل آب خوردن بود.
I'm feeling a bit under the weather today.|امروز کمی ناخوشم.
It's late. Let's call it a day.|دیر است. برای امروز کافی است.
I'm looking forward to seeing you.|بی‌صبرانه منتظر دیدنت هستم.
We've run out of milk.|شیر تمام کرده‌ایم.
Stop putting off your homework!|عقب انداختن تکالیفت را بس کن!
She came up with a brilliant idea.|او (زن) فکر درخشانی به ذهنش رسید.
Let's keep in touch after the course.|بیا بعد از دوره در ارتباط باشیم.
I only eat fast food once in a blue moon.|خیلی به‌ندرت فست‌فود می‌خورم.
The meeting is on Monday. Don't put it off.|جلسه دوشنبه است. عقبش نینداز.
He gave up smoking last year.|او (مرد) پارسال سیگار را ترک کرد.
It took me months to get over it.|ماه‌ها طول کشید تا با آن کنار بیایم.`},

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
s: `I am writing regarding your recent inquiry.|در خصوص پرسش اخیر شما می‌نویسم.
Please find attached the report you requested.|گزارش درخواستی‌تان پیوست است.
I would appreciate it if you could reply by Friday.|سپاسگزار می‌شوم تا جمعه پاسخ دهید.
We apologize for any inconvenience caused.|بابت هرگونه ناراحتی پیش‌آمده پوزش می‌خواهیم.
Could you please confirm the meeting time?|لطفاً زمان جلسه را تأیید می‌فرمایید؟
Thank you for your prompt response.|از پاسخ سریع شما سپاسگزارم.
Please let me know if you need further information.|اگر اطلاعات بیشتری لازم دارید، بفرمایید.
I am writing on behalf of our team.|از طرف تیممان می‌نویسم.
I was wondering whether you could help me.|می‌خواستم ببینم آیا می‌توانید کمکم کنید.
Could you tell me when the office opens?|می‌شود بفرمایید دفتر کی باز می‌شود؟
The documents sent yesterday were incomplete.|مدارکی که دیروز فرستاده شد ناقص بود.`},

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
s: `If I had studied harder, I would have passed.|اگر بیشتر درس خوانده بودم، قبول شده بودم.
I wish I had taken that opportunity.|کاش از آن فرصت استفاده کرده بودم.
Take an umbrella in case it rains.|چتر بردار که اگر باران آمد لازمت بشود.
You can borrow my car as long as you're careful.|می‌توانی ماشینم را قرض بگیری، به شرطی که مراقب باشی.
I won't go unless you come with me.|نمی‌روم مگر این‌که تو هم بیایی.
Moving abroad was a turning point in my life.|رفتن به خارج نقطه‌ی عطف زندگی‌ام بود.
Don't miss out on this chance.|این فرصت را از دست نده.
In hindsight, it was the right decision.|حالا که نگاه می‌کنم، تصمیم درستی بود.
I should have listened to you.|باید به حرفت گوش می‌دادم.
I wish I had more free time.|کاش وقت آزاد بیشتری داشتم.
If I hadn't met her, I wouldn't be here now.|اگر او (زن) را ندیده بودم، الان اینجا نبودم.`},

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
s: `Let's face it, we need more time.|بیا واقع‌بین باشیم، به زمان بیشتری نیاز داریم.
Long story short, we missed the flight.|خلاصه‌اش این‌که، به پرواز نرسیدیم.
Speak of the devil, here he comes!|حلال‌زاده است، دارد می‌آید!
I couldn't agree more with you.|کاملاً با تو موافقم.
Bear with me for a moment, please.|لطفاً یک لحظه صبر کنید.
It goes without saying that safety comes first.|ناگفته پیداست که ایمنی در اولویت است.
Fingers crossed for your interview tomorrow!|برای مصاحبه‌ی فردایت دعا می‌کنم!
Quitting sugar is easier said than done.|ترک شکر گفتنش آسان است، انجامش نه.
What I really need is a holiday.|چیزی که واقعاً لازم دارم یک تعطیلات است.
I do like your idea, but it's too late.|واقعاً فکرت را دوست دارم، ولی دیر شده.
I love this place. So do I!|عاشق اینجام. من هم همین‌طور!
I haven't seen it. Neither have I.|ندیده‌امش. من هم همین‌طور.`}
]}
];
