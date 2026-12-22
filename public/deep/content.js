// Everything the site says, in English and Egyptian Arabic.
export const APPS=[
 {k:'onx',n:'Oncoustics',t:'AI-powered ultrasound diagnostics',u:'https://oncoustics.com',m:['Founding engineer · now engineering manager','Mobile · backend · cloud · ML data'],
  d:'I architected the first prototype that won early investor funding, then scaled it into a platform deployed with hospitals across 3+ continents, led the HIPAA work, and built the engineering team in Egypt.'},
 {k:'minds',n:'01Minds',t:'Real problems. Creative software.',u:'https://01minds.com',m:['Founder','Product studio'],
  d:'My product studio. AqarCube, Rasseeny and GapScan are built under 01Minds: we take real problems people face every day and turn them into creative, useful software for people everywhere.'},
 {k:'tabib',n:'TabibBot',t:'Handle more patients with less effort',u:'https://tabibbot.com',m:['WhatsApp Business','Android · iPhone','Ophthalmology first'],
  d:'A medical AI assistant that lives on the clinic\'s own WhatsApp number. It follows up with patients and answers their questions through structured clinical protocols, and alerts the doctor when a case needs them.'},
 {k:'shahry',n:'Shahry',t:'Buy now, pay later in Egypt',m:['Lead mobile engineer · 2022 to 2023','Android · iPhone','100K+ downloads'],
  d:'A BNPL card and wallet. I led mobile: the BNPL features behind 100K+ downloads, OCR ID scanning, face liveness and Bluetooth authentication for faster onboarding, and a full UI redesign.'},
 {k:'hakbah',n:'Hakbah',t:'Save together, the modern gam\'eya',u:'https://hakbah.com',m:['Lead mobile engineer · 2020 to 2021','Saudi fintech'],
  d:'A cooperative savings platform in Saudi Arabia. I rebuilt the Android app from scratch on MVVM and served as project manager for six months, shipping the two milestones that secured the pre-seed round.'},
 {k:'quran',n:'Quran HFZ',t:'Memorise the Quran with tajweed',u:'https://quranhfz.com',L:[['App Store','https://apps.apple.com/us/app/quran-hfz-mushaf-memorize/id6842551759'],['Google Play','https://play.google.com/store/apps/details?id=com.quranhfz.app']],m:['Web · iPhone · Android','Arabic'],d:'Read the Uthmani mushaf with colour-coded tajweed, tafsir and repetition tools made for memorising.'},
 {k:'gap',n:'GapScan',t:'Find the security gaps in your code',u:'https://gapscan.dev',m:['Open source','macOS · CLI · GitHub Action · VS Code · MCP'],
  d:'Checks code against OWASP ASVS and the Top 10 on your own machine, proves every gap with evidence, and watches dependencies for new vulnerabilities.'},
 {k:'safe',n:'Safe Scanner',t:'Check a link before you open it',L:[['App Store','https://apps.apple.com/us/app/safe-scanner-qr-link-check/id6843303484'],['Google Play','https://play.google.com/store/apps/details?id=me.shawaf.safety_scanner']],m:['Android','iPhone'],d:'Scans QR codes and barcodes, then inspects every link for danger before it opens.'},
 {k:'aqar',n:'AqarCube',t:'The showroom and the sales office in one cube',u:'https://aqarcube.com',m:['Web · iOS · Android','Egypt'],
  d:'Real estate developers sell from a live 3D masterplan with pricing, 30-minute unit holds, bookings, payments, a broker network and ERP in one system.'},
 {k:'rass',n:'Rasseeny',t:"Your child's academic advisor",u:'https://rasseeny.com',m:['Web','Arabic and English'],d:'Parents in Egypt tell an AI advisor their budget and area, and get schools and curricula that actually fit.'},
 {k:'lab',n:'Lab2Space',t:'Experiment in your lab. Launch to space.',u:'https://lab2space.com',m:['Web'],d:'Builders share projects as public missions that move from idea to launch, gather feedback and find the collaborators they are missing.'},
 {k:'speak',n:'SpeakSure',t:'Speak with confidence',u:'https://speaksure.app',m:['Android · Web','Arabic speakers first'],d:'A voice-first AI English tutor that hears what you actually said, corrects pronunciation and grammar in real time, and moves you up the CEFR levels.'},
 {k:'tiller',n:'TillerDeck',t:'Every project you build with AI, on one deck',m:['Desktop · macOS, Windows, Linux','Claude Code · Codex','Waitlist open'],d:'Agent apps run your agents. TillerDeck runs your projects: what changed since you last looked, what to do next, and the right agent, account and skills to do it. Each thread gets its own git worktree and keeps running after you close the window.'},
 {k:'fg',n:'FinancialGuru',t:"Know what's left before the month does",u:'https://financialguru-web.vercel.app',m:['iPhone','Arabic and English'],d:'An AI money app for Egypt that reads receipts, bank SMS and voice notes, then tells you what is safe to spend until payday.'}
];

