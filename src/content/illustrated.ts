// The Village Illustrated: an evergreen editorial collection that makes ecosystem building
// understandable. Each piece is one original illustration, a caption and a short lesson with its
// own page. No Summit dates, editions or event promotion. Scenes are illustrative: they never
// depict real people, organisations or events. See docs/reports/ASEB_VILLAGE_ILLUSTRATED_BRIEFS.md.
//
// The first drawings are interim line illustrations by ASEB Society. Commissioned artwork can
// replace any of them without changing where or how they appear.

export type IllustratedPiece = {
  slug: string;
  number: string;
  title: string;
  caption: string;
  lesson: string[];
  alt: string;
  links: { label: string; to: string }[];
};

export const illustratedName = "The Village Illustrated";
export const illustratedCredit = "Illustration: ASEB Society";
export const illustratedNote = "An illustrative scene. It does not depict real people, organisations or events.";

export const illustratedPieces: IllustratedPiece[] = [
  {
    slug: "same-seeds-different-soil",
    number: "03",
    title: "Same seeds, different soil",
    caption: "Same seed. Same sun. Different soil.",
    lesson: [
      "Two founders can be equally talented and work equally hard, and still get very different results. Much of the difference lies in the conditions around them: whether they can reach suitable finance, whether the rules are predictable, whether skilled people are available, whether customers and markets are within reach, whether the people around them know and trust each other, whether their work is seen, and whether power, connectivity and logistics leave room to operate.",
      "Judging founders without looking at their conditions misses half the story. Ecosystem building is the work of improving the soil, so that more seeds have a fair chance to grow.",
    ],
    alt: "Two identical seedlings under the same sun. One grows tall in rich, watered soil behind a small fence. The other barely grows in cracked, dry ground. The same ruler stands beside each.",
    links: [{ label: "The seven conditions of the ASEB Society Framework", to: "/framework" }],
  },
  {
    slug: "the-dusty-report",
    number: "08",
    title: "The dusty report",
    caption: "Before we research it again, has anyone read the last one?",
    lesson: [
      "The field loses knowledge every time a programme ends, a team moves on or a report goes unread. The next group then spends time and money rediscovering what was already known, and often makes the same mistakes along the way.",
      "Preserving what the field has learned, and building on it, is a professional responsibility. It is why ASEB Society is building the African Ecosystem Building Playbook with practitioners: so knowledge outlives the programme, the post and the person who held it.",
    ],
    alt: "A team celebrates a new study with balloons and a banner, while an old report on the same problem gathers dust and cobwebs on the shelf behind them.",
    links: [{ label: "The African Ecosystem Building Playbook", to: "/playbook" }],
  },
  {
    slug: "the-invisible-roots",
    number: "06",
    title: "The invisible roots",
    caption: "Everyone photographs the tree. Few see the roots.",
    lesson: [
      "Behind every visible success is a network few people see: an introduction made at the right moment, a mentor's evening, a loan officer who took a reasonable risk, a policy that removed a barrier, a shared desk, a first customer willing to try something new.",
      "Ecosystem builders do much of this underground work. Recognising it, and doing it well, is part of building ecosystem building into a profession.",
    ],
    alt: "People photograph a flourishing tree. Below the ground, a wide network of roots is labelled with everyday acts of support: an introduction, a mentor's evening, a first customer, a policy change, a loan officer's trust and a shared desk.",
    links: [
      { label: "Why ASEB Society exists", to: "/why-aseb" },
      { label: "Roles in the field", to: "/field" },
    ],
  },
  {
    slug: "the-village-orchestra",
    number: "07",
    title: "The village orchestra",
    caption: "Every musician is excellent. Nobody is playing the same song.",
    lesson: [
      "An ecosystem can be full of capable institutions, each doing good work, and still feel like noise to the founder trying to find their way. Without shared goals, referrals and knowing what others are doing, individual excellence does not add up.",
      "Coordination is skilled work in its own right. It is why the Society builds connections between ecosystem builders across countries, so the village can play together.",
    ],
    alt: "Under a large tree, four musicians each play a different song at once while listeners cover their ears. A child waits nearby with a conductor's baton.",
    links: [
      { label: "Trust, coordination and data in the Framework", to: "/framework" },
      { label: "The continental network", to: "/countries" },
    ],
  },
  {
    slug: "the-village-tree",
    number: "20",
    title: "The village tree",
    caption: "Each part holds up the next.",
    lesson: [
      "Communities need thriving economies. Economies need productive enterprises. Enterprises need enabling ecosystems. Ecosystems need capable builders. And builders need a recognised and supported profession. Like a tree, every part depends on the part beneath it, and weakness anywhere is eventually felt everywhere.",
      "People who study entrepreneurial ecosystems often borrow this picture from ecology. Philip E. Auerswald\u2019s paper Enabling Entrepreneurial Ecosystems, published by the Kauffman Foundation in 2015, describes the challenge as bringing every level of an economy \u201cinto an ecosystem where they\u2019re working and reinforcing one another\u201d. ASEB Society works on the roots: the people who build ecosystems, and the profession that sustains them.",
    ],
    alt: "A tree drawn in layers and labelled from top to bottom: its canopy thriving economies, its fruit productive enterprises, its branches enabling ecosystems, its trunk capable builders and its roots a recognised profession. People from the community stand in its shade.",
    links: [
      { label: "Why ASEB Society exists", to: "/why-aseb" },
      { label: "The seven conditions of the ASEB Society Framework", to: "/framework" },
    ],
  },
];

export const illustratedBySlug = (slug: string) => illustratedPieces.find((p) => p.slug === slug);
