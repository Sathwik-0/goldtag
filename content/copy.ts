// Every visible line on the site. The words began in HANDOFF.md; the 2026-12-23 upgrade changed many (docs/progress.md).
// Never edit wording here without Athindra's yes. No dashes. Curly apostrophes.
// `todo` marks a block Sathwik has not written yet: visible as [TODO] in development, hidden in production.
// `draft` marks wording that is shown for review at Stop B and is not final.

export const site = {
  name: "Goldtag",
  wordmark: "goldtag.",
  homeTitle: "Goldtag | Ads for pet wellness brands that answer buyers’ doubts", // approved 2026-12-22
  description: "I read what pet owners ask and worry about before they buy, then make the ad that answers it. Start with a free audit.", // search and link previews, 2026-12-23
  longLine: "Understand what makes people choose. Create work that gives them a reason.",
  skipLink: "Skip to the free audit",
  skipToMain: "Skip to the page",
  place: "Goldtag · Hyderabad, India",
} as const;

export const topBar = {
  menu: "Menu",
  close: "Close",
  audit: "Free audit", // the bar; 2026-12-23, was the audit's name, which a first visitor does not know yet
  auditLong: "Get my free audit", // chapter ends, page endings, menu
} as const;

export const hero = {
  headline: "They almost bought. I find out why they didn’t.",
  subline:
    "I read what your customers ask and worry about before they buy, then make the ad that answers it. For pet wellness brands.",
  button: "Find what stops my buyers",
  free: "Free. Within a week. No call.", // 2026-12-23: right under the button, on the first screen
  underButton:
    "You get the 3 doubts most likely stopping your buyers, in pet owners’ own words, and one ad concept that answers the biggest. No ad account access. Yours to keep, hire me or not.",
  scroll: "Scroll",
  hold: "Pause",
  play: "Play",
  holdWhat: "the moving painting", // for screen readers, after PAUSE or PLAY
} as const;

export const chapters = {
  method: "Doubt to gold",
  work: "The work",
  terms: "The terms",
  questions: "Questions",
  audit: "Almost Bought Audit",
} as const;

// One line for each scene that had no words, from the doubt to the answer. Approved by Sathwik, 2026-12-22.
export const captions = {
  s02: "Someone almost bought.",
  s03: "One small doubt stopped them.",
  s11: "First on paper. Then in front of your buyers.",
  s15: "The doubt, answered.",
  s17: "Almost is not the end.",
  s17more: "Stop guessing. Be the brand that knows its buyers.", // 2026-12-24, asked for by Athindra: who the brand owner becomes
  s19: "Small things, well placed, begin to grow.",
} as const;

// scene 15: the questions of scene 8, on slips around the golden tag
export const doubtSlips = ["Is it safe for my dog?", "Will my cat eat it?", "Does it have what the label says?"] as const;

export type Block = { label?: string; headline: string; body: string };

export const method: Record<"s04" | "s05" | "s06", Block> = {
  s04: {
    label: "Customer research",
    headline: "I find it.",
    body: "Your buyers already wrote down why they chose you, and what almost stopped them. I read all of it and sort every reason and every doubt.",
  },
  s05: {
    label: "Static ads, UGC and Meta campaigns",
    headline: "I make it.",
    body: "I take the biggest doubt and turn its answer into ads: images, short videos and the lines that open them.",
  },
  s06: {
    label: "Pilot first",
    headline: "You keep what sells.",
    body: "Start with one small paid test. Keep running the ads that beat what you run today.",
  },
};

export const work: Record<"s08" | "s09" | "s10", Block> = {
  s08: {
    headline: "Every ad starts with something a pet owner actually said.",
    body: "Is it safe for my dog? Will my cat eat it? Does it have what the label says? Each question needs its own answer.",
  },
  s09: {
    label: "Customer research",
    headline: "Research and ads are one job here.",
    body: "The person who reads your reviews makes your ads. If I can’t point an ad back to something a customer said, it stays out.",
  },
  s10: {
    label: "Finished ads",
    headline: "Static ads and UGC, made to be tested.",
    body: "Each doubt gets a few versions with different opening lines, so you can see which one works. If you want, I run them as Meta campaigns too.",
  },
};

