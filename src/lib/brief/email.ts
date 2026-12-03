// The Village Brief's emails, rendered as HTML and plain text. Pure, so every rule can be tested:
// the confirmation email asks before anything is sent, and every issue carries the sender, the
// reason the reader receives it and a working unsubscribe link.
import { siteOrigin } from "@/lib/seo";
import { briefDescription } from "./brief";

const privacyUrl = `${siteOrigin}/newsletter/privacy`;

// Who sends the Brief and how. Settings, not secrets. The Founder confirms the reply address and
// the postal address before the first issue is sent. Until postalAddress is set, issues cannot be
// sent (confirmation emails can, because they are replies to a reader's own request).
export const briefSender = {
  fromAddress: "brief@asebsociety.org",
  fromName: "The Village Brief from ASEB Society",
  replyTo: "aseb@asebsociety.org" as string | null,
  postalAddress: "18 Southway Street, Kelvin, Sandton, 2090" as string | null,
  region: "af-south-1",
  configurationSet: "village-brief",
};

// Email clients cannot read the site's CSS variables, so the email uses the same brand colours
// written out. Keep these in step with the tokens in src/styles.css.
const palette = { ink: "#14110f", stone: "#6a645c", hairline: "#d9d3c7", signal: "#e87216", umber: "#94582b", paper: "#f6f5f2", ivory: "#fdfdfc", forest: "#0c201d", gold: "#c99b51", label: "#e8d4b0" };

const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// The same blocks the site's Prose component understands: paragraphs, "## " headings, "> " quotes
// and "- " lists.
export function bodyToHtml(body: string): string {
  const blocks = body.replace(/\r/g, "").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  const p = `margin:0 0 18px;font-size:17px;line-height:1.65;color:${palette.ink}`;
  return blocks.map((block) => {
    if (block.startsWith("## ")) return `<h2 style="margin:32px 0 14px;padding-top:14px;border-top:2px solid ${palette.gold};font-family:Georgia,serif;font-size:23px;line-height:1.3;font-weight:normal;color:${palette.forest}">${escapeHtml(block.slice(3))}</h2>`;
    if (block.startsWith("> ")) return `<blockquote style="margin:0 0 18px;padding-left:16px;border-left:2px solid ${palette.signal};font-family:Georgia,serif;font-style:italic;font-size:19px;line-height:1.5;color:${palette.ink}">${escapeHtml(block.replace(/^> ?/gm, ""))}</blockquote>`;
    if (block.split("\n").every((line) => line.startsWith("- "))) return `<ul style="margin:0 0 18px;padding-left:20px">${block.split("\n").map((line) => `<li style="margin:0 0 8px;font-size:17px;line-height:1.6;color:${palette.ink}">${escapeHtml(line.slice(2))}</li>`).join("")}</ul>`;
    return `<p style="${p}">${escapeHtml(block).replace(/\n/g, "<br>")}</p>`;
  }).join("\n");
}

export function bodyToText(body: string): string {
  return body.replace(/\r/g, "").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean)
    .map((block) => (block.startsWith("## ") ? block.slice(3).toUpperCase() : block.replace(/^> ?/gm, "")))
    .join("\n\n");
}

function frame(inner: string, footer: string, preheader: string) {
  return `<!doctype html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(briefDescription.title)}</title></head>
<body style="margin:0;padding:0;background:${palette.paper}">
<div style="display:none;max-height:0;overflow:hidden">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${palette.paper}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:${palette.ivory}">
<tr><td bgcolor="${palette.forest}" style="padding:30px 28px 22px;background:${palette.forest};font-family:Arial,Helvetica,sans-serif;border-bottom:3px solid ${palette.gold}">
<p style="margin:0;font-family:Georgia,serif;font-style:italic;font-size:26px;color:${palette.label}">${escapeHtml(briefDescription.title)}</p>
<p style="margin:6px 0 0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:${palette.gold}">ASEB Society · It Takes a Village</p>
</td></tr>
<tr><td style="padding:20px 28px 8px;font-family:Arial,Helvetica,sans-serif">${inner}</td></tr>
<tr><td style="padding:20px 28px 32px;font-family:Arial,Helvetica,sans-serif;border-top:1px solid ${palette.hairline}">${footer}</td></tr>
</table></td></tr></table></body></html>`;
}

