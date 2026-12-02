// The Society's public policies: Privacy Notice, Terms of Use, Contributor Terms and the
// Editorial and Moderation Policy. Browser safe, no React.
//
// A policy is in force only when `approvedOn` holds the date the Founder & Chief Executive
// Officer approved it. Until then its page carries a "draft for review" banner, is kept out of
// search engines and the sitemap, and is not linked from the footer or any form. A policy cannot
// be approved while it still lists open items (src/test/legal-policies.test.ts enforces this).
// Every statement of fact about the platform was checked against the code on 2 December 2026.
// Change the version and `updated` date whenever the wording changes.

export type PolicySlug = "privacy" | "terms" | "contributor-terms" | "editorial-policy";
export type PolicySection = { title: string; body: string[]; list?: string[] };
export type Policy = {
  slug: PolicySlug;
  path: `/${PolicySlug}`;
  title: string;
  description: string;
  version: string;
  updated: string;
  approvedOn: string | null;
  openItems: string[];
  sections: PolicySection[];
};

export const policyContact = "aseb@asebsociety.org";

// The approval register. Set a policy's date (for example "2026-12-05") only after its open items
// are resolved and the Founder has approved the final wording. The sitemap generator reads this
// block, so keep one policy per line.
export const policyApprovals: Record<PolicySlug, string | null> = {
  "privacy": null,
  "terms": null,
  "contributor-terms": null,
  "editorial-policy": null,
};

