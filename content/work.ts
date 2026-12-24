// Every word and piece on /work. All of it is concept work: made up brands, or known brands that are not clients.
// No results, no reviews, no numbers a brand could not back up. No dashes. Curly apostrophes.
// `q` is what the buyer is thinking, `how` is what the ad does about it, `why` is the reason it was made that way.
export type Piece = { id: string; title: string; q: string; how: string; why: string; ratio: string; video?: string; bg?: string; ink?: string; brand?: string };
export type ProjectId = "oddbone" | "pet-posters" | "other-niches" | "diet-coke" | "starbucks";

const AD = "4 / 5", POSTER = "2 / 3", POST = "3 / 4";
const o = (id: string, title: string, q: string, how: string, why: string, video?: string): Piece => ({ id, title, q, how, why, ratio: AD, brand: "Oddbone", video });
const p = (id: string, brand: string, title: string, q: string, how: string, why: string, bg?: string, ink?: string): Piece => ({ id, title, q, how, why, ratio: POSTER, brand, bg, ink });
const dc = (id: string, title: string, how: string): Piece => ({ id: `dc-${id}`, title, q: "Would you know it without the name?", how, why: "One shape does the work in every place, so each new piece makes the last one easier to recognise.", ratio: AD, brand: "Diet Coke" });
const sb = (id: string, title: string, how: string): Piece => ({ id: `sb-${id}`, title, q: "Iced coffee? In December?", how, why: "Nobody has to be talked into winter. The post only has to tell iced coffee people that they’re not the only one.", ratio: POST, brand: "Starbucks" });

// the order the doubts come in, as a buyer meets them
const oddbone: Piece[] = [
  o("found", "Found", "Will he even eat it?", "A found poster for the last chew he licked once and left under the sofa. Then the offer: try a few first, and if he walks away, you don’t pay.", "Anyone who has bought the wrong chew knows that spot under the sofa. The ad admits it before asking for anything."),
  o("receipt", "The receipt", "What’s actually in it?", "The whole formula, printed like a shop receipt. Every active has its amount, and secret blends say none.", "A receipt is something you check, not something you’re sold. It turns the label into proof you can take to your vet."),
  o("how-many-chews", "How many", "How much does he need?", "Three wooden dogs on three shelves, with one, two or three chews beside them. You find your dog and you have your number.", "The answer is a picture, so nobody has to read a dosing chart to get it."),
  o("eaten-worse", "Eaten worse", "Is it worth the money?", "It puts 90¢ a day next to the $48 slipper he ate on Tuesday.", "A price means little alone. Next to something he already destroyed, it looks small, and it gets a smile."),
  o("breakfast", "Breakfast", "Will I remember to give it?", "Your dog texts you about breakfast. The chew goes in the same bowl.", "It doesn’t ask for a new habit. It hangs the chew on the one your dog already enforces.", "breakfast"),
  o("week-eight", "Week eight", "How will I know it’s working?", "It hands you a test: film him today, film him again in week eight, then you tell us.", "The brand gives up the last word. That’s easier to trust than any promise it could make."),
  o("blank-review", "Blank review", "Can I trust the reviews?", "Five empty stars and one line: we left this blank on purpose.", "A new brand has no reviews. Saying so out loud is more believable than a perfect score."),
  o("cancel", "Cancel", "Can I stop when I want?", "The cancel button is the ad. Big, red and hard to miss.", "Most brands hide it. Putting it first answers the fear before it’s even asked.", "cancel"),
  o("stairs", "The stairs", "Should I ask my vet first?", "It says yes. Ask your vet why first, then ask us what’s in the chew.", "The picture is the moment an owner notices. The line sends them to the right person before it sells anything.", "stairs"),
  o("just", "Just", "Isn’t he just getting old?", "He is. But “just” is the word that lets us off, so his leash goes straight through it. You’re holding the other end.", "It isn’t about the chew. It’s about the owner they want to be: the one who noticed, and asked."),
];

const pets: Piece[] = [
  p("sofa", "Oddbone", "The sofa", "Will I ever get my sofa back?", "A travel poster for a place that is always full. The dog is the mountain. You’re the small one with the pillow.", "Every dog owner has lost this argument. The poster takes the dog’s side."),
  p("cat-bed", "Sulk", "The bed came in this", "Will she even use the bed?", "She won’t. She’ll use the box. So the box is the ad.", "It says the thing every cat owner knows and no bed brand admits."),
  p("walk", "Oddbone", "Don’t read this out loud", "Does he know that word?", "The lead spells it out. His shadow has already heard you.", "If you have a dog, you’ve spelled this word in your own kitchen. You’re in on it at once."),
  p("grey", "Oddbone", "Grey suits him", "Is he getting old?", "He is, and he looks good in it. A grey dog in a suit, standing tall.", "Most ads for older dogs are sad. This one gives him his dignity back."),
  p("parrot", "Loudmouth", "He gets it from you", "Where did he learn that?", "He says it, and it’s your sentence. His feathers are the other things he’s picked up from you.", "The joke works like the bird does. You say it, he says it."),
  p("goldfish", "Longwater", "He remembers", "Isn’t a bowl enough?", "Goldfish can remember for months. The eye is his bowl, and he’s looking back at you.", "One fact replaces the old joke about goldfish. After that, a bowl looks small."),
];

