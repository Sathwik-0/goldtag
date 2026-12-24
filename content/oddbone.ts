// Every word on /oddbone, the concept landing page for a made up brand. No dashes. Curly apostrophes.
// The rules: no results, no reviews, no vets, no countdowns, nothing the brand could not back up.
export const PRICE = 0.9; // sample price of one chew, in dollars
export const MIN_LB = 5;
export const MAX_LB = 150;
export const START_LB = 42;
export const TRY_DAYS = 3; // how long the free first chews last
export const chewsFor = (lb: number) => (lb < 25 ? 1 : lb <= 60 ? 2 : 3);

export const formula = [
  ["Glucosamine HCl", 500],
  ["MSM", 250],
  ["Green lipped mussel", 150],
  ["Chondroitin", 100],
] as const;

// One site for each ad: its own opening (components/odd/Tops.tsx), colours and lettering (app/oddbone/tops.css).
// The headline picks up what the ad promised and the doubt it raised is answered first. `/oddbone` alone is FOUND.
export type Part = "hon" | "weigh" | "rec" | "wk" | "rev" | "can";
// `after` is the order of the sections under it; a section the opening already answers is left out.
export type Opening = { name: string; doubt: string; head: readonly string[]; body: string; bg: string; ink: string; dark?: boolean; after: readonly Part[] };
export const openings = {
  found: { name: "Found", doubt: "Will he eat it?", bg: "#f5b81f", ink: "#10352e", after: ["hon", "weigh", "rec", "wk", "rev", "can"], head: ["He eats it,", "or you", "don’t pay."], body: "A daily chew that helps support his hips and joints. A few come first. If he walks away, that’s the end of it." },
  receipt: { name: "The receipt", doubt: "What’s in it?", bg: "#cf2a1c", ink: "#fff4de", dark: true, after: ["rec", "hon", "weigh", "wk", "can"], head: ["Nothing", "left off", "the list."], body: "Four actives, 1,000 mg in every chew, no secret blends. A few come first. If he walks away, you don’t pay." },
  "week-eight": { name: "Week eight", doubt: "How will I know?", bg: "#1b5a40", ink: "#ffeebb", dark: true, after: ["hon", "rec", "weigh", "can"], head: ["Film him", "before he", "starts."], body: "Film him getting up today. Week 1 starts when his chews land. Film him again in week 8, then decide for yourself." },
  cancel: { name: "Cancel", doubt: "Can I stop?", bg: "#f5afbd", ink: "#3d0b1c", after: ["weigh", "rec", "hon", "wk"], head: ["As easy", "to stop as", "to start."], body: "One tap stops it. A few come first, and if he walks away there’s nothing to stop." },
  "blank-review": { name: "Blank review", doubt: "Can I trust the reviews?", bg: "#2158e8", ink: "#ffffff", dark: true, after: ["hon", "rec", "weigh", "wk", "can"], head: ["No stars", "yet. Ask", "your dog."], body: "We won’t give ourselves any. A few chews come first. If he walks away, you don’t pay." },
  breakfast: { name: "Breakfast", doubt: "Will I remember?", bg: "#ffcf8a", ink: "#3d0b1c", after: ["weigh", "rec", "hon", "can"], head: ["He’ll", "remind", "you."], body: "Put it in his bowl. He won’t let you forget breakfast. It helps support his hips and joints. A few come first, and if he walks away, you don’t pay." },
  "eaten-worse": { name: "Eaten worse", doubt: "Is it worth the money?", bg: "#b99ff2", ink: "#2b1145", after: ["weigh", "can", "rec", "hon"], head: ["This one’s", "meant to", "be eaten."], body: "90¢ a chew. Under 25 lb that’s one a day, and bigger dogs get two or three. A few come first. If he walks away, you don’t pay." },
  stairs: { name: "The stairs", doubt: "Should I ask my vet?", bg: "#4a1a10", ink: "#ffeec4", dark: true, after: ["rec", "wk", "hon", "weigh"], head: ["Ask your", "vet first.", "Then us."], body: "If stairs got harder, see your vet before you try anything. This is a daily chew that helps support his hips and joints. Everything in it is below, so you can show them." },
  "how-many-chews": { name: "How many", doubt: "How much does he need?", bg: "#ff9340", ink: "#10352e", after: ["weigh", "hon", "rec", "can"], head: ["One, two", "or three", "a day."], body: "It depends how heavy he is. Pick the dog nearest his size and you’ll see his number and his price. A few come first." },
  just: { name: "Just", doubt: "Isn’t he just old?", bg: "#f4e7cd", ink: "#12362e", after: ["hon", "rec", "weigh", "wk", "can"], head: ["He’s", "just", "getting old."], body: "Ask your vet what would help. Then try a few of our daily hip and joint support chews. If he walks away, you don’t pay." },
} as const satisfies Record<string, Opening>;
export type AdId = keyof typeof openings;
export const adIds = Object.keys(openings) as AdId[];

