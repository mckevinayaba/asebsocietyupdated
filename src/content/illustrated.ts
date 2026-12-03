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
  {
    slug: "one-person-many-roles",
    number: "12",
    title: "One person, many roles",
    caption: "One person. Many roles. One ecosystem.",
    lesson: [
      "Yesterday, a founder asking for advice. Today, a mentor to someone newer. Tomorrow, perhaps an investor in the next generation. People in an ecosystem rarely hold one role for long, and many hold several at once.",
      "That movement is one of an ecosystem's greatest strengths. People carry knowledge, trust and relationships with them as they change roles and move between institutions. An ecosystem that sorts people into fixed boxes loses much of that value.",
      "Ecosystem building makes those transitions easier: recognising the different ways people contribute, and making room for them to give back in a new role. It is why a profile on ASEB Society can hold more than one role in the field.",
    ],
    alt: "Three scenes along one line, labelled yesterday, today and tomorrow. The same person, in the same sand-coloured top, first asks a question, then mentors a smaller figure, and then offers a coin to another founder. Arrows lead from one scene to the next.",
    links: [
      { label: "Roles in the field", to: "/field" },
      { label: "Professional profiles", to: "/members" },
    ],
  },
  {
    slug: "the-empty-chair",
    number: "13",
    title: "The empty chair",
    caption: "The most important chair in the room is empty.",
    lesson: [
      "Everyone has an opinion about what entrepreneurs need. Programmes, policies and research agendas are often designed in rooms where the people they are meant for are not present.",
      "The results can look sensible on paper and still miss what founders actually face: the cost of getting to a workshop, the timing of a harvest, the paperwork that takes longer than the business can wait. Those details rarely reach a room that has not asked.",
      "Good ecosystem building starts by understanding the problem before designing the programme. It means asking entrepreneurs directly, in the places where they work, and keeping a seat for them while decisions are made.",
    ],
    alt: "Three people sit at a long table in front of a whiteboard titled what entrepreneurs need, talking. A fourth chair at the end of the table is empty. In front of it, a name card reads entrepreneur.",
    links: [
      { label: "ASEB Field Lab", to: "/field-lab" },
      { label: "Ask the Village", to: "/ask" },
    ],
  },
  {
    slug: "room-to-grow",
    number: "14",
    title: "Room to grow",
    caption: "Even a good seed needs room to grow.",
    lesson: [
      "A young tree in the shade of an older one can be perfectly healthy and still struggle. The problem is not the seed. It is the light.",
      "New enterprises often face the same thing. When established businesses already hold the customers, the contracts, the relationships and the rules written around them, a capable entrepreneur can work very hard and still not grow. The limit may not be their ability, but the conditions in which they compete.",
      "Ecosystem building includes making room: opening procurement to smaller suppliers, connecting new enterprises to buyers, and questioning rules that protect established firms more than they serve the public.",
    ],
    alt: "A large established tree spreads its canopy, labelled established firms, and catches the sun's rays, labelled customers, contracts and relationships. A small sapling in its shade barely grows. To the right, a sapling in a clearing where the light reaches the ground grows strongly.",
    links: [
      { label: "The seven conditions of the ASEB Society Framework", to: "/framework" },
      { label: "The African Ecosystem Building Playbook", to: "/playbook" },
    ],
  },
  {
    slug: "same-ambition-different-starting-points",
    number: "15",
    title: "Different starting points",
    caption: "Same ambition. Different starting points.",
    lesson: [
      "Two ecosystems can share the same ambition, stronger enterprises and more good work, and still need very different things to get there. A city technology ecosystem may need investment, specialised talent, help turning technology into products and routes to international markets. A rural enterprise ecosystem may need transport, processing facilities, connections to markets and finance that suits seasonal income.",
      "Measuring both against the same checklist would say little about either. Good measurement starts from a clear baseline in the ecosystem being measured, stays close to the conditions entrepreneurs actually face there, and is updated as those conditions change.",
      "A shared professional language does not require identical measures everywhere. It requires being clear about what is measured, where, and why. The two ecosystems in this drawing are illustrative. Real priorities come from local evidence.",
    ],
    alt: "Two scenes divided by a dashed line, both pointing up to one banner that reads one ambition, a stronger ecosystem. On the left, a city skyline labelled a city technology ecosystem, with the priorities investment, specialised talent, turning technology into products and international markets. On the right, hills, a road and a small processing shed labelled a rural enterprise ecosystem, with the priorities transport, processing facilities, connections to markets and finance that suits seasonal income.",
    links: [
      { label: "The seven conditions of the ASEB Society Framework", to: "/framework" },
      { label: "The ecosystem mapping template", to: "/registry" },
    ],
  },
  {
    slug: "who-waters-the-gardener",
    number: "21",
    title: "Who waters the gardener?",
    caption: "Who waters the gardener?",
    lesson: [
      "Ecosystem builders spend their working lives helping other people grow: making introductions, opening doors, sharing what they know and building programmes that outlast a single founder. Many do it while their own work struggles to survive, funded project by project, often with their own time and money.",
      "A field cannot stay healthy if the people who sustain it are always the last to be sustained. Strengthening ecosystem builders, their knowledge, relationships, livelihoods and institutions, is part of strengthening entrepreneurship itself. That is the work ASEB Society exists to do.",
    ],
    alt: "A gardener waters a row of three thriving potted plants with a watering can. Behind the gardener, unnoticed, their own small plant wilts in a pot of its own.",
    links: [
      { label: "Become a Country Partner", to: "/country-partners" },
      { label: "Why ASEB Society exists", to: "/why-aseb" },
    ],
  },
  {
    slug: "a-bridge-built-from-both-sides",
    number: "22",
    title: "A bridge is built from both sides",
    caption: "A relationship is not a partnership when only one side is doing the work.",
    lesson: [
      "Good partnerships work like a bridge built from both banks of a river. Each side builds its half, and the last plank only fits because both sides carried it.",
      "For a professional institution, that means accountability that runs in both directions. Partners bring local knowledge, relationships and time. The institution owes them clarity about the mandate, transparent arrangements, credit for their contributions and the support it has agreed to provide. A partnership should be reviewed for what each side has given and what each side has received.",
    ],
    alt: "Two groups build a bridge across a river, each from its own bank. In the middle, one person from each side carries the last plank together.",
    links: [{ label: "Become a Country Partner", to: "/country-partners" }],
  },
  {
    slug: "different-threads-one-fabric",
    number: "23",
    title: "Different threads, one stronger fabric",
    caption: "Different threads. One stronger fabric.",
    lesson: [
      "Africa's ecosystems differ in language, institutions, markets, history and the realities founders face, between countries and within them. Those differences are not a problem to be smoothed away. They are what makes a continental field strong, in the way that threads of different colours, crossing over and under each other, make a stronger cloth than any single thread.",
      "A continental institution is useful only if it weaves local knowledge together without flattening it. Each country's experience should be able to strengthen the others.",
    ],
    alt: "Threads of different colours arrive from the left and cross over and under each other to form one woven cloth, while two people work at the edge of the loom.",
    links: [
      { label: "The continental network", to: "/countries" },
      { label: "Become a Country Partner", to: "/country-partners" },
    ],
  },
  {
    slug: "we-grow-together",
    number: "24",
    title: "We grow by helping each other grow",
    caption: "We grow by helping each other grow.",
    lesson: [
      "In a healthy village, nobody waters only their own plant. Each person tends a neighbour's, and the circle closes when someone tends theirs in turn.",
      "A professional institution should work the same way. Its growth should strengthen the practitioners and organisations that build it with it, through visibility, knowledge, relationships and fair opportunities, so that value flows in every direction and not only towards the centre.",
    ],
    alt: "Three people stand in a row, each watering the potted plant of the next person along. A dashed arrow curves back to the first person's plant, closing the circle.",
    links: [{ label: "Become a Country Partner", to: "/country-partners" }],
  },
  {
    slug: "many-conversations-one-ambition",
    number: "25",
    title: "Many conversations, one ambition",
    caption: "Many conversations. One continental ambition.",
    lesson: [
      "The most useful conversations about entrepreneurship happen close to the ground, among people who know the same streets, institutions and markets. A continental field needs those local conversations, and it needs them to travel.",
      "When national and regional gatherings feed what they learn into a shared continental conversation, local insight shapes continental priorities instead of continental priorities being imposed on local realities.",
    ],
    alt: "Four small groups of people talk among themselves in each corner, with speech bubbles above them. Dotted lines lead from every group to one shared circle in the centre, marked with a tick.",
    links: [{ label: "Become a Country Partner", to: "/country-partners" }],
  },
  {
    slug: "local-ecosystem-wider-opportunities",
    number: "26",
    title: "Your ecosystem is local",
    caption: "Your ecosystem is local. Your opportunities need not be.",
    lesson: [
      "Most ecosystem building is deeply local: the relationships, institutions and knowledge of one city, town or region. That is its strength. It can also become a limit, when the method, partner or market a builder needs already exists somewhere else and nobody knows it.",
      "Continental connections let local work stay rooted while its opportunities reach further: a methodology from another country, a cross border partnership, a market beyond the border, or simply a peer who has already solved the same problem.",
    ],
    alt: "A small home village sits in a soft circle at the centre. Dashed roads lead from it to five other villages around the edges of the picture, while a person at the edge of the home village looks outward.",
    links: [
      { label: "The continental network", to: "/countries" },
      { label: "Become a Country Partner", to: "/country-partners" },
    ],
  },
];

export const illustratedBySlug = (slug: string) => illustratedPieces.find((p) => p.slug === slug);
