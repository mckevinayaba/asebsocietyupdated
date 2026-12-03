// @vitest-environment node
// Amazon SNS signature, certificate and topic checks for the bounce and complaint address.
// The key and certificate below are throwaway test fixtures, not real Amazon material.
import { createSign } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EXPECTED_TOPIC_ARN, stringToSign, trustedCertUrl, trustedSubscribeUrl, verifySnsMessage, readEnvelope } from "@/lib/brief/sns-verify";

const KEY = `-----BEGIN PRIVATE KEY-----
MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC2d4EUomklpZPo
x50t3mNbUpBsohPBuJP8OphE2wux5HBZUC8AIUk8QFLdNarA9YtNwm+IYRVIw4eZ
9l4r2jh45ZFkclEZA4Z1TPGXqHbwup8CS25F5xQ4b1ZfL2uR1Agww8/OdQ1krvj0
PwNeonNVpe5mdaHJ4s0FYynUB/uL3WuA7uOeNDyzjOM1Mbwz96Ut07tRZT83UthQ
dFb5KZSWdjUMebOr6fBa9I7tRSh77WSeT/tJWLPYlPa+k/SKut5K0CJ+1wipgYVa
e5qtkOHGB9eizAudEHOJzkXwqwJXTQSXjEVWUheNBi8ImsOV7zq2946Kxy1lQwah
FqXsfCeDAgMBAAECggEADfEYoEp+jT1XDVi/NkOBRPeMiHhj2Q/w4rtZah1widGi
Efjx9mkUrvFdQ4C3wNGiKLlcC0gbt7kU8dsku+YLHZWw48NmVepyiiDsbsGVAPTJ
dIPt85Jh9aPwLgqyBez1CUDU7nn8IX7LD+KGr+LqvBcXHaYMTCAzuR8oEYbgngGW
dAigRq8EWAkQAdG4SBBvIMpI3fW2g3XlPIVinrqxjuuTsZ2eD0GvrpdTtkcz6U0g
rajkgINASqYSgu7Gx18I5UfDER+b4vKprXKXJYLnbW0mPqwo8dKh53H9vLCpUWy+
lC2VhE7ZitXZZoQz2IWiTBOr16ZyuZU7Wp0aLgIxUQKBgQDqSVGpo/YxVXxQB/g/
vZ135yHkzzNLjvFQgqzcxk3/KWbsy1r3HVY6U7j5jMbRmxWh8Afn465zjdtN83E1
/HDoKh8TJYdLXWUuNKv8kLfMXR10o7TvcF1Rp/94Y8KX6rzEmVlH6qpimITm3APF
aAhjXhQm8tgToYWE42Yk350mMQKBgQDHYLaX5piVF0oPl17aKCXrQ7Vbfk4/+dnD
MBVHocD1lUlt3wy05Rc0DwDGtJ8McUos7QgjRpg9fDg0+S7gFc0AnhBCZr94DEFS
XK2dpbpjID1m97Uz8qUwjOxEJbHxg1XxkuINP6uZkbBuXsMYArqngrVy7SrRrdyX
zv84EOqX8wKBgCugs6BPdA0Dyj5s/YGBIc2uMNWW8Apl9/HyI5aJJwUZBJ2b0Lir
sd7ysENoP63Qn1qkhBRehaHnDKubZb2T4MKa9WZvWp5iKfFMxaommNNpk46g3ZSo
6/fEvQICMb5wa+6AT+vgexIZLMaAugMMuGMopcALAMnHDkIMxnyfV3hBAoGBALml
LP/NwJ96WwSffruFjKE+n3y84+GgJIshl37md4R0aDX87Zj2g59+pMtg3YO5bUbd
wqkOD62Yn8F7kJEo24TKqPsbLwd56czl7OcQrLemCmZ5Gelv8y582XYu3zyxfPH+
QavycDcDOBPc+q29xM064PdNLISm7fMQ1AYBgl7PAoGAKJFjpPXshcEiA2bKPR62
hNxLS2oioVxvjhyqmRXmxP51wUW/4Mm043ZVkduHQsTqiE7ttVem4dZE7aR4EKVH
HXlW2MlDOr611uHY6UIVNoQCkcCWCZeVSNU6IsiZlddEp+nY6yjIh6MTgwMsgvQ0
5MJGenWhYRYCsx43FYjLIRA=
-----END PRIVATE KEY-----`;
const CERT = `-----BEGIN CERTIFICATE-----
MIIDPTCCAiWgAwIBAgIUO1u6+9uhgWS0ikLeh02/7Kp6fqcwDQYJKoZIhvcNAQEL
BQAwLTEaMBgGA1UEAwwRc25zLmFtYXpvbmF3cy5jb20xDzANBgNVBAoMBkFtYXpv
bjAgFw0yNjEyMDMxMTQ1NDdaGA8yMTI2MTEwOTExNDU0N1owLTEaMBgGA1UEAwwR
c25zLmFtYXpvbmF3cy5jb20xDzANBgNVBAoMBkFtYXpvbjCCASIwDQYJKoZIhvcN
AQEBBQADggEPADCCAQoCggEBALZ3gRSiaSWlk+jHnS3eY1tSkGyiE8G4k/w6mETb
C7HkcFlQLwAhSTxAUt01qsD1i03Cb4hhFUjDh5n2XivaOHjlkWRyURkDhnVM8Zeo
dvC6nwJLbkXnFDhvVl8va5HUCDDDz851DWSu+PQ/A16ic1Wl7mZ1ocnizQVjKdQH
+4vda4Du4540PLOM4zUxvDP3pS3Tu1FlPzdS2FB0VvkplJZ2NQx5s6vp8Fr0ju1F
KHvtZJ5P+0lYs9iU9r6T9Iq63krQIn7XCKmBhVp7mq2Q4cYH16LMC50Qc4nORfCr
AldNBJeMRVZSF40GLwiaw5XvOrb3jorHLWVDBqEWpex8J4MCAwEAAaNTMFEwHQYD
VR0OBBYEFJ+2CLHfyzShmHvzUIcagBFDIgKiMB8GA1UdIwQYMBaAFJ+2CLHfyzSh
mHvzUIcagBFDIgKiMA8GA1UdEwEB/wQFMAMBAf8wDQYJKoZIhvcNAQELBQADggEB
AG5PCUG8C3q40urb2OKulmLOXgBjbHXgcp2oZupUFpZxmHIOZT1rS8iEXF9hLLrE
M/NTvE19XLj4YV3ue3vUqvLxE01nNYYUpEfQQh4EcMBff4VGZRE4/RSmMjtQSnCB
F2gj4YgyxL4/JrcjTgaElHAmK92tYC3uAvNCzKXLz4f9YpqpjCiOIlhrCULpVxuP
NB2fxtjYIb7YdftvOjAIzR/d+pOfrMoZnwg+eeQ+5QoYa7kK9HPWG1sx3JnCKSDo
h9T25pdahZ/cIwMSB3CSsYRxCFR9uQoRpdlkBi4cSrl9HYjTGZEdQFC8E0h7+KBj
4toK1BrtBdjw7PLJuWRvYeU=
-----END CERTIFICATE-----`;
const CERT_URL = "https://sns.af-south-1.amazonaws.com/SimpleNotificationService-abc.pem";
const fetchCert = async (url: string) => { if (url !== CERT_URL) throw new Error("x"); return CERT; };

