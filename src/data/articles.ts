import { Article } from '../types';

export const ARTICLES_DATA: Article[] = [
  {
    id: 'man-haqimda',
    slug: 'man-haqimda',
    title: "About Me",
    subtitle: "Xusniddin Qadamboyev — my personal life, goals, Nietzsche's philosophy, and the meaning of life.",
    category: 'Personal',
    tags: ['#life', '#philosophy', '#thinking', '#music'],
    readTime: '10 min read',
    readTimeMinutes: 10,
    year: '2026',
    month: 'May',
    publishedDate: 'May 18, 2026',
    cardGradient: 'bg-gradient-to-br from-sky-200 via-blue-100 to-indigo-100',
    summary: "My name is Xusniddin Qadamboyev, born on October 27, 2007 in Khiva, Khorezm. I am at the beginning of life's path, embracing uncertainty, personal freedom, and my ambition to become a full-stack developer.",
    author: {
      name: 'Xusniddin Qadamboyev',
      handle: '@Monsterpmo'
    },
    content: {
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
    }
  },
  {
    id: 'maktab-davrim-va-dasturlash',
    slug: 'maktab-davrim-va-dasturlash',
    title: "My School Days and Entering the World of Programming",
    subtitle: "School struggles, my uncle's computer, studying at DATA education, and early steps toward full-stack.",
    category: 'Personal',
    tags: ['#school', '#life', '#thinking', '#coding'],
    readTime: '8 min read',
    readTimeMinutes: 8,
    year: '2026',
    month: 'May',
    publishedDate: 'May 04, 2026',
    cardGradient: 'bg-gradient-to-br from-sky-200 via-sky-100 to-indigo-100',
    summary: "Overcoming school struggles, independent exploration in 8th grade, getting my father's permission in 9th grade, the Foundation course at DATA, meeting my close friend Muzaffar, and my coding path.",
    author: {
      name: 'Xusniddin Qadamboyev',
      handle: '@Monsterpmo'
    },
    content: {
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
    }
  },
  {
    id: 'osmirlik-sevgisi',
    slug: 'osmirlik-sevgisi',
    title: "Teenage Love: The Period of Finding Oneself",
    subtitle: "A time when one has not yet fully realized one's own identity, yet sees an entire universe in another person.",
    category: 'Personal',
    tags: ['#love', '#life', '#philosophy', '#psychology'],
    readTime: '7 min read',
    readTimeMinutes: 7,
    year: '2025',
    month: 'December',
    publishedDate: 'December 24, 2025',
    cardGradient: 'bg-gradient-to-br from-rose-100 via-sky-100 to-indigo-100',
    summary: "Teenage love is one of life's most complex and contradictory experiences. It is a period where we search for ourselves, project idealized images, and learn through separation.",
    author: {
      name: 'Xusniddin Qadamboyev',
      handle: '@Monsterpmo'
    },
    content: {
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
            "If a person ties all the joy in their life to one individual, when that relationship ends, they may feel as if they've lost not just another person, but a vital piece of their very existence. Therefore, love should never consume a person's entire world. One must maintain friends, personal passions, ambitions, and an internal world that belongs solely to them."
          ],
          quote: "Being with another person should never come at the expense of losing yourself."
        },
        {
          heading: "What Parting Teaches Us",
          body: [
            "Parting ways does not necessarily signal human weakness. Sometimes it illuminates things about ourselves that we were unable to recognize while inside the relationship.",
            "When we lose someone, we attempt to understand what we truly miss: was it the person themselves, their warmth, the time shared together, or the dreams of a future with them? Often, we long not for the person, but for the life we imagined having with them.",
            "These questions can be painful, but they nurture profound self-awareness. By examining their feelings, a person learns what they truly seek in future bonds and what boundaries they must honor."
          ]
        },
        {
          heading: "Love Can Both Empower and Weaken Us",
          body: [
            "Love is neither inherently a strength nor a weakness. Its impact depends entirely on how the relationship is constructed. If someone abandons their passions, friends, and personal aspirations for love, the relationship can constrict their life.",
            "However, when two individuals respect each other's independence, support each other's growth, and refrain from trying to force changes on one another, such a relationship enriches both lives.",
            "Love should never strip away your identity. A person's individuality, dreams, and values existed long before the relationship started."
          ]
        },
        {
          heading: "Teenage Love Is Not the End of the World",
          body: [
            "During our teenage years, love often feels like the single most momentous event in existence. We may believe we will never forget this person, never love anyone else, or that this was our only chance at happiness.",
            "Yet over time, our perspectives, needs, and relationship with life evolve. What felt all-consuming yesterday takes on a different meaning tomorrow. This does not invalidate the sincerity of our past feelings—it simply means that we grow, change, and rediscover ourselves.",
            "The conclusion of a relationship never diminishes a person's inherent worth."
          ],
          quote: "Mature love is the desire of two independent individuals to understand, respect, and grow together."
        }
      ],
      conclusion: "In my view, teenage love is a question addressed not only to someone else, but to oneself. Through loving someone, we uncover our need for affection, our fears, our dreams, and our vulnerabilities. Sometimes this brings immense happiness, and sometimes pain. In both cases, it can inspire deeper self-understanding. Mature love is never about possessing another person—it is the mutual aspiration of two independent individuals to respect, understand, and evolve alongside each other. Love should help you deepen your sense of self, not lose it. Because no matter how beautiful intimacy with another person may be, losing yourself in the process is a price too steep to pay."
    }
  },
  {
    id: 'maktab-yillari-va-dastlabki-kodlar',
    slug: 'maktab-yillari-va-dastlabki-kodlar',
    title: "My First Lines of Code",
    subtitle: "Early steps into programming, HTML/CSS, JavaScript, and learning patience through errors.",
    category: 'Web Development',
    tags: ['#coding', '#web', '#experience'],
    readTime: '5 min read',
    readTimeMinutes: 5,
    year: '2025',
    month: 'December',
    publishedDate: 'December 12, 2025',
    cardGradient: 'bg-gradient-to-br from-sky-200 via-blue-100 to-indigo-100',
    summary: "When I first ventured into programming, the ability to produce visible results from just a few computer commands fascinated me. HTML, CSS, JavaScript, and learning through early bugs.",
    author: {
      name: 'Xusniddin Qadamboyev',
      handle: '@Monsterpmo'
    },
    content: {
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
            code: `// One of my earliest scripts
const button = document.querySelector('button');
button.addEventListener('click', () => {
  console.log('Hello, world!');
});`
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
    }
  },
  {
    id: 'raqamli-sukunat-internet-shovqinidan-qochish',
    slug: 'raqamli-sukunat-internet-shovqinidan-qochish',
    title: "Fake Internet Lives vs. Reality",
    subtitle: "Staged social media portrayals, idealized personas, and the stark contrast with real life.",
    category: 'Personal',
    tags: ['#life', '#philosophy', '#thinking'],
    readTime: '5 min read',
    readTimeMinutes: 5,
    year: '2025',
    month: 'October',
    publishedDate: 'October 29, 2025',
    cardGradient: 'bg-gradient-to-br from-sky-100 via-indigo-50 to-blue-200',
    summary: "Today, the internet has become a stage presenting curated snapshots of people's lives as if they were flawless. Examining the vast divide between virtual perception and authentic reality.",
    author: {
      name: 'Xusniddin Qadamboyev',
      handle: '@Monsterpmo'
    },
    content: {
      leadParagraph: "Today, the internet has become a theatrical stage showcasing the most polished, seemingly flawless aspects of people's lives. On social media, everyone appears happy, wealthy, attractive, and universally successful. But this is not life itself—it is merely an edited highlight reel.",
      sections: [
        {
          heading: "The Bare Truth Behind the Idealized Veil",
          body: [
            "The unvarnished truth is that there is an immense gulf between internet personas and real existence. People routinely conceal their difficulties, anxieties, failures, and loneliness, constructing curated masks to display to the world.",
            "When we look at these synthetic portrayals and compare our daily lives to them, we mistakenly begin believing that our own existence is flawed or lacking.",
            "The seemingly perfect couple online has disputes. The individual flaunting luxury may be drowning in debt. The person who always smiles may be battling silent inner turmoil. We don't see these realities because the internet shows not the whole truth, but only the specific slices people want us to see."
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
    }
  },
  {
    id: 'ai-dan-togri-foydalanish',
    slug: 'ai-dan-togri-foydalanish',
    title: "How to Use AI Effectively",
    subtitle: "AI provides speed, but you choose the direction. Cultivating thoughtful and conscious use of artificial intelligence.",
    category: 'Web Development',
    tags: ['#ai', '#coding', '#web', '#thinking'],
    readTime: '6 min read',
    readTimeMinutes: 6,
    year: '2025',
    month: 'October',
    publishedDate: 'October 15, 2025',
    cardGradient: 'bg-gradient-to-br from-sky-200 via-blue-100 to-indigo-100',
    summary: "AI is not a substitute for human cognition, but a catalyst that expands our thinking capacity. The highest mastery of utilizing AI.",
    author: {
      name: 'Xusniddin Qadamboyev',
      handle: '@Monsterpmo'
    },
    content: {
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
    }
  },
  {
    id: 'olam-haqida-fikrim',
    slug: 'olam-haqida-fikrim',
    title: "My Thoughts on the Universe",
    subtitle: "The cosmos as an organism undergoing a slow, inevitable transformation.",
    category: 'Personal',
    tags: ['#philosophy', '#life', '#thinking'],
    readTime: '4 min read',
    readTimeMinutes: 4,
    year: '2025',
    month: 'July',
    publishedDate: 'July 21, 2025',
    cardGradient: 'bg-gradient-to-br from-sky-100 via-indigo-50 to-blue-200',
    summary: "A philosophical reflection on the cosmos, entropy, the journey of existence, and the quiet beauty of finitude.",
    author: {
      name: 'Xusniddin Qadamboyev',
      handle: '@Monsterpmo'
    },
    content: {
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
    }
  },
  {
    id: 'web-dasturlashda-amaliy-tajribalarim',
    slug: 'web-dasturlashda-amaliy-tajribalarim',
    title: "My Practical Experience in Web Development",
    subtitle: "Independent projects, clones, admin dashboards, and testing knowledge in practice with AI tools.",
    category: 'Web Development',
    tags: ['#web', '#coding', '#ai'],
    readTime: '5 min read',
    readTimeMinutes: 5,
    year: '2025',
    month: 'July',
    publishedDate: 'July 08, 2025',
    cardGradient: 'bg-gradient-to-br from-sky-200 via-blue-100 to-cyan-100',
    summary: "I didn't limit web development to theory alone. Using HTML, CSS, JS, React, TypeScript, and AI tools, I built portfolios, platform clones, and bots.",
    author: {
      name: 'Xusniddin Qadamboyev',
      handle: '@Monsterpmo'
    },
    content: {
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
    }
  },
  {
    id: 'fikrlash-tizimlari-murakkablikni-soddalashtirish',
    slug: 'fikrlash-tizimlari-murakkablikni-soddalashtirish',
    title: "Thinking Systems: How to Simplify Complexity",
    subtitle: "Methods for analyzing problems, separating cause from effect, and making informed decisions.",
    category: 'Personal',
    tags: ['#thinking', '#philosophy', '#psychology', '#life'],
    readTime: '9 min read',
    readTimeMinutes: 9,
    year: '2025',
    month: 'June',
    publishedDate: 'June 26, 2025',
    cardGradient: 'bg-gradient-to-br from-sky-200 via-sky-100 to-indigo-100',
    summary: "Many challenges in life appear overwhelming at first glance. A sound thinking system helps decompose complex dilemmas into small, clear, actionable steps.",
    author: {
      name: 'Xusniddin Qadamboyev',
      handle: '@Monsterpmo'
    },
    content: {
      leadParagraph: "Many dilemmas in life seem overwhelming at first glance. When considering education, career choices, finances, relationships, or the future, we often become drained not by the problems themselves, but by their sheer volume. In such moments, instead of attempting to solve everything at once, deploying a structured thinking system is paramount.\n\nA thinking system is a framework for analyzing events, distinguishing causes from symptoms, and making sound decisions. A robust framework deconstructs complex challenges into small, manageable parts.",
      sections: [
        {
          heading: "1. Clearly Formulate the Problem",
          body: [
            "Often, people suffer not from the problem itself, but from its ambiguity. For instance: 'What will happen to my life?' is far too vague.",
            "It can be broken down into concrete inquiries: Which career do I want to pursue? What specific skills do I need? How can I generate income? What should I learn right now? Which habits are holding me back? When a problem is clearly formulated, discovering a solution becomes much simpler."
          ]
        },
        {
          heading: "2. Break the Challenge into Micro-Steps",
          body: [
            "Executing a monumental task all at once is daunting. That is why it must be sequenced into phases. Take the goal of becoming a software developer:",
            "1. Master HTML & CSS. 2. Grasp JavaScript fundamentals. 3. Work with React or another modern framework. 4. Master Git and GitHub. 5. Build practical projects. 6. Assemble a portfolio. 7. Seek your first client or role.",
            "'Becoming a developer' is a massive goal. But each individual step is concrete, actionable, and achievable."
          ],
          quote: "Breaking large goals into small, clear steps is the key to progress."
        },
        {
          heading: "3. Distinguish Root Causes from Symptoms",
          body: [
            "Every problem possesses visible symptoms and underlying roots. For example, someone might say: 'I cannot manage my time effectively.'",
            "Yet the true underlying reasons might be: Ambiguity of objectives, excessive time spent on phone screens and social media, overly convoluted daily routines, insufficient sleep, or failure to prioritize tasks.",
            "A problem must be resolved by addressing its root causes, not merely treating superficial symptoms."
          ]
        },
        {
          heading: "4. Thinking from First Principles",
          body: [
            "First principles thinking means stripping a problem of inherited assumptions and habitual dogmas, analyzing it down to its most foundational truths.",
            "Take the common belief: 'I must have a university degree to earn a living.' Here we can ask: What do employers actually value? What specific skills are required? In which contexts is a diploma mandatory? Where does practical demonstrated ability take precedence? This shifts a person from passively accepting societal dogmas to actively verifying them."
          ],
          quote: "A person shifts from passively accepting dogmas to actively verifying them."
        },
        {
          heading: "5. Separating the Crucial from the Secondary",
          body: [
            "Within any project or challenge, not everything carries equal weight. When developing an application, the highest priorities are: Developing the core functionalities, building an intuitive user interface, and fixing bugs.",
            "Accent colors, elaborate animations, and minor styling details belong in later iterations. Swapping essential priorities for secondary tasks creates the illusion of being busy without generating genuine progress."
          ]
        },
        {
          heading: "6. Turning Decisions into Small Experiments",
          body: [
            "Sometimes fear of making the wrong choice paralyzes decision-making. In such moments, replace monumental choices with small, low-risk experiments.",
            "For example: If you are curious about a profession, build a small project in that field first. If you want to start a business, test a lightweight service first. If you wish to learn a technology, build a basic app with it. Empirical experiments provide vastly better insights than theoretical speculation."
          ]
        },
        {
          heading: "7. Continually Refining Your Mental Models",
          body: [
            "A sound thinking system is not crafted once and forgotten. One must routinely evaluate decisions: What did I do right? Where did I err? Which assumptions proved inaccurate? What will I do differently next time?",
            "This reflective feedback loop transforms a person from someone who fears mistakes into someone who learns through them."
          ]
        }
      ],
      conclusion: "Simplifying complexity does not mean denying difficulty; it means organizing it into a transparent architecture. This requires clearly articulating the challenge, breaking it into manageable steps, uncovering root causes, prioritizing essentials, and validating ideas through practical experimentation."
    }
  },
  {
    id: 'oqishni-tugatgandan-keyingi-mustaqil-rivojlanishim',
    slug: 'oqishni-tugatgandan-keyingi-mustaqil-rivojlanishim',
    title: "Independent Self-Growth After Finishing Studies",
    subtitle: "A diploma may mark the completion of school, but it is never the final ceiling of personal growth.",
    category: 'Personal',
    tags: ['#coding', '#life', '#thinking', '#web'],
    readTime: '6 min read',
    readTimeMinutes: 6,
    year: '2025',
    month: 'June',
    publishedDate: 'June 14, 2025',
    cardGradient: 'bg-gradient-to-br from-sky-200 via-blue-100 to-indigo-100',
    summary: "After completing my formal studies, I didn't stop learning. On the contrary, that was when real, self-directed learning truly began.",
    author: {
      name: 'Xusniddin Qadamboyev',
      handle: '@Monsterpmo'
    },
    content: {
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
    }
  },
  {
    id: 'ozim-bilan-suhbat-nimalarni-kech-angladim',
    slug: 'ozim-bilan-suhbat-nimalarni-kech-angladim',
    title: "Conversation with Myself: Things I Realized Late",
    subtitle: "Man is not a creature who merely finds himself. Man is a creature who creates himself.",
    category: 'Personal',
    tags: ['#life', '#philosophy', '#thinking'],
    readTime: '8 min read',
    readTimeMinutes: 8,
    year: '2025',
    month: 'June',
    publishedDate: 'June 02, 2025',
    cardGradient: 'bg-gradient-to-br from-sky-100 via-blue-50 to-indigo-100',
    summary: "Nobody lives my life for me, a degree is not equivalent to knowledge, people think about us far less than we imagine, and human beings create themselves.",
    author: {
      name: 'Xusniddin Qadamboyev',
      handle: '@Monsterpmo'
    },
    content: {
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
            "Attending university does not guarantee genuine wisdom. A degree is a credential on paper. True knowledge is the relentless desire to continue learning even when nobody is grading you."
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
            "Sometimes being alone is not a loss of self, but an opportunity to discover who you are. Yet romanticizing total isolation is also an error: human closeness and camaraderie remain vital."
          ]
        },
        {
          heading: "6. I Cannot Change Everything Overnight",
          body: [
            "I harbor big dreams: becoming a master developer, building businesses, living independently. But a dream is not yet an outcome. It is the small actions performed daily that forge a dream into reality."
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
    }
  }
];

export const CATEGORY_PILLS = [
  { id: 'All', label: 'All', count: 11 },
  { id: 'Personal', label: 'Personal', count: 8 },
  { id: 'Web Development', label: 'Web Development', count: 3 },
  { id: '#life', label: '#life', count: 8 },
  { id: '#thinking', label: '#thinking', count: 8 },
  { id: '#philosophy', label: '#philosophy', count: 6 },
  { id: '#coding', label: '#coding', count: 5 },
  { id: '#web', label: '#web', count: 4 },
  { id: '#ai', label: '#ai', count: 2 },
  { id: '#love', label: '#love', count: 1 },
  { id: '#music', label: '#music', count: 1 },
  { id: '#psychology', label: '#psychology', count: 2 },
  { id: '#school', label: '#school', count: 1 },
] as const;