const privacy: Policy = {
  slug: "privacy",
  path: "/privacy",
  title: "Privacy Notice",
  description: "How ASEB Society collects, uses, shares and protects personal information on asebsociety.org, and how to exercise your rights.",
  version: "1.0",
  updated: "2 December 2026",
  approvedOn: policyApprovals["privacy"],
  openItems: [
    "Appoint the Information Officer and register them with the Information Regulator.",
    "Confirm the Society's registered legal name and registration number, if they are to be published.",
    "Confirm the region where Lovable Cloud stores the platform's data, and the basis for transfers outside South Africa under section 72 of POPIA.",
    "Confirm OpenAI's data use and retention terms for the Moderation API before automated publishing is switched on.",
    "Approve the retention periods below and assign someone to delete records when they expire. Nothing deletes them automatically today.",
    "Confirm that the platform is intended for adults aged 18 and over.",
    "Legal review by a qualified South African practitioner.",
  ],
  sections: [
    { title: "Who we are", body: [
      "This notice explains how Africa Startup Ecosystem Builders Society (ASEB Society) handles personal information on asebsociety.org. ASEB Society is based in Johannesburg, South Africa, and decides why and how this information is used. We wrote this notice with the Protection of Personal Information Act 4 of 2013 (POPIA) in mind.",
      `Questions and requests about your personal information go to our Information Officer at ${policyContact}.`,
      "The Village Brief newsletter has its own privacy notice, because it is run separately from accounts and membership.",
    ] },
    { title: "What we collect and why", body: ["We collect only what each part of the platform needs, and only what you give us or what the platform records when you use it."], list: [
      "When you create an account: your email address, the name you give, and your password. Our authentication provider stores the password only as a secure hash, so nobody at the Society can read it. We use this to let you sign in and to keep your account secure.",
      "When you complete your profile: your name, headline, country, organisation, biography, countries of operation, expertise, links and visibility choice. Every profile starts private and becomes visible only when you choose.",
      "When you apply for membership: your name, email address, phone number, country, city, organisation, job title, LinkedIn profile, countries of operation, a description of your work, your focus areas and your commitment to the Code of Practice. The Secretariat uses this to review your application.",
      "When you send an enquiry, nomination, editorial pitch, programme interest or Field Registry submission: the details you enter, so that we can respond and review what you sent.",
      "When you contribute to The Field, ASEB Voices, the Playbook, Ask the Village or State of the Field: your contribution, any images you upload, your publishing and editing permissions, and the record of how it was reviewed.",
      "When you use community features: what you save, follow, react to, block or report, your Circle preferences and the notifications we send you, so that the platform remembers your choices.",
    ] },
    { title: "What we do not do", body: [
      "We do not use advertising trackers or third party analytics on the platform. We do not sell personal information, and we do not offer sign in through social media accounts. Your browser keeps a few things on your own device so the site works: your sign in session, anything you save without an account, unfinished drafts of contributions, whether you closed The Village Brief invitation, and, for the length of your visit, the details you entered on the membership form so that you do not have to type them again when you create an account. None of this is used to follow you around the web, and clearing your browser's storage removes it.",
    ] },
    { title: "Why we are allowed to use it", body: [
      "We use your information to provide what you asked for, such as an account, a membership review or a reply to your enquiry. We also use it where we have a legitimate interest in running a safe and trustworthy platform, for example checking contributions and protecting accounts. Publishing your contribution rests on the permissions you give when you submit it, and you can withdraw them. Where the law requires us to keep or disclose information, we do so.",
    ] },
    { title: "Automated checks on community contributions", body: [
      "When the Society switches on automated publishing, updates, articles, questions, answers and opportunities are checked automatically before they appear. Stories, Playbook contributions and research always go to an editor instead.",
      "The check uses the Society's own rules, which look for unsafe links, requests for payment, impersonation, sensitive numbers and spam. It also uses the OpenAI Moderation API, provided by OpenAI, L.L.C. in the United States, which classifies text and images for categories such as harassment, hate, threats and sexual content.",
      "Only the contribution itself is sent to OpenAI: its title, text, opportunity details and any photographs, which are shared through a link that expires after two minutes. Your name, email address, profile, membership records and account details are never sent.",
      "Each check ends in one of three outcomes: published, not published with a reason, or sent to a moderator. An automated outcome is not a finding about you. You can edit and try again, or ask a person to review the decision. We keep a record of each check (the outcome, the categories and rules involved, the scores, the model used and the time) for 24 months, for accountability and appeals.",
    ] },
    { title: "Who can see it", body: [
      "Membership applications, enquiries, nominations, pitches and Registry submissions are visible only to authorised Secretariat reviewers and administrators. This is enforced in the database itself, not only in the interface.",
      "Your profile is visible at the level you choose. Published contributions show the name you chose to display, and the account behind a contribution is never exposed through any public part of the platform.",
    ] },
    { title: "Service providers and where your information is kept", body: ["We use a small number of providers to run the platform. Each processes information only to provide its service to us."], list: [
      "Lovable Cloud hosts the platform and its database, which runs on Supabase.",
      "Lovable's email service sends account emails, such as confirmations and password resets, from notify.asebsociety.org.",
      "OpenAI checks community contributions, but only while automated publishing is switched on.",
      "beehiiv sends The Village Brief, as its own notice explains.",
    ] },
    { title: "Transfers outside South Africa", body: [
      "Some of these providers store or process information outside South Africa, including in the United States. We transfer personal information across borders only where POPIA allows it, for example where the recipient is bound by protections that are substantially similar to POPIA.",
    ] },
    { title: "How long we keep it", body: ["We keep personal information only for as long as we need it for the purpose it was collected."], list: [
      "Accounts and profiles: until you ask us to close your account.",
      "Membership applications that do not succeed: 24 months.",
      "Enquiries, nominations, pitches and Registry submissions: 36 months.",
      "Published contributions: until you withdraw them.",
      "Records of automated checks: 24 months.",
    ] },
    { title: "Your rights", body: [
      `You may ask us to tell you what personal information we hold about you, to correct it, or to delete it. You may object to how we use it and withdraw any consent you have given. You can withdraw your own contributions at any time from your account. To close your account or make any other request, write to ${policyContact}. We may ask you to confirm your identity first.`,
      "If you are not satisfied with our answer, you may complain to the Information Regulator of South Africa at inforeg.org.za.",
    ] },
    { title: "Security", body: [
      "Access to personal information is controlled by row level security in the database. Secretariat and editorial roles are held only by verified accounts and are granted by the database owner, and Secretariat exports and review decisions are recorded in an audit log. No system is perfectly secure. If a breach affects your information, we will tell you and the Information Regulator as POPIA requires.",
    ] },
    { title: "Children", body: [
      "The platform is meant for adults working in entrepreneurial ecosystems. We do not knowingly collect personal information from anyone under 18.",
    ] },
    { title: "Changes to this notice", body: [
      "When we change this notice in a way that matters, we will publish the new version on this page with its date.",
    ] },
  ],
};

