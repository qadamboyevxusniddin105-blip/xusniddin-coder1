import { LocalizedArticleContent, PostLanguage } from '../types';

export interface DrawerUIStrings {
  readProgress: (percent: number) => string;
  copyLink: string;
  close: string;
  copied: string;
  copyCode: string;
  conclusion: string;
  previous: string;
  previousPost: string;
  next: string;
  nextPost: string;
  commentsTitle: string;
  commentsSubtitle: string;
  commentsCount: (count: number) => string;
  commentSuccess: string;
  emailLabel: string;
  emailPlaceholder: string;
  messageLabel: string;
  messagePlaceholder: string;
  telegramLink: string;
  sendComment: string;
  savingComment: string;
  cloudSynced: string;
  loadingComments: string;
  noCommentsTitle: string;
  noCommentsSubtitle: string;
  languageSelect: string;
}

export const DRAWER_UI_STRINGS: Record<PostLanguage, DrawerUIStrings> = {
  UZ: {
    readProgress: (pct) => `${pct}% o'qildi`,
    copyLink: "Havolani nusxalash",
    close: "Yopish (Esc)",
    copied: "Nusxalandi",
    copyCode: "Nusxa olish",
    conclusion: "Xulosa",
    previous: "Oldingi",
    previousPost: "Oldingi yozuv",
    next: "Keyingi",
    nextPost: "Keyingi yozuv",
    commentsTitle: "Xabar va fikr qoldirish",
    commentsSubtitle: "Maqola haqidagi savol, taklif yoki fikrlaringizni yozib qoldiring.",
    commentsCount: (c) => `${c} ta fikr`,
    commentSuccess: "Fikringiz muvaffaqiyatli ma'lumotlar bazasiga saqlandi! Rahmat.",
    emailLabel: "Email manzilingiz",
    emailPlaceholder: "namuna@gmail.com",
    messageLabel: "Fikringiz yoki savolingiz",
    messagePlaceholder: "Ushbu post haqida fikringizni bildiring...",
    telegramLink: "Yoki Telegram orqali yozing",
    sendComment: "Fikr yuborish",
    savingComment: "Saqlanmoqda...",
    cloudSynced: "Baza bilan ulangan",
    loadingComments: "Fikrlar yuklanmoqda...",
    noCommentsTitle: "Hozircha fikrlar yo'q",
    noCommentsSubtitle: "Ushbu maqolaga birinchi bo'lib fikr yoki savol qoldiring!",
    languageSelect: "Tilni tanlash"
  },
  EN: {
    readProgress: (pct) => `${pct}% read`,
    copyLink: "Copy link",
    close: "Close (Esc)",
    copied: "Copied",
    copyCode: "Copy code",
    conclusion: "Conclusion",
    previous: "Previous",
    previousPost: "Previous post",
    next: "Next",
    nextPost: "Next post",
    commentsTitle: "Leave a comment or question",
    commentsSubtitle: "Share your thoughts, suggestions, or questions about this post.",
    commentsCount: (c) => `${c} ${c === 1 ? 'comment' : 'comments'}`,
    commentSuccess: "Your comment has been securely saved to the database! Thank you.",
    emailLabel: "Email address",
    emailPlaceholder: "you@example.com",
    messageLabel: "Your thoughts or question",
    messagePlaceholder: "Share your thoughts about this post...",
    telegramLink: "Or message via Telegram",
    sendComment: "Send comment",
    savingComment: "Saving...",
    cloudSynced: "Cloud Synced",
    loadingComments: "Loading comments...",
    noCommentsTitle: "No comments yet",
    noCommentsSubtitle: "Be the first to share your feedback or ask a question about this article!",
    languageSelect: "Select language"
  },
  RU: {
    readProgress: (pct) => `Прочитано ${pct}%`,
    copyLink: "Скопировать ссылку",
    close: "Закрыть (Esc)",
    copied: "Скопировано",
    copyCode: "Скопировать код",
    conclusion: "Заключение",
    previous: "Предыдущая",
    previousPost: "Предыдущая статья",
    next: "Следующая",
    nextPost: "Следующая статья",
    commentsTitle: "Оставить комментарий или вопрос",
    commentsSubtitle: "Поделитесь своими мыслями, предложениями или вопросами к этой статье.",
    commentsCount: (c) => `${c} ${c === 1 ? 'комментарий' : (c >= 2 && c <= 4 ? 'комментария' : 'комментариев')}`,
    commentSuccess: "Ваш комментарий успешно сохранен в базе данных! Спасибо.",
    emailLabel: "Ваш Email",
    emailPlaceholder: "example@mail.ru",
    messageLabel: "Ваш комментарий или вопрос",
    messagePlaceholder: "Напишите ваши мысли о статье...",
    telegramLink: "Или напишите в Telegram",
    sendComment: "Отправить комментарий",
    savingComment: "Сохранение...",
    cloudSynced: "Синхронизировано",
    loadingComments: "Загрузка комментариев...",
    noCommentsTitle: "Комментариев пока нет",
    noCommentsSubtitle: "Будьте первым, кто оставит комментарий или задаст вопрос к этой статье!",
    languageSelect: "Выбрать язык"
  }
};

