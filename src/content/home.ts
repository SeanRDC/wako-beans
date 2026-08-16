/** length in mm (the Blender model's, true to the species), caffeine in % of the roasted bean's weight,
 *  grown in metres above the sea, share of the world's coffee. Figures are typical, written for the concept. */
export const species = [
  {
    kind: "arabica",
    name: "Arabica",
    where: "In Atok and Apo",
    tile: "#ffffff",
    ink: "#9c1220",
    length: 10.8,
    caffeine: 1.3,
    grown: [1000, 2000],
    share: "6 in 10 cups",
    text: "The mountain species, and the fussiest. It needs cool air above a thousand metres, and repays it with the brightest, most floral cups we roast.",
  },
  {
    kind: "robusta",
    name: "Robusta",
    where: "In Kulaman",
    tile: "#f2b632",
    ink: "#1e1c1b",
    length: 8.6,
    caffeine: 2.4,
    grown: [200, 1000],
    share: "4 in 10 cups",
    text: "Round beans with a straight crease and nearly twice the caffeine. Picked ripe and washed, it turns thick and chocolatey, with the crema espresso drinkers want.",
  },
  {
    kind: "excelsa",
    name: "Excelsa",
    where: "In Amadeo",
    tile: "#b5d1c5",
    ink: "#0f3d30",
    length: 10.0,
    caffeine: 1.1,
    grown: [300, 900],
    share: "Under 1 in 100",
    text: "A small teardrop bean from very tall trees. It is a sliver of the world's coffee and tastes tart and fruity, like tamarind, even when roasted dark.",
  },
  {
    kind: "liberica",
    name: "Liberica",
    where: "In Lipa",
    tile: "#f4a6ad",
    ink: "#9c1220",
    length: 14.2,
    caffeine: 1.4,
    grown: [0, 600],
    share: "About 1 in 100",
    text: "The biggest bean of the four, lopsided, with a hooked tip. In Batangas it is kapeng barako: smoky, heavy and sweet like ripe jackfruit.",
  },
] as const;

export const steps = [
  {
    verb: "Grow",
    alt: "From the air, rows of coffee on a cleared hillside; then the bushes close up, a white coffee flower and a twig of green cherries",
    text: "Coffee slows down as it climbs. Our farms sit between 310 and 1,800 metres, and each height gives the cherry a different pace.",
  },
  {
    verb: "Pick",
    alt: "Ripe red cherries on the branch, a picker taking them one at a time, and a palm full of them",
    text: "Only red cherries come off the branch. Growers pass the same tree three or four times in a season and leave the green ones to ripen.",
  },
  {
    verb: "Dry",
    alt: "Cherries drying on raised beds under a plastic roof, turned by hand, and the dried husks close up",
    text: "Washed lots dry for two weeks and naturals for up to four, raked many times a day until the bean inside holds about eleven per cent water.",
  },
  {
    verb: "Roast",
    alt: "Freshly roasted beans turning in a roaster's cooling tray",
    text: "Every Tuesday we roast what was ordered that week, twelve kilos at a time, and each coffee gets its own curve. Bags are sealed the same day.",
  },
] as const;

export const faqs = [
  {
    q: "When will my coffee be roasted?",
    a: "On the next Tuesday. We roast once a week, to order, so nothing sits on a shelf. Orders placed by Monday midnight go into that week's roast and leave on Wednesday.",
  },
  {
    q: "How long does a bag stay fresh?",
    a: "Coffee is at its best from about five days after roasting until six weeks after. Keep the bag sealed, cool and out of the light, and fold the top down after each use.",
  },
  {
    q: "Whole bean or ground?",
    a: "Whole bean, if you own a grinder: ground coffee goes flat within days. If you don't, choose your brewer when you add a bag and we grind for it just before sealing.",
  },
  {
    q: "Which one should I start with?",
    a: "If you drink it black, Atok. With milk, Kulaman. If you want to taste something you have never had, Amadeo. Or take all five and work your way down the mountain.",
  },
  {
    q: "How much is shipping?",
    a: "₱120 anywhere in the Philippines, and free on orders of ₱1,500 or more. Metro Manila takes one to two days from the roast, and the provinces three to five.",
  },
  {
    q: "Can I really buy this?",
    a: "No. Wako Beans is a portfolio concept. The shop works from bag to confirmation so you can try it, but nothing is charged and nothing ships.",
  },
] as const;
