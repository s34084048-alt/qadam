# Structures from A1 to C1. add(level, title, Persian name, rule, [(English, Persian) x3], phrases, it-phrases, labels)
adj = [A('happy', 'خوشحال'), A('sick', 'مریض'), A('at work', 'سر کار'), A('from Shiraz', 'اهل شیراز')]
iadj = [dict(A('cold', 'سرد'), S='هوا'), A('new', 'جدید'), A('expensive', 'گرون'), A('big', 'بزرگ')]
job = [A('a student', 'دانش‌آموز', 'students'), A('a teacher', 'معلم', 'teachers'), A('a nurse', 'پرستار', 'nurses'), A('an engineer', 'مهندس', 'engineers')]
own = [dict(o='a car', fo='ماشین'), dict(o='a question', fo='یه سؤال'), dict(o='a new phone', fo='گوشی جدید'), dict(o='a big family', fo='خانواده‌ی بزرگ')]
iown = [dict(o='a garden', fo='باغچه'), dict(o='a camera', fo='دوربین'), dict(o='two doors', fo='دو تا در'), dict(o='a problem', fo='یه مشکل')]
things = [A('bag', 'کیف'), A('coat', 'کت'), A('book', 'کتاب'), A('pencil', 'مداد')]
ithings = [A('name', 'اسم'), A('color', 'رنگ'), A('price', 'قیمت'), A('owner', 'صاحب')]
know = [dict(k3='knows', k='know', fo='می‌شناسه', fa='نمی‌شناسه'), dict(k3='sees', k='see', fo='می‌بینه', fa='نمی‌بینه'), dict(k3='hears', k='hear', fo='می‌شنوه', fa='نمی‌شنوه', bef='صدای '), dict(k3='wants', k='want', fo='می‌خواد', fa='نمی‌خواد')]
psv = [dict(pp='invited', v='invite', ing='inviting', fo='دعوت'), dict(pp='chosen', v='choose', ing='choosing', fo='انتخاب'), dict(pp='hired', v='hire', ing='hiring', fo='استخدام'), dict(pp='tested', v='test', ing='testing', fo='آزمایش')]
ipsv = [dict(pp='sold', v='sell', ing='selling', fo='فروخته'), dict(pp='repaired', v='repair', ing='repairing', fo='تعمیر'), dict(pp='canceled', v='cancel', ing='canceling', fo='لغو'), dict(pp='built', v='build', ing='building', fo='ساخته')]

# for structures where a random verb would sound absurd ("it should break down")
ITM = ['qstart', 'qstop', 'qopen', 'imove']; ITG = ['iwork', 'qstart', 'igrow', 'qopen']
# ---- A1
add('A1', 'am / is / are', 'هستم، هستی، هست', 'با I همیشه am، با he, she, it همیشه is و با you, we, they همیشه are می‌آید. در سؤال جایش با فاعل عوض می‌شود.',
    [('{sm} {a}.', '{S} {adj}.'), ('{sn} {a}.', '{S} {x} {nist}.'), ('{be} {s} {a}?', '{S} {adj}؟')], adj, iadj)
add('A1', 'I am a student', 'من دانش‌آموزم', 'شغل یک نفر a یا an می‌خواهد. برای چند نفر (we, they) اسم s می‌گیرد و a ندارد.',
    [('{sm} {a}.', '{S} {adj}.'), ('{sn} {a}.', '{S} {x} {nist}.'), ('{be} {s} {a}?', '{S} {adj}؟')], job, [A('a gift', 'یه کادو'), A('a secret', 'یه راز'), A('a problem', 'یه مشکل'), A('a test', 'یه امتحان')])
add('A1', 'have / has', 'داشتن', 'با he, she, it می‌گوییم has. بعد از do و does همیشه have می‌آید.',
    [('{s} {have} {o}.', '{S} {fo} {dar}.'), ('{s} {dont} have {o}.', '{S} {fo} {ndar}.'), ('{do} {s} have {o}?', '{S} {fo} {dar}؟')], own, iown)
add('A1', 'I play every day', 'حال ساده', 'برای عادت‌ها. فقط با he, she, it فعل s می‌گیرد. در منفی و سؤالی s به does می‌رود و فعل ساده می‌ماند.',
    [('{s} {vs} {o} every day.', '{S} هر روز {fo} {pres}.'), ('{s} {dont} {v} {o} every day.', '{S} هر روز {fo} {npres}.'), ('{do} {s} {v} {o} every day?', '{S} هر روز {fo} {pres}؟')], 'play coffee clean english')
add('A1', 'I am playing now', 'حال استمراری', 'برای کاری که همین حالا در جریان است: am/is/are و فعل ing‌دار.',
    [('{sm} {ing} {o} now.', '{S} الان {dar} {fo} {pres}.'), ('{sn} {ing} {o} now.', '{S} الان {fo} {npres}.'), ('{be} {s} {ing} {o} now?', '{S} الان {dar} {fo} {pres}؟')], 'cook lunch tv mother')
add('A1', 'can / can\'t', 'توانستن', 'can برای همه‌ی فاعل‌ها یکی است. فعل بعدش ساده می‌آید، بدون to و بدون s.',
    [('{s} can {v} {o}.', '{S} {tavan} {fo} {subj}.'), ("{s} can't {v} {o}.", '{S} {ntavan} {fo} {subj}.'), ('Can {s} {v} {o}?', '{S} {tavan} {fo} {subj}؟')], 'swim english bike cook')
add('A1', 'want to', 'خواستن', 'بعد از want و پیش از فعل، to لازم است. با he, she, it می‌گوییم wants.',
    [('{s} {want} to {v} {o}.', '{S} {khah} {fo} {subj}.'), ("{s} {dont} want to {v} {o}.", '{S} {nkhah} {fo} {subj}.'), ('{do} {s} want to {v} {o}?', '{S} {khah} {fo} {subj}؟')], 'spanish house tennis japan', None)
add('A1', 'my / your / his / her', 'مال چه کسی؟', 'هر فاعل کلمه‌ی مالکیت خودش را دارد: I و my، he و his، she و her، they و their.',
    [('This is {my} {a}.', 'این {x} {OWN}.'), ("This isn't {my} {a}.", 'این {x} {OWN0} نیست.'), ('Is this {my} {a}?', 'این {x} {OWN}؟')], [dict(x, am=x['a']) for x in things], ithings)
add('A1', 'me / you / him / her', 'من را، او را', 'وقتی کار روی کسی انجام می‌شود، شکل فاعل عوض می‌شود: I و me، he و him، she و her، we و us، they و them.',
    [('Sara {k3} {me}.', 'سارا {S} رو {fo}.'), ("Sara doesn't {k} {me}.", 'سارا {S} رو {x}.'), ('Does Sara {k} {me}?', 'سارا {S} رو {fo}؟')], know, [dict(k3='knows', k='know', fo='می‌دونه', fa='نمی‌دونه')] + know[1:])
add('A1', 'where / when / why', 'کجا، کی، چرا', 'کلمه‌ی پرسشی اول می‌آید، بعد do یا does، بعد فاعل و فعل ساده.',
    [('Where {do} {s} {v} {o}?', '{S} کجا {fo} {pres}؟'), ('When {do} {s} {v} {o}?', '{S} کِی {fo} {pres}؟'), ('Why {do} {s} {v} {o}?', '{S} چرا {fo} {pres}؟')], 'qwork qstudy qlunch qexercise', 'qstop qstart qend qopen', ('کجا', 'کِی', 'چرا'))
