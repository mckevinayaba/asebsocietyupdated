import { Link } from "@/lib/router";
import { asset } from "@/lib/asset";

export const logoSrc = "images/brand/aseb-society-logo.png";
export const logoOnDarkSrc = "images/brand/aseb-society-logo-on-dark.png";

// The official ASEB Society logo, always shown on its own with clear space around it.
// On ink backgrounds the reverse artwork sets the wordmark and tagline in ivory so they stay legible.
export function Logo({ tone = "light", className = "h-44 lg:h-52" }: { tone?: "light" | "dark"; className?: string }) {
  return (
    <Link to="/" className="inline-flex" aria-label="ASEB Society, home">
      <img src={asset(tone === "dark" ? logoOnDarkSrc : logoSrc)} alt="ASEB Society. It Takes a Village." width={720} height={632} className={`${className} w-auto`} />
    </Link>
  );
}
