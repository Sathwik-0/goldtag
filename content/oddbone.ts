// Every word on /oddbone, the concept landing page for a made up brand. No dashes. Curly apostrophes.
// The rules: no results, no reviews, no vets, no countdowns, nothing the brand could not back up.
export const PRICE = 0.9; // sample price of one chew, in dollars
export const MIN_LB = 5;
export const MAX_LB = 150;
export const START_LB = 42;
export const chewsFor = (lb: number) => (lb < 25 ? 1 : lb <= 60 ? 2 : 3);

export const formula = [
  ["Glucosamine HCl", 500],
  ["MSM", 250],
  ["Green lipped mussel", 150],
  ["Chondroitin", 100],
] as const;

export const odd = {
  title: "Oddbone, a concept landing page",
  description: "Where the Oddbone ads lead. One made up brand, one chew, one button. A concept by Athindra, not a client.",
  concept: "CONCEPT · NOT A CLIENT",
  brand: "oddbone",
  cta: "Try a few first",
  ctaNote: "nothing to pay today",
  skip: "Skip to the button",
  hero: {
    head: ["He eats it,", "or you", "don’t pay."],
    body: "A daily chew that helps support his hips and joints. A few come first. If he walks away, that’s the end of it.",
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
    perDay: "a day",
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
      { q: "Where are the reviews?", a: "There are none yet, so we left them out. When they come, you’ll see the lowest ones first." },
      { q: "When will I see a difference?", a: "We can’t promise you will. That’s why you film him in week 1 and again in week 8, and judge it with your own eyes." },
      { q: "Is it right for my dog?", a: "Ask your vet first. Above all if he takes medicine, is still a puppy, or can’t have shellfish: green lipped mussel is shellfish, and glucosamine often comes from it." },
      { q: "What if I forget to answer?", a: "Then nothing happens. No answer means no order. His first month only leaves once you tell us he ate the first few." },
    ],
  },
  end: {
    head: ["Let", "him", "decide."],
    forA: "For a",
    forB: "lb dog:",
    today: "Today",
    todayV: "A few chews to try. $0.00",
    ifYes: "If he eats them",
    ifYesA: "You tell us, and his first month goes out for",
    ifNo: "If he walks away",
    ifNoV: "You don’t pay. Nothing to send back.",
  },
  dialog: {
    head: "Checkout would open here.",
    body: "Oddbone is a made up brand, so there is nothing to buy and nothing to fill in. This page is a concept by Athindra. It shows what happens after someone taps the ad.",
    audit: "Get this thinking for my brand",
    back: "Back to the page",
  },
  foot: {
    legal: "Oddbone is a made up brand. Sample formula, sample guide, sample prices. It is not advice for your dog. Your vet is.",
    by: "A concept by Athindra at Goldtag",
  },
} as const;