lst('A1', 'there is / there are', 'وجود دارد', 'برای یک چیز there is و برای چند چیز there are.', ('مثبت', 'منفی', 'سؤالی'), ["""There is a bank near here. | این نزدیکی یه بانک هست. | There are a bank near here. | It is a bank near here there.
There are two parks in this street. | توی این خیابون دو تا پارک هست. | There is two parks in this street. | They are two parks in this street there.
There is some milk in the fridge. | یه کم شیر توی یخچال هست. | There are some milk in the fridge. | There some milk is in the fridge.
There are five people in my family. | توی خانواده‌ی من پنج نفر هستن. | There is five people in my family. | There have five people in my family.""", """There isn't a hospital here. | اینجا بیمارستان نیست. | There aren't a hospital here. | There doesn't a hospital here.
There aren't any chairs. | هیچ صندلی‌ای نیست. | There isn't any chairs. | There aren't some chair.
There isn't any sugar. | شکر نیست. | There aren't any sugar. | There not any sugar.
There aren't many students today. | امروز شاگرد زیادی نیست. | There isn't many students today. | There don't many students today.""", """Is there a pharmacy near here? | این نزدیکی داروخونه هست؟ | Are there a pharmacy near here? | Does there a pharmacy near here?
Are there any questions? | سؤالی هست؟ | Is there any questions? | Do there any questions?
Is there any water left? | آبی مونده؟ | Are there any water left? | There is any water left?
Are there any good restaurants here? | اینجا رستوران خوب هست؟ | Is there any good restaurants here? | Have there any good restaurants here?"""])
lst('A1', 'a / an / the', 'حرف تعریف', 'a برای یک چیز تازه، an پیش از صدای a, e, i, o, u و the برای چیزی که هر دو می‌شناسیم.', ('a', 'an', 'the'), ["""I have a dog. | من یه سگ دارم. | I have dog. | I have an dog.
She is a teacher. | او معلمه. | She is teacher. | She is an teacher.
We need a new table. | ما یه میز جدید لازم داریم. | We need new table. | We need an new table.
He goes to a university in Dubai. | او به دانشگاهی توی دبی می‌ره. | He goes to an university in Dubai. | He goes to university a in Dubai.""", """It's an umbrella. | این چتره. | It's a umbrella. | It's umbrella.
He eats an egg every morning. | او هر صبح یه تخم‌مرغ می‌خوره. | He eats a egg every morning. | He eats egg every morning.
Wait an hour, please. | لطفاً یه ساعت صبر کن. | Wait a hour, please. | Wait hour, please.
She is an honest person. | او آدم صادقیه. | She is a honest person. | She is honest person.""", """Close the door, please. | لطفاً در رو ببند. | Close door, please. | Close a door the, please.
The sun is hot. | خورشید داغه. | Sun is hot. | A sun is hot.
Where is the kitchen? | آشپزخونه کجاست؟ | Where is kitchen? | Where is an kitchen?
The book on the table is mine. | کتابِ روی میز مال منه. | Book on table is mine. | A book on a table is the mine."""])
lst('A1', 'one cat, two cats', 'جمع بستن', 'بیشتر اسم‌ها s یا es می‌گیرند، ولی چند اسم پرکاربرد شکل خودشان را دارند.', ('با s', 'با es و ies', 'بی‌قاعده'), ["""I have two brothers. | من دو تا برادر دارم. | I have two brother. | I have two brotheres.
These books are new. | این کتاب‌ها جدیدن. | These book are new. | This books are new.
Ten days is enough. | ده روز کافیه. | Ten day is enough. | Ten daies is enough.
The boys are playing. | پسرها دارن بازی می‌کنن. | The boy are playing. | The boies are playing.""", """She washed the dishes. | او ظرف‌ها رو شست. | She washed the dishs. | She washed the dish's.
I like big cities. | من شهرهای بزرگ رو دوست دارم. | I like big citys. | I like big city.
We need three boxes. | ما سه تا جعبه لازم داریم. | We need three boxs. | We need three box.
The babies are asleep. | بچه‌ها خوابن. | The babys are asleep. | The baby are asleep.""", """The children are happy. | بچه‌ها خوشحالن. | The childs are happy. | The childrens are happy.
My feet hurt. | پاهام درد می‌کنه. | My foots hurt. | My feets hurt.
Many people work here. | آدم‌های زیادی اینجا کار می‌کنن. | Many peoples work here. | Many persons works here.
Those men are doctors. | اون مردها دکترن. | Those mans are doctors. | Those man are doctors."""])
lst('A1', 'this / that / these / those', 'این، آن، این‌ها، آن‌ها', 'this و these برای نزدیک، that و those برای دور. these و those برای چند چیز است.', ('یکی', 'چندتا', 'سؤالی'), ["""This is my house. | این خونه‌ی منه. | These is my house. | This are my house.
That car is fast. | اون ماشین سریعه. | Those car is fast. | That car are fast.
This soup is delicious. | این سوپ خوشمزه‌ست. | This soup are delicious. | These soup is delicious.
That man is my uncle. | اون مرد عموی منه. | Those man is my uncle. | That man are my uncle.""", """These are my friends. | این‌ها دوست‌های منن. | This are my friends. | These is my friends.
Those shoes are cheap. | اون کفش‌ها ارزونن. | That shoes are cheap. | Those shoes is cheap.
These apples are sweet. | این سیب‌ها شیرینن. | This apples are sweet. | These apple is sweet.
Those people are waiting. | اون آدم‌ها منتظرن. | That people is waiting. | Those people is waiting.""", """What is this? | این چیه؟ | What this is? | What are this?
Who are those people? | اون آدم‌ها کی‌ان؟ | Who is those people? | Who those people are?
Are these your keys? | این‌ها کلیدهای توئن؟ | Is these your keys? | Are this your keys?
How much is that jacket? | اون کاپشن چنده؟ | How much are that jacket? | How much that jacket is?"""])
lst('A1', 'in / on / at', 'حرف اضافه', 'زمان: at برای ساعت، on برای روز، in برای ماه و سال. مکان: at برای نقطه، on برای سطح، in برای داخل.', ('at', 'on', 'in'), ["""The class starts at nine. | کلاس ساعت نه شروع می‌شه. | The class starts in nine. | The class starts on nine.
I'm at the bus stop. | من توی ایستگاه اتوبوسم. | I'm on the bus stop. | I'm to the bus stop.
She works at night. | او شب‌ها کار می‌کنه. | She works in night. | She works on night.
Meet me at the door. | جلوی در منو ببین. | Meet me in the door. | Meet me to the door.""", """My birthday is on Friday. | تولدم جمعه‌ست. | My birthday is in Friday. | My birthday is at Friday.
The phone is on the table. | گوشی روی میزه. | The phone is at the table. | The phone is in the table.
We met on the first of May. | ما اول مه همدیگه رو دیدیم. | We met in the first of May. | We met at the first of May.
There's a picture on the wall. | یه عکس روی دیواره. | There's a picture in the wall. | There's a picture at the wall.""", """I was born in 1990. | من سال ۱۹۹۰ به دنیا اومدم. | I was born on 1990. | I was born at 1990.
It's hot in July. | ماه ژوئیه هوا گرمه. | It's hot on July. | It's hot at July.
The keys are in my bag. | کلیدها توی کیفمه. | The keys are at my bag. | The keys are to my bag.
They live in Canada. | اون‌ها توی کانادا زندگی می‌کنن. | They live at Canada. | They live on Canada."""])
# ---- A2
add('A2', 'was / were', 'بودم، بودی، بود', 'گذشته‌ی am و is می‌شود was و گذشته‌ی are می‌شود were.',
    [('{s} {was} {a} yesterday.', '{S} دیروز {x} {bud}.'), ('{s} {wasn} {a} yesterday.', '{S} دیروز {x} {nbud}.'), ('{was} {s} {a} yesterday?', '{S} دیروز {x} {bud}؟')], [A('busy', 'گرفتار'), A('tired', 'خسته'), A('at home', 'خونه'), A('late', 'دیر رسیده')], [dict(A('cloudy', 'ابری'), S='هوا'), A('closed', 'بسته'), A('free', 'مجانی'), A('noisy', 'پرسروصدا')])