export const READS=[
 ['How AI learned to see, draw and hear','Jul 2026','https://medium.com/@mohamedelshawaf/genai-part4-beyond-words-how-ai-learned-to-see-draw-hear-and-use-every-sense-at-once-8e40a2c7c7db'],
 ['Scaling smarter, not bigger','Jul 2026','https://medium.com/@mohamedelshawaf/genai-part3-scaling-smarter-not-bigger-how-modern-llms-got-so-capable-without-bankrupting-c3588131e68e'],
 ['Automation will force you to understand your system','Jan 2026','https://medium.com/@mohamedelshawaf/automation-will-force-you-to-understand-your-system-whether-you-want-to-or-not-0331d977912d']
];
// Arabic one-liners for each product, by key: [tagline, description]
export const APPS_AR={
 onx:['تشخيص بالموجات فوق الصوتية والذكاء الاصطناعي','صممت أول نموذج كسب ثقة المستثمرين، وبعدها كبّرته لمنصة شغالة مع مستشفيات في أكتر من 3 قارات، وقدت الالتزام بمعايير HIPAA، وبنيت فريق الهندسة في مصر.'],
 minds:['مشاكل حقيقية. برمجيات مبتكرة.','الاستوديو بتاعي. AqarCube وRasseeny وGapScan مبنيين تحت 01Minds: بناخد مشاكل حقيقية بتقابل الناس كل يوم ونحوّلها لبرمجيات مفيدة.'],
 tabib:['مرضى أكتر بمجهود أقل','مساعد طبي ذكي شغال على رقم واتساب العيادة نفسه. بيتابع المرضى ويرد على أسئلتهم ببروتوكولات طبية، وينبّه الدكتور لما الحالة تحتاجه.'],
 shahry:['اشتري دلوقتي وادفع بعدين','كارت ومحفظة للتقسيط في مصر. قدت فريق الموبايل: مزايا التقسيط ورا أكتر من 100 ألف تحميل، وقراءة البطاقة، والتحقق من الوجه، وإعادة تصميم كاملة.'],
 hakbah:['الجمعية، بشكل جديد','منصة ادخار تعاوني في السعودية. بنيت تطبيق أندرويد من الصفر، واشتغلت مدير مشروع ست شهور وسلّمت المرحلتين اللي أمّنوا جولة التمويل.'],
 quran:['احفظ القرآن بالتجويد','مصحف عثماني بتجويد ملوّن وتفسير وأدوات تكرار معمولة للحفظ.'],
 gap:['اكتشف الثغرات في كودك','بيفحص الكود على جهازك حسب معايير OWASP، ويثبت كل ثغرة بالدليل، ويراقب المكتبات.'],
 safe:['افحص اللينك قبل ما تفتحه','بيقرا أكواد QR والباركود، ويفحص كل لينك قبل ما يفتح.'],
 aqar:['المعرض ومكتب المبيعات في مكعب واحد','المطورين العقاريين بيبيعوا من ماستر بلان ثلاثي الأبعاد لايف، بالأسعار والحجز والمدفوعات وشبكة الوسطاء وERP في نظام واحد.'],
 rass:['المستشار الدراسي لابنك','ولي الأمر بيقول لمستشار ذكي ميزانيته ومنطقته، ويطلع له مدارس ومناهج مناسبة فعلاً.'],
 lab:['جرّب في معملك. وانطلق للفضاء.','صنّاع بيشاركوا مشاريعهم كمهمات علنية من الفكرة للإطلاق، ويجمعوا آراء ويلاقوا شركاء.'],
 speak:['اتكلم بثقة','مدرس إنجليزي ذكي بالصوت، بيسمع اللي قلته فعلاً ويصحح النطق والقواعد في لحظتها.'],
 tiller:['كل مشاريعك مع الذكاء الاصطناعي على لوحة واحدة','بيدير مشاريعك: إيه اللي اتغير، وإيه الخطوة الجاية، ومين الـ agent المناسب ليها.'],
 fg:['اعرف فاضلك كام قبل آخر الشهر','تطبيق فلوس ذكي لمصر بيقرا الفواتير ورسايل البنك والملاحظات الصوتية، ويقولك تقدر تصرف كام لحد المرتب.']
};
export const EMAIL='mohamed.elshawaf.1@gmail.com';
export const LINKS=[['LinkedIn','https://www.linkedin.com/in/melshawaf/'],['GitHub','https://github.com/shawaf'],['Medium','https://medium.com/@mohamedelshawaf']];

