import Link from "next/link";
import Footer from "@/components/Footer";
import HairlineLayer from "@/components/HairlineLayer";
import StillPicture from "@/components/story/StillPicture";
import Todo from "@/components/Todo";
import { pages, site } from "@/content/copy";

// 404: Sathwik's dog painting (art/stills/nope.png, watermark star cleaned, original in art/stills/originals),
// full bleed, the words on the calm wall to the left. Headline approved at Stop B; the plain line is not written yet.
export default function NotFound() {
  return (
    <>
      <main className="nope">
        <HairlineLayer variant="page" label="" />
        <StillPicture
          name="nope"
          alt="A golden retriever with a brass tag on its collar sits among olive branches hung with small golden tags."
          priority
        />
        <div className="nope__copy">
          <p className="label nope__code">404</p>
          <h1 className="h-hero nope__title">{pages.notFound.headline}</h1>
          <Todo what="404 plain line" />
          <Link href="/" className="btn nope__home">{site.wordmark}</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