add('A2', 'I cleaned yesterday', 'گذشته‌ی با قاعده', 'فعل با قاعده ed می‌گیرد و برای همه‌ی فاعل‌ها یکی است. بعد از did فعل ساده می‌شود.',
    [('{s} {ed} {o} yesterday.', '{S} دیروز {fo} {past}.'), ("{s} didn't {v} {o} yesterday.", '{S} دیروز {fo} {npast}.'), ('Did {s} {v} {o} yesterday?', '{S} دیروز {fo} {past}؟')], 'clean friend tv finish', 'iwork imove qstop qstart')
add('A2', 'I went yesterday', 'گذشته‌ی بی‌قاعده', 'این فعل‌ها شکل گذشته‌ی خودشان را دارند: go و went، eat و ate. در منفی و سؤالی باز فعل ساده می‌آید.',
    [('{s} {ed} {o} yesterday.', '{S} دیروز {fo} {past}.'), ("{s} didn't {v} {o} yesterday.", '{S} دیروز {fo} {npast}.'), ('Did {s} {v} {o} yesterday?', '{S} دیروز {fo} {past}؟')], 'school lunch film bus', 'ibreak inoise iwork imove')
add('A2', 'I was cooking at eight', 'گذشته‌ی استمراری', 'کاری که در یک لحظه‌ی گذشته در جریان بود: was یا were و فعل ing‌دار.',
    [('{s} {was} {ing} {o} at eight.', '{S} ساعت هشت {dasht} {fo} {imp}.'), ('{s} {wasn} {ing} {o} at eight.', '{S} ساعت هشت {fo} {nimp}.'), ('{was} {s} {ing} {o} at eight?', '{S} ساعت هشت {dasht} {fo} {imp}؟')], 'cook study email mother')
add('A2', 'going to', 'قصد داشتن', 'برای برنامه‌ای که از قبل تصمیمش را گرفته‌ای: am/is/are going to و فعل ساده.',
    [('{sm} going to {v} {o} tomorrow.', '{S} قراره فردا {fo} {subj}.'), ('{sn} going to {v} {o} tomorrow.', '{S} قرار نیست فردا {fo} {subj}.'), ('{be} {s} going to {v} {o} tomorrow?', '{S} قراره فردا {fo} {subj}؟')], 'gym cook friend tennis')
add('A2', "will / won't", 'آینده', 'برای تصمیم همین لحظه، قول و پیش‌بینی. will برای همه یکی است و منفی‌اش won\'t می‌شود.',
    [('{sll} {v} {o} next week.', '{S} هفته‌ی بعد {fo} {pres}.'), ("{s} won't {v} {o} next week.", '{S} هفته‌ی بعد {fo} {npres}.'), ('Will {s} {v} {o} next week?', '{S} هفته‌ی بعد {fo} {pres}؟')], 'mother finish bill win')
add('A2', "should / shouldn't", 'بهتر است', 'برای توصیه. فعل بعدش ساده است و s نمی‌گیرد.',
    [('{s} should {v} {o}.', '{S} باید {fo} {subj}.'), ("{s} shouldn't {v} {o}.", '{S} نباید {fo} {subj}.'), ('Should {s} {v} {o}?', '{S} باید {fo} {subj}؟')], 'work job tv bus', ITM)
add('A2', 'have to', 'مجبور بودن', "برای کاری که لازم است. با he, she, it می‌شود has to. منفی‌اش یعنی «لازم نیست».",
    [('{s} {have} to {v} {o}.', '{S} {majbur} {fo} {subj}.'), ('{s} {dont} have to {v} {o}.', '{S} مجبور {nist} {fo} {subj}.'), ('{do} {s} have to {v} {o}?', '{S} {majbur} {fo} {subj}؟')], 'work early bill email', None)
add('A2', "could / couldn't", 'می‌توانستم', 'گذشته‌ی can. برای همه‌ی فاعل‌ها یکی است و فعل بعدش ساده می‌ماند.',
    [('{s} could {v} {o} at that time.', 'اون موقع {S} {tavanp} {fo} {subj}.'), ("{s} couldn't {v} {o} at that time.", 'اون موقع {S} {ntavanp} {fo} {subj}.'), ('Could {s} {v} {o} at that time?', 'اون موقع {S} {tavanp} {fo} {subj}؟')], 'swim english bike drive')
add('A2', 'like doing', 'دوست داشتنِ کاری', 'بعد از like برای سرگرمی، فعل ing می‌گیرد.',
    [('{s} {like} {ing} {o}.', '{S} دوست {dar} {fo} {subj}.'), ("{s} {dont} like {ing} {o}.", '{S} دوست {ndar} {fo} {subj}.'), ('{do} {s} like {ing} {o}?', '{S} دوست {dar} {fo} {subj}؟')], 'play swim cook bike', None)
add('A2', 'taller than', 'مقایسه‌ی دو نفر', 'صفت کوتاه er می‌گیرد و بعدش than می‌آید. more همراه er نمی‌آید.',
    [('{sm} {a}.', '{S} {adj}.'), ('{sn} {a}.', '{S} {x} {nist}.'), ('{be} {s} {a}?', '{S} {adj}؟')], [A('taller than Ali', 'از علی قدبلندتر'), A('older than Sara', 'از سارا بزرگ‌تر'), A('faster than the others', 'از بقیه سریع‌تر'), A('stronger than before', 'از قبل قوی‌تر')], [A('cheaper than the old one', 'از قبلی ارزون‌تر'), A('smaller than my room', 'از اتاق من کوچیک‌تر'), A('better than before', 'از قبل بهتر'), A('worse than yesterday', 'از دیروز بدتر')])
add('A2', 'the best', 'برترین', 'صفت کوتاه est می‌گیرد و the پیش از آن می‌آید. good می‌شود the best.',
    [('{sm} {a}.', '{S} {adj}.'), ('{sn} {a}.', '{S} {x} {nist}.'), ('{be} {s} {a}?', '{S} {adj}؟')], [A('the best in the class', 'توی کلاس از همه بهتر'), A('the youngest here', 'اینجا از همه جوون‌تر'), A('the fastest in the team', 'توی تیم از همه سریع‌تر'), A('the most careful of all', 'از همه محتاط‌تر')], [A('the cheapest in the shop', 'توی مغازه از همه ارزون‌تر'), A('the biggest in the city', 'توی شهر از همه بزرگ‌تر'), A('the most useful of all', 'از همه مفیدتر'), A('the worst of all', 'از همه بدتر')])
