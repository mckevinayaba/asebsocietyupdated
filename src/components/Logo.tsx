import { Link } from "@/lib/router";
import { asset } from "@/lib/asset";

export const logoSrc = "images/brand/aseb-society-logo.png";

// The official ASEB Society logo, always shown on its own with clear space around it.
// On ink backgrounds it sits on a light plate so every part of the artwork stays legible.
export function Logo({ tone = "light", className = "h-24 lg:h-28" }: { tone?: "light" | "dark"; className?: string }) {
  return (
    <Link to="/" className={`inline-flex ${tone === "dark" ? "rounded-md bg-ivory p-3" : ""}`} aria-label="ASEB Society, home">
      <img src={asset(logoSrc)} alt="ASEB Society. It Takes a Village." width={409} height={360} className={`${className} w-auto`} />
    </Link>
  );
}
