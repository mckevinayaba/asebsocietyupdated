// @vitest-environment node
// The Village Brief sent through the Society's own Amazon SES account: request signing, signed
// links, the emails themselves, bounce and complaint notices, and where the keys may be read.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { briefChannel, briefChannels } from "@/lib/brief/brief";
import { briefSender, confirmationEmail, issueEmail, unsubscribeHeaders } from "@/lib/brief/email";
import { parseSesNotice } from "@/lib/brief/ses.server";
import { linkToken, sameSecret, signRequest, verifyLinkToken } from "@/lib/brief/sigv4";

const walk = (dir: string): string[] => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});
const source = walk("src").filter((f) => /\.(ts|tsx)$/.test(f) && !f.includes(`${join("src", "test")}`));
const read = (f: string) => readFileSync(f, "utf8");

describe("signing requests to Amazon", () => {
  it("matches Amazon's published Signature Version 4 example", async () => {
    const headers = await signRequest({
      method: "GET",
      url: "https://iam.amazonaws.com/?Action=ListUsers&Version=2010-05-08",
      headers: { "Content-Type": "application/x-www-form-urlencoded; charset=utf-8" },
      body: "",
      region: "us-east-1",
      service: "iam",
      accessKeyId: "AKIDEXAMPLE",
      secretAccessKey: "wJalrXUtnFEMI/K7MDENG+bPxRfiCYEXAMPLEKEY",
      now: new Date("2015-08-30T12:36:00Z"),
    });
    expect(headers["x-amz-date"]).toBe("20150830T123600Z");
    expect(headers["authorization"]).toBe("AWS4-HMAC-SHA256 Credential=AKIDEXAMPLE/20150830/us-east-1/iam/aws4_request, SignedHeaders=content-type;host;x-amz-date, Signature=5d672d79c15b13162d9279b0855cfba6789a8edb4c82c400e06b5924a6f2b5d7");
  });
});