export const odd = {
  title: "Oddbone, a concept landing page",
  description: "Where the Oddbone ads lead. One made up brand, one chew, one button. A concept by Athindra, not a client.",
  concept: "CONCEPT · NOT A CLIENT",
  brand: "oddbone",
  cta: "Try a few first",
  ctaNote: "nothing to pay today",
  skip: "Skip to the button",
  tapped: {
    label: "You tapped",
    head: "Ten ads. Ten sites.",
    body: "Every ad picks up one doubt. Tap it, and it opens a site made to match, which answers that doubt first.",
    close: "Close",
  },
  tops: {
    found: {
      small: "One daily hip and joint chew.", photo: "A black and white photo of the chew, lying under a sofa beside a tennis ball.",
      strips: "Strips with a chew on each. Pull one off.", strip: "Pull off chew",
      start: "Go on, pull one off.", ate: "He ate", paid: "You paid $0.00.", all: "He ate the lot. You still paid $0.00.", fresh: "Put up a new one",
    },
    // three copies of one receipt, the same number of lines on each so the paper never changes length
    receipt: {
      tear: "Tear here", next: "Now printing",
      copies: [
        { name: "Your copy", hint: "Tear it off. The vet’s is next.", head: null, body: null, rows: [["Actives in a chew", "1,000 mg"], ["Secret blends", "None"]], pay: [["Three days of chews", "$0.00"], ["Postage", "$0.00"], ["Card needed today", "No"]], total: "To pay today", sum: "$0.00" },
        { name: "The vet’s copy", hint: "Tear it off. The dog wants his.", head: ["Please", "show this", "to your vet."], body: "Every active in one chew, and how much of it. Ask your vet first. Then try a few, and pay nothing today.", rows: formula.map(([k, mg]) => [k, `${mg} mg`]), pay: [["Secret blends", "None"]], total: "Each chew", sum: "1,000 mg" },
        { name: "The dog’s copy", hint: "He got to this one first.", head: ["The dog’s", "copy. He", "can’t read."], body: "There’s chicken liver in it. That’s all he wants to know. If he walks away, you don’t pay a thing.", rows: [["Chicken liver", "Yes"], ["Oat flour", "Fine"], ["Glycerin", "What"], ["Sunflower oil", "OK"]], pay: [["Secret blends", "None"]], total: "To pay today", sum: "1 sit" },
      ],
    },
    cancel: { bar: "Your chews", start: "Start", stop: "Stop" },
    review: { none: "0", noneOf: "reviews so far", bars: ["5 stars", "4 stars", "3 stars", "2 stars", "1 star"], sort: "Sort by", low: "Lowest first" },
    breakfast: { time: "8:02", from: "Your dog", notes: [["8:00", "Breakfast?"], ["8:01", "Breakfast."], ["8:02", "BREAKFAST."]], now: "now" },
    worse: { slipper: "Your slipper", slipperNote: "Not meant to be eaten", slipperPrice: "$48", eaten: "Already eaten", chew: "One Oddbone chew", chewNote: "Meant to be eaten", sample: "Sample prices", slipperAlt: "A green slipper with its toe chewed off and the stuffing out.", chewAlt: "An Oddbone chew, whole." },
    just: { he: "He’s", just: "just", excuses: ["getting old.", "being lazy.", "a bit slow."], end: "And he’s got you on the other end.", tug: "Tug the leash" },
    stairs: { alt: "An old dog sits at the bottom of a tall staircase, looking up." },
    many: { pick: "Pick your dog", sizes: ["Under 25 lb", "25 to 60 lb", "Over 60 lb"], day: "a day", guide: "Sample guide. Check with your vet." },
  },
  hero: {
    jar: "An Oddbone jar with the whole formula on the front: glucosamine HCl 500 mg, MSM 250 mg, green lipped mussel 150 mg, chondroitin 100 mg, secret blends none.",
  },
  honest: {
    head: "It won’t make him a puppy again.",
    body: "It helps support his hips and joints. Daily. That’s the job.",
  },
  weigh: {
    head: "How heavy is he?",
    slider: "His weight in pounds",
    unit: "lb",
    chew: "chew a day",
    chews: "chews a day",
    day: "a day",
    month: "for 30 days",
    firstA: "First you get",
    firstB: "to try, for nothing.",
    trick: "No dog scale?",
    trickBody: "Pick him up. Weigh you both. Subtract you.",
    both: "You and him",
    you: "Just you",
    trickOut: "That puts him at",
    trickBad: "That comes out under 5 or over 150 lb. Check the two numbers.",
    guide: "Sample guide. Check with your vet.",
  },
  receipt: {
    head: ["You asked what’s in it.", "Here’s the receipt."],
    bodyA: "This is his whole day:",
    bodyOne: "1 chew, 1,000 mg of actives. The front of the jar says the same.",
    bodyMany: "chews, 1,000 mg of actives in each. The front of the jar shows one chew.",
    dog: "lb dog",
    total: "Actives, total",
    secret: "Secret blends",
    none: "None",
    also: "Also in there, so he’ll eat it: chicken liver, oat flour, glycerin, sunflower oil.",
    vet: "Please show this to your vet",
    tear: "Tear here",
    // tear his off and it prints what another size of dog would get
    others: [[15, "a small dog’s"], [45, "a middle sized dog’s"], [80, "a big dog’s"]],
    next: "Tear it off for",
    his: "his again",
    sample: "Sample formula, made up brand",
    print: "Print it for your vet",
  },
  week8: {
    head: ["Don’t take our word for it.", "Take his."],
    body: "Film him getting up before his first chew. Film him again in week 8. Then you decide.",
    board: ["Is he getting up", "easier?"],
    week: "week",
    first: "film him first",
   
    last: "film him again. you tell us.",
    rule: "same floor, same time of day, no treats in your hand",
    start: "His first chew is on",
    cal: "Put week 8 in my calendar",
    calTitle: "Week 8: film him getting up again",
    calNote: "Same floor, same time of day, no treats in your hand. Then watch week 1 next to it.",
  },
  review: {
    head: ["We could write", "a great review."],
    turn: "That’s the problem.",
    body: "So there are none until real dogs have eaten real chews. When they come, you’ll see the lowest ones first.",
    who: "Nobody yet",
    blank: "We left this blank on purpose.",
    nice: "Nice try. He hasn’t had one yet.",
    star: "Give it",
    stars: ["1 star", "2 stars", "3 stars", "4 stars", "5 stars"],
    dare: "Go on, give us five.",
  },
  cancel: {
    head: ["We made this one", "hard to miss."],
    body: "One tap. No phone call. No sad dog pictures. The same button is in every order email.",
    dare: "Go on, press it.",
    face: ["Cancel", "my monthly chews"],
    label: "Cancel my monthly chews",
    done: "Done. That was the whole thing.",
    again: "It works every time.",
  },
  asks: {
    head: "Still wondering?",
    items: [
      { q: "How many is a few?", a: "Three days’ worth at his weight, so 3, 6 or 9 chews. The postage is on us." },
      { q: "When will I see a difference?", a: "We can’t promise you will. The three free days only show if he’ll eat it. Film him before he starts and again in week 8, which takes two paid months, and judge it with your own eyes." },
      { q: "Is it right for my dog?", a: "Ask your vet first. Above all if he takes medicine, is still a puppy, or can’t have shellfish: green lipped mussel is shellfish, and glucosamine often comes from it." },
      { q: "Do you need my card today?", a: "No. Just his weight and your address. We ask for a card only if you want a month." },
      { q: "How do you know if he ate them?", a: "We ask, and we take your word for it. One email after his three days, with two buttons: he ate them, or he walked away. No answer means no order." },
    ],
  },
  end: {
    head: ["Let", "him", "decide."],
    today: "Today",
    todayA: "chews to try. That’s three days for a",
    todayB: "lb dog. $0.00, postage included.",
    ifYes: "If he eats them",
    ifYesA: "Tell us, and we send a month for",
    ifYesB: "That’s",
    ifYesC: "The same comes every month at that price until you cancel. No answer means no order.",
    ifNo: "If he walks away",
    ifNoV: "You don’t pay. Nothing to send back.",
  },
  dialog: {
    head: "Checkout would open here.",
    body: "Oddbone is made up, so there’s nothing to buy. Behind it are ten doubts a dog owner has, an ad for each one, and a page that answers that doubt first. A concept by Athindra.",
    chews: "chews, three days for a",
    dog: "lb dog",
    total: "To pay today",
    later: "Each month after, only if you say yes",
    notA: "Not",
    notB: "lb? Set his weight.",
    audit: "Get this thinking for my brand",
    back: "Back to the page",
  },
  foot: {
    legal: "Oddbone is a made up brand. Sample formula, sample guide, sample prices. It is not advice for your dog. Your vet is.",
    by: "A concept by Athindra at Goldtag",
  },
} as const;