export const selectedWork = {
  headline: "See it done.",
  cardLine: "Concepts · Not clients",
  seeAll: "See all work",
} as const;

export const terms = {
  headline: "One doubt first. Keep what turns gold.",
  body: "The pilot covers your biggest doubt. If the ads don’t beat what you run today, you stop there.",
  // approved at Stop B (2026-12-19)
  steps: {
    items: [
      "I read your buyers and find the biggest doubt.",
      "I make the ads that answer it. You run them, or I run them as Meta campaigns with your access.",
      "We read the results together. If the ads beat what you run today, I can stay on monthly. If not, you keep every ad and owe nothing more.",
    ],
  },
  pricing:
    "Every brand’s doubt is different, so every pilot is too. We talk first, then I send you one fixed price.",
  more: "See what you get at each step", // 2026-12-23
  path: ["Almost Bought Audit (free)", "Short call", "Your fixed quote", "The pilot"],
  disclosureLabel: "Full disclosure",
  meta: "Want me to run your Meta campaigns too? I can, with your access. The ad budget always stays yours.",
  honesty:
    "I don’t promise sales numbers. I show you what the tests say, even when it’s too early to tell.",
} as const;

export const fit = {
  whoTitle: "Who I take on",
  who: "Pet food, treat, supplement and wellness brands that already sell and already have pet owners talking. If there isn’t enough to learn from yet, I’ll tell you before you pay.",
  notFitTitle: "Not a fit",
  notFit: "Probably not a fit if your products aren’t for pets, or you need ads by tomorrow.",
  me: "I’m Athindra, an independent creative strategist in Hyderabad.",
  moreAboutMe: "More about me",
} as const;

export const questions = {
  // "starting" is set in Pinyon Script
  headingLead: "Asked before",
  headingScript: "starting",
  items: [
    {
      q: "What does the pilot cost?",
      a: "It depends on how many ads and formats you need. After a short call I send one fixed price, and nothing starts until you say yes. Ad spend is separate and stays in your own account.",
    },
    {
      q: "What do I get?",
      a: "A short read of your buyers: their reasons, their doubts and the words they use. Then finished ads made from it, ready to run.",
    },
    {
      q: "How do we know it worked?",
      a: "Before the ads go live, you and I pick one number to judge them by, such as cost per purchase. Then we compare it with what you run today.",
    },
    // Question 4 (How long does it take?) is hidden for now: the timeline comes with the fixed quote.
    {
      q: "What if we don’t have many reviews?",
      a: "I can also read comments, questions, support emails and reviews of similar products. If there still isn’t enough, I’ll say so before you pay.",
    },
    {
      q: "How can reviews show why people didn’t buy?",
      a: "Happy buyers still mention what almost stopped them. People who haven’t bought yet ask questions in comments. I read both, for your brand and your rivals. That gives a strong lead, not proof. The test is the proof.",
    },
  ],
} as const;

export const auditForm = {
  headline: "Get your Almost Bought Audit.",
  body: "It’s free. Tell me your brand, and I’ll read what pet owners say about it and your rivals. You get the 3 doubts most likely stopping your buyers and one ad concept that answers the biggest.",
  fields: {
    name: "Name",
    email: "Work email",
    website: "Brand website",
    doubt: "What stops your buyers",
    emailLike: "name@brand.com", // the browser shows it when the address is not complete
  },
  sending: "Sending",
  search: "Tell me your brand and get the 3 doubts most likely stopping your buyers, and one ad concept that answers the biggest. Free, within a week.",
  button: "Send for my audit",
  // {email} is replaced with SITE_EMAIL; the sentence after "Or" is dropped when SITE_EMAIL is not set
  underButton: "Your audit comes by email within a week. No call, no ad account access. Yours to keep, hire me or not.",
  orWrite: "Or write to {email}.",
  thanks: "Thanks. Your audit will be in your inbox within a week.",
  thanksMore: "See who’s reading", // 2026-12-23, goes to About
  error: "Something went wrong. Please try again, or write to {email}.",
  errorNoEmail: "Something went wrong. Please try again.",
  privacyTodo: "Privacy note under the form",
} as const;

