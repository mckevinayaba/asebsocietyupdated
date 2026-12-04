import { useState } from "react";
import { ShareIcon } from "@/components/shell/Icons";
import { issueShareLinks, issueShareUrl } from "@/lib/share";

async function copyToClipboard(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  // Older browsers and non-secure contexts can still copy through a temporary selection.
  const field = document.createElement("textarea");
  field.value = text;
  field.setAttribute("readonly", "");
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.appendChild(field);
  field.select();
  const copied = document.execCommand("copy");
  field.remove();
  if (!copied) throw new Error("Copy unavailable");
}

// Public issue sharing: no sign-in, engagement count or tracking. Native device sharing covers
// other installed apps, while the named destinations remain ordinary links in every browser.
export function IssueShare({ title, slug }: { title: string; slug: string }) {
  const [status, setStatus] = useState("");
  const url = issueShareUrl(slug);
  const links = issueShareLinks(title, slug);

  const copy = async () => {
    try {
      await copyToClipboard(url);
      setStatus("Link copied. You can paste it into any app.");
    } catch {
      setStatus(`Copy this address: ${url}`);
    }
  };

  const share = async () => {
    if (!navigator.share) {
      await copy();
      return;
    }
    try {
      await navigator.share({ title, text: "The Village Brief, ASEB Society.", url });
      setStatus("");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      await copy();
    }
  };

  return (
    <section className="mt-12 border-y border-hairline py-7" aria-labelledby="share-issue-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="share-issue-title" className="font-display text-[1.5rem]">Pass this issue on.</h2>
          <p className="mt-1 text-[0.875rem] text-stone">The complete issue is free to read. No account or subscription is needed.</p>
        </div>
        <button type="button" className="btn btn-line min-h-[44px]" onClick={() => void share()}>
          <ShareIcon width={18} height={18} /> Share
        </button>
      </div>
      <nav className="mt-5 flex flex-wrap gap-x-5 gap-y-3" aria-label="Share this issue on social media">
        {links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target={link.external ? "_blank" : undefined}
            rel={link.external ? "noopener noreferrer" : undefined}
            className="tlink min-h-[44px] py-2"
            aria-label={`Share this issue on ${link.label}`}
          >
            {link.label}
          </a>
        ))}
        <button type="button" className="tlink min-h-[44px] py-2" onClick={() => void copy()}>Copy link</button>
      </nav>
      {status && <p className="mt-3 break-words text-[0.8125rem] text-stone" role="status">{status}</p>}
    </section>
  );
}
