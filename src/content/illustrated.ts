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
    slug: "more-than-its-tallest-trees",
    number: "09",
    title: "More than its tallest trees",
    caption: "A forest is more than its tallest trees.",
    lesson: [
      "A healthy entrepreneurial ecosystem makes room for different businesses, different capabilities and new growth. Its strength lies not only in what is visible, but in how everything is connected.",
      "The word ecosystem comes from ecology. Ecologists began using it in the 1930s to describe living things and their surroundings as one connected system, rather than as separate organisms competing alone. Entrepreneurial ecosystems work the same way. Founders, investors, support institutions, markets and policy shape one another, and none of them can be understood in isolation.",
      "Ecosystem building is the work of tending those connections: making room for new growth, keeping the different layers in contact with one another, and making sure the whole does not depend on a few tall trees.",
    ],
    alt: "A forest at dusk. Three tall trees form the canopy, four smaller trees grow beneath them and seedlings sprout along the ground. Below the soil, the roots of the tall trees spread and cross. Labels read diversity, interdependence, new growth, and the connections that sustain the whole.",
    links: [
      { label: "The seven conditions of the ASEB Society Framework", to: "/framework" },
      { label: "Roles in the field", to: "/field" },
    ],
  },
  {
    slug: "all-the-ingredients",
    number: "10",
    title: "All the ingredients",
    caption: "Having all the ingredients doesn't mean you have a cake.",
    lesson: [
      "A city can have universities, investors, innovation hubs, accelerators and talented founders, and still struggle to grow enterprises. What matters is how well they work together: who refers founders to whom, who shares what they learn, and whether the support on offer adds up to a path or a maze.",
      "Every cook knows this. Knowing how to bake a cake is not the same as owning flour, eggs and an oven. The knowledge lies in how the ingredients are combined, in what order and with what care, and that knowledge is hard to copy.",
      "Ecosystem building is the work of turning available resources into productive relationships. It is less often about adding another ingredient, and more often about learning how to combine the ones already there.",
    ],
    alt: "A kitchen counter holds a jar labelled a university, a bowl of coins labelled investors, a flour bag labelled an innovation hub, a box of eggs labelled an accelerator and a bottle labelled talented founders. Above them, a recipe card titled how they work together is blank. Beside them, an empty cake stand holds only the dashed outline of a cake and a question mark.",
    links: [
      { label: "The African Ecosystem Building Playbook", to: "/playbook" },
      { label: "Work with ASEB Society", to: "/work-with-us" },
    ],
  },
  {
    slug: "a-directory-is-not-a-map",
    number: "11",
    title: "A directory is not a map",
    caption: "Knowing everybody in the village is not the same as having a village that works together.",
    lesson: [
      "Most ecosystems can produce a list of who is there: the hubs, the investors, the universities, the programmes. Far fewer can show how those organisations actually work together, who refers founders to whom, who funds, mentors or buys from whom, and where founders fall between the cracks.",
      "A list tells you who exists. A map tells you how support moves, where it is strong, and where it breaks down. The most useful thing a map reveals is often a gap: a group of enterprises that nobody is connected to yet.",
      "Mapping relationships is everyday ecosystem building work. It starts simply, with what you have seen rather than what you assume, and it becomes useful once the people on the map recognise it and help correct it.",
    ],
    alt: "Two panels. On the left, titled a directory, eight kinds of participant are listed one under another: a hub, investors, a university, an accelerator, a bank, government, mentors and rural enterprises. On the right, titled a map, the same eight appear as points joined by lines showing who works with whom, with the strongest links running through mentors. Rural enterprises stand alone, circled, with the words no connection yet.",
    links: [
      { label: "The Field Registry", to: "/registry" },
      { label: "Roles in the field", to: "/field" },
    ],
  },
];

export const illustratedBySlug = (slug: string) => illustratedPieces.find((p) => p.slug === slug);