lst('A2', 'much / many / a few', 'مقدار و تعداد', 'many و a few برای چیز شمردنی، much و a little برای نشمردنی. any بیشتر در منفی و سؤالی می‌آید.', ('مثبت', 'منفی', 'سؤالی'), ["""I have a few good friends. | من چند تا دوست خوب دارم. | I have a little good friends. | I have a few good friend.
Add a little salt. | یه کم نمک اضافه کن. | Add a few salt. | Add a little salts.
She has some free time. | او یه کم وقت آزاد داره. | She has many free time. | She has a few free time.
A lot of people like tea. | خیلی‌ها چای دوست دارن. | Much people like tea. | A lot of people likes tea.""", """We don't have much money. | ما پول زیادی نداریم. | We don't have many money. | We don't have a few money.
There aren't many buses at night. | شب‌ها اتوبوس زیادی نیست. | There aren't much buses at night. | There isn't many buses at night.
I don't want any sugar. | من شکر نمی‌خوام. | I don't want no sugar. | I don't want many sugar.
He doesn't have enough experience. | او تجربه‌ی کافی نداره. | He doesn't have many experience. | He doesn't have experience enough many.""", """How much does it cost? | قیمتش چنده؟ | How many does it cost? | How much it costs?
How many children do you have? | چند تا بچه داری؟ | How much children do you have? | How many child do you have?
Do you have any ideas? | ایده‌ای داری؟ | Do you have much ideas? | Do you have a ideas?
How much time do we need? | چقدر وقت لازم داریم؟ | How many time do we need? | How much time we need?"""])
lst('A2', 'always / usually / never', 'قید تکرار', 'این قیدها پیش از فعل اصلی و بعد از am, is, are می‌آیند. never خودش منفی است.', ('پیش از فعل', 'بعد از be', 'never'), ["""I always drink tea in the morning. | من همیشه صبح چای می‌خورم. | I drink always tea in the morning. | Always I am drink tea in the morning.
She usually walks to work. | او معمولاً پیاده سر کار می‌ره. | She walks usually to work. | She usually walk to work.
We sometimes eat out. | ما گاهی بیرون غذا می‌خوریم. | We eat sometimes out. | We sometimes eats out.
They often call us. | اون‌ها اغلب به ما زنگ می‌زنن. | They call often us. | They often calls us.""", """He is always late. | او همیشه دیر می‌رسه. | He always is late. | He is late always been.
I'm usually at home on Fridays. | من جمعه‌ها معمولاً خونه‌ام. | I usually am at home on Fridays. | I'm at usually home on Fridays.
The shop is often busy. | مغازه اغلب شلوغه. | The shop often is busy. | The shop is busy oftens.
You are sometimes too serious. | تو گاهی زیادی جدی هستی. | You sometimes are too serious. | You is sometimes too serious.""", """I never eat meat. | من هیچ‌وقت گوشت نمی‌خورم. | I don't never eat meat. | I eat never meat.
She never forgets a face. | او هیچ‌وقت چهره‌ای رو فراموش نمی‌کنه. | She never forget a face. | She doesn't never forget a face.
He is never angry. | او هیچ‌وقت عصبانی نیست. | He isn't never angry. | He never is angry.
We never watch TV at night. | ما هیچ‌وقت شب تلویزیون نمی‌بینیم. | We don't never watch TV at night. | We watch never TV at night."""])
# ---- B1
add('B1', 'have done', 'حال کامل', 'کاری که انجام شده و نتیجه‌اش الان مهم است: have یا has و شکل سوم فعل.',
    [('{sv} {pp} {o}.', '{S} {fo} {perf}.'), ('{s} {haven} {pp} {o} yet.', '{S} هنوز {fo} {nperf}.'), ('{have} {s} {pp} {o} yet?', '{S} {fo} {perf}؟')], 'keys finish film lunch')
add('B1', 'have been doing', 'حال کامل استمراری', 'کاری که قبلاً شروع شده و هنوز ادامه دارد: have been یا has been و فعل ing‌دار.',
    [('{sv} been {ing} {o} for an hour.', '{S} یک ساعته {dar} {fo} {pres}.'), ('{s} {haven} been {ing} {o} for long.', '{S} مدت زیادی نیست که {fo} {pres}.'), ('{have} {s} been {ing} {o} for long?', '{S} خیلی وقته {dar} {fo} {pres}؟')], 'study cook play drive')
add('B1', 'used to', 'قبلاً عادت داشتم', 'عادتی در گذشته که دیگر نیست. بعد از did می‌شود use to، بدون d.',
    [('{s} used to {v} {o}.', '{S} قبلاً {fo} {imp}.'), ("{s} didn't use to {v} {o}.", '{S} قبلاً {fo} {nimp}.'), ('Did {s} use to {v} {o}?', '{S} قبلاً {fo} {imp}؟')], 'bike coffee live teach')
add('B1', 'might / may', 'شاید', 'وقتی مطمئن نیستی. فعل بعدش ساده است.',
    [('{s} might {v} {o}.', '{S} شاید {fo} {subj}.'), ('{s} might not {v} {o}.', '{S} شاید {fo} {nsubj}.'), ('{s} may {v} {o} tomorrow.', '{S} ممکنه فردا {fo} {subj}.')], 'house job japan win', IT, ('شاید', 'شاید نه', 'ممکنه'))
add('B1', "must / mustn't", 'باید و نباید', "must یعنی الزام و mustn't یعنی ممنوع. بعدش to نمی‌آید.",
    [('{s} must {v} {o}.', '{S} حتماً باید {fo} {subj}.'), ("{s} mustn't {v} {o}.", '{S} اصلاً نباید {fo} {subj}.'), ('Must {s} {v} {o}?', '{S} حتماً باید {fo} {subj}؟')], 'contract bus english work', ITM)
add('B1', "would like to", 'مایل بودن', 'شکل مؤدبانه‌ی want. would برای همه یکی است و بعدش like to می‌آید.',
    [('{sd} like to {v} {o}.', '{S} دل{e} می‌خواد {fo} {subj}.'), ("{s} wouldn't like to {v} {o}.", '{S} دل{e} نمی‌خواد {fo} {subj}.'), ('Would {s} like to {v} {o}?', '{S} دل{e} می‌خواد {fo} {subj}؟')], 'japan film spanish job', None)
add('B1', 'would rather', 'ترجیح دادن', 'بعد از would rather فعل ساده می‌آید، بدون to. در منفی not بعد از rather است.',
    [('{sd} rather {v} {o}.', '{S} ترجیح {tarj} {fo} {subj}.'), ('{sd} rather not {v} {o}.', '{S} ترجیح {tarj} {fo} {nsubj}.'), ('Would {s} rather {v} {o}?', '{S} ترجیح {tarj} {fo} {subj}؟')], 'tv bus coffee cook', None)
add('B1', 'If I study, ...', 'شرطی نوع اول', 'شرط ممکن در آینده: بعد از if حال ساده می‌آید و will در بخش دیگر است.',
    [('If {s} {vs} {o}, we will be happy.', 'اگه {S} {fo} {subj}، ما خوشحال می‌شیم.'), ('If {s} {dont} {v} {o}, we will be sad.', 'اگه {S} {fo} {nsubj}، ما ناراحت می‌شیم.'), ('What will happen if {s} {vs} {o}?', 'اگه {S} {fo} {subj}، چی می‌شه؟')], 'win truth finish study', ITG)
