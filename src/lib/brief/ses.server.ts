// Sending The Village Brief through the Society's own Amazon SES account (Africa, Cape Town).
// Server only (".server.ts"): the keys are read from the server environment and never reach a
// browser. Only the recipient's address and the email itself are sent to Amazon, never account,
// profile or membership data.
//
// Secrets (set by the project owner in Lovable Cloud, never shared in chat):
//   AWS_SES_ACCESS_KEY_ID       keys of an AWS user that may only send email
//   AWS_SES_SECRET_ACCESS_KEY
//   BRIEF_LINK_SECRET           a long random string that signs confirm and unsubscribe links
//   BRIEF_SNS_KEY               a long random string added to the bounce and complaint address
import { briefSender } from "./email";
import { signRequest } from "./sigv4";

export function sesConfigured(): boolean {
  return /^[A-Z0-9]{16,128}$/.test(process.env["AWS_SES_ACCESS_KEY_ID"] ?? "")
    && (process.env["AWS_SES_SECRET_ACCESS_KEY"] ?? "").length >= 20
    && (process.env["BRIEF_LINK_SECRET"] ?? "").length >= 32;
}

export const linkSecret = () => process.env["BRIEF_LINK_SECRET"] ?? "";
export const snsKey = () => process.env["BRIEF_SNS_KEY"] ?? "";

export type SendResult = { ok: true; messageId: string | null } | { ok: false; retry: boolean };

export async function sendEmail(message: { to: string; subject: string; html: string; text: string; headers?: { Name: string; Value: string }[] }): Promise<SendResult> {
  const accessKeyId = process.env["AWS_SES_ACCESS_KEY_ID"];
  const secretAccessKey = process.env["AWS_SES_SECRET_ACCESS_KEY"];
  if (!accessKeyId || !secretAccessKey || !sesConfigured()) return { ok: false, retry: false };
  const url = `https://email.${briefSender.region}.amazonaws.com/v2/email/outbound-emails`;
  const body = JSON.stringify({
    FromEmailAddress: `"${briefSender.fromName}" <${briefSender.fromAddress}>`,
    Destination: { ToAddresses: [message.to] },
    ...(briefSender.replyTo ? { ReplyToAddresses: [briefSender.replyTo] } : {}),
    ConfigurationSetName: briefSender.configurationSet,
    Content: {
      Simple: {
        Subject: { Data: message.subject, Charset: "UTF-8" },
        Body: { Text: { Data: message.text, Charset: "UTF-8" }, Html: { Data: message.html, Charset: "UTF-8" } },
        ...(message.headers?.length ? { Headers: message.headers } : {}),
      },
    },
  });
  try {
    const headers = await signRequest({ method: "POST", url, headers: { "content-type": "application/json" }, body, region: briefSender.region, service: "ses", accessKeyId, secretAccessKey, now: new Date() });
    const { host: _host, ...sendHeaders } = headers;
    const response = await fetch(url, { method: "POST", headers: sendHeaders, body, signal: AbortSignal.timeout(10_000), redirect: "manual" });
    if (response.ok) {
      const json = (await response.json().catch(() => ({}))) as { MessageId?: unknown };
      return { ok: true, messageId: typeof json.MessageId === "string" ? json.MessageId.slice(0, 200) : null };
    }
    console.error(`[brief] SES send refused: HTTP ${response.status}`);
    // Throttling and Amazon's own errors are worth retrying later. Anything else is not.
    return { ok: false, retry: response.status === 429 || response.status >= 500 };
  } catch (error) {
    console.error(`[brief] SES send error: ${error instanceof Error ? error.name : "unknown"}`);
    return { ok: false, retry: true };
  }
}

// Amazon SNS posts bounce and complaint notices here. Returns the addresses to suppress.
export function parseSesNotice(raw: string): { subscribeUrl: string | null; bounces: string[]; complaints: string[] } {
  const none = { subscribeUrl: null, bounces: [] as string[], complaints: [] as string[] };
  let envelope: { Type?: unknown; SubscribeURL?: unknown; Message?: unknown };
  try { envelope = JSON.parse(raw) as typeof envelope; } catch { return none; }
  if (envelope.Type === "SubscriptionConfirmation" && typeof envelope.SubscribeURL === "string") {
    try {
      const url = new URL(envelope.SubscribeURL);
      if (url.protocol === "https:" && /^sns\.[a-z0-9-]+\.amazonaws\.com$/.test(url.hostname)) return { ...none, subscribeUrl: url.toString() };
    } catch { /* not a URL */ }
    return none;
  }
  if (envelope.Type !== "Notification" || typeof envelope.Message !== "string") return none;
  let notice: { notificationType?: unknown; eventType?: unknown; bounce?: { bounceType?: unknown; bouncedRecipients?: { emailAddress?: unknown }[] }; complaint?: { complainedRecipients?: { emailAddress?: unknown }[] } };
  try { notice = JSON.parse(envelope.Message) as typeof notice; } catch { return none; }
  const kind = notice.notificationType ?? notice.eventType;
  const addresses = (list: { emailAddress?: unknown }[] | undefined) =>
    (list ?? []).map((r) => (typeof r.emailAddress === "string" ? r.emailAddress.toLowerCase().trim() : "")).filter((a) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a)).slice(0, 100);
  // Only permanent bounces stop delivery. A full mailbox or a passing failure does not.
  if (kind === "Bounce" && notice.bounce?.bounceType === "Permanent") return { ...none, bounces: addresses(notice.bounce.bouncedRecipients) };
  if (kind === "Complaint") return { ...none, complaints: addresses(notice.complaint?.complainedRecipients) };
  return none;
}