function signed(fields: Record<string, string>, version: "1" | "2" = "2") {
  const e = { MessageId: "m-1", TopicArn: EXPECTED_TOPIC_ARN, Timestamp: "2026-12-03T10:00:00.000Z", SignatureVersion: version, SigningCertURL: CERT_URL, Signature: "", ...fields };
  const s = createSign(version === "1" ? "RSA-SHA1" : "RSA-SHA256");
  s.update(stringToSign(readEnvelope(JSON.stringify({ ...e, Signature: "x" }))!)!);
  return { ...e, Signature: s.sign(KEY, "base64") };
}
const bounce = JSON.stringify({ notificationType: "Bounce", bounce: { bounceType: "Permanent", bouncedRecipients: [{ emailAddress: "gone@example.org" }] } });

describe("Amazon SNS verification", () => {
  it("accepts genuine notifications signed with version 1 or 2", async () => {
    for (const v of ["1", "2"] as const) {
      const r = await verifySnsMessage(JSON.stringify(signed({ Type: "Notification", Message: bounce }, v)), fetchCert);
      expect(r.ok, v).toBe(true);
    }
  });

  it("rejects a forged or altered notification", async () => {
    const m = signed({ Type: "Notification", Message: bounce });
    const altered = { ...m, Message: bounce.replace("gone@", "someone@") };
    expect(await verifySnsMessage(JSON.stringify(altered), fetchCert)).toEqual({ ok: false, reason: "signature" });
    expect((await verifySnsMessage(JSON.stringify({ ...m, Signature: "AAAA" }), fetchCert)).ok).toBe(false);
  });

  it("rejects another topic, unknown versions and untrusted certificate addresses", async () => {
    expect(await verifySnsMessage(JSON.stringify(signed({ Type: "Notification", Message: bounce, TopicArn: "arn:aws:sns:af-south-1:111111111111:other" })), fetchCert)).toEqual({ ok: false, reason: "topic" });
    expect((await verifySnsMessage(JSON.stringify({ ...signed({ Type: "Notification", Message: bounce }), SignatureVersion: "3" }), fetchCert)).ok).toBe(false);
    expect(trustedCertUrl("https://evil.example/sns.af-south-1.amazonaws.com.pem")).toBe(false);
    expect(trustedCertUrl("http://sns.af-south-1.amazonaws.com/x.pem")).toBe(false);
    expect(trustedCertUrl("https://sns.af-south-1.amazonaws.com.evil.example/x.pem")).toBe(false);
    expect(trustedCertUrl(CERT_URL)).toBe(true);
  });

  it("rejects an expired certificate", async () => {
    const r = await verifySnsMessage(JSON.stringify(signed({ Type: "Notification", Message: bounce })), fetchCert, Date.UTC(2200, 0, 1));
    expect(r).toEqual({ ok: false, reason: "cert-expired" });
  });

  it("confirms subscriptions only for our topic, signed token and an Amazon address", async () => {
    const url = `https://sns.af-south-1.amazonaws.com/?Action=ConfirmSubscription&TopicArn=${encodeURIComponent(EXPECTED_TOPIC_ARN)}&Token=tok`;
    const m = signed({ Type: "SubscriptionConfirmation", Message: "confirm", SubscribeURL: url, Token: "tok" });
    const r = await verifySnsMessage(JSON.stringify(m), fetchCert);
    expect(r.ok).toBe(true);
    if (r.ok) expect(trustedSubscribeUrl(r.envelope)).toBe(url);
    expect(trustedSubscribeUrl({ ...m, Token: "other" } as never)).toBeNull();
    expect(trustedSubscribeUrl({ ...m, SubscribeURL: "https://evil.example/?Action=ConfirmSubscription" } as never)).toBeNull();
    const tampered = { ...m, SubscribeURL: url.replace("sns.af-south-1", "sns.eu-west-1") };
    expect((await verifySnsMessage(JSON.stringify(tampered), fetchCert)).ok).toBe(false);
  });

  it("route checks the key, signature and topic before acting", () => {
    const route = readFileSync("src/routes/api/brief/ses-events.ts", "utf8");
    expect(route.indexOf("sameSecret")).toBeLessThan(route.indexOf("verifySnsMessage"));
    expect(route.indexOf("verifySnsMessage")).toBeLessThan(route.indexOf("village_brief_suppress"));
    expect(route).not.toMatch(/console\.\w+\([^)]*(key|request\.url|email)/);
  });
});