const terms: Policy = {
  slug: "terms",
  path: "/terms",
  title: "Terms of Use",
  description: "The conditions for using asebsociety.org and holding an ASEB Society account.",
  version: "1.0",
  updated: "2 December 2026",
  approvedOn: policyApprovals["terms"],
  openItems: [
    "Confirm the Society's legal entity and registration number.",
    "Legal review of the liability clause against the Consumer Protection Act 68 of 2008.",
    "Confirm that South African law governs these terms.",
  ],
  sections: [
    { title: "Who these terms are with", body: [
      "These terms are an agreement between you and Africa Startup Ecosystem Builders Society (ASEB Society), Johannesburg, South Africa. By using asebsociety.org or creating an account, you accept them.",
    ] },
    { title: "Your account", body: [
      `Give accurate information, keep your password private, and tell us at ${policyContact} if you think someone else has used your account. An account is not membership. Membership is granted only after the Secretariat reviews an application.`,
    ] },
    { title: "Acceptable use", body: ["You agree to follow the Community Guidelines. You must not:"], list: [
      "misrepresent yourself, another person or an institution",
      "post content that is unlawful, defamatory, harassing or discriminatory",
      "collect other people's personal information from the platform",
      "try to break, probe or get around the platform's security",
    ] },
    { title: "Standing and recognition", body: [
      "Nominations, recognitions, Field Registry records, registered accounts, approved members, Country Partners and Ambassadors are different things. Holding one does not confer another, and you must not claim a status the Society has not granted you.",
    ] },
    { title: "Your contributions", body: [
      "What you contribute is governed by the Contributor Terms. You keep ownership of your work.",
    ] },
    { title: "Our content", body: [
      "The text, photography and design on the platform belong to ASEB Society or are used with permission. Photographs are credited \"Photo: ASEB Society\". You may share links and short quotations with attribution.",
    ] },
    { title: "Availability and accuracy", body: [
      "We work to keep the platform available and accurate, but we cannot promise it will always be uninterrupted or free of errors. What the platform says about a programme describes its current status and is not a promise of future services. The Progress page sets out what is operational and what is still in development.",
    ] },
    { title: "Pausing or closing accounts", body: [
      "If an account breaks these terms, we may warn the holder, pause their publishing, or suspend or close the account, giving notice where it is reasonable to do so. The Editorial and Moderation Policy explains how these decisions are made and how to ask for a review.",
    ] },
    { title: "Liability", body: [
      "Nothing in these terms limits any right you have under the Consumer Protection Act 68 of 2008 or any other law that cannot be excluded. Within those limits, ASEB Society is not responsible for indirect loss arising from your use of the platform, or for content that other users publish.",
    ] },
    { title: "Governing law", body: ["These terms are governed by the law of the Republic of South Africa."] },
    { title: "Changes to these terms", body: [
      "When we change these terms in a way that matters, we will publish the new version on this page with the date it takes effect.",
    ] },
  ],
};

const contributorTerms: Policy = {
  slug: "contributor-terms",
  path: "/contributor-terms",
  title: "Contributor Terms",
  description: "Ownership, permissions and withdrawal for what you contribute to The Field, ASEB Voices, the Playbook, Ask the Village and State of the Field.",
  version: "1.0",
  updated: "2 December 2026",
  approvedOn: policyApprovals["contributor-terms"],
  openItems: [
    "Confirm the response time for withdrawal requests made by email.",
    "Legal review of the licence wording.",
  ],
  sections: [
    { title: "You keep ownership", body: [
      "You keep the copyright in everything you contribute to The Field, ASEB Voices, the Playbook, Ask the Village and State of the Field.",
    ] },
    { title: "Permission to publish", body: [
      "When you give permission to publish, you grant ASEB Society a non exclusive, royalty free licence to publish, display and archive your contribution on the platform, and to refer to it in the Society's own communications, credited to the name you chose. You can still publish your work anywhere else.",
    ] },
    { title: "Permission to edit", body: [
      "Editing is a separate permission. Without it, we publish your words as you submitted them or we decline them. With it, editors may make light changes for clarity, length and accuracy, and they will not change your meaning.",
    ] },
    { title: "What you confirm when you contribute", body: [], list: [
      "The contribution is your own work, or you have the right to share it.",
      "You have the consent of anyone who can be identified in it, including in photographs.",
      "It does not disclose confidential information.",
    ] },
    { title: "Review", body: [
      "Stories, Playbook contributions and research are always reviewed by an editor before they appear. Other community contributions are reviewed by a moderator, or checked automatically when the Society switches automated publishing on, as the Editorial and Moderation Policy explains. We may decline any contribution, and your account will show you the decision and the reason.",
    ] },
    { title: "Withdrawing a contribution", body: [
      `You can withdraw a contribution at any time from your account, and it is removed from the platform straight away. You can also ask us to remove it by writing to ${policyContact}, and we will act within 10 working days. Copies that other people have already shared outside the platform cannot be recalled.`,
    ] },
    { title: "Corrections", body: [
      "If a published contribution contains an error of fact, we may add a dated correction notice to it.",
    ] },
  ],
};

