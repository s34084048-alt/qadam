# word -> emoji. Covers per unit. Used by build_images.py
COVER = {
'A1-1':'👋','A1-2':'👨‍👩‍👧','A1-3':'⏰','A1-4':'🏠','A1-5':'🍎','A1-6':'🌅','A1-7':'👕','A1-8':'🏙️','A1-9':'💬',
'A2-1':'🛍️','A2-2':'⛅','A2-3':'🩺','A2-4':'✈️','A2-5':'💼','A2-6':'🎸','A2-7':'📖','A2-8':'😊','A2-9':'🗨️',
'B1-1':'📱','B1-2':'🎓','B1-3':'💻','B1-4':'💰','B1-5':'🌍','B1-6':'🤝','B1-7':'🧩','B1-8':'📰','B1-9':'💭',
'B2-1':'⚖️','B2-2':'📈','B2-3':'🏛️','B2-4':'🧘','B2-5':'🔬','B2-6':'🎭','B2-7':'✉️','B2-8':'🔮','B2-9':'🗣️',
}
W = {
# A1-1
'hello':'👋','hi':'😃','goodbye':'🚶','bye':'✌️','please':'🙏','thank you':'💐','thanks':'😊','sorry':'😔','excuse me':'🙋',
'yes':'✅','no':'❌','name':'📛','friend':'🧑‍🤝‍🧑','nice to meet you':'🤝','good morning':'🌅','good night':'🌙','welcome':'🤗',
# A1-2
'mother':'👩‍🍼','father':'👨‍🍼','parents':'👫','sister':'👭','brother':'👬','son':'👦','daughter':'👧','baby':'👶','family':'👨‍👩‍👧‍👦',
'husband':'🤵','wife':'👰','child':'🧒','children':'🧸','man':'👨','woman':'👩','grandmother':'👵','grandfather':'👴',
# A1-3
'time':'⏰','today':'📅','tomorrow':'➡️','yesterday':'⬅️','day':'☀️','week':'🗓️','month':'📆','year':'🎆','hour':'🕐','minute':'⏱️',
'monday':'1️⃣','friday':'🎉','weekend':'🏖️','morning':'🌅','afternoon':'🌤️','evening':'🌇','now':'⚡','late':'🐢','early':'🐓',
# A1-4
'house':'🏠','apartment':'🏢','room':'🖼️','kitchen':'🍳','bedroom':'🛌','bathroom':'🛁','living room':'📺','door':'🚪','window':'🪟',
'table':'🍽️','chair':'🪑','bed':'🛏️','sofa':'🛋️','key':'🔑','light':'💡','floor':'🟫','garden':'🌷',
# A1-5
'water':'💧','bread':'🍞','rice':'🍚','egg':'🥚','milk':'🥛','tea':'🍵','coffee':'☕','apple':'🍎','chicken':'🍗','cheese':'🧀',
'meat':'🥩','fruit':'🍇','vegetables':'🥦','breakfast':'🥞','lunch':'🥪','dinner':'🍝','hungry':'🤤','thirsty':'🥤','delicious':'😋',
# A1-6
'wake up':'⏰','get up':'🛏️','take a shower':'🚿','brush my teeth':'🪥','get dressed':'👔','have breakfast':'🥣','go to work':'💼',
'go to school':'🏫','cook':'🧑‍🍳','walk':'🚶','read':'📖','watch tv':'📺','go to bed':'🛌','sleep':'😴','usually':'🔁','always':'♾️','never':'🚫',
# A1-7
'red':'🔴','blue':'🔵','green':'🟢','yellow':'🟡','black':'⚫','white':'⚪','brown':'🟤','shirt':'👔','t-shirt':'👕','pants':'👖',
'dress':'👗','shoes':'👟','jacket':'🧥','hat':'🧢','bag':'👜','big':'🐘','small':'🐭','new':'✨','old':'🏚️',
# A1-8
'street':'🛣️','shop':'🏪','supermarket':'🛒','bank':'🏦','hospital':'🏥','school':'🏫','park':'🌳','station':'🚉','bus':'🚌','taxi':'🚕',
'left':'⬅️','right':'➡️','straight':'⬆️','near':'📍','far':'🔭','next to':'↔️','map':'🗺️',
# A1-9
'of course':'👍','no problem':'👌','me too':'🙋','i don\'t know':'🤷','let\'s go':'🏃','really?':'😮','wait a minute':'✋','be careful':'⚠️',
'take care':'💚','good job':'👏','come in':'🚪','help':'🆘','i\'m ready':'💪','don\'t worry':'😌','have a nice day':'🌞',
# A2-1
'price':'💲','cheap':'🪙','expensive':'💎','buy':'🛒','sell':'🏪','pay':'💸','cash':'💵','card':'💳','size':'📏','try on':'👗',
'receipt':'🧾','discount':'🏷️','sale':'🛍️','customer':'🧑','change':'💱','fitting room':'🚪',
# A2-2
'weather':'🌦️','sunny':'☀️','rainy':'🌧️','cloudy':'☁️','windy':'🌬️','snow':'❄️','hot':'🥵','warm':'🌤️','cool':'🍃','cold':'🥶',
'spring':'🌸','summer':'🏖️','autumn':'🍂','winter':'⛄','temperature':'🌡️','umbrella':'☂️','forecast':'📺',
# A2-3
'head':'🙆','stomach':'🤢','back':'🧍','tooth':'🦷','throat':'🗣️','fever':'🌡️','cough':'😷','headache':'🤕','pain':'😣',
'medicine':'💊','doctor':'🧑‍⚕️','appointment':'📅','pharmacy':'⚕️','sick':'🤒','tired':'😩','better':'😊',
# A2-4
'trip':'🚗','journey':'🗺️','ticket':'🎫','airport':'🛫','flight':'✈️','passport':'🛂','luggage':'🧳','hotel':'🏨','reservation':'📋',
'platform':'🚉','seat':'💺','arrive':'🛬','leave':'👋','delay':'⏳','return ticket':'🎟️','one-way':'➡️','abroad':'🌍',
# A2-5
'job':'💼','office':'🏢','boss':'🧑‍💼','colleague':'🧑‍💻','manager':'👔','meeting':'👥','salary':'💰','interview':'🎤','experience':'🏅',
'busy':'🏃','schedule':'🗓️','email':'📧','deadline':'⏰','teacher':'🧑‍🏫','nurse':'🧑‍⚕️','engineer':'🧑‍🔧','part-time':'🕓',
# A2-6
'hobby':'🧶','free time':'🛋️','music':'🎵','movie':'🎬','sport':'🏅','football':'⚽','swimming':'🏊','painting':'🎨','photography':'📷',
'concert':'🎤','gym':'🏋️','dance':'💃','play the guitar':'🎸','enjoy':'😄','favorite':'❤️','hang out':'🧑‍🤝‍🧑','relax':'😌',
# A2-7
'last night':'🌙','last week':'🗓️','ago':'⏪','went':'🚶','saw':'👀','ate':'🍽️','met':'🤝','bought':'🛍️','had':'🙌','made':'🛠️',
'took':'📸','visited':'🏛️','stayed':'🏨','remember':'💭','forget':'❓','happen':'💥','holiday':'🏝️',
# A2-8
'happy':'😄','sad':'😢','angry':'😠','worried':'😟','excited':'🤩','bored':'🥱','nervous':'😬','scared':'😨','proud':'😌','surprised':'😲',
'kind':'🥰','friendly':'😊','funny':'😂','shy':'😳','lazy':'🦥','honest':'🤞','polite':'🙇',
# A2-9
'it depends':'⚖️','never mind':'🤷','i\'m on my way':'🚗','just a moment':'⏱️','it\'s up to you':'👉','what\'s up?':'🙋','no way!':'😱',
'i\'m not sure':'🤔','that sounds good':'👍','go ahead':'🟢','hurry up':'⏩','how\'s it going?':'👋','i\'m just looking':'👀','let me know':'📲',
'make yourself at home':'🏡',
# B1-1
'call back':'📞','hang up':'📵','hold on':'✋','get through':'☎️','leave a message':'📝','reply':'↩️','text':'💬','contact':'📇',
'available':'🟢','signal':'📶','charger':'🔌','explain':'🧑‍🏫','mention':'🗨️','misunderstand':'😕','repeat':'🔁','speak up':'📢',
# B1-2
'course':'📚','degree':'📜','exam':'📝','grade':'💯','subject':'📘','lecture':'🧑‍🏫','assignment':'📄','pass':'✅','fail':'❌',
'improve':'📈','revise':'🔁','knowledge':'🧠','skill':'🛠️','scholarship':'🏅','graduate':'🎓','take notes':'✍️',
# B1-3
'device':'📱','app':'📲','download':'⬇️','update':'🔄','password':'🔐','account':'👤','screen':'🖥️','battery':'🔋','connection':'🔗',
'online':'📡','website':'🌐','search':'🔍','delete':'🗑️','save':'💾','upload':'⬆️','log in':'🔑','install':'📥',
# B1-4
'budget':'📊','spend':'🛍️','afford':'👛','loan':'🏦','debt':'📉','bill':'🧾','income':'💵','invest':'📈','interest':'💹',
'withdraw':'🏧','transfer':'💱','borrow':'🤲','lend':'🤝','waste':'🗑️','worth':'💎',
# B1-5
'environment':'🌍','pollution':'🏭','climate change':'🌡️','recycle':'♻️','plastic':'🧴','energy':'⚡','renewable':'☀️',
'protect':'🛡️','reduce':'📉','species':'🐼','forest':'🌲','ocean':'🌊','drought':'🏜️','flood':'☔','sustainable':'🌱',
# B1-6
'relationship':'💞','get along with':'👯','argue':'😤','trust':'🤝','support':'🫶','respect':'🙇','apologize':'🙏','forgive':'🕊️',
'break up':'💔','partner':'💑','neighbor':'🏘️','invite':'💌','share':'🍕','rely on':'🫂','fall out with':'😒','make up':'🤗',
# B1-7
'problem':'⚠️','solution':'💡','suggest':'💬','advice':'🗨️','option':'🔀','decide':'🎯','mistake':'❌','fix':'🔧','deal with':'🧰',
'handle':'✋','avoid':'🚧','cause':'🧨','result':'🏁','risk':'🎲','figure out':'🧩','sort out':'🗂️',
# B1-8
'news':'📰','article':'📄','headline':'🗞️','journalist':'🧑‍💼','report':'📋','channel':'📺','advertisement':'📢','social media':'📱',
'post':'📮','comment':'💬','opinion':'💭','source':'🔎','fake news':'🤥','trend':'📈','audience':'👥','go viral':'🚀',
# B1-9
'as far as i know':'🧠','to be honest':'🤞','by the way':'👉','it\'s not a big deal':'🤏','i\'m in a hurry':'🏃','keep me posted':'📲',
'it slipped my mind':'🙈','i\'ll get back to you':'📞','fair enough':'👌','that makes sense':'💡','i can\'t make it':'🙅',
'what\'s the point?':'🤷','sounds like a plan':'👍','take your time':'🐢','i\'m all ears':'👂',
# B2-1
'claim':'📣','evidence':'🔍','argument':'🗣️','perspective':'👓','point of view':'👁️','assume':'🤔','convince':'🤝','disagree':'🙅',
'issue':'⚠️','controversial':'🔥','bias':'⚖️','valid':'✔️','emphasize':'❗','on the other hand':'🤲','nevertheless':'↪️','whereas':'↔️',
# B2-2
'negotiate':'🤝','promotion':'📈','resign':'🚪','candidate':'🙋','strategy':'♟️','profit':'💰','revenue':'💵','competitor':'🥊',
'launch':'🚀','client':'🧑‍💼','contract':'📝','achieve':'🏆','responsibility':'🎒','target':'🎯','stakeholder':'👥','follow up':'📩',
# B2-3
'tradition':'🏮','custom':'🎎','culture':'🎭','diversity':'🌈','community':'🏘️','generation':'👨‍👩‍👧','values':'💎','identity':'🪪',
'heritage':'🏛️','inequality':'⚖️','prejudice':'🚫','citizen':'🧑','volunteer':'🙋','influence':'🧲','lifestyle':'🚲','integrate':'🧩',
# B2-4
'wellbeing':'🌿','nutrition':'🥗','stress':'😫','burnout':'🪫','habit':'🔁','routine':'🗓️','mindset':'🧠','cope with':'💪',
'recover':'❤️‍🩹','balance':'⚖️','prevent':'🛡️','symptom':'🤒','treatment':'💉','sedentary':'🛋️','mental health':'🧘','cut down on':'✂️',
# B2-5
'research':'🔬','discovery':'🔭','experiment':'🧪','data':'📊','artificial intelligence':'🤖','breakthrough':'💥','theory':'📐',
'develop':'🏗️','analyze':'🔍','impact':'☄️','innovation':'💡','prototype':'🛠️','automate':'⚙️','ethical':'⚖️','reliable':'🔒','significant':'⭐',
# B2-6
'break the ice':'🧊','piece of cake':'🍰','under the weather':'🤒','call it a day':'🏁','hit the sack':'🛌','once in a blue moon':'🌕',
'on the same page':'📖','keep in touch':'📞','come up with':'💡','put off':'⏳','run out of':'🪫','look forward to':'🤩','get over':'🩹',
'give up':'🏳️','the last straw':'🥤',
# B2-7
'regarding':'📌','inquiry':'❓','request':'🙋','appreciate':'🙏','inform':'📢','attached':'📎','convenient':'👌','further':'➕',
'confirm':'✅','assistance':'🤝','inconvenience':'😣','prompt':'⚡','sincerely':'✍️','at your earliest convenience':'⏰',
'on behalf of':'🏢','enclose':'✉️',
# B2-8
'regret':'😞','opportunity':'🚪','consequence':'🎯','decision':'🔀','wish':'🌠','imagine':'💭','otherwise':'↪️','unless':'🚧',
'as long as':'🔗','in case':'☂️','take the chance':'🎲','miss out on':'🚫','look back':'🔙','turning point':'🔄','in hindsight':'🔍','eventually':'🏁',
# B2-9
'i couldn\'t agree more':'💯','that\'s beside the point':'↪️','let\'s face it':'😐','it\'s a long story':'📜','i\'ll take your word for it':'🤝',
'it goes without saying':'🤐','better safe than sorry':'🦺','speak of the devil':'😈','no hard feelings':'🕊️','off the top of my head':'🧠',
'long story short':'✂️','i see where you\'re coming from':'👀','bear with me':'🐻','fingers crossed':'🤞','easier said than done':'🧗',
}