add('B1', 'I was invited', 'مجهول گذشته', 'وقتی مهم نیست چه کسی کار را کرده: was یا were و شکل سوم فعل.',
    [('{s} {was} {pp}.', '{S} {fo} {shod}.'), ('{s} {wasn} {pp}.', '{S} {fo} {nshod}.'), ('{was} {s} {pp}?', '{S} {fo} {shod}؟')], psv, ipsv)
add('B1', 'It is sold every year', 'مجهول حال', 'am, is یا are و شکل سوم فعل، برای کاری که معمولاً انجام می‌شود.',
    [('{sm} {pp} every year.', '{S} هر سال {fo} {sh}.'), ('{sn} {pp} every year.', '{S} هر سال {fo} {nsh}.'), ('{be} {s} {pp} every year?', '{S} هر سال {fo} {sh}؟')], psv, ipsv[:3] + [dict(pp='checked', v='check', ing='checking', fo='بررسی')])
add('B1', 'myself / yourself', 'خودم، خودت', 'وقتی کار به خود فاعل برمی‌گردد. we و they با selves تمام می‌شوند.',
    [('{s} {ed} {o}.', '{S} {fo} {past}.'), ("{s} didn't {v} {o}.", '{S} {fo} {npast}.'), ('Did {s} {v} {o}?', '{S} {fo} {past}؟')], 'introduce hurt blame prepare', 'irepeat iclean iupdate ioff')
add('B1', "too young to drive", 'زیادی … برای', 'too پیش از صفت یعنی بیش از اندازه، و بعدش to و فعل ساده می‌آید.',
    [('{sm} too {a}.', '{S} برای {adj}.'), ('{sn} too {a}.', '{S} برای {x} {nist}.'), ('{be} {s} too {a}?', '{S} برای {adj}؟')], [A('young to drive', 'رانندگی زیادی جوون'), A('sick to work', 'کار کردن زیادی مریض'), A('weak to run', 'دویدن زیادی ضعیف'), A('shy to speak', 'حرف زدن زیادی خجالتی')], [A('heavy to carry', 'حمل کردن زیادی سنگین'), A('hot to drink', 'خوردن زیادی داغ'), A('small to see', 'دیده شدن زیادی کوچیک'), A('old to repair', 'تعمیر کردن زیادی کهنه')])
add('B1', "isn't it? / are you?", 'سؤال آخر جمله', 'جمله‌ی مثبت آخرش سؤال منفی می‌گیرد و جمله‌ی منفی آخرش سؤال مثبت.',
    [('{sm} {a}, {tag} {s}?', '{S} {adj}، مگه نه؟'), ('{sn} {a}, {be} {s}?', '{S} {x} {nist}، مگه نه؟'), ('{s} {was} {a}, {wasn} {s}?', '{S} {x} {bud}، مگه نه؟')], [A('ready', 'آماده'), A('tired', 'خسته'), A('at work', 'سر کار'), A('sick', 'مریض')], iadj, ('مثبت', 'منفی', 'گذشته'))
lst('B1', 'who / which / where', 'که، کسی که، جایی که', 'who برای آدم، which یا that برای چیز و where برای جا. فاعل را بعدش تکرار نکن.', ('who', 'which', 'where'), ["""The man who called me is my boss. | مردی که به من زنگ زد رئیسمه. | The man which called me is my boss. | The man who he called me is my boss.
I know a girl who speaks five languages. | دختری رو می‌شناسم که پنج زبان بلده. | I know a girl which speaks five languages. | I know a girl who she speaks five languages.
People who exercise live longer. | آدم‌هایی که ورزش می‌کنن بیشتر عمر می‌کنن. | People which exercise live longer. | People who they exercise live longer.
The doctor who helped us was kind. | دکتری که به ما کمک کرد مهربون بود. | The doctor where helped us was kind. | The doctor who he helped us was kind.""", """The phone which I bought is broken. | گوشی‌ای که خریدم خرابه. | The phone who I bought is broken. | The phone which I bought it is broken.
This is the book which changed my life. | این کتابیه که زندگیم رو عوض کرد. | This is the book who changed my life. | This is the book which it changed my life.
The bus which goes downtown is late. | اتوبوسی که می‌ره مرکز شهر دیر کرده. | The bus who goes downtown is late. | The bus which it goes downtown is late.
I lost the ring which you gave me. | حلقه‌ای رو که بهم دادی گم کردم. | I lost the ring who you gave me. | I lost the ring which you gave it me.""", """This is the house where I was born. | این خونه‌ایه که توش به دنیا اومدم. | This is the house which I was born. | This is the house where I was born in it.
That's the café where we met. | اون کافه‌ایه که توش آشنا شدیم. | That's the café who we met. | That's the café where we met it.
I need a place where I can study. | جایی لازم دارم که بتونم درس بخونم. | I need a place which I can study. | I need a place where can I study.
The town where she lives is quiet. | شهری که او توش زندگی می‌کنه آرومه. | The town which she lives is quiet. | The town where she lives it is quiet."""])
lst('B1', 'because / although / so', 'وصل کردن جمله‌ها', 'because دلیل، although تضاد و so نتیجه را می‌گوید. although و but با هم نمی‌آیند.', ('because', 'although', 'so'), ["""I stayed home because I was sick. | خونه موندم چون مریض بودم. | I stayed home because of I was sick. | I stayed home so I was sick.
She left early because she was tired. | او زود رفت چون خسته بود. | She left early because of she was tired. | She left early although because she was tired.
We're late because the bus broke down. | دیر کردیم چون اتوبوس خراب شد. | We're late because of the bus broke down. | We're late so the bus broke down.
He's happy because he passed the exam. | او خوشحاله چون امتحان رو قبول شد. | He's happy because passed the exam. | He's happy because of he passed the exam.""", """Although it was raining, we went out. | با این‌که بارون می‌اومد، رفتیم بیرون. | Although it was raining, but we went out. | Despite it was raining, we went out.
Although he is rich, he isn't happy. | با این‌که پولداره، خوشحال نیست. | Although he is rich, but he isn't happy. | Because he is rich, he isn't happy.
Although I was tired, I finished the work. | با این‌که خسته بودم، کار رو تموم کردم. | Although I was tired, but I finished the work. | Despite I was tired, I finished the work.
Although she studied hard, she failed. | با این‌که سخت درس خوند، قبول نشد. | Although she studied hard, but she failed. | Although of she studied hard, she failed.""", """It was cold, so I closed the window. | سرد بود، برای همین پنجره رو بستم. | It was cold, because I closed the window. | It was cold, so that I closed the window.
The shop was closed, so we went home. | مغازه بسته بود، برای همین رفتیم خونه. | The shop was closed, because we went home. | The shop was closed, although we went home.
I was hungry, so I made a sandwich. | گرسنه‌م بود، برای همین یه ساندویچ درست کردم. | I was hungry, because I made a sandwich. | I was hungry, so I make a sandwich.
He missed the train, so he took a taxi. | به قطار نرسید، برای همین تاکسی گرفت. | He missed the train, because he took a taxi. | He missed the train, although he took a taxi."""])
# ---- B2
add('B2', 'had done', 'گذشته‌ی کامل', 'کاری که پیش از یک کار دیگر در گذشته تمام شده بود: had و شکل سوم فعل، برای همه‌ی فاعل‌ها یکی.',
    [('{s} had {pp} {o} before noon.', '{S} قبل از ظهر {fo} {pperf}.'), ("{s} hadn't {pp} {o} before noon.", '{S} قبل از ظهر {fo} {npperf}.'), ('Had {s} {pp} {o} before noon?', '{S} قبل از ظهر {fo} {pperf}؟')], 'lunch email contract finish')