describe("signed confirm and unsubscribe links", () => {
  const secret = "a-test-secret-that-is-long-enough-to-use";
  const id = "0f8fad5b-d9cb-469f-a165-70867728950e";

  it("verifies its own token and refuses a changed id, purpose, secret or token", async () => {
    const token = await linkToken(secret, "confirm", id);
    expect(await verifyLinkToken(secret, "confirm", id, token)).toBe(true);
    expect(await verifyLinkToken(secret, "unsubscribe", id, token)).toBe(false);
    expect(await verifyLinkToken(secret, "confirm", "0f8fad5b-d9cb-469f-a165-70867728950f", token)).toBe(false);
    expect(await verifyLinkToken(`${secret}x`, "confirm", id, token)).toBe(false);
    expect(await verifyLinkToken(secret, "confirm", id, `${token.slice(0, -1)}A`)).toBe(false);
    expect(await verifyLinkToken("", "confirm", id, token)).toBe(false);
    expect(await verifyLinkToken(secret, "confirm", "not-a-uuid", token)).toBe(false);
  });

  it("produces URL-safe tokens", async () => {
    expect(await linkToken(secret, "unsubscribe", id)).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("compares secrets exactly", () => {
    expect(sameSecret("abc", "abc")).toBe(true);
    expect(sameSecret("abc", "abd")).toBe(false);
    expect(sameSecret("", "")).toBe(false);
  });
});

describe("the emails", () => {
  const issue = { title: "A week in the village", summary: "What we learned.", slug: "a-week", body: "Opening paragraph.\n\n## A heading\n\n> A line worth keeping.\n\n- one\n- two\n\nClosing <b>paragraph</b>." };
  const links = { read: "https://asebsociety.org/newsletter/a-week", unsubscribe: "https://asebsociety.org/newsletter/unsubscribe?id=x&t=y" };

  it("asks for confirmation and promises nothing is sent otherwise", () => {
    const email = confirmationEmail("https://asebsociety.org/newsletter/confirm?id=x&t=y");
    expect(email.subject).toMatch(/confirm/i);
    expect(email.html).toContain("https://asebsociety.org/newsletter/confirm?id=x&amp;t=y");
    expect(email.text).toContain("https://asebsociety.org/newsletter/confirm?id=x&t=y");
    expect(email.text).toMatch(/ignore this email/);
  });

  it("uses the approved postal address and still refuses to render an issue without one", () => {
    expect(briefSender.postalAddress).toBe("18 Southway Street, Kelvin, Sandton, 2090");
    expect(issueEmail(issue, links).text).toContain("18 Southway Street, Kelvin, Sandton, 2090");
    expect(() => issueEmail(issue, links, { ...briefSender, postalAddress: null })).toThrow(/postal address/);
  });

  it("carries the reason, a one-click unsubscribe link, the notice and the address", () => {
    const email = issueEmail(issue, links, { ...briefSender, postalAddress: "1 Example Street, Johannesburg" });
    expect(email.subject).toBe(issue.title);
    expect(email.html).toContain(links.unsubscribe.replace(/&/g, "&amp;"));
    expect(email.text).toContain(`Unsubscribe: ${links.unsubscribe}`);
    expect(email.html).toContain("/newsletter/privacy");
    expect(email.html).toContain("1 Example Street, Johannesburg");
    expect(email.html).toMatch(/subscribed at asebsociety\.org and confirmed by email/);
    expect(email.html).toContain("<h2");
    expect(email.html).toContain("<blockquote");
    expect(email.html).toContain("<li");
    expect(email.html).not.toContain("<b>paragraph</b>");
  });

  it("offers one-click unsubscribe headers", () => {
    expect(unsubscribeHeaders("https://asebsociety.org/api/brief/unsubscribe?id=x&t=y")).toEqual([
      { Name: "List-Unsubscribe", Value: "<https://asebsociety.org/api/brief/unsubscribe?id=x&t=y>" },
      { Name: "List-Unsubscribe-Post", Value: "List-Unsubscribe=One-Click" },
    ]);
  });

  it("sends from the Society's own domain, with no tracking pixels or third party images", () => {
    expect(briefSender.fromAddress).toMatch(/@asebsociety\.org$/);
    const email = issueEmail(issue, links, { ...briefSender, postalAddress: "x" });
    expect(email.html).not.toMatch(/<img/i);
  });
});

describe("bounce and complaint notices from Amazon SNS", () => {
  const wrap = (message: unknown) => JSON.stringify({ Type: "Notification", Message: JSON.stringify(message) });

  it("suppresses permanent bounces only", () => {
    expect(parseSesNotice(wrap({ notificationType: "Bounce", bounce: { bounceType: "Permanent", bouncedRecipients: [{ emailAddress: " Gone@Example.org " }] } })).bounces).toEqual(["gone@example.org"]);
    expect(parseSesNotice(wrap({ notificationType: "Bounce", bounce: { bounceType: "Transient", bouncedRecipients: [{ emailAddress: "full@example.org" }] } })).bounces).toEqual([]);
  });

  it("reads complaints, from either notice format", () => {
    expect(parseSesNotice(wrap({ eventType: "Complaint", complaint: { complainedRecipients: [{ emailAddress: "no@example.org" }] } })).complaints).toEqual(["no@example.org"]);
  });

  it("confirms a subscription only from an Amazon SNS address", () => {
    expect(parseSesNotice(JSON.stringify({ Type: "SubscriptionConfirmation", SubscribeURL: "https://sns.af-south-1.amazonaws.com/?Action=ConfirmSubscription&Token=t" })).subscribeUrl).toMatch(/^https:\/\/sns\.af-south-1\.amazonaws\.com\//);
    expect(parseSesNotice(JSON.stringify({ Type: "SubscriptionConfirmation", SubscribeURL: "https://evil.example/sns.af-south-1.amazonaws.com" })).subscribeUrl).toBeNull();
    expect(parseSesNotice(JSON.stringify({ Type: "SubscriptionConfirmation", SubscribeURL: "http://sns.af-south-1.amazonaws.com/" })).subscribeUrl).toBeNull();
  });

  it("ignores anything it cannot read", () => {
    expect(parseSesNotice("not json")).toEqual({ subscribeUrl: null, bounces: [], complaints: [] });
    expect(parseSesNotice(wrap({ notificationType: "Delivery" }))).toEqual({ subscribeUrl: null, bounces: [], complaints: [] });
  });
});

describe("the Society's own form uses the approved Privacy Notice", () => {
  it("opens the native channel with version 1.1 approved and closes without that approval", () => {
    expect(briefChannels.nativeNoticeApproved).toBe(true);
    expect(briefChannel("native")).toEqual({ kind: "native" });
    expect(briefChannel("native", { ...briefChannels, nativeNoticeApproved: false })).toEqual({ kind: "closed" });
  });

  it("refuses subscriptions on the server until then", () => {
    expect(read("src/lib/brief.functions.ts")).toMatch(/providerConfigured: \(\) => ses\.sesConfigured\(\) && briefChannels\.nativeNoticeApproved/);
  });
});

describe("keeping the Amazon keys on the server", () => {
  it("reads the keys and secrets only in the server module", () => {
    for (const name of ["AWS_SES_ACCESS_KEY_ID", "AWS_SES_SECRET_ACCESS_KEY", "BRIEF_LINK_SECRET", "BRIEF_SNS_KEY"]) {
      const readers = source.filter((f) => read(f).includes(`process.env["${name}"]`) || read(f).includes(`process.env.${name}`)).map((f) => f.replace(/\\/g, "/"));
      expect(readers, name).toEqual(["src/lib/brief/ses.server.ts"]);
    }
  });

  it("imports the SES module only dynamically, and only from server code", () => {
    const importers = source.filter((f) => /["']@\/lib\/brief\/ses\.server["']/.test(read(f)) && !f.endsWith("ses.server.ts")).map((f) => f.replace(/\\/g, "/")).sort();
    expect(importers.every((f) => f === "src/lib/brief.functions.ts" || f.startsWith("src/routes/api/"))).toBe(true);
    for (const f of importers) expect(read(f), f).not.toMatch(/^import [^(]*ses\.server/m);
  });
});
