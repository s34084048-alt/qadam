# Two more phrases for the structures that change with the subject (six in all). extra(title, phrases, it-phrases)
VB.update({k: V(t) for k, t in {
 'guitar': 'play plays playing played played | the guitar | گیتار | زن | زد | ب', 'cake': 'bake bakes baking baked baked | a cake | کیک | پز | پخت | ب',
 'song': 'sing sings singing sang sung | a song | یه آهنگ | خون | خوند | ب', 'door': 'lock locks locking locked locked | the door | در رو قفل | کن | کرد |',
 'money': 'save saves saving saved saved | money | پول پس‌انداز | کن | کرد |', 'park': 'walk walks walking walked walked | in the park | توی پارک پیاده‌روی | کن | کرد |',
 'report': 'send sends sending sent sent | the report | گزارش رو | فرست | فرستاد | ب', 'password': 'forget forgets forgetting forgot forgotten | the password | رمز رو فراموش | کن | کرد |',
 'doctor': 'visit visits visiting visited visited | the doctor | پیش دکتر | ر | رفت | ب', 'tree': 'plant plants planting planted planted | a tree | یه درخت | کار | کاشت | ب',
 'trust': 'trust trusts trusting trusted trusted | {self} | به خود{e} اعتماد | کن | کرد |', 'calmself': 'encourage encourages encouraging encouraged encouraged | {self} | خود{e} رو تشویق | کن | کرد |',
 'qwalk': 'walk walks walking walked walked || پیاده‌روی | کن | کرد |', 'qwait': 'wait waits waiting waited waited || صبر | کن | کرد |'}.items()})
psv2 = [dict(pp='praised', v='praise', ing='praising', fo='تحسین'), dict(pp='supported', v='support', ing='supporting', fo='حمایت', bef='از ')]
ipsv2 = [dict(pp='cleaned', v='clean', ing='cleaning', fo='تمیز'), dict(pp='delivered', v='deliver', ing='delivering', fo='تحویل داده')]
extra('am / is / are', [A('tired', 'خسته'), A('in the car', 'توی ماشین')], [A('free', 'رایگان'), A('far', 'دور')])
extra('I am a student', [A('a driver', 'راننده', 'drivers'), A('an artist', 'هنرمند', 'artists')], [A('a mistake', 'یه اشتباه'), A('a surprise', 'یه سورپرایز')])
extra('have / has', [dict(o='a cat', fo='گربه'), dict(o='two tickets', fo='دو تا بلیت')], [dict(o='a key', fo='کلید'), dict(o='four legs', fo='چهار تا پا')])
extra("my / your / his / her", [dict(a='phone', am='phone', fa='گوشی'), dict(a='ticket', am='ticket', fa='بلیت')], [A('box', 'جعبه'), A('door', 'در')])
know2 = [dict(k3='likes', k='like', fo='دوست داره', fa='دوست نداره'), dict(k3='understands', k='understand', fo='می‌فهمه', fa='نمی‌فهمه', bef='حرف ')]
extra('me / you / him / her', know2, [know2[0], dict(know2[1], bef='')])
extra('was / were', [A('sick', 'مریض'), A('in the park', 'توی پارک')], [dict(A('cold', 'سرد'), S='هوا'), A('open', 'باز')])
extra("isn't it? / are you?", [A('hungry', 'گرسنه'), A('in love', 'عاشق')], [A('free', 'رایگان'), A('far', 'دور')])
extra('I was invited', psv2, ipsv2); extra('have been chosen', psv2, ipsv2); extra('must be invited', psv2, ipsv2); extra('It is sold every year', psv2, ipsv2)
for t, k in {'I play every day': 'song park', 'I am playing now': 'cake song', "can / can't": 'guitar cake', 'want to': 'doctor park', 'where / when / why': 'qwalk qwait', 'I cleaned yesterday': 'door cake',
 'I went yesterday': 'song report', 'I was cooking at eight': 'song park', 'going to': 'cake report', "will / won't": 'report doctor', "should / shouldn't": 'coffee house', 'have to': 'doctor report',
 "could / couldn't": 'guitar song', 'like doing': 'guitar song', 'have done': 'report password', 'have been doing': 'guitar park', 'used to': 'guitar park', 'might / may': 'doctor password',
 "must / mustn't": 'report coffee', 'would like to': 'tree guitar', 'would rather': 'cake park', 'If I study, ...': 'money song', 'myself / yourself': 'trust calmself', 'had done': 'report door',
 'If I studied, ...': 'money guitar', 'If I had studied, ...': 'door money', 'should have done': 'house report', "must have / can't have": 'password cake', 'She said I would ...': 'song report',
 'will be doing': 'guitar park', 'will have done': 'report cake', 'I wish ...': 'guitar bike', 'be used to doing': 'park cake', 'be supposed to': 'door report', 'had better': 'work coffee',
 'If I had ..., now ...': 'money doctor', 'had been doing': 'guitar park', 'Never have I ...': 'song password', 'Had I ... / Should you ...': 'password doctor', "It's vital that he be ...": 'job report',
 'It was me who ...': 'door cake', "needn't / could have done": 'money report', 'Having done ...': 'door song', 'seem to': 'guitar password', 'about to / bound to / unlikely to': 'song door',
 'I do understand': 'guitar money', 'will have been doing': 'guitar money'}.items(): extra(t, [VB[x] for x in k.split()])
