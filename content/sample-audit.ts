// The sample audit on the homepage (section #sample) and its link under the form on /contact.
// To swap the brand, change this file and the picture it names. Set it to null to take both away.
// Every quote is copied letter by letter from the page it links to. Never join, shorten in the middle or tidy a quote,
// never add a reviewer's name, and only use a review somebody has opened and read. `read` is the day that happened.
// Reviews 57286, 106756 and 177878 were read in full on 2026-12-24: quotes, stars and months match, all three say their dogs
// loved the food and all three mention the price. The brand calls Instant Fresh new, dry in the bag, "just add water".
export type Doubt = { q: string; quote: string; source: string; href: string };
export type SampleAudit = {
  brand: string; label: string; title: string; intro: string; note: string; doubts: Doubt[]; read: string; fair: string;
  pick: { title: string; body: string; link: [string, string] };
  ad: { src: string; small: string; w: number; h: number; alt: string; concept: string };
  contactLink: string;
};

export const sampleAudit: SampleAudit | null = {
  brand: "The Farmer’s Dog",
  label: "A sample audit",
  title: "Every ad starts with something a pet owner actually said.",
  intro: "Here’s how that looks with a brand you may know, The Farmer’s Dog. I read what buyers wrote in public and picked out three doubts.",
  note: "Not a client. Made from public reviews.",
  doubts: [
    { q: "Will it make a mess?", quote: "It’s really goopy and really messy.", source: "4 star review, February 2023", href: "https://thingtesting.com/brands/the-farmers-dog/reviews/57286" },
    { q: "Where do I put it all?", quote: "…it takes up an insane amount of freezer space…", source: "3 star review, October 2023", href: "https://thingtesting.com/brands/the-farmers-dog/reviews/106756" },
    { q: "Can I keep paying for it?", quote: "I can’t afford to keep buying it unfortunately.", source: "4 star review, April 2025", href: "https://thingtesting.com/brands/the-farmers-dog/reviews/177878" },
  ],
  read: "Read on Thingtesting, 24 December 2026.",
  fair: "All three also said their dogs loved the food. So the food isn’t the problem. These are.",
  pick: {
    title: "I’d answer the mess first.",
    body: "All three mention the price too, but an ad can’t lower it. The mess already has an answer: the brand’s newer food is dry in the bag and only needs water. So that’s the ad.",
    link: ["See what the brand says", "https://www.thefarmersdog.com/instant"],
  },
  ad: {
    src: "/work/sample-audit.webp", small: "/work/sample-audit-s.webp", w: 1400, h: 1750,
    alt: "A concept ad. Red kitchen scissors hang from a brass nail on a green wall, with a brass tag that says Retired. The headline: Dinner used to need scissors. Now it needs water.",
    concept: "Concept · Not a client",
  },
  contactLink: "See a real audit before you ask for yours.",
};