// What each world says. "first" is lap one; "again" is what it says once you have been all the way round.
export const WORLDS=[
 {k:'face',n:['The glasses','النضارة'],
  first:[['Hi, I\'m Mohamed.','I run engineering at Oncoustics from Cairo, and I build my own products. My whole story is in these glasses. Look closer.'],['أهلاً، أنا محمد.','بدير الهندسة في Oncoustics من القاهرة، وببني منتجاتي بنفسي. حكايتي كلها جوه النضارة دي. قرّب.']],
  again:[['Wait. You again?','You fell all the way through and landed back on my face. It isn\'t the same place any more. Every world in there has a second story now.'],['إيه ده، إنت تاني؟','وقعت لحد الآخر ورجعت لوشي. بس المكان مش زي ما سبته. كل عالم جوه بقى عنده حكاية تانية.']]},
 {k:'cairo',n:['Cairo','القاهرة'],
  first:[['It started here.','Computer science at Mansoura University, then Cairo in 2014 and my first shipped app: a magazine for the Hindawi Foundation, on Windows Phone.'],['البداية من هنا.','حاسبات ومعلومات جامعة المنصورة، وبعدها القاهرة في 2014 وأول تطبيق أنزّله: مجلة لمؤسسة هنداوي على ويندوز فون.']],
  again:[['Before any job title','I was teaching Java and mobile at the university tech club while still a student. A year after Hindawi I was shipping apps for Canadian and US clients, one of them a therapy platform with audio streaming.'],['قبل أي مسمّى وظيفي','كنت بدرّس جافا وموبايل في نادي الجامعة وأنا لسه طالب. وبعد هنداوي بسنة كنت بنزّل تطبيقات لعملاء في كندا وأمريكا، منها منصة علاجية ببث صوتي.']]},
 {k:'desert',n:['The Gulf','الخليج'],
  first:[['Seven apps in the sand','From 2017 to 2020 I built seven apps for government and enterprise clients across the Gulf. One I was a core contributor to, Abshar, went past 10 million downloads.'],['سبع تطبيقات في الرمل','من 2017 لـ 2020 بنيت سبع تطبيقات لجهات حكومية وشركات في الخليج. واحد منهم شاركت فيه بشكل أساسي، أبشر، عدّى 10 مليون تحميل.']],
  again:[['Then came the money apps','At Hakbah in Riyadh I rebuilt Android from scratch and stood in as project manager for six months, delivering the two milestones behind its pre-seed round. At Shahry in Cairo I led mobile past 100,000 downloads.'],['وبعدها تطبيقات الفلوس','في هكبة في الرياض بنيت الأندرويد من الصفر واشتغلت مدير مشروع ست شهور وسلّمت المرحلتين اللي ورا جولة التمويل. وفي شهري في القاهرة قدت الموبايل لأكتر من 100 ألف تحميل.']]},
 {k:'sound',n:['Oncoustics','Oncoustics'],
  first:[['This is what sound sees.','In 2018 I joined Oncoustics as founding engineer and built the first prototype: AI that reads ultrasound. Hospitals on more than three continents have used it since. Today I lead its engineering.'],['ده اللي الصوت بيشوفه.','في 2018 دخلت Oncoustics كأول مهندس وبنيت أول نموذج: ذكاء اصطناعي بيقرا الموجات فوق الصوتية. اتستخدم في مستشفيات في أكتر من 3 قارات، والنهارده بدير الهندسة فيها.']],
  again:[['The part you can\'t see','Collecting scans from hospitals around the world to train the models. Taking the whole company through HIPAA. Hiring and growing the team in Egypt that keeps it running.'],['الجزء اللي مش باين','جمع صور من مستشفيات حوالين العالم لتدريب النماذج. وتوصيل الشركة كلها لمعايير HIPAA. وبناء الفريق في مصر اللي مشغّل كل ده.']]},
 {k:'apps',n:['The apps','التطبيقات'],
  first:[['Fourteen things I\'ve built','Medicine, money, Quran, security, space. Tap any of them to open it.'],['أربعتاشر حاجة بنيتها','طب وفلوس وقرآن وأمان وفضاء. دوس على أي واحد يفتح.']],
  again:[['The empty one is yours','Fourteen apps, and one slot in the middle with nothing in it. I\'m open to building new products. Bring me the problem.'],['الفاضي ده بتاعك','أربعتاشر تطبيق، ومكان في النص فاضي. أنا متاح لبناء منتجات جديدة. هات المشكلة.']]},
 {k:'arcade',n:['How I work','أسلوبي'],
  first:[['Four lamps I keep lit','Tap a lamp to light it.'],['أربع لمبات دايماً منوّرين','دوس على اللمبة تنوّر.']],
  again:[['What I think about at night','I write to work things out. These are the latest.'],['اللي بفكر فيه بالليل','بكتب عشان أفهم. دي آخر حاجات.']]},
 {k:'lake',n:['Say hello','كلّمني'],
  first:[['You made it to the bottom.','It\'s quiet down here, so this is a good place to talk. Or keep going: that isn\'t really the moon.'],['وصلت للآخر.','الدنيا هادية هنا، مكان كويس نتكلم فيه. أو كمّل: ده مش قمر أصلاً.']],
  again:[['Still falling?','Anyone who goes round twice should probably just write to me.'],['لسه بتقع؟','اللي يلف مرتين يبقى أحسن يكتبلي على طول.']]}
];
export const LAMPS=[
 [['Hire carefully','I set up structured hiring at Oncoustics and built our team in Egypt.'],['التوظيف بعناية','عملت نظام توظيف في Oncoustics وبنيت فريقنا في مصر.']],
 [['Make quality a habit','Code review, CI/CD, and monitoring that sees it before users do.'],['الجودة عادة','مراجعة كود وCI/CD ومتابعة بتشوف المشكلة قبل المستخدم.']],
 [['Own the outcome','When Hakbah needed a project manager, I became one for six months.'],['شيل النتيجة','لما هكبة احتاجت مدير مشروع، بقيت أنا المدير ست شهور.']],
 [['Take compliance seriously','Leading HIPAA opened hospital doors on three continents.'],['الالتزام مش رفاهية','قيادة HIPAA فتحت أبواب مستشفيات في 3 قارات.']]
];
export const LAUGH=[['Haha, that tickles.','هاها، بتزغزغني.'],['Careful, I\'m held together by triangles.','براحة، أنا معمول من مثلثات.'],['The glasses. Tap the glasses.','النضارة. دوس على النضارة.'],['The other lens goes somewhere else, by the way.','على فكرة، العدسة التانية بتودّي مكان تاني.'],['Somebody keeps stealing my spare pairs.','حد بيسرق نضاراتي الاحتياطي.']];
export const CV=[
 ['2025 to now','Software Engineering Manager, Oncoustics','Toronto, remote. Mobile, backend and cloud for an AI ultrasound platform; structured hiring, review standards and agile workflows.'],
 ['2018 to 2025','Lead Software Engineer, Oncoustics','Founding engineer. First prototype through to hospitals on 3+ continents, HIPAA, Android CI/CD, and the engineering team in Egypt.'],
 ['2022 to 2023','Lead Mobile Engineer, Shahry','Cairo. Buy now, pay later past 100K downloads; ID scanning, face liveness, Bluetooth authentication, full redesign.'],
 ['2020 to 2021','Lead Mobile Engineer, Hakbah','Riyadh, remote. Android rebuilt on MVVM; project manager for the two milestones behind the pre-seed round.'],
 ['2017 to 2020','Senior Mobile Developer, Waqood Tech','Jeddah. Seven production apps: Sellup, Hakeem, Gitex, Abshar, Humenz, Arafat, Dorak.'],
 ['2015 to 2016','Senior Mobile Developer, Sdot Media','Toronto. A community app and a therapy platform with audio streaming and in-app purchases.'],
 ['2014','Mobile Developer, Hindawi Foundation','Cairo. A Windows Phone magazine app with animated pages.'],
 ['2010 to 2014','B.S. Computer Science, Mansoura University','Taught Java and mobile at the university tech club.']
];
export const SKILLS='Kotlin, Java, TypeScript, Python, Android and Jetpack, Flutter, iOS, Node.js, NestJS, MongoDB, AWS, GCP, Docker, CI/CD, ML data pipelines, HIPAA. Google Project Management Certificate and IBM Fundamentals of Project Management. Arabic native, English C1.';
// Interface words: [English, Arabic]
export const UI={
 closer:['Look closer','قرّب'],hold:['Hold to keep falling','دوس مطوّل وكمّل نزول'],short:['Short version','النسخة المختصرة'],back:['Back to the glasses','ارجع للنضارة'],lang:['ع','EN'],
 sound:['Sound','الصوت'],copy:['Copy email','انسخ الإيميل'],copied:['Copied','اتنسخ'],cv:['CV (PDF)','السيرة (PDF)'],open:['Open','افتح'],site:['Website','الموقع'],close:['Close','اقفل'],
 role:['Engineering manager, tech lead, founder of 01Minds','مدير هندسة، قائد تقني، مؤسس 01Minds'],time:['It\'s {t} in Cairo right now.','الساعة دلوقتي {t} في القاهرة.'],
 ask:['Ask me anything','اسألني أي حاجة'],send:['Ask','اسأل'],off:['My AI twin is asleep. Email me and the real one will answer.','نسختي الذكية نايمة. ابعتلي إيميل والحقيقي هيرد.'],busy:['That\'s a lot of questions. Give me a minute.','أسئلة كتير. استنى دقيقة.'],done:['I\'ve answered all I can for this visit. Email me and I\'ll take it from there.','جاوبت على كل اللي أقدر عليه. ابعتلي إيميل وأكمل معاك.'],
 found:['You found a spare pair.','لقيت نضارة احتياطي.'],left:['{n} more hidden out there.','لسه {n} مستخبيين.'],all:['All seven. Now put them on.','السبعة كلهم. البسهم بقى.'],wear:['Put the glasses on','البس النضارة'],off2:['Take the glasses off','اقلع النضارة'],
 xray:['This is how it looks to me. {t} triangles in this world, all drawn in code. No 3D models, no video.','أنا بشوفه كده. {t} مثلث في العالم ده، كلهم مكتوبين بالكود. من غير موديلات ولا فيديو.'],
 lap:['Lap {n}','لفة {n}'],hint:['Scroll, swipe or press the button','اسحب أو دوس على الزرار'],read:['Latest writing','آخر المقالات'],exp:['Experience','الخبرة'],apps:['Products','المنتجات'],work:['How I work','أسلوبي في الشغل'],skills:['Skills and certificates','المهارات والشهادات'],reach:['Reach me','كلّمني'],enter:['Enter the glasses','ادخل النضارة'],
 nogl:['Your browser can\'t draw the 3D version, so here is everything in plain form.','المتصفح مش قادر يعرض النسخة الثلاثية الأبعاد، فده كل المحتوى ببساطة.']
};
