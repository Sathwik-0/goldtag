// The music player’s words and its song. New wording, 2026-12-24.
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
