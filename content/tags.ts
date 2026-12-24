// Words for the tag tree (/tags) and the music player. New wording, 2026-12-24, waiting for Athindra's yes.
export const shapes = ["round", "oval", "bone", "heart"] as const;
export type Shape = (typeof shapes)[number];
export type PetTagData = { id: number; name: string; shape: Shape; at?: string };
export const NAME_MAX = 14;
/** Letters of any language, numbers, spaces and the marks names use. At least one letter. */
export const NAME = /^(?=.*\p{L})[\p{L}\p{M}\p{N} .’'-]{1,14}$/u;

export const tagsPage = {
  title: "Hang a tag for your pet.",
  search: "Type your pet’s name. I’ll engrave it on a gold tag and hang it on the tree.",
  lead: "Type their name. I’ll engrave it in gold and hang it on the tree.",
  name: "Your pet’s name",
  shape: "Shape",
  shapes: { round: "Round", oval: "Oval", bone: "Bone", heart: "Heart" } satisfies Record<Shape, string>,
  button: "Hang this tag",
  sending: "Hanging it",
  under: "I keep only the name, the shape and the day.",
  wrong: "Please use letters, up to 14.",
  error: "That didn’t hang. Please try again in a moment.",
  thanks: ["is on the tree.", "Only you can see it for now. I check every tag before everyone can."],
  again: "Hang another",
  see: "See the tree",
  tree: "On the tree",
  none: "Nobody yet. The first tag could be yours.",
  waiting: "Waiting to be checked",
  yours: "Hang yours",
  more: "See more tags",
  count: (n: number) => (n === 1 ? "1 tag" : `${n} tags`),
  invite: "Hang a pet tag",
  back: "Back to the tree",
} as const;

export const checkPage = {
  title: "Check the tags",
  noKey: "Open this page with your private link.",
  empty: "Nothing waiting.",
  waiting: "Waiting",
  up: "On the tree",
  yes: "Hang it",
  no: "Leave it out",
  down: "Take it down",
  error: "That didn’t work. Please try again.",
} as const;

// One song, a file in public/music. To change it: add the new file under a new name, then change the lines below.
export const music = {
  label: "Music",
  // public domain (CC0): anyone may use it, also on a business site
  song: { src: "/music/first-snow.mp3", title: "First Snow", by: "HoliznaCC0", page: "https://freemusicarchive.org/music/holiznacc0/winter-lofi/first-snowmp3/" },
  ring: "FIRST SNOW · GOLDTAG ·",
  play: "Play First Snow",
  pause: "Pause",
  back: "Back 10 seconds",
  ahead: "Ahead 10 seconds",
  loading: "Finding the song",
  open: "Open the player",
  close: "Fold the player away",
  failed: "It didn’t load. Press play again.",
} as const;
