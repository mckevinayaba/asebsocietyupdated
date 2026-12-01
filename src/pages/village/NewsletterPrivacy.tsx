import { Link } from "@/lib/router";
import { BackLink } from "@/components/BackLink";
import { briefDescription } from "@/lib/brief/brief";

// The privacy notice for The Village Brief, approved by the Founder & Chief Executive Officer on
// 1 December 2026 when subscriptions were authorised. It describes the newsletter only. Change the
// version and date whenever the wording changes.
export const BRIEF_PRIVACY_VERSION = "1.0";
const updated = "1 December 2026";

const sections: { title: string; body: string[] }[] = [
  { title: "Who sends the Brief", body: [`${briefDescription.title} is published by ASEB Society, Johannesburg, South Africa. ASEB Society decides why and how your information is used for the Brief.`] },
  { title: "What we collect", body: ["Your email address, and your consent to receive the Brief. beehiiv also records when and where you subscribed, when you confirmed, and how you interact with the emails, such as opens and clicks, to deliver and measure the newsletter."] },
  { title: "Why we use it", body: ["Only to send you The Village Brief every week, with stories, ideas, opportunities and clearly identified sponsored content, and to keep a record that you agreed to receive it. We do not sell your address, and sponsors never receive it."] },
  { title: "On what basis", body: ["Your consent. You give it by ticking the box on the form and confirming by email. Nothing is sent before you confirm. You can withdraw your consent at any time by unsubscribing."] },
  { title: "Who processes it, and where", body: ["The Brief is sent by beehiiv, Inc., a newsletter service that stores your address and consent on our behalf in the United States. Using beehiiv means your information is transferred outside South Africa. The subscription form on this page is provided by beehiiv and loads only while subscriptions are open."] },
  { title: "Separate from membership", body: ["Subscribing does not create an ASEB Society account or membership, and having an account or being a member never subscribes you. Nobody is added to the Brief automatically, including members, nominees, award recipients and Summit contacts."] },
  { title: "How long we keep it", body: ["For as long as you stay subscribed. When you unsubscribe, beehiiv keeps a record that you unsubscribed so that you are not emailed again."] },
  { title: "Your choices and rights", body: ["Every issue has an unsubscribe link that works immediately. You can also ask us to tell you what information we hold about you, to correct it, or to delete it, by writing to aseb@asebsociety.org. If you are not satisfied with our answer, you may complain to the Information Regulator of South Africa."] },
];

export function NewsletterPrivacyPage() {
  return (
    <article className="wrap max-w-[48rem] pb-20 pt-12 lg:pt-16">
      <BackLink fallback="/newsletter" label="Back" className="mb-4" />
      <Link to="/newsletter" className="block font-display text-[1.25rem] italic">{briefDescription.title}</Link>
      <h1 className="mt-6 text-display-md">Privacy Notice</h1>
      <p className="mt-4 text-[0.9375rem] text-stone">Version {BRIEF_PRIVACY_VERSION} · Last updated {updated} · Applies to {briefDescription.title} newsletter</p>
      <div className="mt-10 space-y-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="font-display text-[1.375rem]">{section.title}</h2>
            {section.body.map((p) => <p key={p} className="mt-2 text-[1.0625rem] leading-relaxed">{p}</p>)}
          </section>
        ))}
      </div>
      <p className="mt-12 border-t border-hairline pt-5 text-[0.9375rem]">Questions about this notice: <a href="mailto:aseb@asebsociety.org" className="underline underline-offset-4">aseb@asebsociety.org</a></p>
    </article>
  );
}
