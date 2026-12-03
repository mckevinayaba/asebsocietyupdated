# The Village Brief on Amazon SES: setup guide

This guide is for the Founder & Chief Executive Officer, or whoever holds the ASEB Society AWS account. It sets up the Society's own sending for The Village Brief once migration 0019 has been applied. Nothing here opens subscriptions. Only the Founder can do that, from `/editorial`, and only after every step below is complete.

Never paste an AWS key, password or secret into a chat, an email, a document or the code. Keys go into Lovable Cloud secrets only.

## 1. Verify asebsociety.org in Amazon SES

Region: Africa (Cape Town), `af-south-1`.

The identity `asebsociety.org` has been created. It verifies once these records are live in GoDaddy DNS:

- three DKIM CNAME records, each named `<token>._domainkey` and pointing to `<token>.dkim.af-south-1.amazonses.com`, using the three tokens shown in the SES console
- custom MAIL FROM on `mail.asebsociety.org`: an MX record for `mail` pointing to `feedback-smtp.af-south-1.amazonses.com` with priority 10, and a TXT record for `mail` with the value `v=spf1 include:amazonses.com ~all`
- DMARC: a TXT record for `_dmarc` with `v=DMARC1; p=none; rua=mailto:aseb@asebsociety.org`, added only if no `_dmarc` record exists already

GoDaddy adds `.asebsociety.org` to record names itself. Enter the name only, for example `mail`, not `mail.asebsociety.org`.

## 2. Production access

The account already sends Awards email from Cape Town with production access (50,000 messages a day, 14 a second), so no sandbox request is needed. If SES ever shows the account as in the sandbox for this region, request production access before the first issue.

## 3. The configuration set

In SES, create a configuration set named exactly `village-brief`. Leave open and click tracking off. The Brief does not track readers, and the Privacy Notice says so.

## 4. Bounces and complaints

1. Create two long random strings of at least 32 characters, one for `BRIEF_LINK_SECRET` and one for `BRIEF_SNS_KEY`. A password manager's generator works well.
2. In Amazon SNS (Cape Town), create a standard topic, for example `village-brief-events`.
3. Add a subscription to that topic: protocol HTTPS, endpoint `https://asebsociety.org/api/brief/ses-events?key=` followed by the `BRIEF_SNS_KEY` value. The platform confirms the subscription by itself once the secret is set and the site is published.
4. In the `village-brief` configuration set, add an event destination to that SNS topic for the event types Hard bounces and Complaints.

A permanent bounce stops all future email to that address. A complaint does the same and also counts as unsubscribing.

## 5. A user that may only send

In IAM, create a user, for example `village-brief-sender`, with no console access and only this policy. Replace `ACCOUNT_ID` with the twelve digit AWS account number.

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": "ses:SendEmail",
      "Resource": [
        "arn:aws:ses:af-south-1:ACCOUNT_ID:identity/asebsociety.org",
        "arn:aws:ses:af-south-1:ACCOUNT_ID:configuration-set/village-brief"
      ],
      "Condition": {
        "StringEquals": { "ses:FromAddress": "brief@asebsociety.org" }
      }
    }
  ]
}
```

Create an access key for this user and copy it straight into Lovable Cloud, never anywhere else.

## 6. Lovable Cloud secrets

Add four secrets:

- `AWS_SES_ACCESS_KEY_ID`
- `AWS_SES_SECRET_ACCESS_KEY`
- `BRIEF_LINK_SECRET` (at least 32 characters)
- `BRIEF_SNS_KEY` (at least 32 characters, the same value used in the SNS endpoint)

Changing `BRIEF_LINK_SECRET` later breaks every confirm and unsubscribe link already sent, so set it once.

## 7. Decisions before the first issue

These are code changes made in a reviewed pull request, never settings:

- the Society's postal address in `briefSender.postalAddress` (`src/lib/brief/email.ts`). Issues cannot be sent without it
- confirmation of the sender `brief@asebsociety.org` and the reply address `aseb@asebsociety.org`, which must be a mailbox someone reads
- approval of Privacy Notice version 1.1, after which `briefChannels.nativeNoticeApproved` is set to true and the notice is dated

The Information Officer appointment and registration come before the gate opens, as for every form that collects personal information.

## 8. The first issue

1. Write the issue and have it published through the editorial queue.
2. In `/editorial`, under The Village Brief, choose "Send a test to me" and check it on a phone and a computer, including the unsubscribe link.
3. Choose "Send to subscribers". The count of confirmed subscribers is shown before anything is sent. An issue can only ever be sent once.
4. If the page is closed or the connection drops, return and choose "Resume sending". It continues where it stopped and never emails anyone twice.

## What stays separate

Account emails (sign in, password reset) stay with Lovable's email service. Awards email on asebs.com is not changed by any of this.