add('B2', 'If I studied, ...', 'شرطی نوع دوم', 'شرط خیالی در حال: بعد از if گذشته می‌آید و بخش دیگر would دارد.',
    [('If {s} {ed} {o}, we would be happy.', 'اگه {S} {fo} {imp}، ما خوشحال می‌شدیم.'), ("If {s} didn't {v} {o}, we would be sad.", 'اگه {S} {fo} {nimp}، ما ناراحت می‌شدیم.'), ('What would happen if {s} {ed} {o}?', 'اگه {S} {fo} {imp}، چی می‌شد؟')], 'truth japan job house', ITG)
add('B2', 'If I had studied, ...', 'شرطی نوع سوم', 'شرط ازدست‌رفته در گذشته: بعد از if می‌آید had و شکل سوم، و بخش دیگر would have دارد.',
    [('If {s} had {pp} {o}, we would have been happy.', 'اگه {S} {fo} {pperf}، ما خوشحال می‌شدیم.'), ("If {s} hadn't {pp} {o}, we would have been sad.", 'اگه {S} {fo} {npperf}، ما ناراحت می‌شدیم.'), ('What would have happened if {s} had {pp} {o}?', 'اگه {S} {fo} {pperf}، چی می‌شد؟')], 'win bus contract mother', ITG)
add('B2', 'should have done', 'حسرت و سرزنش', 'کاری که در گذشته درست بود انجام شود و نشد: should have و شکل سوم.',
    [('{s} should have {pp} {o}.', '{S} باید {fo} {imp}.'), ("{s} shouldn't have {pp} {o}.", '{S} نباید {fo} {imp}.'), ('Should {s} have {pp} {o}?', '{S} باید {fo} {imp}؟')], 'job bus contract secret', ITM)
add('B2', 'must have / can\'t have', 'حدس درباره‌ی گذشته', "must have یعنی تقریباً مطمئنم، might have یعنی شاید و can't have یعنی امکان ندارد.",
    [('{s} must have {pp} {o}.', '{S} حتماً {fo} {perf}.'), ("{s} can't have {pp} {o}.", 'امکان نداره {S} {fo} {subjp}.'), ('{s} might have {pp} {o}.', '{S} شاید {fo} {subjp}.')], 'film lunch keys english', IT, ('حتماً', 'امکان نداره', 'شاید'))
add('B2', 'She said I would ...', 'نقل قول', 'در نقل قول زمان یک قدم به گذشته می‌رود: will می‌شود would. برای سؤال از if استفاده کن.',
    [('Sara said {s} would {v} {o}.', 'سارا گفت {S} {fo} {pres}.'), ("Sara said {s} wouldn't {v} {o}.", 'سارا گفت {S} {fo} {npres}.'), ('Sara asked if {s} would {v} {o}.', 'سارا پرسید {S} {fo} {pres} یا نه.')], 'bill win teach friend', IT, ('گفت', 'گفت نه', 'پرسید'))
add('B2', 'will be doing', 'آینده‌ی استمراری', 'کاری که در لحظه‌ای از آینده در جریان است: will be و فعل ing‌دار.',
    [('{sll} be {ing} {o} at this time tomorrow.', '{S} فردا این موقع {dar} {fo} {pres}.'), ("{s} won't be {ing} {o} at this time tomorrow.", '{S} فردا این موقع {fo} {npres}.'), ('Will {s} be {ing} {o} at this time tomorrow?', '{S} فردا این موقع {dar} {fo} {pres}؟')], 'swim drive teach study')
add('B2', 'will have done', 'آینده‌ی کامل', 'کاری که تا زمانی در آینده تمام می‌شود: will have و شکل سوم.',
    [('{sll} have {pp} {o} by tomorrow.', '{S} تا فردا {fo} {perf}.'), ("{s} won't have {pp} {o} by tomorrow.", '{S} تا فردا {fo} {nperf}.'), ('Will {s} have {pp} {o} by tomorrow?', '{S} تا فردا {fo} {perf}؟')], 'finish contract email clean', 'ibreak iwork imove inoise')
add('B2', 'I wish ...', 'کاش', 'آرزوی الان با گذشته‌ی ساده و حسرت گذشته با had و شکل سوم می‌آید.',
    [('I wish {s} {ed} {o}.', 'کاش {S} {fo} {imp}.'), ("I wish {s} didn't {v} {o}.", 'کاش {S} {fo} {nimp}.'), ('I wish {s} had {pp} {o}.', 'کاش {S} {fo} {pperf}.')], 'english early coffee work', ITM, ('کاش', 'کاش نه', 'حسرت گذشته'))
add('B2', 'have been chosen', 'مجهول کامل و آینده', 'has been یا have been برای کاری که انجام شده و will be برای آینده.',
    [('{sv} been {pp}.', '{S} {fo} {shode}.'), ('{s} {haven} been {pp} yet.', '{S} هنوز {fo} {nshode}.'), ('{sll} be {pp} soon.', '{S} به‌زودی {fo} {sh}.')], psv, ipsv, ('انجام شده', 'هنوز نه', 'به‌زودی'))
add('B2', 'must be invited', 'مجهول با must و can', 'بعد از must, can و should در مجهول be می‌آید و بعد شکل سوم فعل.',
    [('{s} must be {pp}.', '{S} حتماً باید {fo} {besh}.'), ("{s} shouldn't be {pp}.", '{S} نباید {fo} {besh}.'), ('Can {s} be {pp}?', '{S} ممکنه {fo} {besh}؟')], psv, ipsv, ('باید', 'نباید', 'ممکنه؟'))
add('B2', 'be used to doing', 'عادت داشتن', 'be used to یعنی عادت دارم و بعدش ing می‌آید. با used to (گذشته) اشتباهش نکن.',
    [('{sm} used to {ing} {o}.', '{S} عادت {dar} {fo} {subj}.'), ('{sn} used to {ing} {o}.', '{S} عادت {ndar} {fo} {subj}.'), ('{be} {s} used to {ing} {o}?', '{S} عادت {dar} {fo} {subj}؟')], 'early work drive english', None)
add('B2', 'be supposed to', 'قرار بودن', 'کاری که از فاعل انتظار می‌رود. be با فاعل عوض می‌شود و supposed ثابت است.',
    [('{sm} supposed to {v} {o}.', '{S} قراره {fo} {subj}.'), ('{sn} supposed to {v} {o}.', '{S} قرار نیست {fo} {subj}.'), ('{be} {s} supposed to {v} {o}?', '{S} قراره {fo} {subj}؟')], 'contract mother teach bill', ITM)
add('B2', "had better", 'بهتره که', "هشدار و توصیه‌ی جدی. همیشه had better است و فعل بعدش ساده، بدون to.",
    [('{sd} better {v} {o}.', 'بهتره {S} {fo} {subj}.'), ('{sd} better not {v} {o}.', 'بهتره {S} {fo} {nsubj}.'), ("Hadn't {s} better {v} {o}?", 'بهتر نیست {S} {fo} {subj}؟')], 'job bus house contract', None)