export const ARTICLE_TRANSLATIONS: Record<string, Record<PostLanguage, LocalizedArticleContent>> = {
  'man-haqimda': {
    UZ: {
      title: "Man haqimda",
      subtitle: "Xusniddin Qadamboyev — shaxsiy hayotim, maqsadlarim, Nitsshe falsafasi va hayotning maʼnosi haqida.",
      readTime: "10 daqiqa",
      publishedDate: "18-May, 2026",
      summary: "Man ismim familiyam Xusniddin Qadamboyev, 2007-yil 27-oktabrda Xorazm viloyati Xiva shahrida tug‘ilganman. Hali hayot yo‘lining boshidaman, noaniqlikni anglash, erkinlik va full-stack dasturlash maqsadlarim.",
      leadParagraph: "Man ismim familiyam Xusniddin Qadamboyev 2007 yil 27 october Xorazm viloyati Khiva shahrida tugʻilganman. Hali hayot yo‘lining boshidaman. Oldimda javobsiz savollar, noaniq kelajak va amalga oshirilishi kerak bo‘lgan orzular turibdi. Men bu noaniqlikdan qochishni emas, uni anglashni xohlayman. Chunki inson o‘z hayotini tayyor yo‘l bo‘ylab yashashga mahkum emas. U o‘z yo‘lini yaratishi ham mumkin.",
      sections: [
        {
          heading: "Kelajak maqsadlarim va erkinlik mas'uliyati",
          body: [
            "Men kelajakda kuchli full-stack dasturchi bo‘lishni, o‘z IT biznesimni yaratishni va hech kimning soyasida qolib ketmasdan, o‘z mehnatim bilan yashashni xohlayman.",
            "Men hayotimni faqat diplom, maosh yoki jamiyatning maqtovi bilan o‘lchashni istamayman. Biroq men bitta haqiqatni ham tushunaman: erkinlikni xohlashning o‘zi yetarli emas — erkin bo‘lish uchun kuch, bilim va mas’uliyat kerak."
          ],
          quote: "Erkinlikni xohlashning o‘zi yetarli emas — erkin bo‘lish uchun kuch, bilim va mas’uliyat kerak."
        },
        {
          heading: "Falsafa, Fridrix Nitsshe va tanqidiy nigoh",
          body: [
            "Men falsafaga, ayniqsa, Fridrix Nitsshe qarashlariga qiziqaman. Nitsshe menga tayyor haqiqatlarni shubha ostiga qo‘yish, insonning o‘zini yengib borishi va hayotga tanqidiy nigoh bilan qarash haqida o‘ylashga yordam beradi. Men uning barcha fikrlarini so‘zsiz qabul qilmayman, ammo uning savollari meni o‘zimga savol berishga majbur qiladi.",
            "Men uchun shubha — zaiflik emas, balki bilimga olib boruvchi yo‘llardan biri. Men ishonch bilan aytilgan har qanday fikr haqiqat bo‘lavermasligini tushunaman. Inson ba’zan o‘zi ishongan narsalarini ham qayta tekshirishi kerak."
          ],
          quote: "«Inson — yengib o‘tilishi kerak bo‘lgan narsadir», — degan Nitsshening fikrini o‘z hayotim uchun shunday talqin qilaman: men bugungi Xusniddin bilan kifoyalanib qolmasligim kerak."
        },
        {
          heading: "Musiqa, anime va ichki dunyoqarash",
          body: [
            "Musiqa esa mening ichki dunyoqarashimning boshqa bir ko‘rinishidir. Rok musiqasi, anime, manga va yolg‘iz sayrlar menga o‘zim bilan qolish imkonini beradi. Ba’zan inson boshqalarga ayta olmaydigan narsalarini musiqa orqali his qiladi. Men uchun musiqa shunchaki tovushlar yig‘indisi emas — u ichki kechinmalarimga hamroh bo‘ladigan kuchdir.",
            "Men hali tayyor shaxs emasman. Men shakllanayotgan insonman. Mening eng katta vazifam — boshqalarning men uchun yozib qo‘ygan hayotini yashash emas, balki o‘z hayotimni anglab, uni ongli ravishda qurishdir."
          ]
        },
        {
          heading: "Hayotning maʼnosi haqida",
          body: [
            "Menimcha, hayotning oldindan belgilangan, hamma uchun bir xil bo‘lgan maʼnosi yo‘q. Inson dunyoga keladi, yashaydi va bir kun yo‘q bo‘ladi. Bu haqiqatni anglash baʼzan qo‘rqinchli tuyulishi mumkin. Ammo aynan hayotning cheklanganligi uni qadrli qiladi."
          ],
          quote: "Aynan hayotning cheklanganligi uni qadrli qiladi."
        }
      ],
      conclusion: "Ertangi Xusniddin bugungisidan kuchliroq, bilimliroq va erkinroq bo‘lishi kerak."
    },
    EN: {
      title: "About Me",
      subtitle: "Xusniddin Qadamboyev — my personal life, goals, Nietzsche's philosophy, and the meaning of life.",
      readTime: "10 min read",
      publishedDate: "May 18, 2026",
      summary: "My name is Xusniddin Qadamboyev, born on October 27, 2007 in Khiva, Khorezm. I am at the beginning of life's path, embracing uncertainty, personal freedom, and my ambition to become a full-stack developer.",
      leadParagraph: "My name is Xusniddin Qadamboyev, born on October 27, 2007 in Khiva, Khorezm. I am still at the very beginning of my life's journey. Ahead of me lie unanswered questions, an undefined future, and aspirations waiting to be achieved. I do not want to run away from this uncertainty—I want to understand and embrace it. Because human beings are not condemned to walk a predetermined path. We have the power to create our own.",
      sections: [
        {
          heading: "Future Goals and the Responsibility of Freedom",
          body: [
            "In the future, I want to become a proficient full-stack developer, build my own IT ventures, and make a living through my own genuine work without living in anyone else's shadow.",
            "I refuse to measure my worth solely by degrees, salaries, or societal praise. Yet I recognize one profound truth: wanting freedom alone is not enough—true freedom demands strength, knowledge, and accountability."
          ],
          quote: "Wanting freedom alone is not enough—true freedom demands strength, knowledge, and accountability."
        },
        {
          heading: "Philosophy, Friedrich Nietzsche, and Critical Thought",
          body: [
            "I have a deep interest in philosophy, especially the perspectives of Friedrich Nietzsche. Nietzsche prompts me to question conventional truths, continually overcome oneself, and cultivate a critical view of life. I do not agree with all of his assertions, but his inquiries push me to question myself continuously.",
            "For me, doubt is never a sign of weakness—it is one of the truest gateways toward knowledge. I recognize that a claim stated with unwavering confidence is not necessarily true. Often, we must re-examine the very premises we believe in most."
          ],
          quote: "«Man is something that shall be overcome,» as Nietzsche wrote. For my own life, this means I must never settle for who I am today."
        },
        {
          heading: "Music, Anime, and Inner World",
          body: [
            "Music is another dimension of my inner world. Rock music, anime, manga, and solitary walks give me space to connect with myself. Sometimes, what cannot be expressed in words is felt through melodies. To me, music is not merely a combination of sounds—it is a companion to my inner experiences.",
            "I am not a finished person. I am a person in the making. My greatest task is not to live out a script written by others, but to understand my own life and shape it consciously."
          ]
        },
        {
          heading: "The Meaning of Life",
          body: [
            "In my view, there is no predetermined, uniform meaning to life that applies to everyone. We arrive in this world, live, and one day fade away. Contemplating this reality can feel intimidating, but it is precisely the finite nature of life that makes it so valuable."
          ],
          quote: "It is precisely the finite nature of life that makes it so valuable."
        }
      ],
      conclusion: "Tomorrow's Xusniddin must be stronger, wiser, and freer than today's."
    },
    RU: {
      title: "Обо мне",
      subtitle: "Хусниддин Кадамбоев — моя жизнь, цели, философия Ницше и смысл бытия.",
      readTime: "10 мин чтения",
      publishedDate: "18 мая 2026 г.",
      summary: "Меня зовут Хусниддин Кадамбоев. Я родился 27 октября 2007 года в Хиве, Хорезмская область. Я нахожусь в начале своего жизненного пути, постигая неопределенность, свободу и стремясь стать Full-Stack разработчиком.",
      leadParagraph: "Меня зовут Хусниддин Кадамбоев. Я родился 27 октября 2007 года в древнем городе Хива, Хорезмской области. Я всё ещё в самом начале своего пути. Впереди вопросы без готовых ответов, неопределенное будущее и цели, к которым предстоит прийти. Я не хочу бежать от этой неопределенности — я хочу её осознать. Ведь человек не обречен следовать кем-то протоптанной тропой. Он способен создать свою собственную.",
      sections: [
        {
          heading: "Цели на будущее и ответственность свободы",
          body: [
            "В будущем я стремлюсь стать сильным Full-Stack разработчиком, основать собственный IT-бизнес и жить честным трудом, не оставаясь ни в чьей тени.",
            "Я не хочу оценивать свою жизнь лишь наличием диплома, размером зарплаты или социальным одобрением. Но я понимаю одну важную истину: одного желания быть свободным недостаточно — настоящая свобода требует силы, знаний и личной ответственности."
          ],
          quote: "Одного желания быть свободным недостаточно — настоящая свобода требует силы, глубоких знаний и ответственности."
        },
        {
          heading: "Философия, Фридрих Ницше и критический взгляд",
          body: [
            "Я глубоко интересуюсь философией, особенно мыслями Фридриха Ницше. Ницше учит меня подвергать сомнению готовые догмы, постоянно превосходить себя и смотреть на жизнь критически. Я не принимаю все его идеи слепо, но его вопросы заставляют меня заглядывать вглубь себя.",
            "Для меня сомнение — это не признак слабости, а один из самых верных путей к познанию. Любая уверенно высказанная мысль не обязательно является истиной. Порой человеку необходимо переосмыслить даже то, во что он искренне верил."
          ],
          quote: "«Человек — это то, что должно превзойти», — писал Ницше. Для меня это значит: я никогда не должен довольствоваться сегодняшним собой."
        },
        {
          heading: "Музыка, аниме и внутренний мир",
          body: [
            "Музыка — это еще одно измерение моего внутреннего мира. Рок, аниме, манга и уединенные прогулки дают мне возможность остаться наедине со своими мыслями. Порой то, что невозможно выразить словами, передается через мелодии. Музыка для меня — не просто набор звуков, а верный спутник внутренних переживаний.",
            "Я пока не сформировавшаяся личность раз и навсегда. Я человек в процессе становления. Моя главная задача — не проживать сценарий, написанный другими, а осознавать свою жизнь и выстраивать её осмысленно."
          ]
        },
        {
          heading: "О смысле жизни",
          body: [
            "На мой взгляд, у жизни нет заранее заданного, универсального для всех смысла. Человек рождается, живет и однажды уходит. Осознание этого порой кажется пугающим. Но именно конечность нашего существования делает каждый миг по-настоящему бесценным."
          ],
          quote: "Именно конечность жизни делает ее по-настоящему ценной."
        }
      ],
      conclusion: "Завтрашний Хусниддин должен быть сильнее, мудрее и свободнее, чем сегодняшний."
    }
  },
  'maktab-davrim-va-dasturlash': {
    UZ: {
      title: "Maktab davrim va dasturlash olamiga kirib kelishim",
      subtitle: "Maktab davri qiyinchiliklari, tog'amning kompyuteri, DATA ta'limdagi o'qish va full-stack sari qadamlar.",
      readTime: "8 daqiqa",
      publishedDate: "04-May, 2026",
      summary: "Maktabdagi qiyinchiliklar, 8-sinfda internet orqali mustaqil izlanishlar, 9-sinfda dadamning ruxsati, DATA ta'limdagi Foundation kursi, yaqin do'stim Muzaffar va dasturlash yo'lim.",
      leadParagraph: "Maktab davrim ba’zan juda yaxshi, ba’zan esa ancha og‘ir kechgan. Sinfdoshlarim bilan deyarli muloqot qilmasdim. Buning asosiy sabablaridan biri — dunyoqarashim ularnikidan biroz farq qilgani edi. Ba’zan meni tushunishmasdi, ba’zan esa yoqtirishmasdi. Men maktabda a’lo baholarga o‘qimaganman. Ammo o‘sha davrda hayotimni o‘zgartiradigan bir qiziqish paydo bo‘la boshlagan edi.",
      sections: [
        {
          heading: "Dasturlashga bo'lgan ilk qiziqish va 8-sinf",
          body: [
            "Men dasturlashga 8-sinfda qiziqib qoldim. Aslida, o‘sha paytda dasturlash nima ekanini ham to‘liq tushunmasdim. Bolaligimda tog‘amning kompyuteri bo‘lardi va men unda turli xil o‘yinlar o‘ynardim. Vaqt o‘tishi bilan o‘yinlarni shunchaki o‘ynash emas, balki ularni qanday yaratish mumkinligi haqida ham o‘ylay boshladim. Dasturlashga bo‘lgan ilk qiziqishim aynan shundan boshlangan.",
            "8-sinfda internet orqali mustaqil ravishda dasturlashni o‘rganish imkoniyatlarini izlay boshladim. Bir kuni o‘zimga mos kurs topdim va ota-onamdan u yerda o‘qishga ruxsat berishlarini so‘radim. Ammo ular rad javobini berishdi. Chunki o‘sha paytda men bu sohaning mohiyatini va kelajakdagi imkoniyatlarini ota-onamga yetarlicha tushuntirib bera olmasdim. Men ham dasturlash haqida hali ko‘p narsani bilmasdim."
          ]
        },
        {
          heading: "9-sinf: Dadamning ruxsati, DATA ta'limdagi Foundation va yangi do'st",
          body: [
            "9-sinfga kelganimda esa dadam menga dasturlash kursida o‘qishga ruxsat berdi. Bu kun men uchun juda quvonchli va unutilmas kun bo‘lgan. Nihoyat, o‘zim qiziqqan sohani o‘rganish imkoniyatiga ega bo‘lgandim.",
            "O‘qishning dastlabki bosqichida biz Foundation kursidan boshladik. Ushbu bosqich ikki oy davom etdi. Kursga qatnashishni boshlaganimda yangi insonlar bilan tanishdim va hayotimdagi eng katta yutuqlardan biriga erishdim — o‘zimga o‘xshagan samimiy va yaqin do‘st topdim. Uning ismi Muzaffar edi.",
            "Muzaffar bilan do‘stligimiz men uchun juda qadrli bo‘ldi. Chunki maktab davrida sinfdoshlarim bilan deyarli muloqot qilmagan bo‘lsam, bu yerda meni tushunadigan, fikrlarimni baham ko‘rishim mumkin bo‘lgan insonni uchratdim."
          ],
          quote: "Maktab davrida sinfdoshlarim bilan deyarli muloqot qilmagan bo‘lsam, bu yerda meni tushunadigan, fikrlarimni baham ko‘rishim mumkin bo‘lgan insonni uchratdim."
        },
        {
          heading: "Frontenddan boshlab Full-Stack sari",
          body: [
            "Ikki oylik Foundation kursini tugatganimizdan so‘ng, kursdoshlarim o‘zlari qiziqqan yo‘nalishlarga bo‘lina boshlashdi. Kimdir frontend dasturlashni, kimdir backend dasturlashni tanladi. Men esa frontend yo‘nalishini tanladim. Chunki menga web-saytlarning tashqi ko‘rinishi, dizayni va foydalanuvchi bilan qanday ishlashi qiziq tuyulardi.",
            "Vaqt o‘tishi bilan kursni muvaffaqiyatli yakunladim va boshlang‘ich darajadagi frontend dasturchi bo‘lib chiqdim. Bu men uchun katta qadam edi. Chunki bir vaqtlar dasturlash nima ekanini ham bilmagan bola endi o‘zining dastlabki loyihalarini yaratishga qodir bo‘lgandi.",
            "Oradan bir-ikki yil o‘tgach, texnologiyalar dunyosida katta o‘zgarishlar yuz bera boshladi. Ayniqsa, sun’iy intellektning rivojlanishi dasturlash sohasiga ham katta ta’sir ko‘rsatdi. Men ham yangi texnologiyalarga qiziqib, backend dasturlashni o‘rganishga kirishdim. Shu tariqa frontend bilan cheklanib qolmasdan, asta-sekin full-stack dasturlashga ham qiziqa boshladim."
          ]
        }
      ],
      conclusion: "Bugungi kunga kelib, dasturlash men uchun shunchaki kasb yoki daromad manbai emas. U mening bolalikdagi qiziqishlarimdan boshlangan, vaqt o‘tishi bilan esa hayotimning muhim qismiga aylangan yo‘ldir."
    },
    EN: {
      title: "My School Days and Entering the World of Programming",
      subtitle: "School struggles, my uncle's computer, studying at DATA education, and early steps toward full-stack.",
      readTime: "8 min read",
      publishedDate: "May 04, 2026",
      summary: "Overcoming school struggles, independent exploration in 8th grade, getting my father's permission in 9th grade, the Foundation course at DATA, meeting my close friend Muzaffar, and my coding path.",
      leadParagraph: "My school days were a mix of good memories and challenging times. I barely communicated with my classmates, mainly because my worldview was quite different from theirs. At times they didn't understand me, and at times they didn't like me. I wasn't a straight-A student in school. However, it was during that period that an interest began to emerge—one that would fundamentally transform my life.",
      sections: [
        {
          heading: "First Interest in Coding and 8th Grade",
          body: [
            "I developed an interest in programming during the 8th grade. In reality, back then I didn't even fully understand what programming meant. Growing up, my uncle had a computer where I played various video games. Over time, instead of just playing games, I began wondering how they were actually built. That curiosity was the initial spark of my interest in coding.",
            "In the 8th grade, I started searching online for self-study opportunities. Eventually I found a suitable course and asked my parents for permission to enroll. But they declined at the time, because I couldn't yet articulate the essence and future possibilities of this field to them, and I myself still had so much to learn."
          ]
        },
        {
          heading: "9th Grade: Father's Approval, DATA Foundation Course, and a True Friend",
          body: [
            "By the time I reached 9th grade, my father gave me permission to study programming. That day was unforgettable and full of joy. Finally, I had the opportunity to study a craft I was genuinely passionate about.",
            "We began with a two-month Foundation course. When I started attending classes, I met new people and achieved one of the greatest milestones in my life: I found a genuine, close friend just like me. His name was Muzaffar.",
            "My friendship with Muzaffar was deeply meaningful to me. While I had rarely interacted with my peers in school, here I found someone who truly understood me and with whom I could share my thoughts."
          ],
          quote: "While I had rarely interacted with my peers in school, here I found someone who truly understood me and with whom I could share my thoughts."
        },
        {
          heading: "From Frontend toward Full-Stack",
          body: [
            "After completing the two-month Foundation course, our group began branching into different specializations. Some chose frontend, while others chose backend. I picked frontend because I was fascinated by the visual interfaces, design patterns, and how users interact with websites.",
            "With time and dedication, I successfully completed the course and emerged as a junior frontend developer. This was a tremendous step forward for me. A boy who once didn't even know what coding was could now build real projects from scratch.",
            "A couple of years later, monumental shifts began taking place in technology. In particular, the rapid rise of artificial intelligence profoundly impacted software development. Intrigued by these advances, I expanded into backend development. Rather than confining myself to frontend alone, I began moving toward full-stack engineering."
          ]
        }
      ],
      conclusion: "Today, programming is far more than just a career or a source of income to me. It is a journey that began with childhood curiosities and has grown into a cornerstone of my life."
    },
    RU: {
      title: "Мои школьные годы и вход в мир программирования",
      subtitle: "Школьные трудности, компьютер дяди, обучение в DATA и первые шаги к Full-Stack.",
      readTime: "8 мин чтения",
      publishedDate: "04 мая 2026 г.",
      summary: "Трудности в школе, самостоятельные поиски в 8 классе, разрешение отца в 9 классе, курс Foundation в центре DATA, знакомство с другом Музаффаром и мой путь разработчика.",
      leadParagraph: "Мои школьные годы были контрастными: порой светлыми, порой довольно тяжелыми. Я практически не общался с одноклассниками. Главная причина заключалась в том, что мой взгляд на мир отличался от их восприятия. Меня не всегда понимали, а иногда недолюбливали. Я не был круглым отличником, но именно в тот период во мне зародился интерес, перевернувший всю мою жизнь.",
      sections: [
        {
          heading: "Первый интерес к кодингу и 8-й класс",
          body: [
            "Программированием я заинтересовался в 8 классе. Честно говоря, тогда я даже смутно понимал, что это такое. В детстве у моего дяди был компьютер, на котором я играл в игры. Со временем я стал задумываться: как эти игры создаются изнутри? Это любопытство и стало первым зерном интереса.",
            "В 8 классе я начал искать в интернете возможности самостоятельного обучения. Нашел подходящий курс и попросил родителей отпустить меня учиться. Но тогда они отказали: я не мог внятно объяснить им суть и перспективы этой сферы, да и сам знал слишком мало."
          ]
        },
        {
          heading: "9-й класс: Согласие отца, курс Foundation в DATA и настоящий друг",
          body: [
            "В 9 классе отец наконец дал добро на обучение программированию. Этот день стал для меня праздником. Наконец-то передо мной открылась дверь в дело, к которому искренне лежала душа.",
            "Обучение началось с двухмесячного курса Foundation. Там я познакомился с новыми людьми и обрел одно из главных сокровищ в жизни — искреннего и близкого по духу друга. Его звали Музаффар.",
            "Дружба с Музаффаром стала для меня огромной опорой. Если в школе я почти ни с кем не сходился, то здесь встретил человека, который понимал меня с полуслова и с кем можно было открыто делиться мыслями."
          ],
          quote: "Если в школе я почти ни с кем не сходился, то здесь встретил человека, который понимал меня с полуслова."
        },
        {
          heading: "От Frontend к Full-Stack",
          body: [
            "После завершения Foundation наша группа разделилась по направлениям. Кто-то ушел в backend, а я выбрал frontend: меня завораживал визуальный интерфейс, анимации и взаимодействие пользователя с сайтом.",
            "Успешно закончив курс, я стал начинающим frontend-разработчиком. Для меня это был гигантский скачок: парень, когда-то не знавший даже азов, теперь самостоятельно собирал интерактивные веб-проекты.",
            "Спустя время мир технологий стремительно изменился, особенно с взрывным развитием искусственного интеллекта. Заинтересовавшись новыми горизонтами, я погрузился в backend и базы данных, начав уверенное движение к Full-Stack разработке."
          ]
        }
      ],
      conclusion: "Сегодня программирование для меня — не просто профессия или способ заработка. Это путь, начавшийся с детских вопросов к монитору и ставший фундаментом моей жизни."
    }
  },
  'osmirlik-sevgisi': {
    UZ: {
      title: "O‘smirlikdagi sevgi: inson o‘zini izlaydigan davr",
      subtitle: "Inson hali o‘z shaxsiyatini to‘liq anglab yetmagan, ammo boshqa bir insonda butun dunyosini ko‘radigan davr.",
      readTime: "7 daqiqa",
      publishedDate: "24-Dekabr, 2025",
      summary: "O‘smirlikdagi sevgi — inson hayotidagi eng murakkab va ziddiyatli kechinmalardan biridir. Bu davrda inson o‘zini izlaydi, ideal obrazlar yaratadi va ayriliq orqali o‘zligini anglaydi.",
      leadParagraph: "O‘smirlikdagi sevgi — inson hayotidagi eng murakkab va ziddiyatli kechinmalardan biridir. Bu davrda inson hali o‘z shaxsiyatini to‘liq anglab yetmagan bo‘ladi, ammo boshqa bir insonda butun dunyosini ko‘rgandek his qilishi mumkin. Baʼzan birgina insonning tabassumi kunimizni yoritadi, uning sukuti esa ichimizda minglab savollar uyg‘otadi.\n\nAmmo savol tug‘iladi: biz haqiqatan ham o‘sha insonni sevamizmi yoki u orqali o‘zimizda yetishmayotgan narsani izlayapmizmi?",
      sections: [
        {
          heading: "Biz real insonni sevamizmi yoki ideal obraznimi?",
          body: [
            "O‘smirlikda sevgi ko‘pincha mehrga, eʼtiborga va kimdir tomonidan tan olinishga bo‘lgan ehtiyoj bilan aralashib ketadi. Biz bir insonni sevib qolganimizda, baʼzan uning o‘zidan ko‘ra, u bilan bog‘liq tasavvurlarimizga ko‘proq bog‘lanib qolamiz. Uning qanday inson ekanidan ko‘ra, biz uni qanday tasavvur qilayotganimiz muhimroq bo‘lib qoladi.",
            "Biz uning kamchiliklarini ko‘rmaymiz yoki ko‘rishni istamaymiz. Uning birgina yaxshi jihati bizning ko‘zimizda butun shaxsiyatini oqlab qo‘yadi. Biz real inson bilan emas, ongimizda yaratgan ideal obraz bilan munosabat qurayotgan bo‘lishimiz mumkin.",
            "Bu tuyg‘ular soxta degani emas. Insonning hislari chin bo‘lishi mumkin, hatto u sevgan insoni haqidagi tasavvurlari haqiqatga to‘liq mos kelmasa ham."
          ],
          quote: "Biz real inson bilan emas, ba'zan ongimizda yaratgan ideal obraz bilan munosabat qurayotgan bo‘lishimiz mumkin."
        },
        {
          heading: "Sevgi va yolg‘izlik",
          body: [
            "Baʼzan biz insonni sevganimiz uchun emas, yolg‘iz qolishdan qo‘rqqanimiz uchun unga bog‘lanib qolamiz.",
            "Inson tabiatan yaqinlikka ehtiyoj sezadi. Kimdir bizni tinglasa, tushunsa va qadrlasa, biz o‘zimizni muhim insondek his qilamiz. Ammo bu ehtiyojni faqat bitta inson orqali qondirishga urinish xavfli bo‘lishi mumkin.",
            "Agar inson o‘z hayotidagi barcha quvonchni birgina odamga bog‘lab qo‘ysa, o‘sha munosabat tugaganida u nafaqat boshqa insonni, balki o‘z hayotining muhim qismini ham yo‘qotgandek his qilishi mumkin."
          ],
          quote: "Boshqa inson bilan birga bo‘lish — o‘zingni yo‘qotish evaziga amalga oshmasligi kerak."
        },
        {
          heading: "Ayriliq bizga nimani o‘rgatadi?",
          body: [
            "Ayriliq har doim ham insonning zaifligini anglatmaydi. Baʼzan u bizga o‘zimiz haqimizda munosabat davomida anglay olmagan narsalarni ko‘rsatadi.",
            "Biz kimnidir yo‘qotganimizda, aslida nimadan ayrilganimizni tushunishga harakat qilamiz: insonning o‘zidanmi, uning mehridanmi, birga o‘tkazilgan vaqtdanmi yoki u bilan bog‘liq kelajak haqidagi orzularimizdanmi? Baʼzan biz insonning o‘zini emas, u bilan birga bo‘lishi mumkin bo‘lgan hayotni sog‘inamiz."
          ]
        },
        {
          heading: "Sevgi insonni kuchaytirishi ham, zaiflashtirishi ham mumkin",
          body: [
            "Sevgi o‘z-o‘zidan na kuch, na zaiflikdir. Uning insonga taʼsiri munosabatning qanday qurilganiga bog‘liq. Agar inson sevgi sababli o‘z qiziqishlaridan, do‘stlaridan va shaxsiy maqsadlaridan voz kechsa, bu munosabat uning hayotini toraytirib qo‘yishi mumkin.",
            "Ammo ikki inson bir-birining erkinligini hurmat qilsa, bir-birining rivojlanishiga to‘sqinlik qilmasa va bir-birini o‘zgartirishga majburlamasa, bunday munosabat inson hayotini boyitishi mumkin."
          ]
        },
        {
          heading: "O‘smirlikdagi sevgi — hayotning yakuni emas",
          body: [
            "O‘smirlikda sevgi baʼzan hayotdagi eng katta voqeadek tuyuladi. Biz u insonni hech qachon unutmasligimizga, boshqa hech kimni sevolmasligimizga yoki bu munosabat biz uchun yagona imkoniyat ekaniga ishonishimiz mumkin.",
            "Ammo vaqt o‘tishi bilan insonning dunyoqarashi, ehtiyojlari va hayotga munosabati o‘zgaradi. Bugun biz uchun juda muhim bo‘lgan narsa ertaga boshqa maʼno kasb etishi mumkin. Bu o‘sha paytdagi tuyg‘ularimiz ahamiyatsiz bo‘lganini anglatmaydi. Shunchaki inson o‘sadi, o‘zgaradi va o‘zini yangidan kashf etadi."
          ],
          quote: "Yetuk sevgi — ikki mustaqil insonning bir-birini anglashga, hurmat qilishga va birga rivojlanishga bo‘lgan intilishidir."
        }
      ],
      conclusion: "Yetuk sevgi — boshqa insonni o‘z mulkiga aylantirish emas. U ikki mustaqil insonning bir-birini anglashga, hurmat qilishga va birga rivojlanishga bo‘lgan intilishidir. Inson sevgi orqali o‘zini yo‘qotmasligi, balki o‘zligini yanada chuqurroq anglab borishi kerak."
    },
    EN: {
      title: "Teenage Love: The Period of Finding Oneself",
      subtitle: "A time when one has not yet fully realized one's own identity, yet sees an entire universe in another person.",
      readTime: "7 min read",
      publishedDate: "December 24, 2025",
      summary: "Teenage love is one of life's most complex and contradictory experiences. It is a period where we search for ourselves, project idealized images, and learn through separation.",
      leadParagraph: "Teenage love is one of the most intricate and contradictory experiences in human life. During this period, a person has not yet fully grasped their own identity, yet they may feel as though they see the entire world within someone else. Sometimes a single smile can brighten our whole day, while silence sparks thousands of unanswered questions inside.\n\nYet a question arises: do we truly love that real person, or are we seeking through them something missing within ourselves?",
      sections: [
        {
          heading: "Do We Love the Real Person or an Idealized Image?",
          body: [
            "In adolescence, love often becomes intertwined with the need for affection, attention, and validation. When we fall in love with someone, we often attach ourselves more to our imaginations of them than to their actual self. How we imagine them becomes more important than who they truly are.",
            "We overlook their flaws or refuse to see them. A single positive trait justifies their entire personality in our eyes. We may be interacting not with a real individual, but with an idealized figure constructed in our minds.",
            "This does not mean those feelings are fake. One's emotions can be completely sincere, even if the mental image of the loved one does not fully match reality."
          ],
          quote: "We may be interacting not with a real individual, but with an idealized figure constructed in our minds."
        },
        {
          heading: "Love and Solitude",
          body: [
            "Sometimes we latch onto someone not out of genuine love, but out of fear of being alone.",
            "Humans naturally crave intimacy. When someone listens to us, understands us, and values us, we feel significant. But relying on a single individual to fulfill all our emotional needs can be fragile and dangerous.",
            "If a person ties all the joy in their life to one individual, when that relationship ends, they may feel as if they've lost not just another person, but a vital piece of their very existence."
          ],
          quote: "Being with another person should never come at the expense of losing yourself."
        },
        {
          heading: "What Parting Teaches Us",
          body: [
            "Parting ways does not necessarily signal human weakness. Sometimes it illuminates things about ourselves that we were unable to recognize while inside the relationship.",
            "When we lose someone, we attempt to understand what we truly miss: was it the person themselves, their warmth, the time shared together, or the dreams of a future with them? Often, we long not for the person, but for the life we imagined having with them."
          ]
        },
        {
          heading: "Love Can Both Empower and Weaken Us",
          body: [
            "Love is neither inherently a strength nor a weakness. Its impact depends entirely on how the relationship is constructed. If someone abandons their passions, friends, and personal aspirations for love, the relationship can constrict their life.",
            "However, when two individuals respect each other's independence, support each other's growth, and refrain from trying to force changes on one another, such a relationship enriches both lives."
          ]
        },
        {
          heading: "Teenage Love Is Not the End of the World",
          body: [
            "During our teenage years, love often feels like the single most momentous event in existence. We may believe we will never forget this person, never love anyone else, or that this was our only chance at happiness.",
            "Yet over time, our perspectives, needs, and relationship with life evolve. What felt all-consuming yesterday takes on a different meaning tomorrow. This does not invalidate the sincerity of our past feelings—it simply means that we grow, change, and rediscover ourselves."
          ],
          quote: "Mature love is the desire of two independent individuals to understand, respect, and grow together."
        }
      ],
      conclusion: "Mature love is never about possessing another person—it is the mutual aspiration of two independent individuals to respect, understand, and evolve alongside each other. Love should help you deepen your sense of self, not lose it."
    },
    RU: {
      title: "Подростковая любовь: время поиска себя",
      subtitle: "Период, когда человек ещё не до конца осознал собственную личность, но уже видит весь мир в другом.",
      readTime: "7 мин чтения",
      publishedDate: "24 декабря 2025 г.",
      summary: "Подростковая любовь — один из самых противоречивых опытов в жизни. В этот период мы ищем себя, проецируем идеальные образы и взрослеем через расставания.",
      leadParagraph: "Подростковая любовь — одно из самых сложных и противоречивых переживаний в жизни человека. В это время человек еще не успел до конца осознать свою индивидуальность, но ему уже может казаться, будто в другом человеке заключен весь мир. Порой одна лишь улыбка освещает весь день, а молчание порождает бурю невысказанных вопросов.\n\nНо возникает вопрос: любим ли мы реального человека или ищем через него то, чего не хватает нам самим?",
      sections: [
        {
          heading: "Кого мы любим: реального человека или созданный идеал?",
          body: [
            "В юности любовь часто переплетается с острой жаждой тепла, внимания и признания. Влюбляясь, мы нередко привязываемся не к реальному человеку, а к картине, которую нарисовали в воображении. То, каким мы его видим, затмевает то, каков он на самом деле.",
            "Мы не замечаем недостатков или упорно закрываем на них глаза. Любая мелочь кажется доказательством исключительности. Нередко отношения строятся не с живым человеком, а с идеальным образом в голове.",
            "Это не делает чувства фальшивыми — они могут быть искренними и глубокими, даже если образ не совпадает с реальностью."
          ],
          quote: "Нередко отношения строятся не с живым человеком, а с идеальным образом в собственной голове."
        },
        {
          heading: "Любовь и одиночество",
          body: [
            "Иногда мы цепляемся за человека не от избытка любви, а из страха остаться наедине с собой.",
            "Человеку свойственно искать душевную близость. Когда нас слушают и принимают, мы чувствуем свою значимость. Но опасно возлагать удовлетворение всех внутренних потребностей лишь на одного человека.",
            "Если связать всё счастье только с одной персоной, то с завершением отношений теряется не просто партнер, а как будто исчезает вся почва под ногами."
          ],
          quote: "Быть рядом с другим человеком нельзя ценой потери собственного «Я»."
        },
        {
          heading: "Чему учит расставание?",
          body: [
            "Расставание — это не поражение. Оно помогает разглядеть в себе то, что оставалось незамеченным во время отношений.",
            "Теряя кого-то, мы учимся понимать: по чему именно мы тоскуем? По человеку, по его заботе, по времени вместе или по несбывшимся планам на будущее? Часто мы скучаем не по человеку, а по иллюзии несостоявшейся совместной жизни."
          ]
        },
        {
          heading: "Любовь может окрылять и может истощать",
          body: [
            "Любовь сама по себе не является ни силой, ни слабостью. Все зависит от того, как строятся отношения. Если ради чувств человек бросает свои цели, друзей и мечты — такие отношения неизбежно опустошают.",
            "Но если два человека берегут свободу друг друга, помогают расти и не пытаются сломать партнера — такая связь делает обоих богаче и мудрее."
          ]
        },
        {
          heading: "Подростковая любовь — это не конец пути",
          body: [
            "В юности любовь кажется главным событием вселенского масштаба. Кажется, что забыть это невозможно и никого другого полюбить уже не получится.",
            "Но время меняет оптику, потребности и взгляды на мир. То, что казалось трагедией вчера, завтра воспринимается как ценный урок. Это не обесценивает прошлые чувства — просто человек растет и заново открывает мир."
          ],
          quote: "Зрелая любовь — это союз двух самодостаточных людей, стремящихся уважать, понимать и расти вместе."
        }
      ],
      conclusion: "Зрелая любовь — это не попытка превратить другого человека в свою собственность. Это союз двух личностей, которые развиваются вместе, не теряя себя. Ведь какой бы прекрасной ни была близость, потеря себя ради неё — слишком высокая цена."
    }
  },
  'maktab-yillari-va-dastlabki-kodlar': {
    UZ: {
      title: "Dastlab o‘rgangan kodlarim",
      subtitle: "Dasturlash olamiga ilk qadamlar, HTML/CSS, JavaScript va xatolardan sabr qilishni o‘rganish.",
      readTime: "5 daqiqa",
      publishedDate: "12-Dekabr, 2025",
      summary: "Dasturlash olamiga ilk qadam qo‘yganimda, kompyuterga yozilgan bir nechta buyruq qanday qilib natija berishi meni hayratga solardi. HTML, CSS, JavaScript va dastlabki xatolar.",
      leadParagraph: "Dasturlash olamiga ilk qadam qo‘yganimda, men uchun har bir kod sirli va qiziqarli tuyulardi. O‘sha paytda dasturlash nima ekanini to‘liq tushunmasdim, ammo kompyuterga yozilgan bir nechta buyruq qanday qilib natija berishini ko‘rish meni hayratga solardi.",
      sections: [
        {
          heading: "HTML, CSS va JavaScript bilan ilk tanishuv",
          body: [
            "Dastlab HTML va CSS yordamida oddiy web-sahifalar yaratishni o‘rgandim. Keyinchalik JavaScript bilan tanishdim va saytlarni harakatga keltirish, tugmalarga funksiyalar qo‘shish hamda foydalanuvchi bilan interaktiv aloqa o‘rnatish imkoniyatlarini kashf etdim."
          ],
          codeSnippet: {
            language: 'javascript',
            filename: 'first-script.js',
            code: `// Ilk yozgan kodlarimdan biri\nconst button = document.querySelector('button');\nbutton.addEventListener('click', () => {\n  console.log('Salom, dunyo!');\n});`
          }
        },
        {
          heading: "Xatolar — eng yaxshi saboq",
          body: [
            "Avvaliga yozgan kodlarim juda sodda, baʼzan esa xatolarga to‘la bo‘lardi. Ayrim paytlarda birgina nuqta yoki noto‘g‘ri yozilgan belgi butun dasturning ishlamasligiga sabab bo‘lardi.",
            "Lekin aynan shu xatolar menga sabr qilishni, muammolarni izlashni va har bir kodning qanday ishlashini tushunishni o‘rgatdi."
          ],
          quote: "Aynan shu xatolar menga sabr qilishni, muammolarni izlashni va har bir kodning qanday ishlashini tushunishni o‘rgatdi."
        }
      ],
      conclusion: "O‘sha davrda yozgan dastlabki kodlarim bugungi bilimlarim bilan solishtirganda juda oddiy bo‘lishi mumkin. Ammo ular men uchun katta ahamiyatga ega. Chunki har qanday katta loyiha birinchi yozilgan koddan boshlanadi."
    },
    EN: {
      title: "My First Lines of Code",
      subtitle: "Early steps into programming, HTML/CSS, JavaScript, and learning patience through errors.",
      readTime: "5 min read",
      publishedDate: "December 12, 2025",
      summary: "When I first ventured into programming, the ability to produce visible results from just a few computer commands fascinated me. HTML, CSS, JavaScript, and learning through early bugs.",
      leadParagraph: "When I took my first steps into the world of programming, every line of code felt mysterious and thrilling. Back then, I didn't fully comprehend what programming was, but seeing a few written commands produce interactive results on a screen filled me with wonder.",
      sections: [
        {
          heading: "First Encounter with HTML, CSS, and JavaScript",
          body: [
            "Initially, I learned to build simple web pages using HTML and CSS. Later, I discovered JavaScript and learned how to bring pages to life—adding functions to buttons, triggering animations, and establishing interactive dialogue with users."
          ],
          codeSnippet: {
            language: 'javascript',
            filename: 'first-script.js',
            code: `// One of my earliest scripts\nconst button = document.querySelector('button');\nbutton.addEventListener('click', () => {\n  console.log('Hello, world!');\n});`
          }
        },
        {
          heading: "Errors Are the Best Lessons",
          body: [
            "At first, my code was very rudimentary and often riddled with bugs. At times, a single misplaced semicolon or typo caused the entire application to break.",
            "Yet it was precisely those errors that taught me patience, structured problem-solving, and how each component operates under the hood."
          ],
          quote: "It was precisely those errors that taught me patience, structured problem-solving, and how each component operates under the hood."
        }
      ],
      conclusion: "Compared to what I know today, those early scripts might look trivial. But they hold enormous meaning for me, because every grand project begins with a first line of code."
    },
    RU: {
      title: "Мой первый написанный код",
      subtitle: "Первые шаги в веб-разработке, HTML/CSS, JavaScript и уроки терпения через поиск багов.",
      readTime: "5 мин чтения",
      publishedDate: "12 декабря 2025 г.",
      summary: "Когда я делал первые шаги в программировании, способность нескольких строчек команд оживлять экран вызывала искреннее восхищение. HTML, CSS, JavaScript и преодоление первых ошибок.",
      leadParagraph: "Когда я только переступил порог мира программирования, каждая строка казалась чем-то таинственным и захватывающим. Тогда я ещё смутно осознавал масштабы индустрии, но наблюдать, как несколько строчек кода заставляют компьютер выполнять действия, было чистой магией.",
      sections: [
        {
          heading: "Знакомство с HTML, CSS и JavaScript",
          body: [
            "Сначала я осваивал верстку простых страниц с помощью HTML и CSS. Затем открыл для себя JavaScript: оживил интерфейс, научил кнопки реагировать на клики и начал создавать интерактивное взаимодействие с пользователем."
          ],
          codeSnippet: {
            language: 'javascript',
            filename: 'first-script.js',
            code: `// Один из моих первых скриптов\nconst button = document.querySelector('button');\nbutton.addEventListener('click', () => {\n  console.log('Привет, мир!');\n});`
          }
        },
        {
          heading: "Ошибки — лучшие учителя",
          body: [
            "Мой начальный код был наивным и полным нестыковок. Случайно пропущенная точка с запятой или опечатка ломали всю программу.",
            "Но именно бесконечный поиск этих мелочей научил меня выдержке, аналитическому мышлению и пониманию того, как браузер интерпретирует команды."
          ],
          quote: "Именно эти ошибки привили мне терпение, системный подход и понимание внутренних механизмов кода."
        }
      ],
      conclusion: "Оглядываясь назад, те первые скрипты кажутся простыми. Но они бесконечно дороги мне, ведь любой масштабный программный комплекс начинается с первой строчки кода."
    }
  },
  'raqamli-sukunat-internet-shovqinidan-qochish': {
    UZ: {
      title: "Internetdagi soxta hayot va haqiqat",
      subtitle: "Ijtimoiy tarmoqlardagi sahnalashtirilgan tasvirlar, ideal obrazlar va real hayot o'rtasidagi tafovut.",
      readTime: "5 daqiqa",
      publishedDate: "29-Oktabr, 2025",
      summary: "Bugungi kunda internet odamlar hayotining eng chiroyli, go‘yo mukammal ko‘rinishini namoyish etadigan sahnaga aylangan. Virtual hayot bilan real hayot o‘rtasidagi katta farq.",
      leadParagraph: "Bugungi kunda internet odamlar hayotining eng chiroyli, go‘yo mukammal ko‘rinishini namoyish etadigan sahnaga aylangan. Ijtimoiy tarmoqlarda hamma baxtli, hamma boy, hamma go‘zal va hamma muvaffaqiyatli ko‘rinadi. Ammo bu — hayotning o‘zi emas, uning bezatilgan ko‘rinishi.",
      sections: [
        {
          heading: "Ochiq haqiqat va ideal obrazlar pardasi",
          body: [
            "Ochiq haqiqat shuki, internetdagi hayot bilan real hayot o‘rtasida juda katta farq bor. Odamlar ko‘pincha o‘zining muammolari, qo‘rquvlari, muvaffaqiyatsizliklari va yolg‘izligini yashiradi. Ular boshqalarga ko‘rsatish uchun ideal obraz yaratadi.",
            "Biz esa o‘sha soxta tasvirlarni ko‘rib, o‘zimizni ular bilan taqqoslaymiz va hayotimizni kamchiliklarga to‘la deb o‘ylay boshlaymiz.",
            "Internetdagi baxtli juftliklar ham muammolarga ega. Boylikni namoyish qilayotgan inson ham qarzda bo‘lishi mumkin. Doim kulib turadigan odam ham ichki iztiroblarni boshdan kechirishi mumkin."
          ],
          quote: "Internet haqiqatning hammasini emas, odamlar bizga ko‘rsatishni xohlagan qismini namoyish etadi."
        },
        {
          heading: "Virtual hayot va real inson",
          body: [
            "Virtual hayotda inson o‘zini istaganidek ko‘rsatishi mumkin. Real hayotda esa uning haqiqiy xarakteri, mehnati, masʼuliyati va qiyinchiliklarga munosabati namoyon bo‘ladi."
          ]
        }
      ],
      conclusion: "Shuning uchun internetdagi tasvirlarga ko‘r-ko‘rona ishonish — o‘z hayotingni boshqalarning sahnalashtirilgan hayoti bilan taqqoslash demakdir."
    },
    EN: {
      title: "Fake Internet Lives vs. Reality",
      subtitle: "Staged social media portrayals, idealized personas, and the stark contrast with real life.",
      readTime: "5 min read",
      publishedDate: "October 29, 2025",
      summary: "Today, the internet has become a stage presenting curated snapshots of people's lives as if they were flawless. Examining the vast divide between virtual perception and authentic reality.",
      leadParagraph: "Today, the internet has become a theatrical stage showcasing the most polished, seemingly flawless aspects of people's lives. On social media, everyone appears happy, wealthy, attractive, and universally successful. But this is not life itself—it is merely an edited highlight reel.",
      sections: [
        {
          heading: "The Bare Truth Behind the Idealized Veil",
          body: [
            "The unvarnished truth is that there is an immense gulf between internet personas and real existence. People routinely conceal their difficulties, anxieties, failures, and loneliness, constructing curated masks to display to the world.",
            "When we look at these synthetic portrayals and compare our daily lives to them, we mistakenly begin believing that our own existence is flawed or lacking.",
            "The seemingly perfect couple online has disputes. The individual flaunting luxury may be drowning in debt. The person who always smiles may be battling silent inner turmoil."
          ],
          quote: "The internet shows not the whole truth, but only the specific slices people want us to see."
        },
        {
          heading: "Virtual Persona vs. the Authentic Self",
          body: [
            "In the virtual sphere, anyone can portray themselves however they wish. In real life, however, genuine character, hard work, responsibility, and how one responds to adversity are what truly show."
          ]
        }
      ],
      conclusion: "Therefore, blindly placing faith in online imagery means comparing the raw reality of your life to someone else's staged production."
    },
    RU: {
      title: "Фальшивая жизнь в интернете и реальность",
      subtitle: "Постановочные кадры в соцсетях, идеализированные образы и пропасть между картинкой и жизнью.",
      readTime: "5 мин чтения",
      publishedDate: "29 октября 2025 г.",
      summary: "Интернет превратился в сцену, где транслируется лишь безупречная сторона жизни. Размышления о контрасте между цифровым фасадом и настоящей действительностью.",
      leadParagraph: "Сегодня социальные сети превратились в глобальную театральную сцену, демонстрирующую исключительно красивую и безупречную картинку. В ленте все кажутся счастливыми, успешными, богатыми и беззаботными. Однако это не сама жизнь — это всего лишь её отретушированная витрина.",
      sections: [
        {
          heading: "Правда за кулисами красивых картинок",
          body: [
            "Очевидная истина в том, что между виртуальным образом и реальным человеком лежит колоссальная дистанция. Люди тщательно прячут усталость, долги, ссоры, неуверенность и одиночество, конструируя образ, заслуживающий лайков.",
            "Глядя на чужие отполированные профили, мы бессознательно начинаем сравнивать свою жизнь с чужим срезом успеха и чувствовать себя неполноценными.",
            "Идеальные пары тоже переживают кризисы. Демонстрирующий роскошь может тонуть в кредитах. А тот, кто непрерывно улыбается на камеру, может переживать тяжелую депрессию."
          ],
          quote: "Интернет показывает не истину, а лишь ту её часть, которую люди разрешают увидеть."
        },
        {
          heading: "Цифровая маска против настоящего характера",
          body: [
            "В сети можно казаться кем угодно: мудрецом, миллионером, альтруистом. Но в реальной жизни решают поступки, трудолюбие, верность слову и поведение в минуты кризиса."
          ]
        }
      ],
      conclusion: "Слепо доверять картинкам из соцсетей — значит сравнивать свои настоящие будни с чужой срежиссированной постановкой."
    }
  },
  'ai-dan-togri-foydalanish': {
    UZ: {
      title: "AI’dan to‘g‘ri foydalanish",
      subtitle: "AI sizga tezlik beradi, ammo yo‘nalishni siz tanlaysiz. Sun'iy intellektdan unumli va ongli foydalanish.",
      readTime: "6 daqiqa",
      publishedDate: "15-Oktabr, 2025",
      summary: "AI — insonning o‘rnini egallaydigan vosita emas, uning fikrlash imkoniyatlarini kengaytiradigan kuchdir. Undan to'g'ri foydalanishning eng yuqori darajasi.",
      leadParagraph: "AI — insonning o‘rnini egallaydigan vosita emas, uning fikrlash imkoniyatlarini kengaytiradigan kuchdir. Ammo undan noto‘g‘ri foydalanilsa, inson o‘z aqlini rivojlantirish o‘rniga uni asta-sekin tayyor javoblarga o‘rgatib qo‘yishi mumkin.",
      sections: [
        {
          heading: "Natija va fikrlash qobiliyati",
          body: [
            "AI siz uchun kod yozishi, muammoni hal qilishi yoki g‘oya berishi mumkin. Lekin u sizning o‘rningizga tushunmaydi, tajriba orttirmaydi va mas’uliyatni zimmasiga olmaydi.",
            "Agar har bir muammoni AI’ga topshirsangiz, natijaga erishishingiz mumkin, ammo o‘sha natijaga olib boradigan fikrlash qobiliyatini yo‘qotishingiz ehtimoli bor."
          ],
          quote: "AI siz uchun kod yozishi mumkin, lekin u sizning o‘rningizga tushunmaydi va mas’uliyatni zimmasiga olmaydi."
        },
        {
          heading: "AI’dan foydalanishning eng yuqori darajasi",
          body: [
            "Shuning uchun AI’dan foydalanishning eng yuqori darajasi — undan tayyor javob olish emas, balki to‘g‘ri savol berish, javobni shubha ostiga qo‘yish, xatolarni aniqlash va olingan bilimni mustaqil ravishda qo‘llay olishdir.",
            "AI sizga tezlik beradi, ammo yo‘nalishni siz tanlaysiz. U imkoniyatlaringizni kengaytiradi, ammo shaxsiy rivojlanishingizni kafolatlamaydi."
          ],
          quote: "AI sizga tezlik beradi, ammo yo‘nalishni siz tanlaysiz."
        }
      ],
      conclusion: "AI’dan foydalanib, fikrlashni to‘xtatgan inson texnologiyaning xo‘jayiniga emas, uning qulay foydalanuvchisiga aylanadi."
    },
    EN: {
      title: "How to Use AI Effectively",
      subtitle: "AI provides speed, but you choose the direction. Cultivating thoughtful and conscious use of artificial intelligence.",
      readTime: "6 min read",
      publishedDate: "October 15, 2025",
      summary: "AI is not a substitute for human cognition, but a catalyst that expands our thinking capacity. The highest mastery of utilizing AI.",
      leadParagraph: "AI is not a replacement for the human mind; it is an amplifier that broadens our cognitive potential. Yet when used thoughtlessly, rather than developing our own intellect, we risk training our minds to become dependent on pre-packaged answers.",
      sections: [
        {
          heading: "Results vs. Critical Thinking",
          body: [
            "AI can generate code, solve equations, or brainstorm concepts for you. But it cannot truly understand on your behalf, it cannot accumulate lived experience for you, and it bears no personal responsibility.",
            "If you delegate every problem to AI, you might achieve immediate results, but you run the risk of losing the very cognitive faculties that led to those breakthroughs."
          ],
          quote: "AI can generate code for you, but it cannot understand on your behalf and assumes no responsibility."
        },
        {
          heading: "The Highest Level of Utilizing AI",
          body: [
            "The highest mastery of AI is not asking it for ready-made solutions, but knowing how to ask the right questions, critically challenging its answers, catching hallucinations, and applying the acquired knowledge independently.",
            "AI gives you velocity, but you determine the trajectory. It multiplies your capabilities, but cannot substitute for personal diligence."
          ],
          quote: "AI gives you velocity, but you determine the trajectory."
        }
      ],
      conclusion: "A person who uses AI while abandoning their own critical thinking ceases to be the master of technology—they become merely a passive consumer of convenience."
    },
    RU: {
      title: "Правильное использование ИИ",
      subtitle: "ИИ дает скорость, но направление выбираете вы. Осознанный подход к искусственному интеллекту.",
      readTime: "6 мин чтения",
      publishedDate: "15 октября 2025 г.",
      summary: "ИИ — это не замена человеческому разуму, а катализатор, расширяющий горизонты мышления. Высший пилотаж работы с нейросетями.",
      leadParagraph: "Искусственный интеллект — это не замена человеку, а инструмент, усиливающий интеллектуальный потенциал. Однако при бездумном использовании он легко превращается в ловушку: вместо тренировки ума мы приучаем мозг потреблять готовые шаблонные ответы.",
      sections: [
        {
          heading: "Быстрый результат против глубины понимания",
          body: [
            "Нейросеть способна мгновенно написать фрагмент кода, решить задачу или сгенерировать идеи. Но она не способна по-настоящему осознать написанное, не накапливает личный опыт и не несет ответственности за последствия.",
            "Если переложить на ИИ решение каждой задачи, сиюминутный результат будет достигнут, но собственная способность к глубокому аналитическому мышлению начнет атрофироваться."
          ],
          quote: "ИИ напишет за вас код, но не сможет осознать логику за вас и не возьмет на себя ответственность."
        },
        {
          heading: "Мастерство взаимодействия с ИИ",
          body: [
            "Высший уровень работы с ИИ — это не выпрашивание готовых ответов, а умение формулировать точные запросы, верифицировать результаты, выявлять галлюцинации модели и применять полученные знания самостоятельно.",
            "ИИ обеспечивает колоссальное ускорение, но вектор движения задает исключительно человек. Он расширяет инструментарий, но не отменяет упорного труда."
          ],
          quote: "ИИ дает вам скорость, но траекторию определяете только вы."
        }
      ],
      conclusion: "Тот, кто использует ИИ и перестает думать самостоятельно, перестает быть хозяином технологий и становится их пассивным потребителем."
    }
  },
  'olam-haqida-fikrim': {
    UZ: {
      title: "Olam haqida fikrim",
      subtitle: "Olam — asta-sekin o‘lib borayotgan organizmdir.",
      readTime: "4 daqiqa",
      publishedDate: "21-Iyul, 2025",
      summary: "Olam gullab-yashnayotgan maskan emas, balki yemirilish bosqichidagi tizimdir. Hayotning ma’nosi va mutlaq yo‘qlik haqida falsafiy mulohaza.",
      leadParagraph: "Olam — asta-sekin o‘lib borayotgan organizmdir.\n\nOlam gullab-yashnayotgan maskan emas, balki yemirilish bosqichidagi tizimdir. Bu shuni anglatadiki, koinotdagi har bir so‘nayotgan yulduz va hayotdan ko‘z yumayotgan har bir tirik mavjudot oxir-oqibat bir maqsad sari — mavjud emaslikka, yo‘qlikka qaytish sari harakat qilmoqda.",
      sections: [
        {
          heading: "Hayotning ma’nosi — sokinlik sari harakatlanishdir",
          body: [
            "Biz ongsiz ravishda osoyishtalikni, ya’ni mutlaq sokinlikni izlaymiz.",
            "Azob-uqubatlardan qutulish yo‘li doimiy kurashda emas, balki koinotning tabiiy muvozanatini va cheklanganligini qabul qilishdadir."
          ],
          quote: "Biz ongsiz ravishda osoyishtalikni va sokinlikni izlaymiz."
        }
      ],
      conclusion: "Koinotning cheksiz sukunatini idrok etish bizga hozirgi lahzalarni qadrlash va ongli yashash imkoniyatini beradi."
    },
    EN: {
      title: "My Thoughts on the Universe",
      subtitle: "The cosmos as an organism undergoing a slow, inevitable transformation.",
      readTime: "4 min read",
      publishedDate: "July 21, 2025",
      summary: "A philosophical reflection on the cosmos, entropy, the journey of existence, and the quiet beauty of finitude.",
      leadParagraph: "The cosmos is an organism undergoing a continuous, measured journey.\n\nIt is not a static sanctuary, but a system shaped by transformation and entropy. Every fading star in the vast expanses of space and every passing generation of living beings moves alongside the rhythm of the universe—a movement toward ultimate stillness and equilibrium.",
      sections: [
        {
          heading: "Reflecting on Existence and Tranquility",
          body: [
            "Consciously or unconsciously, all things seek peace—a state of fundamental rest and equilibrium.",
            "Recognizing that all physical forms are impermanent reminds us that our present moments and conscious thoughts are precious because of their rarity."
          ],
          quote: "All things in nature seek equilibrium and peace."
        }
      ],
      conclusion: "Contemplating the vast silence of the universe gives us clarity: our temporary presence within it is an extraordinary window to observe, reflect, and live with intentional purpose."
    },
    RU: {
      title: "Мои мысли о вселенной",
      subtitle: "Космос как организм, переживающий медленную, непрерывную трансформацию.",
      readTime: "4 мин чтения",
      publishedDate: "21 июля 2025 г.",
      summary: "Философское размышление о масштабах космоса, энтропии, бренности бытия и тихой красоте мгновения.",
      leadParagraph: "Вселенная — это колоссальный организм, совершающий свой размеренный путь.\n\nОна не является застывшим вечным памятником, это система, подчиненная законам трансформации и энтропии. Каждая угасающая звезда в глубинах космоса и каждое сменяющееся поколение живых существ следуют ритму мироздания — движению к великому равновесию и покою.",
      sections: [
        {
          heading: "Размышления о бытии и тишине",
          body: [
            "Осознанно или бессознательно, всё сущее стремится к покою — к состоянию естественного баланса.",
            "Понимание конечности всех материальных форм помогает осознать: наше сознание и способность мыслить здесь и сейчас — это редчайший дар во вселенной."
          ],
          quote: "Всё сущее в природе в конечном счете стремится к равновесию и гармонии."
        }
      ],
      conclusion: "Созерцание космического безмолвия дарит удивительную ясность: наша временная жизнь — это уникальный шанс чувствовать, познавать и жить осознанно."
    }
  },
  'web-dasturlashda-amaliy-tajribalarim': {
    UZ: {
      title: "Web dasturlashda amaliy tajribalarim",
      subtitle: "Mustaqil loyihalar, klonlar, admin panellar va AI vositalari orqali bilimni amalda sinash.",
      readTime: "5 daqiqa",
      publishedDate: "08-Iyul, 2025",
      summary: "Web dasturlashni faqat nazariy bilimlar bilan cheklab qo‘ymadim. HTML, CSS, JS, React, TypeScript va AI vositalaridan foydalanib portfolio, klonlar va botlar ishlab chiqdim.",
      leadParagraph: "Web dasturlashni faqat nazariy bilimlar bilan cheklab qo‘ymadim. Mustaqil ravishda turli loyihalar yaratish orqali o‘z bilimlarimni amalda sinab ko‘rdim.\n\nFrontend dasturlashda HTML, CSS, JavaScript, React va TypeScript texnologiyalaridan foydalangan holda turli xil web-saytlar va interaktiv interfeyslar ishlab chiqdim.",
      sections: [
        {
          heading: "Amaliy faoliyatim davomida amalga oshirgan ishlarim",
          body: [
            "Portfolio web-saytlar yaratdim.",
            "iPhone 15 Pro Max interfeysini modellashtirdim.",
            "Uzum va Instagram kabi platformalarning soddalashtirilgan klonlarini ishlab chiqdim.",
            "Admin panellar va elektron tijorat loyihalarini yaratdim.",
            "Chat tizimlari va Telegram botlar ishlab chiqdim.",
            "Animatsiyalar, zamonaviy dizaynlar va interaktiv komponentlar bilan ishladim.",
            "AI vositalaridan foydalanib, dasturiy loyihalar yaratish va ularni takomillashtirishni o‘rgandim."
          ],
          quote: "Bu loyihalar menga muammolarni mustaqil hal qilish va g‘oyani ishlaydigan mahsulotga aylantirishni o‘rgatdi."
        }
      ],
      conclusion: "Bu loyihalar menga nafaqat kod yozishni, balki muammolarni mustaqil hal qilish, foydalanuvchi ehtiyojlarini tushunish va g‘oyani ishlaydigan mahsulotga aylantirishni ham o‘rgatdi."
    },
    EN: {
      title: "My Practical Experience in Web Development",
      subtitle: "Independent projects, clones, admin dashboards, and testing knowledge in practice with AI tools.",
      readTime: "5 min read",
      publishedDate: "July 08, 2025",
      summary: "I didn't limit web development to theory alone. Using HTML, CSS, JS, React, TypeScript, and AI tools, I built portfolios, platform clones, and bots.",
      leadParagraph: "I never confined my study of web development to theoretical concepts alone. Through creating diverse independent projects, I put my knowledge to the test in real-world conditions.\n\nIn frontend development, using HTML, CSS, JavaScript, React, and TypeScript, I built various websites, dynamic applications, and interactive user interfaces.",
      sections: [
        {
          heading: "What I Built During Practical Experience",
          body: [
            "Built modern portfolio websites.",
            "Modelled the iPhone 15 Pro Max user interface in detail.",
            "Developed simplified functional clones of platforms like Uzum and Instagram.",
            "Engineered admin dashboards and e-commerce project workflows.",
            "Created chat systems and Telegram automation bots.",
            "Crafted smooth animations, contemporary UI designs, and reusable interactive components.",
            "Leveraged AI tools to build, refine, and accelerate software development."
          ],
          quote: "These projects taught me to solve problems independently and turn an idea into a working product."
        }
      ],
      conclusion: "These practical projects taught me not only how to write clean code, but also how to troubleshoot independently, understand user expectations, and turn ideas into functional, real-world products."
    },
    RU: {
      title: "Мой практический опыт в веб-разработке",
      subtitle: "Самостоятельные проекты, клоны сервисов, админ-панели и внедрение ИИ-инструментов в разработку.",
      readTime: "5 мин чтения",
      publishedDate: "08 июля 2025 г.",
      summary: "Я никогда не ограничивался сухой теорией. На HTML, CSS, JS, React и TypeScript я создавал портфолио, клоны популярных сервисов и Telegram-ботов.",
      leadParagraph: "Я всегда верил, что настоящее мастерство в веб-разработке куется не на страницах учебников, а в редакторе кода. Проверяя свои знания на реальных задачах, я создавал самостоятельные пет-проекты.\n\nВ стеке frontend (HTML, CSS, JavaScript, React, TypeScript) я разработал целый ряд веб-сайтов и динамических интерфейсов.",
      sections: [
        {
          heading: "Что было реализовано на практике",
          body: [
            "Сверстал и задеплоил современные интерактивные сайты-портфолио.",
            "Создал детальную интерактивную модель интерфейса iPhone 15 Pro Max.",
            "Разработал функциональные клоны маркетплейса Uzum и соцсети Instagram.",
            "Спроектировал гибкие админ-панели для управления контентом и интернет-магазинами.",
            "Создал чат-системы и ботов для мессенджера Telegram.",
            "Работал с плавной физикой анимаций и созданием надежных UI-компонентов.",
            "Интегрировал возможности ИИ для ускорения написания и рефакторинга кода."
          ],
          quote: "Эти проекты научили меня автономно решать сложные баги и превращать абстрактную идею в рабочий продукт."
        }
      ],
      conclusion: "Этот путь научил меня не просто писать чистый код, но и смотреть на архитектуру глазами конечного пользователя, создавая быстрые и надежные решения."
    }
  },
  'fikrlash-tizimlari-murakkablikni-soddalashtirish': {
    UZ: {
      title: "Fikrlash tizimlari: murakkablikni qanday soddalashtirish mumkin?",
      subtitle: "Muammolarni tahlil qilish, sabab va oqibatlarni ajratish hamda qaror qabul qilish usullari.",
      readTime: "9 daqiqa",
      publishedDate: "26-Iyun, 2025",
      summary: "Hayotda ko‘plab muammolar bir qarashda juda murakkab ko‘rinadi. To‘g‘ri fikrlash tizimi murakkab masalani kichik va tushunarli qismlarga ajratishga yordam beradi.",
      leadParagraph: "Hayotda ko‘plab muammolar bir qarashda juda murakkab ko‘rinadi. O‘qish, kasb tanlash, pul topish, munosabatlar yoki kelajak haqida o‘ylaganda inson ko‘pincha muammoning o‘zidan emas, balki uning haddan tashqari ko‘pligidan charchaydi. Bunday vaziyatlarda muammoni birdaniga hal qilishga urinish emas, balki to‘g‘ri fikrlash tizimidan foydalanish muhim.\n\nFikrlash tizimi — bu voqealarni tahlil qilish, sabab va oqibatlarni ajratish hamda qaror qabul qilish usulidir. To‘g‘ri tizim murakkab masalani kichik va tushunarli qismlarga ajratishga yordam beradi.",
      sections: [
        {
          heading: "1. Muammoni aniq ifodalash",
          body: [
            "Ko‘pincha inson muammoning o‘zidan ko‘ra, uning noaniqligidan qiynaladi. Masalan: “Hayotim nima bo‘ladi?” — bu juda umumiy savol.",
            "Uni quyidagicha qismlarga ajratish mumkin: Qaysi kasbni tanlamoqchiman? Qanday bilim va ko‘nikmalar menga kerak? Qanday qilib daromad topishim mumkin? Hozir nimani o‘rganishim kerak? Muammo aniq ifodalansa, unga yechim topish ham osonlashadi."
          ]
        },
        {
          heading: "2. Muammoni kichik qismlarga ajratish",
          body: [
            "Murakkab vazifani birdaniga bajarish qiyin. Shuning uchun uni bosqichlarga bo‘lish kerak. Masalan, dasturchi bo‘lish maqsadini olaylik:",
            "1. HTML va CSS’ni o‘rganish. 2. JavaScript asoslarini tushunish. 3. React bilan ishlash. 4. Git va GitHub’dan foydalanish. 5. Amaliy loyihalar yaratish. 6. Portfolio tayyorlash.",
            "“Dasturchi bo‘lish” juda katta maqsad. Ammo har bir kichik qadam aniq va bajariladigan vazifadir."
          ],
          quote: "Katta maqsadlarni kichik va aniq qadamlarga bo'lish — muvaffaqiyatning kalitidir."
        },
        {
          heading: "3. Sabab va oqibatni ajratish",
          body: [
            "Har qanday muammoning ko‘rinadigan va yashirin sabablari bo‘lishi mumkin. Masalan: “Men vaqtimni to‘g‘ri taqsimlay olmayapman”. Asl sabab esa maqsadning noaniqligi yoki diqqatni chalg‘ituvchi omillar bo‘lishi mumkin."
          ]
        },
        {
          heading: "4. Birinchi tamoyillardan fikrlash",
          body: [
            "Birinchi tamoyillar asosida fikrlash — muammoni tayyor qarashlar va odatlardan ajratib, uning eng asosiy qismlarigacha tahlil qilishdir.",
            "Masalan, «pul topish uchun albatta universitetga kirish kerak» degan fikr o‘rniga: bozor aslida nimani qadrlaydi, qanday ko‘nikmalar talab qilinadi va amaliy natija qayerda hal qiluvchi rol o‘ynaydi, deb so‘rash mumkin."
          ],
          quote: "Inson jamiyatdagi umumiy qarashlarni shunchaki qabul qilmaydi, balki ularni tekshira boshlaydi."
        },
        {
          heading: "5. Asosiy va ikkinchi darajali narsani ajratish",
          body: [
            "Har qanday loyiha yoki muammoda hamma narsa birdek muhim emas. Masalan, ilova yaratayotganda asosiy funksiyalar, qulay interfeys va xatolarni tuzatish birinchi o‘rinda turadi.",
            "Ranglar, murakkab animatsiyalar va mayda detallar esa keyingi bosqichga tegishli. Asosiy narsani ikkinchi darajali ishga almashtirib qo‘yish band ko‘rinish hissini beradi, ammo haqiqiy natija bermaydi."
          ]
        },
        {
          heading: "6. Qarorlarni kichik tajribalarga aylantirish",
          body: [
            "Baʼzan noto‘g‘ri tanlov qilishdan qo‘rqib qaror qabul qila olmaymiz. Bunday paytda katta qaror o‘rniga kichik, xavfi kam tajriba qilib ko‘rish foydaliroq.",
            "Biror sohani sinab ko‘rish uchun kichik loyiha qiling, g‘oyani tekshirish uchun oddiy prototip yarating. Amaliy tajriba quruq nazariyadan ko‘ra ko‘proq haqiqatni ko‘rsatadi."
          ]
        },
        {
          heading: "7. Fikrlash tizimini doimiy yangilab borish",
          body: [
            "Yaxshi fikrlash tizimi bir marta tuzilib qolib ketmaydi. Qarorlaringizni muntazam tahlil qiling: nima to‘g‘ri chiqdi, qayerda xato qildim, keyingi safar nimani o‘zgartiraman?",
            "Bu odat insonni xatodan qo‘rqadigan emas, xatodan o‘rganadigan shaxsga aylantiradi."
          ]
        }
      ],
      conclusion: "Murakkablikni soddalashtirish — muammoni inkor qilish emas, balki uni tushunarli tuzilishga keltirishdir. Buning uchun muammoni aniq ifodalash, kichik qadamlarga bo‘lish, tub sababni topish va amaliy tajriba orqali sinash zarur."
    },
    EN: {
      title: "Thinking Systems: How to Simplify Complexity",
      subtitle: "Methods for analyzing problems, separating cause from effect, and making informed decisions.",
      readTime: "9 min read",
      publishedDate: "June 26, 2025",
      summary: "Many challenges in life appear overwhelming at first glance. A sound thinking system helps decompose complex dilemmas into small, clear, actionable steps.",
      leadParagraph: "Many dilemmas in life seem overwhelming at first glance. When considering education, career choices, finances, relationships, or the future, we often become drained not by the problems themselves, but by their sheer volume. In such moments, instead of attempting to solve everything at once, deploying a structured thinking system is paramount.\n\nA thinking system is a framework for analyzing events, distinguishing causes from symptoms, and making sound decisions. A robust framework deconstructs complex challenges into small, manageable parts.",
      sections: [
        {
          heading: "1. Clearly Formulate the Problem",
          body: [
            "Often, people suffer not from the problem itself, but from its ambiguity. For instance: 'What will happen to my life?' is far too vague.",
            "It can be broken down into concrete inquiries: Which career do I want to pursue? What specific skills do I need? How can I generate income? What should I learn right now? When a problem is clearly formulated, discovering a solution becomes much simpler."
          ]
        },
        {
          heading: "2. Break the Challenge into Micro-Steps",
          body: [
            "Executing a monumental task all at once is daunting. That is why it must be sequenced into phases. Take the goal of becoming a software developer:",
            "1. Master HTML & CSS. 2. Grasp JavaScript fundamentals. 3. Work with React. 4. Master Git and GitHub. 5. Build practical projects. 6. Assemble a portfolio.",
            "'Becoming a developer' is a massive goal. But each individual step is concrete, actionable, and achievable."
          ],
          quote: "Breaking large goals into small, clear steps is the key to progress."
        },
        {
          heading: "3. Distinguish Root Causes from Symptoms",
          body: [
            "Every problem possesses visible symptoms and underlying roots. For example, someone might say: 'I cannot manage my time effectively.' The true cause often lies in ambiguous goals or digital distractions."
          ]
        },
        {
          heading: "4. Thinking from First Principles",
          body: [
            "First principles thinking means stripping a problem of inherited assumptions and habitual dogmas, analyzing it down to its most foundational truths.",
            "Take the common belief: 'I must have a university degree to earn a living.' Instead, ask: what do employers actually value, what skills are required, and where does practical ability take precedence?"
          ],
          quote: "A person shifts from passively accepting dogmas to actively verifying them."
        },
        {
          heading: "5. Separating the Crucial from the Secondary",
          body: [
            "Within any project or challenge, not everything carries equal weight. When developing an application, the highest priorities are core functionalities, an intuitive UI, and fixing bugs.",
            "Accent colors and elaborate animations belong in later iterations. Swapping essential priorities for secondary tasks creates the illusion of being busy without real progress."
          ]
        },
        {
          heading: "6. Turning Decisions into Small Experiments",
          body: [
            "Sometimes fear of making the wrong choice paralyzes decision-making. In such moments, replace monumental choices with small, low-risk experiments.",
            "Build a small project first or test a lightweight prototype. Empirical experiments provide vastly better insights than theoretical speculation."
          ]
        },
        {
          heading: "7. Continually Refining Your Mental Models",
          body: [
            "A sound thinking system is not crafted once and forgotten. Routinely evaluate your decisions: what worked, where did I err, and what will I adjust next time?",
            "This reflective loop transforms someone who fears mistakes into someone who learns through them."
          ]
        }
      ],
      conclusion: "Simplifying complexity does not mean denying difficulty; it means organizing it into a transparent architecture through clear formulation, micro-steps, root causes, and experimentation."
    },
    RU: {
      title: "Системы мышления: как упростить сложное",
      subtitle: "Методы декомпозиции задач, разделение причин и следствий и принятие взвешенных решений.",
      readTime: "9 мин чтения",
      publishedDate: "26 июня 2025 г.",
      summary: "Многие жизненные проблемы кажутся неподъемными лишь на первый взгляд. Грамотная система мышления разбивает хаос на простые и понятные шаги.",
      leadParagraph: "Многие вызовы в жизни кажутся подавляющими. Размышляя об образовании, карьере, заработке или будущем, мы устаем не столько от самих трудностей, сколько от их хаотичного нагромождения. В такие моменты бесполезно пытаться решить всё одним махом — нужно применить структурированную систему мышления.\n\nСистема мышления — это алгоритм фильтрации фактов, отделения причин от симптомов и принятия решений. Она превращает запутанную головоломку в понятный пошаговый план.",
      sections: [
        {
          heading: "1. Четкая формулировка проблемы",
          body: [
            "Человек чаще страдает от неопределенности, чем от реальной проблемы. Вопрос: «Что будет с моей жизнью?» — слишком туманен.",
            "Его стоит разбить на конкретные пункты: Какую профессию я осваиваю? Каких навыков мне не хватает сегодня? Как я могу заработать первые деньги? Когда проблема названа своими именами, найти решение в разы проще."
          ]
        },
        {
          heading: "2. Дробление на микро-задачи (Декомпозиция)",
          body: [
            "Глобальная цель пугает своим масштабом. Например, стать разработчиком:",
            "1. Освоить HTML и CSS. 2. Разобраться в основах JavaScript. 3. Начать писать на React. 4. Освоить Git и GitHub. 5. Создать 3 реальных проекта для портфолио.",
            "«Стать программистом» — это горизонт. Но написать сегодня одну функцию — это простая и понятная задача."
          ],
          quote: "Разбиение масштабной цели на осязаемые микро-шаги — фундаментальный ключ к успеху."
        },
        {
          heading: "3. Отделение причин от следствий",
          body: [
            "У любой проблемы есть фасадные симптомы и скрытые корни. Жалоба «У меня нет времени» в реальности часто означает отсутствие приоритетов или бесцельный скроллинг ленты."
          ]
        },
        {
          heading: "4. Мышление от первооснов (First Principles)",
          body: [
            "Мышление от первооснов — это привычка отбросить стереотипы и препарировать вопрос до фундаментальных кирпичиков истины, не принимая догмы на веру.",
            "Вместо слепой веры в шаблон «без диплома не заработать» стоит спросить: за какие реальные навыки платит рынок и где практика важнее бумаги?"
          ],
          quote: "Человек перестает слепо соглашаться с чужими шаблонами и начинает исследовать суть вещей."
        },
        {
          heading: "5. Отделение главного от второстепенного",
          body: [
            "В любой задаче не всё одинаково важно. При разработке приложения на первом месте стоят базовая функциональность, удобство интерфейса и исправление багов.",
            "Подбор оттенков и мелкие анимации — это второй этап. Подмена сути деталями создает иллюзию бурной работы без реального прогресса."
          ]
        },
        {
          heading: "6. Превращение решений в мини-эксперименты",
          body: [
            "Страх ошибки часто парализует волю. Чтобы не застревать, заменяйте глобальные ставки короткими тестами с минимальным риском.",
            "Сделайте небольшой прототип или тестовый проект — реальная практика дает куда более точные ответы, чем бесконечные размышления."
          ]
        },
        {
          heading: "7. Регулярное обновление модели мышления",
          body: [
            "Эффективная система мышления — не застывший памятник. Регулярно анализируйте итоги: что сработало, где я ошибся и что изменю в следующий раз?",
            "Такая рефлексия превращает ошибки из повода для страха в топливо для роста."
          ]
        }
      ],
      conclusion: "Упростить сложность — не значит закрыть глаза на трудности. Это значит навести ясность: сформулировать суть, разбить на шаги, найти корень и проверить на практике."
    }
  },
  'oqishni-tugatgandan-keyingi-mustaqil-rivojlanishim': {
    UZ: {
      title: "O‘qishni tugatgandan keyingi mustaqil rivojlanishim",
      subtitle: "Diplom ta’limning yakuni bo‘lishi mumkin, ammo insonning rivojlanishi uchun yakuniy chegara emas.",
      readTime: "6 daqiqa",
      publishedDate: "14-Iyun, 2025",
      summary: "O‘qishni tugatganimdan keyin men bilim olishni to‘xtatmadim. Aksincha, haqiqiy o‘rganish jarayoni aynan shundan keyin boshlandi.",
      leadParagraph: "O‘qishni tugatganimdan keyin men bilim olishni to‘xtatmadim. Aksincha, haqiqiy o‘rganish jarayoni aynan shundan keyin boshlandi. Chunki ta’lim muassasasi menga ma’lum bir yo‘nalish bo‘yicha asos berishi mumkin, ammo kelajagimni qanday qurishimni hech kim men uchun hal qilib bermaydi.",
      sections: [
        {
          heading: "Mustaqil izlanish va amaliy bilimlar",
          body: [
            "Men uyda mustaqil ravishda dasturlash, frontend texnologiyalari, backend va sun’iy intellektni o‘rgandim.",
            "Har bir yangi bilimni kitob, internet, amaliy tajriba va xatolar orqali o‘zlashtirdim. Menga tayyor yo‘l ko‘rsatilmagan paytlarda o‘zim savol berdim, o‘zim izladim va o‘zim javob topishga harakat qildim."
          ],
          quote: "Diplom ta’limning yakuni bo‘lishi mumkin, ammo insonning rivojlanishi uchun yakuniy chegara emas."
        },
        {
          heading: "Mas'uliyat va erkinlik",
          body: [
            "Bu jarayon menga muhim bir haqiqatni anglatdi: diplom ta’limning yakuni bo‘lishi mumkin, ammo insonning rivojlanishi uchun yakuniy chegara emas.",
            "Mustaqil o‘rganish orqali men nafaqat yangi kasbiy ko‘nikmalarga ega bo‘ldim, balki o‘z vaqtim, qarorlarim va kelajagim uchun mas’uliyatni ham his qila boshladim."
          ]
        }
      ],
      conclusion: "Mustaqil o‘rganish orqali men nafaqat yangi kasbiy ko‘nikmalarga ega bo‘ldim, balki o‘z vaqtim, qarorlarim va kelajagim uchun mas’uliyatni ham his qila boshladim."
    },
    EN: {
      title: "Independent Self-Growth After Finishing Studies",
      subtitle: "A diploma may mark the completion of school, but it is never the final ceiling of personal growth.",
      readTime: "6 min read",
      publishedDate: "June 14, 2025",
      summary: "After completing my formal studies, I didn't stop learning. On the contrary, that was when real, self-directed learning truly began.",
      leadParagraph: "After finishing my formal studies, I didn't stop acquiring knowledge. On the contrary, that was when real, autonomous learning truly began. Educational institutions can provide a foundation in a given subject, but nobody can decide how to build your future for you.",
      sections: [
        {
          heading: "Self-Directed Exploration and Practical Knowledge",
          body: [
            "At home, I independently studied software engineering, frontend technologies, backend architecture, and artificial intelligence.",
            "I absorbed each new skill through books, online resources, hands-on experimentation, and iterative errors. Whenever there was no predetermined roadmap handed to me, I asked my own questions, conducted my own research, and worked to discover the answers myself."
          ],
          quote: "A diploma may mark the completion of school, but it is never the final ceiling of personal growth."
        },
        {
          heading: "Responsibility and Freedom",
          body: [
            "This journey helped me realize an essential truth: formal education may end, but human self-development is a lifelong endeavor.",
            "Through self-directed learning, I not only gained valuable technical proficiencies, but also began taking full ownership of my time, my decisions, and my future."
          ]
        }
      ],
      conclusion: "Through self-directed learning, I not only gained technical capabilities, but also developed a profound sense of ownership and responsibility for my time, decisions, and future."
    },
    RU: {
      title: "Самостоятельное развитие после учебы",
      subtitle: "Диплом может означать окончание учебного заведения, но не предел развития личности.",
      readTime: "6 мин чтения",
      publishedDate: "14 июня 2025 г.",
      summary: "Окончив курсы, я не прекратил учиться. Напротив: именно тогда начался настоящий этап глубокого самообразования.",
      leadParagraph: "Завершив формальное обучение, я ни на день не остановился в получении знаний. Наоборот, истинная учеба началась именно в тот момент, когда за мной перестали следить преподаватели. Учебные заведения дают ориентир, но строить свое будущее каждый обязан своими руками.",
      sections: [
        {
          heading: "Автономный поиск и живая практика",
          body: [
            "Дома я сутками изучал современные архитектуры веб-приложений, стек frontend, тонкости backend и работу с ИИ.",
            "Каждый новый навык добывался через книги, документацию, код и набитые шишки. Когда не было готового маршрута, я сам задавал вопросы и сам находил ответы."
          ],
          quote: "Диплом — это лишь документ, но не потолок для человеческого потенциала."
        },
        {
          heading: "Ответственность и свобода",
          body: [
            "Этот путь открыл мне фундаментальную истину: школа заканчивается, но процесс самообразования длится всю жизнь.",
            "Самообучение дало мне не только профессиональные навыки, но и развило внутреннюю зрелость — привычку отвечать за свои поступки, время и будущее."
          ]
        }
      ],
      conclusion: "Научившись учиться самостоятельно, человек обретает подлинную независимость и контроль над собственной судьбой."
    }
  },
  'ozim-bilan-suhbat-nimalarni-kech-angladim': {
    UZ: {
      title: "O'zim bilan suhbat: Nimalarni kech angladim",
      subtitle: "Inson o‘zini topadigan mavjudot emas. Inson o‘zini yaratadigan mavjudotdir.",
      readTime: "8 daqiqa",
      publishedDate: "02-Iyun, 2025",
      summary: "Hech kim mening hayotimni men uchun yashamaydi, diplom bilan bilim bir xil emas, odamlar o'ylaganimizdan kamroq o'ylaydi va inson o'zini yaratadigan mavjudotdir.",
      leadParagraph: "Yoshlikda inson ko‘p narsaga boshqacha qaraydi: jamiyatning bahosi, boshqalarning kutilmalari va kelajak haqidagi xomxayollar fikrni band qiladi. Vaqt o‘tgani sari esa baʼzi haqiqatlarni anglay boshlaysan — baʼzilarini biroz kech bo‘lsa-da, o‘z vaqtida tushunasan.",
      sections: [
        {
          heading: "1. Hech kim mening hayotimni men uchun yashamaydi",
          body: [
            "Men boshqalarning fikriga, atrofdagilarning kutilmalariga ko‘p eʼtibor berganman. Ammo oxir-oqibat mening hayotimni ular emas, o‘zim yashayman. Shunday ekan, tanlovlarimning javobgarligini ham o‘zim ko‘taraman."
          ]
        },
        {
          heading: "2. Diplom bilan bilim bir xil narsa emas",
          body: [
            "Diplom — qog‘oz. Haqiqiy bilim esa hech kim baholamasa ham o‘rganishda davom etishdir."
          ],
          quote: "Haqiqiy bilim — hech kim baholamasa ham o‘rganishda davom etishdir."
        },
        {
          heading: "3. Vaqtni yo‘qotish — hayotning o‘zini yo‘qotishdir",
          body: [
            "Men hali yoshman, deb o‘ylab, baʼzi narsalarni keyinga qoldirganman. Ammo vaqt kutmaydi. Bugun qilinmagan ish ertaga ikki baravar qiyin bo‘lishi mumkin."
          ]
        },
        {
          heading: "4. Odamlar mening hayotim haqida o‘ylayotganimdan kamroq o‘ylaydi",
          body: [
            "Men boshqalarning gapidan qo‘rqib, o‘z istaklarimni cheklaganman. Keyin angladim: har kim o‘z tashvishi bilan band. Men esa o‘z hayotimni begonalarning tasavvuri uchun qurayotgan ekanman."
          ],
          quote: "Har kim o‘z tashvishi bilan band — o‘z hayotingni begonalarning tasavvuri uchun qurma."
        },
        {
          heading: "5. Yolg‘izlik har doim ham yomon narsa emas",
          body: [
            "Baʼzan yolg‘iz qolish — o‘zingni yo‘qotish emas, aksincha, o‘zingni topish imkoniyatidir."
          ]
        },
        {
          heading: "6. Katta orzular va kundalik intizom",
          body: [
            "Men katta maqsadlarni xohlayman: kuchli dasturchi bo‘lish, mustaqil yashash. Ammo orzu — natija emas. Har kuni bajarilgan kichik intizomli ishlar orzuni haqiqatga aylantiradi."
          ]
        },
        {
          heading: "7. Boshqalarga isbotlash uchun yashash — o‘zingni yo‘qotishdir",
          body: [
            "Kuchli yoki aqlli ekanimni ko‘rsatishga urinib, baʼzan o‘z haqiqiy ehtiyojlarimni unutganman. Haqiqiy kuch — hech kim ko‘rmayotganda ham o‘z yo‘lingdan qaytmaslikdir."
          ],
          quote: "Haqiqiy kuch — hech kim ko‘rmayotganda ham o‘z yo‘lingdan qaytmaslikdir."
        },
        {
          heading: "8. Hamma narsani tushunish — hamma narsani boshdan kechirish emas",
          body: [
            "Falsafa va psixologiyani ko‘p o‘qish mumkin, ammo kitobiy xulosalar hali shaxsiy tajriba emas. Hayot nazariyalar bilan emas, real tanlovlar orqali sinovdan o‘tadi."
          ]
        },
        {
          heading: "9. Men hali o‘zimni to‘liq bilmayman",
          body: [
            "O‘zim haqimda maʼlum xulosalarga keldim, lekin bugungi «men» — yakuniy nuqta emas. Men hali o‘zgaraman, xato qilaman va qarashlarimni qayta ko‘rib chiqaman."
          ]
        }
      ],
      conclusion: "«Inson o‘zini topadigan mavjudot emas. Inson o‘zini yaratadigan mavjudotdir»."
    },
    EN: {
      title: "Conversation with Myself: Things I Realized Late",
      subtitle: "Man is not a creature who merely finds himself. Man is a creature who creates himself.",
      readTime: "8 min read",
      publishedDate: "June 02, 2025",
      summary: "Nobody lives my life for me, a degree is not equivalent to knowledge, people think about us far less than we imagine, and human beings create themselves.",
      leadParagraph: "In youth, one views the world through a particular lens: social validation, the expectations of others, and premature illusions about the future dominate our minds. As time marches on, however, certain truths begin to crystallize—some understood late, yet grasped just in time.",
      sections: [
        {
          heading: "1. Nobody Lives My Life for Me",
          body: [
            "I used to place excessive importance on the opinions of others, parental desires, and societal standards. But ultimately, it is I who must live my life, not them. Therefore, I must bear full responsibility for the choices I make."
          ]
        },
        {
          heading: "2. A Degree and True Knowledge Are Not the Same",
          body: [
            "A diploma is a credential on paper. True knowledge is the relentless desire to continue learning even when nobody is grading you."
          ],
          quote: "True knowledge is the relentless desire to continue learning even when nobody is grading you."
        },
        {
          heading: "3. Wasting Time Is Wasting Life Itself",
          body: [
            "Believing I was young, I postponed important matters for later. But time waits for no one. A task neglected today can become twice as difficult tomorrow."
          ]
        },
        {
          heading: "4. People Think About My Life Far Less Than I Imagine",
          body: [
            "Fearing the gossip or judgment of others, I often restrained my aspirations. Then I realized: everyone is preoccupied with their own troubles. I had been constructing my life for the imagined opinions of strangers."
          ],
          quote: "Everyone is preoccupied with their own troubles—do not build your life for the imagined opinions of strangers."
        },
        {
          heading: "5. Solitude Is Not Always a Bad Thing",
          body: [
            "Sometimes being alone is not a loss of self, but an opportunity to discover who you are. Yet human closeness and genuine friendship remain vital."
          ]
        },
        {
          heading: "6. Grand Dreams and Daily Discipline",
          body: [
            "I harbor big ambitions: becoming a master developer, living independently. But a dream alone is not a result. Small actions performed with daily discipline are what forge dreams into reality."
          ]
        },
        {
          heading: "7. Living to Prove Myself to Others Is a Form of Self-Loss",
          body: [
            "In striving to prove that I am strong, smart, or exceptional, I sometimes neglected my genuine needs. True strength is persisting on your chosen path even when nobody is watching."
          ],
          quote: "True strength is persisting on your chosen path even when nobody is watching."
        },
        {
          heading: "8. Understanding Everything Does Not Mean Experiencing Everything",
          body: [
            "I can study philosophy, life, and human psychology extensively. But bookish deductions are not yet personal wisdom. Life is tested through choices, not abstract theories."
          ]
        },
        {
          heading: "9. I Do Not Yet Fully Know Myself",
          body: [
            "I have reached certain understandings about who I am. But the 'me' of today is not the final chapter. I will still evolve, make errors, and revise my views."
          ]
        }
      ],
      conclusion: "«Man is not a creature who finds himself. Man is a creature who creates himself.»"
    },
    RU: {
      title: "Разговор с собой: что я осознал слишком поздно",
      subtitle: "Человек — это не существо, которое находит себя. Человек — это существо, которое создает себя.",
      readTime: "8 мин чтения",
      publishedDate: "02 июня 2025 г.",
      summary: "Никто не проживет мою жизнь за меня, диплом не равен мудрости, люди думают о нас гораздо меньше, чем кажется, и человек создает себя сам.",
      leadParagraph: "В юности мир воспринимается через призму чужих ожиданий, жажды одобрения и иллюзий о будущем. Но с годами пелена спадает, и перед глазами встают простые истины — пусть осознанные не сразу, но вовремя.",
      sections: [
        {
          heading: "1. Никто не проживет мою жизнь вместо меня",
          body: [
            "Я слишком много оглядывался на чужое мнение и ожидания окружающих. Но в конечном счете последствия моих решений расхлебывать только мне, а не советчикам. Ответственность за мой путь лежит только на мне."
          ]
        },
        {
          heading: "2. Диплом и настоящие знания — не одно и то же",
          body: [
            "Диплом — это бумага. Истинные знания — это неутолимое стремление учиться даже тогда, когда никто не ставит оценки и не требует зачетов."
          ],
          quote: "Настоящие знания — это способность учиться даже тогда, когда никто не проверяет твой дневник."
        },
        {
          heading: "3. Тратить время впустую — значит тратить саму жизнь",
          body: [
            "Оправдываясь молодостью, я откладывал важные дела на потом. Но время безжалостно. Не сделанное сегодня завтра потребует вдвое больших усилий."
          ]
        },
        {
          heading: "4. Люди думают обо мне куда меньше, чем мне кажется",
          body: [
            "Из страха быть осужденным я сдерживал свои стремления. А потом понял: каждый человек поглощен собственными заботами. Бессмысленно строить свою жизнь в угоду чужому воображению."
          ],
          quote: "Каждый занят своими проблемами — не строй свою жизнь ради мнения незнакомцев."
        },
        {
          heading: "5. Одиночество — это не приговор",
          body: [
            "Иногда уединение — это не потеря связи с миром, а возможность наконец-то познакомиться с самим собой."
          ]
        },
        {
          heading: "6. Большие мечты и ежедневная дисциплина",
          body: [
            "Мечтать стать профессионалом легко. Но мечта сама по себе ничего не стоит без маленьких, рутинных и дисциплинированных действий изо дня в день."
          ]
        },
        {
          heading: "7. Жить, чтобы кому-то что-то доказать — значит терять себя",
          body: [
            "Пытаясь доказать окружающим свою силу или исключительность, я порой забывал о своих истинных потребностях. Настоящая сила — идти своим путем даже тогда, когда никто не наблюдает."
          ],
          quote: "Настоящая сила — оставаться верным выбранному пути, даже когда на тебя никто не смотрит."
        },
        {
          heading: "8. Понимать теоретически — не значит прожить на опыте",
          body: [
            "Можно прочитать десятки книг по философии и психологии. Но книжные выводы не заменят личной мудрости: жизнь проверяется реальными решениями, а не абстрактными теориями."
          ]
        },
        {
          heading: "9. Я ещё не познал себя до конца",
          body: [
            "Я уже многое понял о себе, но сегодняшний «я» — это не финальная глава. Впереди ещё будут перемены, ошибки и переосмысления."
          ]
        }
      ],
      conclusion: "«Человек — это не то, что находят в готовом виде. Человек — это то, что создают собственными решениями»."
    }
  }
};