const niches: Piece[] = [
  p("cafe", "Small Talk, a café", "Go on. I’m listening.", "Can I stay a while?", "The cup handle is an ear. The café is telling you to take your time.", "It sells the hour, not the coffee. People choose a café for the hour.", "#ffd21a", "#15120e"),
  p("mattress", "Long Night, mattresses", "You charge it every night", "Why am I still tired?", "Your phone is tucked into bed with its charger. Then: your turn.", "Nobody needs a lecture about sleep. They need to see who gets the better bed.", "#4d22a3", "#f4efe3"),
  p("plants", "Leggy, a plant shop", "She’s leaving you for the window", "Why is my plant leaning?", "The plant climbs out through the headline toward the light. The small line tells you the fix.", "It’s funny, and it’s useful. Useful is what makes you keep it on the fridge.", "#0f2c1b", "#b9e334"),
  p("books", "Page Forty, a bookshop", "Go away for the weekend", "Where can I go this weekend?", "A stamp from a place that costs one book. The tent is the book.", "It answers a travel question with a chair. Same escape, no luggage.", "#f26a43", "#12284c"),
  p("running", "Left Right, a run club", "The hard part is the door", "What if I don’t feel like running?", "The finish line is your own front door. Ten minutes counts.", "Most running ads show the last mile. The one people get stuck on is the first step.", "#190c06", "#ff9347"),
  p("hot-sauce", "Bad Idea, hot sauce", "This will not help", "How hot is it, really?", "A fire extinguisher full of hot sauce, with instructions. Step three is find milk.", "A warning is the best promise a hot sauce can make.", "#e8210c", "#ffffff"),
  p("flour", "Soft Spot, flour", "Not dead. Bread.", "Are these bananas too far gone?", "The whole recipe is written on the banana you were about to throw away.", "It catches you at the bin, with the answer in your hand.", "#f48bc9", "#35130f"),
  p("sunscreen", "Short Shadow, sunscreen", "The sun wrote this", "Do I need sunscreen right now?", "Look at your shadow. If it’s shorter than you, the sun is strong. Cover up.", "The test is free and already at your feet. The brand is named after it, so you remember both.", "#efca90", "#232f8f"),
];

const dietCoke: Piece[] = [
  dc("logo", "The logo", "The o in coke becomes the ring pull. That’s the whole idea."),
  dc("can", "The can", "The same o, printed large, right under the real one."),
  dc("ice-box", "The ice box", "A chest full of silver cans. Only one ring is red."),
  dc("box-stack", "The shop floor", "Plain boxes. Stack them and the o appears."),
  dc("cup", "The cup", "A paper cup has no ring pull, so the lid gets one."),
  dc("billboard", "The billboard", "Open for a minute. The sunset fits in the hole."),
  dc("vending-machine", "The machine", "The window is the o. You buy a can through the logo."),
  dc("neon-sign", "The sign", "Every shop has an open sign. This one opens."),
  dc("fridge", "The fridge", "The handle is the ring. You pull it to get one."),
  dc("keyring", "The keyring", "It always was a ring."),
  dc("bag", "The bag", "The hole is the handle."),
  dc("pool-float", "The float", "The biggest one, for the longest minute off."),
];

const starbucks: Piece[] = [
  sb("globe", "do not shake.", "The cold foam is the snow. The store is inside the lid."),
  sb("hero", "still iced.", "One cup in a field of snow. The straw is the i."),
  sb("thermo", "what to order", "A thermometer with one answer at every temperature."),
  sb("sinks", "hot coffee sinks.", "The hot cup melts its way down. The iced one stands there."),
  sb("macro", "first frost.", "The frost is on the cup, not the window."),
  sb("seal", "No words", "A fresh field of snow, stamped. It needs no line."),
  sb("calendar", "no days off.", "December as an ice tray, one coffee cube for each day."),
  sb("drip", "winter drip.", "The cup gets the puffer jacket. You go without."),
  sb("note", "yes, iced. i asked twice.", "The note on the cup has heard the question before."),
];