add('B2', 'have something done', 'کاری را سپردن', 'وقتی خودت انجام نمی‌دهی و به کسی می‌سپاری: had، بعد چیز، بعد شکل سوم.',
    [('{s} had {my} {o} {pp}.', '{S} {dad} {fo}{e} رو {x} کنن.'), ("{s} didn't have {my} {o} {pp}.", '{S} {ndad} {fo}{e} رو {x} کنن.'), ('Did {s} have {my} {o} {pp}?', '{S} {dad} {fo}{e} رو {x} کنن؟')],
    [dict(o='car', pp='repaired', v='repair', ing='repairing', fo='ماشین', fa='تعمیر'), dict(o='hair', pp='cut', v='cutting', ing='cuts', fo='موها', fa='کوتاه'), dict(o='passport', pp='renewed', v='renew', ing='renewing', fo='پاسپورت', fa='تمدید'), dict(o='phone', pp='checked', v='check', ing='checking', fo='تلفن', fa='بررسی')], None)
lst('B2', 'despite / however / unless', 'رابط‌های حرفه‌ای', 'بعد از despite اسم یا ing می‌آید، however جمله‌ی تازه می‌سازد و unless یعنی «مگر این‌که».', ('despite', 'however', 'unless'), ["""Despite the rain, we enjoyed the trip. | با وجود بارون، از سفر لذت بردیم. | Despite of the rain, we enjoyed the trip. | Although the rain, we enjoyed the trip.
Despite being tired, she kept working. | با وجود خستگی، او به کار ادامه داد. | Despite she was tired, she kept working. | Despite be tired, she kept working.
He won despite his injury. | با وجود آسیب‌دیدگی برنده شد. | He won despite of his injury. | He won although his injury.
Despite the price, it sold quickly. | با وجود قیمتش، زود فروش رفت. | Despite of the price, it sold quickly. | Despite the price, but it sold quickly.""", """It's expensive. However, it's worth it. | گرونه. با این حال می‌ارزه. | It's expensive. Although, it's worth it. | It's expensive. Despite, it's worth it.
The plan is good. However, it needs time. | برنامه خوبه. با این حال زمان می‌خواد. | The plan is good. Although, it needs time. | The plan is good. However it need time.
I like the city. However, I miss home. | شهر رو دوست دارم. با این حال دلم برای خونه تنگ شده. | I like the city. Despite, I miss home. | I like the city. Unless, I miss home.
She was ill. However, she came. | او مریض بود. با این حال اومد. | She was ill. Although, she came. | She was ill. Because of, she came.""", """We'll be late unless we hurry. | دیر می‌رسیم مگر این‌که عجله کنیم. | We'll be late unless we don't hurry. | We'll be late unless we will hurry.
Don't call me unless it's urgent. | به من زنگ نزن مگر این‌که فوری باشه. | Don't call me unless it isn't urgent. | Don't call me unless it will be urgent.
You can't enter unless you have a ticket. | نمی‌تونی وارد بشی مگر این‌که بلیت داشته باشی. | You can't enter unless you don't have a ticket. | You can't enter unless have a ticket.
Unless it rains, we'll play outside. | مگر این‌که بارون بیاد، بیرون بازی می‌کنیم. | Unless it doesn't rain, we'll play outside. | Unless it will rain, we'll play outside."""])
lst('B2', 'enjoy doing / decide to do', 'فعل بعد از فعل', 'بعضی فعل‌ها ing می‌خواهند، بعضی to، و make و let فعل ساده.', ('با ing', 'با to', 'فعل ساده'), ["""I enjoy reading at night. | من از خوندن توی شب لذت می‌برم. | I enjoy to read at night. | I enjoy read at night.
She avoided answering the question. | او از جواب دادن به سؤال طفره رفت. | She avoided to answer the question. | She avoided answer the question.
They finished painting the room. | اون‌ها رنگ کردن اتاق رو تموم کردن. | They finished to paint the room. | They finished paint the room.
He suggested taking a break. | او پیشنهاد داد استراحت کنیم. | He suggested to take a break. | He suggested take a break.""", """We decided to move abroad. | تصمیم گرفتیم بریم خارج. | We decided moving abroad. | We decided move abroad.
She refused to sign the paper. | او حاضر نشد برگه رو امضا کنه. | She refused signing the paper. | She refused sign the paper.
I hope to see you soon. | امیدوارم زود ببینمت. | I hope seeing you soon. | I hope see you soon.
He managed to open the door. | او موفق شد در رو باز کنه. | He managed opening the door. | He managed open the door.""", """My parents let me stay out late. | پدر و مادرم می‌ذارن تا دیروقت بیرون بمونم. | My parents let me to stay out late. | My parents let me staying out late.
The film made her cry. | فیلم او رو به گریه انداخت. | The film made her to cry. | The film made her crying.
Let him finish his sentence. | بذار جمله‌ش رو تموم کنه. | Let him to finish his sentence. | Let him finishes his sentence.
The boss made us work on Sunday. | رئیس مجبورمون کرد یکشنبه کار کنیم. | The boss made us to work on Sunday. | The boss made us working on Sunday."""])
# ---- C1
add('C1', 'If I had ..., now ...', 'شرطی ترکیبی', 'کار گذشته و نتیجه‌ی امروز: had و شکل سوم در شرط، و would ساده در نتیجه.',
    [('If {s} had {pp} {o}, things would be different now.', 'اگه {S} {fo} {pperf}، الان اوضاع فرق می‌کرد.'), ("If {s} hadn't {pp} {o}, things would be different now.", 'اگه {S} {fo} {npperf}، الان اوضاع فرق می‌کرد.'), ('Would things be different now if {s} had {pp} {o}?', 'اگه {S} {fo} {pperf}، الان اوضاع فرق می‌کرد؟')], 'truth contract house job')
add('C1', 'had been doing', 'گذشته‌ی کامل استمراری', 'کاری که پیش از لحظه‌ای در گذشته مدتی ادامه داشت: had been و فعل ing‌دار.',
    [('{s} had been {ing} {o} for hours.', '{S} ساعت‌ها بود که {dasht} {fo} {imp}.'), ("{s} hadn't been {ing} {o} for long.", '{S} مدت زیادی نبود که {fo} {imp}.'), ('Had {s} been {ing} {o} for long?', '{S} خیلی وقت بود که {fo} {imp}؟')], 'drive swim study cook')
add('C1', 'Never have I ...', 'وارونگی برای تأکید', 'وقتی never, rarely یا only then اول جمله بیاید، فعل کمکی مثل سؤال پیش از فاعل می‌آید.',
    [('Never {have} {s} {pp} {o}.', '{S} هرگز {fo} {nperf}.'), ('Rarely {do} {s} {v} {o}.', '{S} به‌ندرت {fo} {pres}.'), ('Only then did {s} {v} {o}.', '{S} تازه اون موقع {fo} {past}.')], 'truth bike coffee tv', IT, ('هرگز', 'به‌ندرت', 'تازه آن موقع'))
add('C1', 'Had I ... / Should you ...', 'شرط بدون if', 'در انگلیسی رسمی if حذف می‌شود و should, were یا had اول جمله می‌آید.',
    [('Should {s} {v} {o}, let me know.', 'اگه احیاناً {S} {fo} {subj}، به من خبر بده.'), ('Were {s} to {v} {o}, I would be surprised.', 'اگه {S} {fo} {imp}، تعجب می‌کردم.'), ('Had {s} {pp} {o}, I would have known.', 'اگه {S} {fo} {pperf}، می‌فهمیدم.')], 'keys job win house', IT, ('Should', 'Were', 'Had'))
