// The same page, opened by one of the nine ads: /oddbone/receipt, /oddbone/stairs and so on.
import Landing from "@/components/odd/Landing";
import { adIds, type AdId } from "@/content/oddbone";
import { oddMeta, oddView } from "../meta";

type Props = { params: Promise<{ ad: string }> };
const known = (ad: string): ad is AdId => (adIds as string[]).includes(ad);

export const metadata = oddMeta;
export const generateStaticParams = () => adIds.map((ad) => ({ ad }));
export async function generateViewport({ params }: Props) {
  const { ad } = await params;
  return oddView(known(ad) ? ad : "found");
}

export default async function OddboneFromAd({ params }: Props) {
  const { ad } = await params;
  return <Landing ad={known(ad) ? ad : "found"} />; // a mistyped link in an ad still lands on the offer
}
