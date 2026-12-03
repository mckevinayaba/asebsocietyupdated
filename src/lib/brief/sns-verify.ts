// Verifies Amazon SNS messages before the bounce and complaint address acts on them, following
// Amazon's published procedure: the signing certificate must come over HTTPS from an Amazon SNS
// host, the message must be signed by that certificate (SignatureVersion 1 or 2), and it must come
// from the Society's own topic. Uses Web Crypto only, so it works on every server runtime.

export const EXPECTED_TOPIC_ARN = "arn:aws:sns:af-south-1:565905129003:village-brief-feedback";
const SNS_HOST = /^sns\.[a-z0-9-]+\.amazonaws\.com(\.cn)?$/;

export type SnsEnvelope = {
  Type: string; MessageId: string; TopicArn: string; Message: string; Timestamp: string;
  Signature: string; SignatureVersion: string; SigningCertURL: string;
  Subject?: string; SubscribeURL?: string; Token?: string;
};

const str = (v: unknown) => (typeof v === "string" ? v : undefined);

export function readEnvelope(raw: string): SnsEnvelope | null {
  let o: Record<string, unknown>;
  try { o = JSON.parse(raw) as Record<string, unknown>; } catch { return null; }
  if (!o || typeof o !== "object") return null;
  const e = {
    Type: str(o["Type"]), MessageId: str(o["MessageId"]), TopicArn: str(o["TopicArn"]), Message: str(o["Message"]),
    Timestamp: str(o["Timestamp"]), Signature: str(o["Signature"]), SignatureVersion: str(o["SignatureVersion"]),
    SigningCertURL: str(o["SigningCertURL"] ?? o["SigningCertUrl"]), Subject: str(o["Subject"]),
    SubscribeURL: str(o["SubscribeURL"] ?? o["SubscribeUrl"]), Token: str(o["Token"]),
  };
  for (const k of ["Type", "MessageId", "TopicArn", "Message", "Timestamp", "Signature", "SignatureVersion", "SigningCertURL"] as const) {
    if (!e[k]) return null;
  }
  return e as SnsEnvelope;
}

// The exact string Amazon signs, in the documented key order.
export function stringToSign(e: SnsEnvelope): string | null {
  const keys = e.Type === "Notification"
    ? (["Message", "MessageId", ...(e.Subject !== undefined ? ["Subject"] : []), "Timestamp", "TopicArn", "Type"] as const)
    : e.Type === "SubscriptionConfirmation" || e.Type === "UnsubscribeConfirmation"
      ? (["Message", "MessageId", "SubscribeURL", "Timestamp", "Token", "TopicArn", "Type"] as const)
      : null;
  if (!keys) return null;
  let out = "";
  for (const k of keys) {
    const v = e[k as keyof SnsEnvelope];
    if (typeof v !== "string") return null;
    out += `${k}\n${v}\n`;
  }
  return out;
}

export function trustedCertUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "https:" && SNS_HOST.test(u.hostname) && !u.username && !u.password && !u.port && u.pathname.endsWith(".pem");
  } catch { return false; }
}

// Confirmation link: an Amazon SNS host over HTTPS, ConfirmSubscription for our topic and the signed token.
export function trustedSubscribeUrl(e: SnsEnvelope): string | null {
  if (!e.SubscribeURL || !e.Token) return null;
  try {
    const u = new URL(e.SubscribeURL);
    if (u.protocol !== "https:" || !SNS_HOST.test(u.hostname) || u.username || u.password || u.port) return null;
    if (u.searchParams.get("Action") !== "ConfirmSubscription") return null;
    if (u.searchParams.get("TopicArn") !== EXPECTED_TOPIC_ARN || u.searchParams.get("Token") !== e.Token) return null;
    return u.toString();
  } catch { return null; }
}

// --- Minimal DER reading: enough to find the public key and validity of an X.509 certificate.
type Tlv = { tag: number; start: number; header: number; length: number };
function tlv(b: Uint8Array, at: number): Tlv {
  if (at + 2 > b.length) throw new Error("short");
  const tag = b[at]!; let len = b[at + 1]!; let header = 2;
  if (len & 0x80) {
    const n = len & 0x7f; if (n < 1 || n > 4) throw new Error("length");
    len = 0; for (let i = 0; i < n; i++) len = len * 256 + b[at + 2 + i]!;
    header += n;
  }
  if (at + header + len > b.length) throw new Error("overrun");
  return { tag, start: at, header, length: len };
}
const children = (b: Uint8Array, t: Tlv): Tlv[] => {
  const out: Tlv[] = []; let p = t.start + t.header; const end = p + t.length;
  while (p < end) { const c = tlv(b, p); out.push(c); p = c.start + c.header + c.length; }
  return out;
};
const slice = (b: Uint8Array, t: Tlv) => b.slice(t.start, t.start + t.header + t.length);
const text = (b: Uint8Array, t: Tlv) => new TextDecoder().decode(b.slice(t.start + t.header, t.start + t.header + t.length));