export const footer = {
  tagline: "Not ads that shout. Ads that answer.",
  otherWork: "Other work",
} as const;

export const pages = {
  creativeStrategy: {
    headline: "Find the doubt. Make the ad that answers it.",
    line: "How I go from what pet owners write to an ad you can test.",
    // new wording, 2026-12-23: waiting for Athindra's yes (title, hint, the three answers, list titles, close)
    doubts: {
      title: "Every doubt needs its own answer.",
      hint: "Three things pet owners ask before they buy. Open each one to see what the ad has to show.",
      items: [
        ["Is it safe for my dog?", "The ad shows every ingredient, and says plainly what isn’t in it."],
        ["Will my cat eat it?", "The ad shows a real picky cat eating it, in one take."],
        ["Does it have what the label says?", "The ad puts the lab result right next to the label."],
      ],
    },
    rule: "Every ad I make points back to something a customer said. If I can’t point to it, it stays out.",
    // every line in these lists comes from the approved answers and steps
    steps: [
      { ...method.s04, listTitle: "What I read", list: ["Reviews and comments", "Questions people ask before buying", "Support emails", "Your rivals’ reviews"] },
      { ...method.s05, listTitle: "What I make", list: ["Static ads", "Short videos", "The hooks that open them", "Versions you can test against each other"] },
      { ...method.s06, listTitle: "How we judge it", list: ["One number, picked before the ads go live", "Compared with what you run today", "The ads that beat it stay"] },
    ],
    close: { title: "Which doubt is stopping your buyers?", under: "I’ll tell you within a week. It’s free.", more: ["See what you get at each step", "/services"] },
  },
  about: {
    opening: "I’m Athindra, an independent creative strategist in Hyderabad.",
    openingLink: "See my LinkedIn", // 2026-12-23
    // approved by Sathwik, 2026-12-22; story, why, tools and outside are his own notes, lightly set
    headline: "The person who reads your reviews makes your ads.",
    // His rules: never call him CTO or founder, never name a company, no mention of study
    story: {
      title: "How I got into this",
      lead: "I build things. The biggest one so far is a voice agent that handles admissions calls for schools and colleges.",
      body: "To build it, I had to work out the questions parents and students ask before they apply, and make sure each one got a clear answer. That’s when it clicked for me.",
      turn: "People rarely say no because they don’t want it. They say no because something they asked went unanswered.",
      end: "Ads work the same way.",
    },
    why: {
      title: "Why pet brands",
      lead: "Pet owners ask a lot before they buy, and they should.",
      questions: ["Is it safe for my dog?", "Will my cat eat it?", "Does it have what the label says?"],
      body: "They’re choosing for someone who can’t tell them what’s wrong. When a brand leaves a question open, the owner waits.",
      end: "I’d rather make the ad that answers it than the one that talks louder.",
    },
    // he asked for a quote of my choosing (2026-12-22); written for him, so it is signed by him, not a famous name
    quote: { lines: ["Everyone looks at who bought.", "I look at who almost did."], by: "Athindra" },
    tools: {
      title: "What I work with",
      rows: [
        ["Claude", "to research and sort what customers say"],
        ["Gemini and Google Flow", "to make images and short videos"],
        ["Meta Ads Manager", "when a brand wants me to run the ads too"],
      ],
      end: "The tools change. Reading what your customers actually ask doesn’t.",
    },
    outside: {
      title: "Outside work",
      body: "I read a lot of manhwa, watch anime, and read books when I get the time.",
      linksTitle: "Find me",
    },
    approachTitle: "My Approach",
    principles: [
      { title: "Evidence over assumptions", body: "Before I write a line, I read what your buyers wrote. Their words decide what the ad says. My taste does not.", still: "s04_last", at: "82% 50%", alt: "An old olive tree hung with many small brass tags, one for every reason and doubt." },
      { title: "Clarity over complexity", body: "One ad answers one doubt. If a line needs explaining, I cut it.", still: "s05_last", at: "84% 50%", alt: "A hand holds up one golden tag on a plain ground." },
      { title: "Curiosity over convention", body: "I also read your rivals’ reviews and the questions people ask before they buy. The best reason is often one nobody has used yet.", still: "s16", at: "50% 50%", alt: "Looking up through olive branches hung with golden tags to a cloud." },
    ],
    who: {
      title: "Who does the work?",
      rows: [
        ["Who reads your reviews?", "Me."],
        ["Who picks the doubt to answer?", "Me."],
        ["Who makes the ads?", "Me."],
        ["Who tells you what the test says?", "Me."],
        ["Who keeps every ad?", "You."],
      ],
    },
    straight: {
      title: "What I’ll tell you straight",
      items: [
        "If there isn’t enough to learn from yet, I’ll say so before you pay.",
        "I don’t promise sales numbers. I show you what the tests say, even when it’s too early to tell.",
        "If the ads don’t beat what you run today, you stop there.",
      ],
    },
    close: { title: "Tell me your brand. I’ll find the doubt.", under: "It’s free, and yours to keep.", more: ["See how I find it", "/creative-strategy"] },
  },
  contact: {
    // new wording, 2026-12-23: waiting for Athindra's yes
    next: {
      title: "What happens after you send it",
      items: [
        ["I read.", "Reviews, comments and questions from pet owners, about your brand and your rivals. If there isn’t enough to learn from, I’ll tell you."],
        ["You get it within a week.", "The 3 doubts most likely stopping your buyers, in pet owners’ own words, and one ad concept that answers the biggest."],
        ["You decide.", "It’s yours to keep, hire me or not. If you want more, we talk."],
      ],
    },
    elsewhere: "Or find me here",
  },
  services: {
    // rebuilt 2026-12-23. Facts are the approved ones; the short labels and some joins are new: waiting for Athindra's yes
    headline: "Start free. Pay only if you want the ads.",
    line: "The pilot answers your biggest doubt. If the ads don’t beat what you run today, you stop there and keep every one.",
    rows: { get: "You get", give: "You give", then: "Then" },
    offers: [
      {
        when: "Start here", name: "Almost Bought Audit", price: "Free",
        get: "The 3 doubts most likely stopping your buyers, in pet owners’ own words, and one ad concept that answers the biggest. Within a week.",
        give: "Your brand website. No call, no ad account access.",
        then: "It’s yours to keep, hire me or not.",
      },
      {
        when: "If you want the ads", name: "The pilot", price: "One fixed price",
        get: "A short read of your buyers, then finished ads that answer their biggest doubt, ready to run.",
        give: "A short call. You run the ads, or give me access and I run them. The ad budget always stays yours.",
        then: "We compare the ads with what you run today. If they don’t beat it, you stop there and keep every one.",
      },
      {
        when: "Only if the pilot earns it", name: "Monthly", price: "Agreed after the pilot",
        get: "The next doubt, and the next. New ads made from what your buyers say and what the last test showed.",
        give: "A yes, once you’ve seen the pilot’s results.",
        then: "The same rule every time: the ads have to beat what you run today.",
      },
    ],
    close: { title: "Start with the free one.", under: "No call, no ad account access. Yours to keep, hire me or not.", more: ["See who does the work", "/about"] },
  },
  notFound: {
    // approved at Stop B (2026-12-19)
    headline: "This page wandered off.",
    // approved 2026-12-22
    line: "I looked everywhere. Try one of these tags instead.",
    home: "Take me home",
  },
} as const;

