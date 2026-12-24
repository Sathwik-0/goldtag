// Pages, in menu and footer order. A page with no real entries yet is left out of menu and footer
// (HANDOFF.md, Every other page). Flip `live` once a page has content.
// `line` and `still`: the menu's one line and painting for a page (line: new wording, 2026-12-23, waiting for Athindra's yes).
export type NavItem = { label: string; href: string; live: boolean; line?: string; still?: string; at?: string; foot?: boolean };

export const mainNav: NavItem[] = [
  { label: "Work", href: "/work", live: true, line: "Every ad here answers one doubt", still: "s10_last", at: "20% 50%" },
  { label: "Creative Strategy", href: "/creative-strategy", live: true, line: "How I find the doubt and answer it", still: "s04_last", at: "78% 50%" },
  { label: "Services", href: "/services", live: true, line: "What you get, and how pricing works", still: "s13_last", at: "6% 50%" },
  { label: "About", href: "/about", live: true, line: "Who does the work", still: "about_terrace", at: "20% 50%" },
  { label: "Contact", href: "/contact", live: true, line: "Send me your brand", still: "s18", at: "8% 50%" },
  { label: "Hang a Tag", href: "/tags", live: true, line: "Your pet’s name, engraved in gold", still: "s16", at: "50% 50%", foot: false },
  { label: "Explorations", href: "/explorations", live: false },
  { label: "Field Notes", href: "/field-notes", live: false },
];

export const quietNav: NavItem[] = [
  { label: "Websites and Automation", href: "/websites-automation", live: false },
  { label: "AI Projects", href: "/ai-projects", live: false },
  { label: "GTM Engineering", href: "/gtm-engineering", live: false },
  { label: "Roofing Lead Recovery", href: "/roofing-lead-recovery", live: false },
];

export const liveMain = mainNav.filter((n) => n.live);
export const liveQuiet = quietNav.filter((n) => n.live);

// Sathwik's own profiles, exactly as he gave them on 2026-12-22 (share tracking removed from the LinkedIn link)
export const profiles = [
  { label: "LinkedIn", href: "https://www.linkedin.com/in/vadla-shiva-sathwik-athindra-484a4b3a7" },
  { label: "X", href: "https://x.com/VAthindra" },
  { label: "GitHub", href: "https://github.com/Sathwik-0" },
  { label: "Email", href: "mailto:v.shivajpt@gmail.com" },
] as const;