# Two more rows in each column of the written-out structures (24 in all)
more('there is / there are', ["""There is a bank on this street. | توی این خیابون یه بانک هست. | There are a bank on this street. | It has a bank on this street.
There are some eggs in the fridge. | چند تا تخم‌مرغ توی یخچال هست. | There is some eggs in the fridge. | There have some eggs in the fridge.""", """There isn't any milk. | شیر نداریم. | There aren't any milk. | There doesn't any milk.
There aren't many people here. | آدم‌های زیادی اینجا نیستن. | There isn't many people here. | There aren't much people here.""", """Is there a park near here? | این نزدیکی پارک هست؟ | Are there a park near here? | There is a park near here?
Are there any tickets left? | بلیتی مونده؟ | Is there any tickets left? | Do there any tickets left?"""])
more('a / an / the', ["""It's a big city. | شهر بزرگیه. | It's an big city. | It's big city.
She is a nurse. | او پرستاره. | She is nurse. | She is an nurse.""", """He works for an hour. | او یک ساعت کار می‌کنه. | He works for a hour. | He works for hour.
It's an easy question. | سؤال آسونیه. | It's a easy question. | It's easy question.""", """The sky is dark. | آسمون تاریکه. | A sky is dark. | An sky is dark.
The kitchen is clean. | آشپزخونه تمیزه. | Kitchen is clean. | An kitchen is clean."""])
more('one cat, two cats', ["""I need two pens. | دو تا خودکار لازم دارم. | I need two pen. | I need two penes.
Her eyes are blue. | چشم‌هاش آبیه. | Her eye are blue. | Her eyees are blue.""", """There are two boxes. | دو تا جعبه هست. | There are two boxs. | There are two box.
I like these cities. | از این شهرها خوشم می‌آد. | I like these citys. | I like these city.""", """The children are asleep. | بچه‌ها خوابن. | The childs are asleep. | The childrens are asleep.
My feet are cold. | پاهام سرده. | My foots are cold. | My feets are cold."""])
more('this / that / these / those', ["""This is my best friend. | این بهترین دوستمه. | These is my best friend. | This are my best friend.
That was a good film. | اون فیلم خوبی بود. | Those was a good film. | That were a good film.""", """These shoes are new. | این کفش‌ها نو هستن. | This shoes are new. | These shoes is new.
Those men are doctors. | اون مردها دکترن. | That men are doctors. | Those man are doctors.""", """Is this your bag? | این کیف توئه؟ | Are this your bag? | Is these your bag?
Are those your keys? | اون‌ها کلیدهای توئه؟ | Are that your keys? | Is those your keys?"""])
more('in / on / at', ["""I have lunch at noon. | ظهر ناهار می‌خورم. | I have lunch in noon. | I have lunch on noon.
He is at the bus stop. | او توی ایستگاه اتوبوسه. | He is on the bus stop. | He is to the bus stop.""", """We play tennis on Mondays. | دوشنبه‌ها تنیس بازی می‌کنیم. | We play tennis in Mondays. | We play tennis at Mondays.
The picture is on the wall. | عکس روی دیواره. | The picture is at the wall. | The picture is in the wall.""", """She lives in London. | او توی لندن زندگی می‌کنه. | She lives at London. | She lives on London.
We met in 2020. | ما سال ۲۰۲۰ آشنا شدیم. | We met on 2020. | We met at 2020."""])
more('much / many / a few', ["""I have a few questions. | چند تا سؤال دارم. | I have a little questions. | I have a few question.
There are many cars here. | اینجا ماشین زیاده. | There are much cars here. | There are many car here.""", """We don't have much time. | وقت زیادی نداریم. | We don't have many time. | We don't have a few time.
There aren't many chairs. | صندلی زیادی نیست. | There aren't much chairs. | There isn't many chairs.""", """How much money do you have? | چقدر پول داری؟ | How many money do you have? | How much moneys do you have?
How many friends do you have? | چند تا دوست داری؟ | How much friends do you have? | How many friend do you have?"""])
more('always / usually / never', ["""I usually walk to work. | معمولاً پیاده می‌رم سر کار. | I walk usually to work. | I am usually walk to work.
He sometimes cooks dinner. | او گاهی شام می‌پزه. | He cooks sometimes dinner. | He sometimes cook dinner.""", """She is always happy. | او همیشه خوشحاله. | She always is happy. | She is happy always is.
They are often late. | اون‌ها اغلب دیر می‌رسن. | They often are late. | They are late often are.""", """We never watch TV. | ما هیچ‌وقت تلویزیون نگاه نمی‌کنیم. | We don't never watch TV. | We watch never TV.
She is never angry. | او هیچ‌وقت عصبانی نیست. | She isn't never angry. | She never is angry."""])
more('who / which / where', ["""The man who called you is here. | مردی که بهت زنگ زد اینجاست. | The man which called you is here. | The man where called you is here.
I know a girl who speaks Chinese. | دختری رو می‌شناسم که چینی حرف می‌زنه. | I know a girl which speaks Chinese. | I know a girl who speak Chinese.""", """The book which won the prize is short. | کتابی که جایزه رو برد کوتاهه. | The book who won the prize is short. | The book where won the prize is short.
This is the key which opens the box. | این کلیدیه که جعبه رو باز می‌کنه. | This is the key who opens the box. | This is the key which it opens the box.""", """The town where I was born is small. | شهری که توش به دنیا اومدم کوچیکه. | The town which I was born is small. | The town who I was born is small.
This is the shop where she works. | این مغازه‌ایه که او توش کار می‌کنه. | This is the shop which she works. | This is the shop where she works there."""])
more('because / although / so', ["""I went to bed because I was tired. | رفتم بخوابم چون خسته بودم. | I went to bed so I was tired. | I went to bed although I was tired.
She smiled because she was happy. | او لبخند زد چون خوشحال بود. | She smiled because of she was happy. | She smiled so she was happy.""", """Although it was cold, we went out. | با اینکه سرد بود، رفتیم بیرون. | Because it was cold, we went out. | Although it was cold, but we went out.
Although it's small, the house is comfortable. | با اینکه کوچیکه، خونه راحته. | So it's small, the house is comfortable. | Although it's small, but the house is comfortable.""", """It was late, so we went home. | دیر بود، پس رفتیم خونه. | It was late, because we went home. | It was late, although we went home.
The shop was closed, so we came back. | مغازه بسته بود، پس برگشتیم. | The shop was closed, because we came back. | The shop was closed, so we come back."""])
more('despite / however / unless', ["""Despite the cold, they swam in the lake. | با وجود سرما، توی دریاچه شنا کردن. | Although the cold, they swam in the lake. | Despite of the cold, they swam in the lake.
Despite his age, he runs every day. | با وجود سنش، هر روز می‌دوه. | Although his age, he runs every day. | Despite of his age, he runs every day.""", """The hotel was old. However, it was clean. | هتل قدیمی بود. با این حال تمیز بود. | The hotel was old. Although, it was clean. | The hotel was old. Despite, it was clean.
The team played well. However, they lost. | تیم خوب بازی کرد. با این حال باختن. | The team played well. Despite, they lost. | The team played well. Unless, they lost.""", """You won't pass unless you study. | قبول نمی‌شی مگر اینکه درس بخونی. | You won't pass if you study. | You won't pass unless you don't study.
The baby won't sleep unless you sing. | بچه نمی‌خوابه مگر اینکه آواز بخونی. | The baby won't sleep unless you don't sing. | The baby won't sleep unless you will sing."""])
more('enjoy doing / decide to do', ["""I enjoy cooking for my friends. | از آشپزی برای دوست‌هام لذت می‌برم. | I enjoy to cook for my friends. | I enjoy cook for my friends.
He finished painting the wall. | او رنگ کردن دیوار رو تموم کرد. | He finished to paint the wall. | He finished paint the wall.""", """We decided to sell the car. | تصمیم گرفتیم ماشین رو بفروشیم. | We decided selling the car. | We decided sell the car.
She hopes to see you soon. | او امیدواره زود ببینتت. | She hopes seeing you soon. | She hopes see you soon.""", """They let us leave early. | گذاشتن زود بریم. | They let us to leave early. | They let us leaving early.
The film made me cry. | فیلم من رو به گریه انداخت. | The film made me to cry. | The film made me crying."""])
more('whom / whose / which', ["""The writer whose book won is here. | نویسنده‌ای که کتابش برنده شد اینجاست. | The writer who book won is here. | The writer which book won is here.
I met a man whose son is a pilot. | با مردی آشنا شدم که پسرش خلبانه. | I met a man who son is a pilot. | I met a man whom son is a pilot.""", """The woman to whom he wrote never replied. | زنی که بهش نامه نوشت هیچ‌وقت جواب نداد. | The woman to who he wrote never replied. | The woman to which he wrote never replied.
She has three sisters, one of whom is a judge. | او سه خواهر داره که یکیشون قاضیه. | She has three sisters, one of them is a judge. | She has three sisters, one of who is a judge.""", """She lent me her car, which was very kind. | ماشینش رو بهم قرض داد، که خیلی لطف داشت. | She lent me her car, what was very kind. | She lent me her car, that was very kind.
The lift is broken, which is annoying. | آسانسور خرابه، که اعصاب‌خردکنه. | The lift is broken, what is annoying. | The lift is broken, that it is annoying."""])
