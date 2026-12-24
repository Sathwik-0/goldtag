"use client";
// The small button that opens the pet wall over the page you are on (Wall.tsx listens for the click).
import { wall } from "@/content/wall";

export default function WallLink({ onClick }: { onClick?: (e: React.MouseEvent) => void }) {
  return (
    <a href="#wall" className="wall-open" onClick={onClick} aria-haspopup="dialog">
      <svg viewBox="0 0 26 28" aria-hidden="true"><g transform="rotate(-6 13 14)"><rect x="3" y="2.500" width="20" height="23.500" rx="1.300" fill="#fbf8ef" stroke="#15110b" strokeWidth="1.300" /><rect x="5.500" y="5" width="15" height="14" fill="#15110b" /><path d="M9.500 15.500V9.500L11.500 11.300H14.500L16.500 9.500V15.500Q13 18 9.500 15.500Z" fill="none" stroke="#f4ecd9" strokeWidth="1.200" strokeLinejoin="round" /></g><circle cx="13" cy="3" r="2.300" fill="#d2a544" stroke="#6e480f" strokeWidth=".7" /></svg>
      {wall.open}
    </a>
  );
}
