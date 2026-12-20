import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Pinyon_Script, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import SkipLink from "@/components/SkipLink";
import TopBar from "@/components/TopBar";
import { site } from "@/content/copy";

const serif = Source_Serif_4({
  variable: "--font-serif",
  subsets: ["latin"],
  axes: ["opsz"],
});

const sans = Geist({ variable: "--font-sans", subsets: ["latin"] });

const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"] });

const script = Pinyon_Script({
  variable: "--font-script",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000",
  ),
  title: { default: "Goldtag", template: "%s · Goldtag" },
  description: site.longLine,
  openGraph: { images: [{ url: "/og.jpg", width: 1200, height: 630 }], siteName: "Goldtag", type: "website" },
  twitter: { card: "summary_large_image" },
};

// viewport-fit=cover so the bar and panels can pad themselves clear of the notch (env safe-area insets).
// The site has one light look; the status bar matches the cream top of the inner pages and menu-less home sky.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#f4efe3",
};

// Runs before first paint: the scroll story only goes live when motion is welcome and data is not scarce.
// Without it (no JS, reduced motion, Save Data) the home page stays a calm stacked story.
// Laptops that can draw WebGL2 also get "gl": the painted canvas takes the arrival and chapter 1 (lib/story/engine.ts).
const LIVE = `try{var d=document.documentElement,m=matchMedia("(prefers-reduced-motion: reduce)").matches,s=navigator.connection&&navigator.connection.saveData;if(!m&&!s){d.classList.add("live");if(matchMedia("(min-width: 900px)").matches&&"WebGL2RenderingContext" in window)d.classList.add("gl")}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      suppressHydrationWarning
      lang="en"
      className={`${serif.variable} ${sans.variable} ${mono.variable} ${script.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: LIVE }} />
      </head>
      <body>
        <SkipLink />
        <TopBar />
        {children}
      </body>
    </html>
  );
}