function derTime(b: Uint8Array, t: Tlv): number {
  const s = text(b, t);
  const m = t.tag === 0x17 ? /^(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})Z$/.exec(s) : /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})Z$/.exec(s);
  if (!m) throw new Error("time");
  let y = Number(m[1]); if (t.tag === 0x17) y += y < 50 ? 2000 : 1900;
  return Date.UTC(y, Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5]), Number(m[6]));
}

export type CertInfo = { spki: Uint8Array; notBefore: number; notAfter: number; subject: string; issuer: string };

export function readCertificate(pem: string): CertInfo {
  const m = /-----BEGIN CERTIFICATE-----([\s\S]+?)-----END CERTIFICATE-----/.exec(pem);
  if (!m) throw new Error("pem");
  const der = Uint8Array.from(atob(m[1]!.replace(/\s+/g, "")), (c) => c.charCodeAt(0));
  const cert = tlv(der, 0);
  const tbs = children(der, cert)[0]!;
  let f = children(der, tbs);
  if (f[0]?.tag === 0xa0) f = f.slice(1); // explicit version
  const [, , issuer, validity, subject, spki] = f;
  if (!issuer || !validity || !subject || !spki) throw new Error("tbs");
  const [nb, na] = children(der, validity);
  return { spki: slice(der, spki), notBefore: derTime(der, nb!), notAfter: derTime(der, na!), subject: latin(slice(der, subject)), issuer: latin(slice(der, issuer)) };
}
const latin = (b: Uint8Array) => Array.from(b, (c) => (c >= 32 && c < 127 ? String.fromCharCode(c) : " ")).join("");

export type VerifyResult = { ok: true; envelope: SnsEnvelope } | { ok: false; reason: string };

export async function verifySnsMessage(
  raw: string,
  fetchCert: (url: string) => Promise<string>,
  now: number = Date.now(),
  expectedTopic: string = EXPECTED_TOPIC_ARN,
): Promise<VerifyResult> {
  const e = readEnvelope(raw);
  if (!e) return { ok: false, reason: "malformed" };
  if (e.TopicArn !== expectedTopic) return { ok: false, reason: "topic" };
  const hash = e.SignatureVersion === "1" ? "SHA-1" : e.SignatureVersion === "2" ? "SHA-256" : null;
  if (!hash) return { ok: false, reason: "version" };
  if (!trustedCertUrl(e.SigningCertURL)) return { ok: false, reason: "cert-url" };
  const signed = stringToSign(e);
  if (!signed) return { ok: false, reason: "type" };
  let cert: CertInfo;
  try { cert = readCertificate(await fetchCert(e.SigningCertURL)); } catch { return { ok: false, reason: "cert" }; }
  if (now < cert.notBefore || now > cert.notAfter) return { ok: false, reason: "cert-expired" };
  if (!/amazonaws\.com/.test(cert.subject) || !/Amazon/.test(cert.issuer)) return { ok: false, reason: "cert-identity" };
  let sig: Uint8Array;
  try { sig = Uint8Array.from(atob(e.Signature), (c) => c.charCodeAt(0)); } catch { return { ok: false, reason: "signature" }; }
  try {
    const key = await crypto.subtle.importKey("spki", cert.spki as Uint8Array<ArrayBuffer>, { name: "RSASSA-PKCS1-v1_5", hash }, false, ["verify"]);
    const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, sig as Uint8Array<ArrayBuffer>, new TextEncoder().encode(signed));
    return ok ? { ok: true, envelope: e } : { ok: false, reason: "signature" };
  } catch { return { ok: false, reason: "signature" }; }
}

// Certificates are cached briefly per URL so repeated notices do not refetch them.
const cache = new Map<string, { pem: string; at: number }>();
export async function fetchSnsCertificate(url: string): Promise<string> {
  const hit = cache.get(url);
  if (hit && Date.now() - hit.at < 3_600_000) return hit.pem;
  if (!trustedCertUrl(url)) throw new Error("untrusted");
  const res = await fetch(url, { signal: AbortSignal.timeout(5_000), redirect: "manual" });
  if (!res.ok) throw new Error("fetch");
  const pem = (await res.text()).slice(0, 20_000);
  if (cache.size > 20) cache.clear();
  cache.set(url, { pem, at: Date.now() });
  return pem;
}
