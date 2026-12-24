// The pet wall: its words, and the rules for a photo that the page, the server and the check page share.
// New wording, 2026-12-24, waiting for Athindra's yes.
export const NAME_MAX = 14;
/** Letters of any language, numbers, spaces and the marks names use. At least one letter. */
export const NAME = /^(?=.*\p{L})[\p{L}\p{M}\p{N} .’'-]{1,14}$/u;

/** A stroke is a run of points, x y x y, on a square of 400. */
export type Stroke = number[];
export const stickerNames = ["star", "spark", "cat", "dog", "bunny", "bone", "paw"] as const;
export type StickerName = (typeof stickerNames)[number];
/** x and y are the middle of the sticker, in hundredths of the photo; r is its lean in degrees. */
export type Sticker = { name: StickerName; x: number; y: number; r: number };
export type Photo = { id: number; name: string; drawing: string; stickers: string; line: number; seconds: number; at?: string };
export const STICKERS_MAX = 6, DRAWING_MAX = 15000;

export const readDrawing = (s: string): Stroke[] => s.split("|").map((x) => x.trim().split(/\s+/).filter(Boolean).map(Number)).filter((x) => x.length > 1);
export const writeDrawing = (d: Stroke[]) => d.map((x) => x.map((n) => Math.round(Math.max(0, Math.min(400, n)))).join(" ")).join("|");
export function goodDrawing(s: unknown): s is string {
  if (typeof s !== "string" || s.length > DRAWING_MAX || !/^[0-9 |]+$/.test(s)) return false;
  const d = readDrawing(s);
  return d.length > 0 && d.length <= 400 && d.every((x) => x.length % 2 === 0 && x.every((n) => n <= 400));
}
export const writeStickers = (l: Sticker[]) => l.map((x) => [x.name, x.x, x.y, x.r].map((v) => (typeof v === "number" ? Math.round(v) : v)).join(":")).join(";");
export const readStickers = (s: string): Sticker[] => s.split(";").filter(Boolean).slice(0, STICKERS_MAX).flatMap((one) => {
  const [name, ...n] = one.split(":"), [x, y, r] = n.map(Number);
  return stickerNames.includes(name as StickerName) && [x, y, r].every(Number.isFinite) && Math.min(x, y) >= -10 && Math.max(x, y) <= 110 && Math.abs(r) <= 40 ? [{ name: name as StickerName, x, y, r }] : [];
});

/** The three photos that are ready made. Anyone can start from one and draw on top. */
export const pets = {
  dog: "119 148 117 132 118 118 122 104 130 93 141 85 155 80 170 77 186 76 201 76 214 79 226 81 238 85 248 90 258 97 268 107 275 119 281 133 283 148 283 163 284 178 284 193 282 207 279 221 275 234 271 246 268 258 263 269 257 280 250 291 239 301 227 311 212 318 197 322 181 322 168 318 156 311 147 301 140 290 134 276 128 263 121 250 116 237 112 225 110 212 110 199 111 186 114 173 118 158|122 105 108 102 95 102 83 106 73 114 65 125 58 138 52 152 48 165 45 178 42 191 42 203 45 216 51 229 59 241 72 250 86 251 97 245 103 235 106 222 107 209 109 194 112 180 116 164 121 150|271 105 286 102 301 102 314 106 325 114 334 123 339 135 343 146 346 159 348 171 350 185 352 198 352 213 349 227 343 242 332 254 317 257 303 251 294 240 289 226 286 212 286 196 285 181 284 167 282 153|167 170 159 175 154 183 154 191 158 196 167 195 173 188 176 178 175 170 169 167|232 167 225 171 223 177 226 184 233 188 243 188 248 181 249 174 244 168 235 165|169 227 182 217 197 212 211 211 223 214 233 222 230 236 220 248 208 255 195 256 184 251 175 241 172 227|205 250 203 259 200 269 197 279 190 285 182 289 174 290 168 287 163 280 159 272|199 279 204 284 210 287 217 289 224 289 230 287 236 283 240 278 242 272 244 266|191 290 193 299 195 308 198 316 202 321 209 322 214 316 217 307 218 298 220 290|161 134 168 133 175 131 182 129|221 125 229 128 236 130 244 133",
  cat: "99 153 96 137 92 122 88 108 86 94 84 80 84 68 85 57 98 67 111 76 122 84 132 92 141 99 152 97 165 93 179 92 194 93 210 97 223 91 234 84 245 76 254 68 263 59 265 62 263 75 262 87 262 100 263 113 264 126 264 140 263 155 264 170 263 186 258 201 252 214 245 226 236 236 227 243 216 248 204 251 191 253 176 253 160 252 145 250 131 246 119 239 110 230 104 219 100 205 98 191 97 176 96 160 97 145|135 160 138 156 141 153 145 150 150 150 154 151 158 153 161 157 163 160 164 164|200 164 202 159 205 156 209 152 213 150 217 149 222 150 226 152 229 156 232 160|173 192 178 192 183 193 189 193 190 194 186 199 183 203 179 200 176 196 173 191|181 205 180 209 179 213 176 216 172 218 168 220 163 219 159 218 155 216 152 212|182 204 183 208 186 212 189 216 192 218 197 220 201 220 205 219 209 216 212 213|127 189 117 187 106 186 96 186 87 185 79 185 72 184 65 182 59 180 51 177|121 202 112 205 104 207 97 209 90 210 82 211 74 211 64 211 54 210 43 210|128 218 122 222 116 225 108 228 100 230 90 231 81 233 72 235 64 238 58 242|243 195 249 191 255 188 262 184 269 181 277 178 287 176 297 175 306 174 315 173|237 204 246 203 255 203 266 204 277 205 287 207 297 210 305 212 312 214 319 215|236 213 246 217 254 221 262 226 268 231 274 236 279 240 286 244 293 246 302 249|161 100 162 108 162 116 164 125|179 96 179 106 180 115 180 124|200 100 199 108 198 116 197 124|115 243 107 253 100 264 94 276 90 288 88 302 88 316 91 330 94 343 99 355|245 237 252 249 259 261 266 275 272 289 276 303 277 316 276 329 272 341 267 352|268 340 284 344 300 345 314 343 325 336 333 324 336 310 335 294 332 279 326 265",
  rabbit: "164 176 156 162 149 148 142 134 138 120 135 106 135 93 137 81 141 68 148 56 159 48 170 54 176 64 179 76 181 89 183 102 186 116 189 131 191 146 193 161|208 159 208 145 210 131 213 118 218 105 223 93 228 81 234 69 241 57 251 50 261 56 265 68 267 80 267 94 266 108 264 122 260 137 254 151 246 165 238 178|151 184 146 197 143 212 142 227 143 242 147 255 154 265 165 271 178 274 193 275 208 275 224 272 238 267 249 260 257 251 260 239 260 226 257 213 252 199 246 186 238 175 228 167 216 161 202 159 188 161 173 167 159 176 148 187|172 207 168 210 166 215 166 219 169 223 174 223 178 219 179 214 178 209 174 206|224 208 220 210 218 214 219 219 223 222 228 222 231 218 232 214 230 209 225 207|193 232 198 231 204 231 209 231 209 233 206 237 202 241 199 239 196 236 193 232|202 242 201 247 200 253 200 259|192 259 192 265 193 270 194 274 199 274 205 274 210 274 211 270 211 265 210 259|147 232 142 231 137 230 132 229 126 227 120 226 114 224 109 223 103 222 98 221|148 243 143 244 137 245 132 247 126 248 121 249 117 251 112 253 107 254 102 256|252 232 257 230 263 228 269 226 275 225 281 224 286 222 291 221 296 220 302 218|253 242 258 243 263 245 268 247 273 249 278 250 283 252 288 254 293 255 298 256|157 273 147 281 137 291 129 300 123 311 120 321 121 331 125 340 133 348 144 352|243 276 252 283 261 291 270 299 277 308 283 318 284 328 280 338 271 347 258 352",
} as const;
export type Pet = keyof typeof pets;

export const wall = {
  open: "Pet wall",
  title: ["Draw your pet.", "Badly is fine."],
  lead: "I’ll pin it up with the others.",
  draw: "Draw mine",
  close: "Close",
  yours: ["this one", "is yours"],
  startWith: "start with me",
  use: { dog: "Start with the dog", cat: "Start with the cat", rabbit: "Start with the rabbit" } satisfies Record<Pet, string>,
  waiting: "Waiting to be checked",
  more: "See more photos",
  photoOf: (name: string) => `Photo of ${name}`,
  hints: ["Start with the ears.", "Now the eyes.", "Now the nose.", "Whiskers? A tail?", "That’s your pet all right."],
  under: "Draw on the black part.",
  board: "Draw here",
  orStart: "Or start with one of mine",
  undo: "Undo",
  clear: "Start again",
  full: "That’s all the chalk I have.",
  next: "Next",
  finish: "Who is it?",
  finishLead: "Write the name, add stickers.",
  name: "Your pet’s name",
  sticker: { star: "Star", spark: "Hollow star", cat: "Black cat", dog: "Dog", bunny: "Rabbit", bone: "Bone", paw: "Paw print" } satisfies Record<StickerName, string>,
  addSticker: (n: string) => `Add a sticker: ${n}`,
  placed: (n: string) => `${n} sticker. Arrow keys move it, Delete takes it off.`,
  stickHint: "Drag a sticker to move it. Tap it to take it off.",
  back: "Write on the back",
  lines: ["never once sat still for this", "asleep the whole time", "did it for a treat", "looks better in real life", "the boss of the house"],
  pin: "Pin it up",
  pinning: "Pinning it up",
  redraw: "Redraw",
  keep: "I keep only the drawing, the name and the day.",
  wrong: "Please write a name with letters, up to 14.",
  error: "That didn’t go up. Please try again in a moment.",
  isUp: "is on the wall.",
  onlyYou: "Only you can see it for now. I check every photo before everyone can.",
  turn: "Tap the photo to turn it over",
  turnBack: "Tap to turn it back",
  share: "Share the picture",
  saved: "Saved to your device.",
  shareText: (name: string) => `${name}, drawn by hand and pinned on the Goldtag pet wall.`,
  toWall: "See the wall",
  drawn: (s: number) => (s < 90 ? `drawn in ${s} ${s === 1 ? "second" : "seconds"}` : `drawn in ${Math.round(s / 60)} minutes`),
} as const;

export const checkPage = {
  title: "Check the photos",
  noKey: "Open this page with your private link.",
  empty: "Nothing waiting.",
  waiting: "Waiting",
  up: "On the wall",
  yes: "Pin it up",
  no: "Leave it out",
  down: "Take it down",
  error: "That didn’t work. Please try again.",
} as const;
