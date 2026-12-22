// Frames, stills and hero files are cached by browsers for a year. next.config.ts hashes their contents at build
// time, and every URL carries that hash, so a re-cut file (or a frame that was once missing) is always fetched again.
const V = process.env.NEXT_PUBLIC_ASSET_V;
export const asset = (path: string) => (V ? `${path}?v=${V}` : path);