add('C1', "It's vital that he be ...", 'وجه التزامی', 'بعد از it\'s vital that و insist that فعل برای همه‌ی فاعل‌ها ساده می‌ماند، حتی با he و she.',
    [("It's vital that {s} {v} {o}.", 'حیاتیه که {S} {fo} {subj}.'), ("It's vital that {s} not {v} {o}.", 'حیاتیه که {S} {fo} {nsubj}.'), ('The boss insisted that {s} {v} {o}.', 'رئیس اصرار کرد که {S} {fo} {subj}.')], 'contract secret english work', ITM, ('مثبت', 'منفی', 'اصرار'))
add('C1', 'It was me who ...', 'تأکید روی فاعل و کار', 'برای پررنگ کردن یک بخش: It was … who برای آدم و What … did was برای کار.',
    [('It was {me} who {ed} {o}.', '{S} {bud} که {fo} {past}.'), ("It wasn't {me} who {ed} {o}.", '{S} {nbud} که {fo} {past}.'), ('What {s} did was {v} {o}.', 'کاری که {S} {kard} این بود که {fo} {past}.')], 'keys bill cook win', None, ('تأکید بر شخص', 'منفی', 'تأکید بر کار'))
add('C1', 'needn\'t / could have done', 'گذشته‌ی انجام‌نشده', "could have یعنی می‌شد ولی نشد، needn't have یعنی لازم نبود ولی شد و would have یعنی اگر می‌شد.",
    [('{s} could have {pp} {o}.', '{S} {tavanp} {fo} {subj}، ولی نشد.'), ("{s} needn't have {pp} {o}.", 'لازم نبود {S} {fo} {subj}.'), ('{s} would have {pp} {o} anyway.', '{S} در هر صورت {fo} {imp}.')], 'win bill email bus', None, ('می‌شد', 'لازم نبود', 'در هر صورت'))
add('C1', 'Having done ...', 'عبارت وصفی', 'وقتی فاعل دو بخش یکی است، بخش اول را با having و شکل سوم یا با ing کوتاه کن.',
    [('Having {pp} {o}, {s} felt better.', '{S} بعد از این‌که {fo} {past}، حال{e} بهتر شد.'), ('Not having {pp} {o}, {s} felt worse.', '{S} چون {fo} {npperf}، حال{e} بدتر شد.'), ('While {ing} {o}, {s} felt better.', '{S} وقتی {dasht} {fo} {imp}، حال{e} بهتر شد.')], 'lunch truth finish mother', None, ('بعد از', 'چون نه', 'در حین'))
add('C1', 'seem to', 'به نظر رسیدن', 'seem با فاعل عوض می‌شود. برای گذشته بعدش to have و شکل سوم می‌آید.',
    [('{s} {seem} to {v} {o} a lot.', 'به نظر می‌آد {S} زیاد {fo} {pres}.'), ("{s} {dont} seem to {v} {o} much.", 'به نظر نمی‌آد {S} زیاد {fo} {subj}.'), ('{s} {seem} to have {pp} {o}.', 'به نظر می‌آد {S} {fo} {perf}.')], 'coffee tv english friend', 'inoise qstop qstart ibreak', ('حال', 'منفی', 'گذشته'))
add('C1', 'about to / bound to / unlikely to', 'نزدیک، حتمی، بعید', 'سه عبارت دقیق برای آینده: about to یعنی همین الان‌ها، bound to یعنی حتماً و unlikely to یعنی بعید.',
    [('{sm} about to {v} {o}.', '{S} همین الان‌هاست که {fo} {subj}.'), ('{sm} bound to {v} {o}.', '{S} حتماً {fo} {pres}.'), ('{sm} unlikely to {v} {o}.', '{S} بعیده {fo} {subj}.')], 'win contract finish keys', IT, ('about to', 'bound to', 'unlikely to'))
add('C1', 'I do understand', 'تأکید با do', 'برای مخالفت یا تأکید، do, does یا did پیش از فعل ساده می‌آید و هنگام گفتن محکم ادا می‌شود.',
    [('{s} {do} {v} {o}.', '{S} واقعاً {fo} {pres}.'), ('{s} did {v} {o}.', '{S} واقعاً {fo} {past}.'), ('{s} {do} want to {v} {o}.', '{S} واقعاً {khah} {fo} {subj}.')], 'english study clean teach', None, ('حال', 'گذشته', 'خواستن'))
add('C1', 'will have been doing', 'آینده‌ی کامل استمراری', 'مدت کاری را تا زمانی در آینده می‌گوید: will have been و فعل ing‌دار.',
    [("By June, {sll} have been {ing} {o} for a year.", '{S} تا ژوئن یک ساله که {dar} {fo} {pres}.'), ("By June, {s} won't have been {ing} {o} for a year.", '{S} تا ژوئن هنوز یک سال نشده که {fo} {pres}.'), ('By June, will {s} have been {ing} {o} for a year?', '{S} تا ژوئن یک ساله که {fo} {pres}؟')], 'live teach spanish english', None)
lst('C1', 'whom / whose / which', 'جمله‌واره‌های رسمی', 'whose مالکیت، whom برای مفعول و بعد از حرف اضافه، و which بعد از ویرگول برای کل جمله است.', ('whose', 'whom', 'which'), ["""The author whose book I read is Irish. | نویسنده‌ای که کتابش رو خوندم ایرلندیه. | The author who book I read is Irish. | The author who's book I read is Irish.
A company whose staff is happy grows faster. | شرکتی که کارکنانش راضی باشن سریع‌تر رشد می‌کنه. | A company who staff is happy grows faster. | A company which staff is happy grows faster.
The neighbor whose car was stolen called. | همسایه‌ای که ماشینش رو دزدیدن زنگ زد. | The neighbor which car was stolen called. | The neighbor who his car was stolen called.
Students whose grades improve get a prize. | دانش‌آموزهایی که نمره‌شون بهتر بشه جایزه می‌گیرن. | Students who grades improve get a prize. | Students whom grades improve get a prize.""", """The person to whom I spoke was helpful. | کسی که باهاش حرف زدم کمک کرد. | The person to who I spoke was helpful. | The person whom I spoke was helpful to.
The colleagues with whom I work are great. | همکارهایی که باهاشون کار می‌کنم عالی‌ان. | The colleagues with who I work are great. | The colleagues with which I work are great.
He has two sons, both of whom are doctors. | او دو پسر داره که هر دو دکترن. | He has two sons, both of them are doctors. | He has two sons, both of who are doctors.
To whom should I address the letter? | نامه رو خطاب به کی بنویسم؟ | To who should I address the letter? | To whom I should address the letter?""", """He was late, which annoyed everyone. | او دیر رسید، که همه رو ناراحت کرد. | He was late, what annoyed everyone. | He was late, that annoyed everyone.
She passed, which surprised us. | او قبول شد، که ما رو غافلگیر کرد. | She passed, that surprised us. | She passed, which it surprised us.
The road is closed, which means a delay. | جاده بسته‌ست، که یعنی تأخیر. | The road is closed, what means a delay. | The road is closed, which mean a delay.
Prices fell, which was good news. | قیمت‌ها پایین اومد، که خبر خوبی بود. | Prices fell, that was good news which. | Prices fell, what was good news."""])
