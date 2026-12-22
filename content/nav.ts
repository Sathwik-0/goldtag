// Pages, in menu and footer order. A page with no real entries yet is left out of menu and footer
// (HANDOFF.md, Every other page). Flip `live` once a page has content.
export type NavItem = { label: string; href: string; live: boolean };

export const mainNav: NavItem[] = [
  { label: "Creative Strategy", href: "/creative-strategy", live: true },
  { label: "Work", href: "/work", live: false }, // no concept ads yet (art/work is empty)
  { label: "Services", href: "/services", live: true },
  { label: "About", href: "/about", live: true },
  { label: "Contact", href: "/contact", live: true },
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