const editorialPolicy: Policy = {
  slug: "editorial-policy",
  path: "/editorial-policy",
  title: "Editorial and Moderation Policy",
  description: "How ASEB Society reviews, publishes, declines, hides and corrects content, and how contributors can ask for a decision to be reviewed.",
  version: "1.0",
  updated: "2 December 2026",
  approvedOn: policyApprovals["editorial-policy"],
  openItems: [
    "Secretariat approval of the policy as a whole.",
    "Confirm the review times for reports and complaints.",
    "Provision at least one moderator besides the Founder before community publishing opens.",
  ],
  sections: [
    { title: "Principles", body: [
      "Accuracy comes before speed. Every claim about people, institutions, numbers or impact must be verifiable, and planned work is never presented as delivered. ASEB Voices is the Society's single storytelling brand, and Founders' Voices is one of its categories.",
    ] },
    { title: "Who decides", body: [
      "Moderators handle community posts, questions, answers and reports. Editors handle stories, Playbook contributions, research and opportunities, and may schedule and feature them. Secretariat administrators decide when community publishing opens and how it works. These roles are held only by verified accounts and are granted in the database by its owner.",
    ] },
    { title: "Decisions", body: ["Every decision carries a short reason, and the contributor can see it in their account."], list: [
      "Publish: the contribution meets the Community Guidelines and is accurate as far as can be checked.",
      "Schedule: it is approved for a later date.",
      "Decline: it is off topic, unverifiable, promotional, or breaks the guidelines. A fixable contribution is declined with a reason, and the contributor may submit it again.",
      "Hide: content that is already published later breaks the guidelines or receives a valid report.",
    ] },
    { title: "Automated publishing", body: [
      "When the Secretariat switches automated publishing on, updates, articles, questions, answers and opportunities are checked automatically instead of waiting for a person. A contribution is published when no rule or category is triggered. It is not published when it clearly breaks an approved rule, such as threats, explicit sexual content, content involving minors, unsafe links or unacceptable attachments. It goes to a moderator when context matters, for example possible harassment, discrimination, violence, self harm, illegal activity, suspicious funding offers, sensitive personal numbers, impersonation of ASEB Society or spam.",
      "A failed check never publishes anything. Stories, Playbook contributions, research, the Evidence Library and official publications always keep full editorial review.",
    ] },
    { title: "Criticism is welcome", body: [
      "Criticism of institutions, policies, programmes, funders or ASEB Society itself is never a reason to restrict a contribution.",
    ] },
    { title: "Asking for a review", body: [
      "If you disagree with a decision, you can ask a person to review it from your account. Moderators handle escalated cases, review requests, reports and checks that did not finish. Every human decision is recorded with a reason, and we explain it in respectful language that never assumes bad intent.",
    ] },
    { title: "Account standing", body: [
      "Our responses are proportionate. A warning comes first, then a pause in publishing for a set number of days, then suspension, which only a Secretariat administrator can apply. A serious violation may justify immediate action. Every response is recorded in the audit log and explained to the person concerned, who can still read, save and follow while their publishing is paused.",
    ] },
    { title: "Reports", body: [
      "Anyone signed in can report a contribution, up to 20 reports a day. Reporters are never identified to the author. A report never removes content on its own, and a large number of reports does not prove a violation: a person decides. We aim to review reports within 3 working days.",
    ] },
    { title: "Corrections and complaints", body: [
      `Factual errors are corrected openly, with a dated note. Complaints about our editorial or moderation decisions go to ${policyContact}, and we acknowledge them within 5 working days.`,
    ] },
  ],
};

export const policies: Policy[] = [privacy, terms, contributorTerms, editorialPolicy];

export const policyBySlug = (slug: PolicySlug) => policies.find((p) => p.slug === slug)!;
export const isPolicyInForce = (p: Policy) => p.approvedOn !== null && p.openItems.length === 0;
export const policiesInForce = () => policies.filter(isPolicyInForce);