# same spelling, different meaning in another unit
WU = {('A2-3','cold'):'🤧', ('B1-4','save'):'🐷', ('B1-4','waste'):'🔥'}
# sentences: explicit picture where no unit word in the sentence carries the meaning
SENT = {
"I'm from Iran.":'🌍',"See you tomorrow!":'👋',"I have two brothers.":'👬',"It's seven o'clock.":'🕖',"The class starts at nine.":'🏫',
"There are two bedrooms.":'🛌',"Where are my keys?":'🔑',"Can I have the bill, please?":'🧾',"She always has breakfast at home.":'🥞',
"What's your favorite color?":'🎨',"How much is this jacket?":'🧥',"How much are these shoes?":'👟',"Can I try it on?":'👗',
"It's going to rain tomorrow.":'🌧️',"You should rest at home.":'🛌',"What do you do?":'💼',"She plays the guitar very well.":'🎸',
"What happened yesterday?":'❓',"I forgot my phone at home.":'📱',"Could you call me back later?":'📞',"Would you mind speaking up a bit?":'📢',
"Sorry, I think I misunderstood you.":'😕',"I've been learning English for two years.":'📚',"She passed all her exams.":'✅',
"I graduated from university last year.":'🎓',"He invested all his savings in gold.":'📈',"We shouldn't waste water.":'🚰',
"I get along well with my colleagues.":'👯',"They argued, but later they made up.":'🤗',"We invited our neighbors for dinner.":'🍽️',
"She fell out with her best friend.":'😒',"If I were you, I'd talk to the manager.":'🗣️',"Don't worry, we'll sort it out.":'🗂️',
"Everyone makes mistakes.":'❌',"Her video went viral overnight.":'🚀',"Don't believe everything you see online.":'🤥',
"Sorry, it completely slipped my mind.":'🙈',"While I see your point, I don't completely agree.":'🙅',
"I'm responsible for managing our key clients.":'🧑‍💼',"He resigned to start his own business.":'🚪',
"It is widely believed that family comes first.":'👨‍👩‍👧‍👦',"Younger generations tend to spend more time online.":'📱',
"She volunteers at a local charity every week.":'🙋',"I've been trying to sleep earlier.":'😴',"Prevention is better than cure.":'🛡️',
"Building good habits takes time.":'🔁',"It has been shown that exercise improves memory.":'🏃',"A new vaccine is being developed.":'💉',
"Many tasks will be automated in the future.":'⚙️',"I'm looking forward to seeing you.":'🤩',"Stop putting off your homework!":'⏳',
"She came up with a brilliant idea.":'💡',"If I had studied harder, I would have passed.":'😞',"He never watches TV.":'📺',
"I go to work by bus.":'🚌',"Take an umbrella in case it rains.":'☂️',"Hello, my name is Sara.":'👋',
}
