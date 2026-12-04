# Issue 001 public reading and sharing

## What changes

- Publish the already approved Issue 001 exactly as stored, without changing its editorial text or publishing The Field discussion.
- Keep public newsletter subscriptions open in native Amazon SES mode and do not send a campaign or any further test email.
- Make the complete issue available at its permanent `/newsletter/<slug>` address to signed-out visitors in any modern browser.
- Add accessible sharing for LinkedIn, Facebook, X, WhatsApp, email and copy-link, using the canonical public issue address.
- Ensure social previews use the issue title, description and a real public ASEB Society image; unpublished items remain private and noindex.

## Verification

- Confirm the stored issue is complete and unchanged, then publish only that issue through the existing editorial rules.
- Test the issue signed out at desktop and mobile sizes, including direct opening, reload, all article links, illustration loading and sharing actions.
- Check public metadata and plain URL behaviour; run targeted and full tests, typecheck and the build.
- Report the public issue address and any remaining blocker separately from the unpublished Field discussion and unsent campaign.

## Technical notes

Use the existing content lifecycle and public-only metadata path. Do not add a public draft-preview route, expose draft content, change database security or create a migration. Sharing links will be ordinary external web links with accessible labels, plus a clipboard fallback. No new social tracking or account requirement will be introduced.