export type Project = { id: ProjectId; n: string; name: string; doubt: string; intro: string; note: string; pieces: Piece[]; cover: string };
export const projects: Project[] = [
  { id: "oddbone", n: "I", name: "Oddbone", doubt: "Ten doubts. Ten answers.", intro: "A made up brand of hip and joint chews for dogs. I built it to show the whole job: find what stops people, answer each doubt with its own ad, then send every ad to a page that picks up the same doubt.", note: "Concept. Made up brand.", pieces: oddbone, cover: "found" },
  { id: "pet-posters", n: "II", name: "Pet posters", doubt: "Things pet people already know.", intro: "Six posters for four made up pet brands. Each one starts with something you only know if you live with an animal.", note: "Concepts. Made up brands.", pieces: pets, cover: "cat-bed" },
  { id: "other-niches", n: "III", name: "Other niches", doubt: "It works past pets, too.", intro: "Eight made up brands, eight different styles. The question comes first, then the poster answers it.", note: "Concepts. Made up brands.", pieces: niches, cover: "flour" },
  { id: "diet-coke", n: "IV", name: "Diet Coke", doubt: "Would you know it without the name?", intro: "One idea for a brand everyone knows. The o becomes the ring pull, and then it goes everywhere.", note: "Concept. Not a client, and not connected to The Coca-Cola Company.", pieces: dietCoke, cover: "dc-can" },
  { id: "starbucks", n: "V", name: "Starbucks", doubt: "Iced coffee? In December?", intro: "Yes. Nine posts for the people who order it iced when it snows, and one more that moves.", note: "Concept. Not a client, and not connected to Starbucks.", pieces: starbucks, cover: "sb-globe" },
];
export const allPieces = projects.flatMap((x) => x.pieces);

export const workPage = {
  title: "Work",
  headline: "Every ad here answers one doubt.",
  line: "These are concepts I made to show how I work. None of these brands are clients.",
  description: "Concept ads, posters and videos by Athindra. Each one starts with a doubt a buyer has, then answers it.",
  index: "Jump to a project",
  tag: "CONCEPT · NOT A CLIENT",
  compare: {
    q: "Is this too good to be true?",
    title: "Same brand. Same chew. One doubt.",
    second: {
      open: "Try the one second test",
      ready: "You get one second for each ad.", why: "In a feed, an ad gets about that long. Look, then tell yourself what it said.",
      first: "Show the first ad", after: "What did it say?", next: "Show the second ad",
      last: "And that one?", point: "The one you can still repeat is the one that works.", both: "See both ads", again: "Try again",
    },
    weak: { name: "Weak", alt: "The weak ad: a pale blue tub, a 20% off badge, four feature icons, a shop now button and the line Advanced Hip and Joint Support For Dogs.", notes: [["Ten things to read.", "A thumb gives an ad about a second, so none of them land."], ["Words anyone can say.", "Swap in a rival’s logo and nothing changes."], ["The discount shouts first.", "It says cheap before it says why."], ["It answers no doubt.", "You leave with the same question you came with."]] },
    strong: { name: "Strong", alt: "The strong ad: one large tub on green whose label reads Won’t make him a puppy again.", notes: [["Two lines to read, in order.", "The tub is the ad, so the eye knows where to go first."], ["A line rivals won’t say.", "Admitting a limit makes the next line easier to believe."], ["A reason before a price.", "If a discount is needed, it can wait for the page."], ["It answers a real doubt.", "The tub tells you what it can’t do."]] },
  },
  doubts: { label: "What they’re thinking", open: "Open the ad" },
  moving: { title: "Three of them move.", line: "The same ads as eight second videos. They play without sound, because that’s how most feeds start.", play: "Play", pause: "Pause" },
  landing: { title: "Then the site picks up the same doubt.", body: "Pick an ad. It opens a site made to match, and that site answers its doubt first. Ten ads, ten sites, one made up brand.", pick: "Pick an ad", button: "Open this site" },
  shake: { title: "Go on. Shake it.", line: "The whole post, in thirteen seconds." },
  lens: { how: "What the ad does", why: "Why I made it this way", prev: "Previous", next: "Next", close: "Close", page: "See the page it opens", of: "of", label: "One piece, large" },
  blank: { title: "What doubt is stopping your buyers?", line: "This one’s blank. It’s for your brand.", under: "Free. Within a week. No call.",
    placeholder: "Write it the way they’d say it.", tries: "Or start with one of these", examples: ["Is it worth the money?", "Will it really work?", "Why should I trust you?"],
    underFull: "I’ll start with this one. Free. Within a week. No call." },
  places: "Twelve places. One o.",
  one: { all: "See all the work", next: "Next project" },
  home: ["receipt", "cat-bed", "blank-review"],
} as const;