const small = `margin:0 0 10px;font-size:13px;line-height:1.55;color:${palette.stone}`;
const button = (href: string, label: string) =>
  `<p style="margin:24px 0"><a href="${escapeHtml(href)}" style="display:inline-block;padding:14px 22px;background:${palette.forest};color:${palette.label};border-bottom:2px solid ${palette.gold};text-decoration:none;font-size:16px;font-weight:bold">${escapeHtml(label)}</a></p>`;

export type RenderedEmail = { subject: string; html: string; text: string };

// Sent once, when someone subscribes. Nothing else is sent until they confirm.
export function confirmationEmail(confirmUrl: string): RenderedEmail {
  const subject = "Please confirm your subscription to The Village Brief";
  const inner = `
<h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:28px;line-height:1.2;font-weight:normal;color:${palette.ink}">One more step.</h1>
<p style="margin:0 0 16px;font-size:17px;line-height:1.6;color:${palette.ink}">Someone, hopefully you, asked to receive The Village Brief at this address. Please confirm that you would like to receive it.</p>
${button(confirmUrl, "Confirm my subscription")}
<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${palette.stone}">If you did not ask for this, ignore this email. You will not hear from us again, and your address will not be used.</p>`;
  const footer = `<p style="${small}">This link works for seven days.</p><p style="${small}">${escapeHtml(briefDescription.signature)}</p>`;
  const text = `One more step.

Someone, hopefully you, asked to receive The Village Brief at this address. Please confirm that you would like to receive it:

${confirmUrl}

If you did not ask for this, ignore this email. You will not hear from us again, and your address will not be used. This link works for seven days.

${briefDescription.signature}
ASEB Society`;
  return { subject, html: frame(inner, footer, "Confirm your subscription to The Village Brief."), text };
}

export type IssueContent = { title: string; summary: string; body: string; slug: string };

// One issue of the Brief. Refuses to render without a postal address, so an issue can never go out
// without it.
export function issueEmail(issue: IssueContent, links: { read: string; unsubscribe: string }, sender: typeof briefSender = briefSender): RenderedEmail {
  if (!sender.postalAddress) throw new Error("Set the postal address in briefSender before sending an issue.");
  const subject = issue.title;
  const inner = `
<h1 style="margin:8px 0 16px;font-family:Georgia,serif;font-size:32px;line-height:1.15;font-weight:normal;color:${palette.forest}">${escapeHtml(issue.title)}</h1>
${issue.summary ? `<p style="margin:0 0 26px;padding-left:14px;border-left:2px solid ${palette.gold};font-family:Georgia,serif;font-style:italic;font-size:19px;line-height:1.55;color:${palette.stone}">${escapeHtml(issue.summary)}</p>` : ""}
${bodyToHtml(issue.body)}
${button(links.read, "Read it on asebsociety.org")}
<p style="margin:0;font-family:Georgia,serif;font-style:italic;font-size:20px;color:${palette.umber}">${escapeHtml(briefDescription.signature)}</p>`;
  const footer = `
<p style="${small}">You receive The Village Brief because you subscribed at asebsociety.org and confirmed by email. It is separate from ASEB Society membership and accounts.</p>
<p style="${small}"><a href="${escapeHtml(links.unsubscribe)}" style="color:${palette.ink}">Unsubscribe</a> with one click, at any time. <a href="${privacyUrl}" style="color:${palette.ink}">Privacy Notice</a></p>
<p style="${small}">ASEB Society · ${escapeHtml(sender.postalAddress)}</p>`;
  const text = `${issue.title}

${issue.summary ? `${issue.summary}\n\n` : ""}${bodyToText(issue.body)}

Read it on asebsociety.org: ${links.read}

${briefDescription.signature}

You receive The Village Brief because you subscribed at asebsociety.org and confirmed by email. It is separate from ASEB Society membership and accounts.
Unsubscribe: ${links.unsubscribe}
Privacy Notice: ${privacyUrl}
ASEB Society, ${sender.postalAddress}`;
  return { subject, html: frame(inner, footer, issue.summary || issue.title), text };
}

// The headers that let Gmail, Yahoo and others offer one-click unsubscribe.
export function unsubscribeHeaders(unsubscribeUrl: string) {
  return [
    { Name: "List-Unsubscribe", Value: `<${unsubscribeUrl}>` },
    { Name: "List-Unsubscribe-Post", Value: "List-Unsubscribe=One-Click" },
  ];
}
