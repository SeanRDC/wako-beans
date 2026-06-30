export type Brew = {
  id: string;
  name: string;
  /** grams of water for each gram of coffee */
  ratio: number;
  /** grams of water in one serving */
  cup: number;
  grind: string;
  time: string;
  temp: string;
  /** the coffee we would brew this way */
  coffee: string;
  how: string;
};

export const brews: Brew[] = [
  {
    id: "pour-over",
    name: "Pour-over",
    ratio: 16,
    cup: 250,
    grind: "Medium-fine, like table salt",
    time: "3 min",
    temp: "94 °C",
    coffee: "atok",
    how: "Wet the grounds with twice their weight in water and wait 30 seconds. Pour the rest in slow circles and finish by 2:15. A paper filter keeps Atok's citrus and jasmine clear.",
  },
  {
    id: "aeropress",
    name: "AeroPress",
    ratio: 15,
    cup: 220,
    grind: "Fine, a little coarser than espresso",
    time: "2 min",
    temp: "90 °C",
    coffee: "apo",
    how: "Add all the water at once, stir three times and fit the plunger to hold the heat. At 1:30, press gently for 30 seconds. The short, full steep suits Apo's dried-fruit sweetness.",
  },
  {
    id: "espresso",
    name: "Espresso",
    ratio: 2,
    cup: 36,
    grind: "Very fine, like powdered sugar",
    time: "28 sec",
    temp: "93 °C",
    coffee: "kulaman",
    how: "Dose 18 g, tamp level and pull 36 g in 26 to 30 seconds. Kulaman's robusta gives a thick, lasting crema and keeps its chocolate through milk.",
  },
  {
    id: "french-press",
    name: "French press",
    ratio: 15,
    cup: 300,
    grind: "Coarse, like sea salt",
    time: "4 min",
    temp: "95 °C",
    coffee: "amadeo",
    how: "Pour, stir once and leave it for four minutes. Skim the top, press slowly and pour straight away. The metal mesh lets the oils through, which rounds Amadeo's tart fruit.",
  },
  {
    id: "moka-pot",
    name: "Moka pot",
    ratio: 9,
    cup: 120,
    grind: "Fine, a touch coarser than espresso",
    time: "5 min",
    temp: "Low flame",
    coffee: "lipa",
    how: "Fill the base with hot water up to the valve, level the basket without tamping and keep the flame low. Take it off the heat when it starts to sputter. This is how Batangas drinks its barako.",
  },
];

export const brewById = (id: string) => brews.find((b) => b.id === id) ?? brews[0];
