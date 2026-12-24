// The pilot's starting price. Nobody but Athindra sets these two numbers. While either is empty the site keeps its
// present words. Fill both, for example from: "$500" and ads: "4", and the price line shows on Services and in the
// questions on the homepage. (Those two values are only an example of the shape, not a price.)
const pilot: { from: string; ads: string } = { from: "", ads: "" };

export const pilotLine: string | null = pilot.from && pilot.ads
  ? `Pilots start at ${pilot.from} for ${pilot.ads} ads. You get the exact price after a short call.`
  : null;
