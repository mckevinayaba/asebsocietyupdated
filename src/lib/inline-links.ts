// Inline links in editorial text: [label](/path) for pages on this site, or [label](https://…).
// Anything else stays plain text. Pure, so the site and the Village Brief emails read the same way.
export type InlineSegment = { text: string; href?: string };
const linkPattern = /\[([^\]\n]{1,200})\]\((\/[A-Za-z0-9\-._~/?#=&%]*|https:\/\/[^\s)]{1,300})\)/g;

export function inlineSegments(text: string): InlineSegment[] {
  const out: InlineSegment[] = [];
  let last = 0;
  for (const m of text.matchAll(linkPattern)) {
    if (m.index > last) out.push({ text: text.slice(last, m.index) });
    out.push({ text: m[1]!, href: m[2]! });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

// A block that places a Village Illustrated piece: [[illustrated:slug]].
export function illustratedEmbed(block: string): string | null {
  const m = /^\[\[illustrated:([a-z0-9-]{1,80})\]\]$/.exec(block.trim());
  return m ? m[1]! : null;
}
