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

// One opening for each ad. The headline picks up what the ad promised, in the ad's own colour, and the
// section that answers that ad's doubt moves up to second place. `/oddbone` alone opens like FOUND.
export type Part = "hon" | "weigh" | "rec" | "wk" | "rev" | "can";
export type Opening = { name: string; head: readonly string[]; body: string; bg: string; ink: string; head2?: string; dark?: boolean; first?: Part };
export const openings = {
  found: { name: "Found", bg: "#f5b81f", ink: "#10352e", head: ["He eats it,", "or you", "don’t pay."], body: "A daily chew that helps support his hips and joints. A few come first. If he walks away, that’s the end of it." },
  receipt: { name: "The receipt", bg: "#cf2a1c", ink: "#fff4de", dark: true, first: "rec", head: ["It’s all", "on the", "jar."], body: "Four actives, 1,000 mg in every chew, no secret blends. A few come first. If he walks away, you don’t pay." },
  "week-eight": { name: "Week eight", bg: "#1b5a40", ink: "#ffeebb", head2: "#f8d765", dark: true, first: "wk", head: ["Week one", "starts", "today."], body: "Film him getting up. Give him his chew every day. Film him again in week 8, then decide for yourself." },
  cancel: { name: "Cancel", bg: "#f5afbd", ink: "#3d0b1c", first: "can", head: ["As easy", "to stop as", "to start."], body: "One tap stops it. A few come first, and if he walks away there’s nothing to stop." },
  "blank-review": { name: "Blank review", bg: "#2158e8", ink: "#ffffff", dark: true, first: "rev", head: ["No stars", "yet. Ask", "your dog."], body: "We won’t give ourselves any. A few chews come first. If he walks away, you don’t pay." },
  breakfast: { name: "Breakfast", bg: "#ffcf8a", ink: "#3d0b1c", first: "weigh", head: ["One bowl.", "He does", "the rest."], body: "One more thing at breakfast, to help support his hips and joints. A few come first. If he walks away, you don’t pay." },
  "eaten-worse": { name: "Eaten worse", bg: "#b99ff2", ink: "#2b1145", first: "weigh", head: ["Cheaper", "than your", "slippers."], body: "90¢ a chew, and this one’s made for him. A few come first. If he walks away, you don’t pay." },
  stairs: { name: "The stairs", bg: "#4a1a10", ink: "#ffeec4", dark: true, first: "rec", head: ["Ask your", "vet first.", "Then us."], body: "If stairs got harder, your vet should know before we do. Then here’s everything in the chew, so you can show them." },
  "how-many-chews": { name: "How many", bg: "#ff9340", ink: "#10352e", first: "weigh", head: ["One, two", "or three", "a day."], body: "It depends how heavy he is. Find his weight below and you’ll see his number and his price. A few come first." },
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
    head: "Nine ads. Nine openings.",
    body: "Pick the ad you tapped. The page opens on its promise and answers its doubt first.",
    close: "Close",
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
    body: "Every milligram he gets, printed on the front of the jar too.",
    dog: "lb dog",
    total: "Actives, total",
    secret: "Secret blends",
    none: "None",
    also: "Also in there, so he’ll eat it: chicken liver, oat flour, glycerin, sunflower oil.",
    vet: "Please show this to your vet",
    sample: "Sample formula, made up brand",
    print: "Print it for your vet",
  },
  week8: {
    head: ["Don’t take our word for it.", "Take his."],
    body: "Film him getting up today. Film him again in week 8. Then you decide.",
    board: "Is he getting up easier?",
    week: "week",
    first: "film him today",
    last: "film him again. you tell us.",
    rule: "same floor, same time of day, no treats in your hand",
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
    body: "One tap. No phone call. No sad dog pictures.",
    dare: "Go on, press it.",
    label: "Cancel my monthly chews",
    done: "Done. That was the whole thing.",
    again: "It works every time.",
  },
  asks: {
    head: "Still wondering?",
    items: [
      { q: "How many is a few?", a: "Three days’ worth at his weight, so 3, 6 or 9 chews. The postage is on us." },
      { q: "When will I see a difference?", a: "We can’t promise you will. That’s why you film him in week 1 and again in week 8, and judge it with your own eyes." },
      { q: "Is it right for my dog?", a: "Ask your vet first. Above all if he takes medicine, is still a puppy, or can’t have shellfish: green lipped mussel is shellfish, and glucosamine often comes from it." },
      { q: "What if I forget to answer?", a: "Then nothing happens. No answer means no order. His first month only leaves once you tell us he ate the first few." },
    ],
  },
  end: {
    head: ["Let", "him", "decide."],
    today: "Today",
    todayA: "chews to try. That’s three days for a",
    todayB: "lb dog. $0.00, postage included.",
    ifYes: "If he eats them",
    ifYesA: "You tell us, and his first month goes out for",
    ifYesB: "That’s",
    ifNo: "If he walks away",
    ifNoV: "You don’t pay. Nothing to send back.",
  },
  dialog: {
    head: "Checkout would open here.",
    body: "Oddbone is a made up brand, so there is nothing to buy and nothing to fill in. This page is a concept by Athindra. It shows what happens after someone taps the ad.",
    chews: "chews, three days for a",
    dog: "lb dog",
    total: "To pay today",
    audit: "Get this thinking for my brand",
    back: "Back to the page",
  },
  foot: {
    legal: "Oddbone is a made up brand. Sample formula, sample guide, sample prices. It is not advice for your dog. Your vet is.",
    by: "A concept by Athindra at Goldtag",
  },
} as const;
