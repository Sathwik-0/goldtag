// Where the wall is, kept in the address after the #, so the phone's back button steps back through it:
// #wall (every photo), #wall-draw, #wall-finish and #wall-12 (one photo). Anything else: the wall is closed.
export type At = "closed" | "wall" | "draw" | "finish" | number;
const heard = new Set<() => void>();
// how many steps the wall has added to the history, kept with each step so the back button cannot upset the count
const deep = () => Number((window.history.state as { wall?: number } | null)?.wall) || 0;

export const read = (): At => {
  const m = /^#wall(?:-(draw|finish|-?\d+))?$/.exec(window.location.hash);
  return !m ? "closed" : !m[1] ? "wall" : m[1] === "draw" || m[1] === "finish" ? m[1] : Number(m[1]);
};
const tell = () => heard.forEach((f) => f());
export const listen = (f: () => void) => {
  if (!heard.size) { window.addEventListener("popstate", tell); window.addEventListener("hashchange", tell); }
  heard.add(f);
  return () => { heard.delete(f); if (!heard.size) { window.removeEventListener("popstate", tell); window.removeEventListener("hashchange", tell); } };
};
export const go = (to: Exclude<At, "closed">, instead = false) => {
  const url = `${window.location.pathname}${window.location.search}#wall${to === "wall" ? "" : `-${to}`}`;
  if (instead) window.history.replaceState({ wall: deep() }, "", url);
  else window.history.pushState({ wall: deep() + 1 }, "", url);
  tell();
};
export const close = () => {
  if (deep()) window.history.go(-deep());
  else { window.history.replaceState(null, "", window.location.pathname + window.location.search); tell(); }
};
