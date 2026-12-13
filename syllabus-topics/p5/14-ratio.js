// =====================================================================
// P5 · Topic 14 · RATIO  (Term 4, Weeks 2–4)
//
// MOE 2021 Primary Mathematics syllabus, P5 Ratio:
//   P5.RAT.1.1  notation, representations and interpretation of a : b and
//               a : b : c (whole numbers only)
//   P5.RAT.1.2  equivalent ratios
//   P5.RAT.1.3  dividing a quantity in a given ratio
//   P5.RAT.1.4  expressing a ratio in its simplest form
//   P5.RAT.1.5  finding the ratio of two or three given quantities
//   P5.RAT.1.6  finding the missing term in a pair of equivalent ratios
//   P5.RAT.1.7  solving up to 2-step word problems involving ratio
//
// P5 level only: no changing ratios and no before-and-after problems
// (those belong to P6).
//
// Notation: plain text, a ratio is written "3 : 4" with a space on each
// side of the colon, money is "$4.50", a new line is "\n".
// =====================================================================

import { swRng, swInt, swPick, swShuffle, swGcd, swFmt, swMoney } from "../../syllabus-kit.js";

// ---------------------------------------------------------------------
// Small helpers for the drill generator
// ---------------------------------------------------------------------

// "3 : 4" or "2 : 3 : 5" from a list of whole numbers.
function ratioText(terms) {
  return terms.map(term => swFmt(term)).join(" : ");
}

// The greatest common factor of every number in a list.
function gcdOfList(terms) {
  return terms.reduce((soFar, term) => swGcd(soFar, term), 0);
}

// The same ratio in its simplest form.
function simplestForm(terms) {
  const commonFactor = gcdOfList(terms) || 1;
  return terms.map(term => term / commonFactor);
}

// Two different whole numbers between lo and hi with no common factor
// other than 1, so "a : b" is already in its simplest form.
function coprimePair(rng, lo, hi) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const first = swInt(rng, lo, hi);
    const second = swInt(rng, lo, hi);
    if (first !== second && swGcd(first, second) === 1) return [first, second];
  }
  return [2, 3];
}

// Three different whole numbers between lo and hi whose only common
// factor is 1, so "a : b : c" is already in its simplest form.
function coprimeTriple(rng, lo, hi) {
  for (let attempt = 0; attempt < 300; attempt++) {
    const first = swInt(rng, lo, hi);
    const second = swInt(rng, lo, hi);
    const third = swInt(rng, lo, hi);
    const allDifferent = first !== second && second !== third && first !== third;
    if (allDifferent && gcdOfList([first, second, third]) === 1) return [first, second, third];
  }
  return [2, 3, 5];
}

// Pairs of things to compare, written so that
// "There are 5 <first> and 8 <second>" reads naturally.
const COUNTING_CONTEXTS = [
  { place: "In a pencil case there are", first: "red pens", second: "blue pens" },
  { place: "On a farm there are", first: "ducks", second: "chickens" },
  { place: "In a fruit basket there are", first: "apples", second: "oranges" },
  { place: "In a fish tank there are", first: "guppies", second: "goldfish" },
  { place: "On a shelf there are", first: "storybooks", second: "comics" },
  { place: "In a car park there are", first: "cars", second: "vans" },
  { place: "In a box there are", first: "erasers", second: "sharpeners" },
  { place: "At a bakery there are", first: "buns", second: "tarts" },
];

const GROUP_CONTEXTS = [
  { place: "A reading club has", first: "boys", second: "girls", whole: "pupils" },
  { place: "A bag has", first: "green marbles", second: "yellow marbles", whole: "marbles" },
  { place: "A vase has", first: "roses", second: "lilies", whole: "flowers" },
  { place: "A team has", first: "adults", second: "children", whole: "people" },
  { place: "A tray has", first: "chicken puffs", second: "curry puffs", whole: "puffs" },
];

const TRIPLE_CONTEXTS = [
  { place: "A fruit stall has", names: ["apples", "pears", "mangoes"] },
  { place: "A jar has", names: ["red beads", "blue beads", "green beads"] },
  { place: "A pet shop has", names: ["hamsters", "rabbits", "terrapins"] },
  { place: "A stationery set has", names: ["pencils", "pens", "markers"] },
];

const NAME_PAIRS = [
  ["Ali", "Bala"], ["Siti", "Mei Ling"], ["Ravi", "Jun Wei"], ["Farah", "Devi"],
  ["Aisha", "Xin Yi"], ["Kumar", "Wei Jie"], ["Nurul", "Hui Min"], ["Daniel", "Hafiz"],
];

const NAME_TRIPLES = [
  ["Ali", "Bala", "Chen"], ["Siti", "Mei Ling", "Devi"], ["Ravi", "Jun Wei", "Hafiz"],
  ["Farah", "Xin Yi", "Kavya"],
];

// Pairs of units for "find the ratio of 40 cm to 2 m".
// smallValues are in the small unit; bigValues are in the big unit.
const UNIT_PAIRS = [
  { small: "cm", big: "m", perBig: 100, smallValues: [20, 25, 40, 50, 60, 75, 80], bigValues: [1, 2, 3, 4] },
  { small: "minutes", big: "hours", perBig: 60, smallValues: [15, 20, 30, 40, 45, 50], bigValues: [1, 2, 3], bigSingular: "hour" },
  { small: "g", big: "kg", perBig: 1000, smallValues: [200, 250, 400, 500, 750], bigValues: [1, 2, 3] },
  { small: "ml", big: "ℓ", perBig: 1000, smallValues: [200, 250, 500, 600, 750], bigValues: [1, 2, 3] },
  { small: "cents", big: "dollars", perBig: 100, smallValues: [20, 40, 50, 60, 80], bigValues: [1, 2, 3, 4], moneyPair: true },
];

// ---------------------------------------------------------------------
// The drill: 20 quick items, easy → harder, every objective covered.
//   1–4    reading and writing a ratio (order, part to whole, three terms)
//   5–9    simplest form, and the ratio of given quantities
//   10–14  equivalent ratios and the missing term
//   15–17  dividing a quantity in a given ratio
//   18–20  one- and two-step ratio word problems
// ---------------------------------------------------------------------
function makeRatioDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const add = (question, answer) => items.push({ q: question, a: String(answer) });

  // ---- 1. Write a ratio in the order asked ---------------------------
  {
    const context = swPick(rng, COUNTING_CONTEXTS);
    const [first, second] = coprimePair(rng, 2, 9);
    add(`${context.place} ${first} ${context.first} and ${second} ${context.second}. Write the ratio of the number of ${context.first} to the number of ${context.second}.`,
      ratioText([first, second]));
  }

  // ---- 2. The order is swapped ----------------------------------------
  {
    const context = swPick(rng, COUNTING_CONTEXTS);
    const [first, second] = coprimePair(rng, 3, 11);
    add(`${context.place} ${first} ${context.first} and ${second} ${context.second}. Write the ratio of the number of ${context.second} to the number of ${context.first}.`,
      ratioText([second, first]));
  }

  // ---- 3. A part compared with the total ------------------------------
  {
    const context = swPick(rng, GROUP_CONTEXTS);
    const [first, second] = coprimePair(rng, 2, 9);
    add(`${context.place} ${first} ${context.first} and ${second} ${context.second}. Write the ratio of the number of ${context.first} to the total number of ${context.whole}.`,
      ratioText([first, first + second]));
  }

  // ---- 4. Three quantities ---------------------------------------------
  {
    const context = swPick(rng, TRIPLE_CONTEXTS);
    const [first, second, third] = coprimeTriple(rng, 2, 9);
    add(`${context.place} ${first} ${context.names[0]}, ${second} ${context.names[1]} and ${third} ${context.names[2]}. Write the ratio of the number of ${context.names[0]} to ${context.names[1]} to ${context.names[2]}.`,
      ratioText([first, second, third]));
  }

  // ---- 5. Simplest form, small common factor ---------------------------
  {
    const base = coprimePair(rng, 1, 7);
    const factor = swInt(rng, 2, 5);
    const terms = base.map(term => term * factor);
    add(`Write ${ratioText(terms)} in its simplest form.`, ratioText(base));
  }

  // ---- 6. Simplest form, bigger common factor --------------------------
  {
    const base = coprimePair(rng, 2, 9);
    const factor = swPick(rng, [6, 7, 8, 9, 10, 12]);
    const terms = base.map(term => term * factor);
    add(`Write ${ratioText(terms)} in its simplest form.`, ratioText(base));
  }

  // ---- 7. Simplest form, three terms ----------------------------------
  {
    const base = coprimeTriple(rng, 1, 7);
    const factor = swPick(rng, [2, 3, 4, 5, 6, 8]);
    const terms = base.map(term => term * factor);
    add(`Write ${ratioText(terms)} in its simplest form.`, ratioText(base));
  }

  // ---- 8. Ratio of two quantities in different units -------------------
  {
    const pair = swPick(rng, UNIT_PAIRS);
    const smallValue = swPick(rng, pair.smallValues);
    const bigValue = swPick(rng, pair.bigValues);
    const smallFirst = rng() < 0.5;
    let smallText, bigText;
    if (pair.moneyPair) {
      smallText = `${smallValue} cents`;
      bigText = swMoney(bigValue);
    } else {
      smallText = `${smallValue} ${pair.small}`;
      bigText = `${bigValue} ${bigValue === 1 && pair.bigSingular ? pair.bigSingular : pair.big}`;
    }
    const inSmallUnits = smallFirst ? [smallValue, bigValue * pair.perBig] : [bigValue * pair.perBig, smallValue];
    add(`Find the ratio of ${smallFirst ? smallText : bigText} to ${smallFirst ? bigText : smallText}. Give your answer in its simplest form.`,
      ratioText(simplestForm(inSmallUnits)));
  }

  // ---- 9. Ratio of two given quantities, simplest form -----------------
  {
    const names = swPick(rng, NAME_PAIRS);
    const base = coprimePair(rng, 2, 9);
    const factor = swPick(rng, [4, 5, 6, 8, 10, 12]);
    const item = swPick(rng, ["stickers", "marbles", "cards", "beads", "stamps"]);
    add(`${names[0]} has ${base[0] * factor} ${item} and ${names[1]} has ${base[1] * factor} ${item}. Find the ratio of the number of ${names[0]}'s ${item} to the number of ${names[1]}'s ${item} in its simplest form.`,
      ratioText(base));
  }

  // ---- 10. Missing second term (multiply) ------------------------------
  {
    const [first, second] = coprimePair(rng, 2, 9);
    const factor = swInt(rng, 3, 9);
    add(`Find the missing number: ${first} : ${second} = ${first * factor} : ?`, swFmt(second * factor));
  }

  // ---- 11. Missing first term (multiply) -------------------------------
  {
    const [first, second] = coprimePair(rng, 2, 9);
    const factor = swInt(rng, 4, 12);
    add(`Find the missing number: ${first} : ${second} = ? : ${second * factor}`, swFmt(first * factor));
  }

  // ---- 12. Missing term (divide) ---------------------------------------
  {
    const [first, second] = coprimePair(rng, 2, 9);
    const factor = swInt(rng, 3, 9);
    const hideFirst = rng() < 0.5;
    if (hideFirst) add(`Find the missing number: ${first * factor} : ${second * factor} = ? : ${second}`, swFmt(first));
    else add(`Find the missing number: ${first * factor} : ${second * factor} = ${first} : ?`, swFmt(second));
  }

  // ---- 13. Missing term in a three-term ratio --------------------------
  {
    const [first, second, third] = coprimeTriple(rng, 2, 8);
    const factor = swInt(rng, 3, 8);
    add(`Find the missing number: ${first} : ${second} : ${third} = ${first * factor} : ? : ${third * factor}`, swFmt(second * factor));
  }

  // ---- 14. Pick the equivalent ratio -----------------------------------
  {
    const [first, second] = coprimePair(rng, 2, 7);
    const factor = swInt(rng, 2, 6);
    const equivalent = ratioText([first * factor, second * factor]);
    const addedInstead = ratioText([first + factor, second + factor]);   // never equivalent, because first ≠ second
    const options = swShuffle(rng, [equivalent, addedInstead]);
    add(`Which of these is equivalent to ${first} : ${second}, ${options[0]} or ${options[1]}?`, equivalent);
  }

  // ---- 15. Share money between two people ------------------------------
  {
    const names = swPick(rng, NAME_PAIRS);
    const [first, second] = coprimePair(rng, 1, 7);
    const unitValue = swPick(rng, [4, 5, 6, 8, 9, 10, 12, 15, 20]);
    const total = (first + second) * unitValue;
    const wantSmaller = rng() < 0.5;
    const share = (wantSmaller ? Math.min(first, second) : Math.max(first, second)) * unitValue;
    add(`${names[0]} and ${names[1]} share ${swMoney(total)} in the ratio ${first} : ${second}. How much is the ${wantSmaller ? "smaller" : "larger"} share?`,
      swMoney(share));
  }

  // ---- 16. One person's share ------------------------------------------
  {
    const names = swPick(rng, NAME_PAIRS);
    const [first, second] = coprimePair(rng, 2, 9);
    const unitValue = swPick(rng, [6, 7, 8, 9, 11, 12, 15, 25]);
    const total = (first + second) * unitValue;
    const item = swPick(rng, ["sweets", "stickers", "marbles", "cards"]);
    const askSecond = rng() < 0.5;
    add(`${total} ${item} are shared between ${names[0]} and ${names[1]} in the ratio ${first} : ${second}. How many ${item} does ${askSecond ? names[1] : names[0]} get?`,
      `${swFmt((askSecond ? second : first) * unitValue)} ${item}`);
  }

  // ---- 17. Divide a length into three parts ----------------------------
  {
    const [first, second, third] = coprimeTriple(rng, 1, 6);
    const unitValue = swPick(rng, [5, 6, 8, 10, 12, 15, 20]);
    const total = (first + second + third) * unitValue;
    const wantLongest = rng() < 0.5;
    const piece = (wantLongest ? Math.max(first, second, third) : Math.min(first, second, third)) * unitValue;
    add(`A ribbon ${swFmt(total)} cm long is cut into three pieces in the ratio ${first} : ${second} : ${third}. How long is the ${wantLongest ? "longest" : "shortest"} piece?`,
      `${swFmt(piece)} cm`);
  }

  // ---- 18. One quantity is known, find the other -----------------------
  {
    const context = swPick(rng, GROUP_CONTEXTS);
    const [first, second] = coprimePair(rng, 2, 9);
    const unitValue = swInt(rng, 4, 12);
    add(`The ratio of the number of ${context.first} to the number of ${context.second} is ${first} : ${second}. There are ${first * unitValue} ${context.first}. How many ${context.second} are there?`,
      `${swFmt(second * unitValue)} ${context.second}`);
  }

  // ---- 19. The difference is known, find the total ---------------------
  {
    const names = swPick(rng, NAME_PAIRS);
    let [first, second] = coprimePair(rng, 2, 9);
    if (first < second) [first, second] = [second, first];   // the first person has more
    const unitValue = swPick(rng, [5, 6, 8, 9, 10, 12, 15]);
    const difference = (first - second) * unitValue;
    const total = (first + second) * unitValue;
    add(`The ratio of ${names[0]}'s savings to ${names[1]}'s savings is ${first} : ${second}. ${names[0]} has ${swMoney(difference)} more than ${names[1]}. How much do they have altogether?`,
      swMoney(total));
  }

  // ---- 20. Two ratios with one shared quantity -------------------------
  {
    const names = swPick(rng, NAME_TRIPLES);
    // A : B = first : shared   and   B : C = (shared × scale) : third.
    // Multiply the first ratio by "scale" so that B matches.
    const shared = swInt(rng, 2, 4);
    const scale = swInt(rng, 2, 3);
    let first = swInt(rng, 1, 5);
    while (swGcd(first, shared) !== 1) first = swInt(rng, 1, 5);
    let third = swInt(rng, 3, 11);
    while (swGcd(third, shared * scale) !== 1) third = swInt(rng, 3, 11);
    const item = swPick(rng, ["stickers", "marbles", "cards"]);
    add(`The ratio of the number of ${names[0]}'s ${item} to the number of ${names[1]}'s ${item} is ${first} : ${shared}. The ratio of the number of ${names[1]}'s ${item} to the number of ${names[2]}'s ${item} is ${shared * scale} : ${third}. Write the ratio ${names[0]} : ${names[1]} : ${names[2]}.`,
      ratioText([first * scale, shared * scale, third]));
  }

  return items;
}

// ---------------------------------------------------------------------
// The topic
// ---------------------------------------------------------------------
export default {
  id: "p5-14-ratio",
  appTitle: "Ratio",

  notes: {
    big: "A ratio compares two or three quantities by counting equal units. The ratio 2 : 3 means 2 units of the first quantity for every 3 units of the second, and every unit is the same size.",

    learn: [
      "I can read and write a ratio such as 2 : 3 or 2 : 3 : 5 in the correct order, and show it with a bar model.",
      "I can find equivalent ratios by multiplying or dividing every term by the same number, and use them to find a missing term.",
      "I can write a ratio in its simplest form, including the ratio of two or three given quantities.",
      "I can divide a quantity in a given ratio by finding the value of 1 unit.",
      "I can solve word problems with up to 2 steps by matching the number I know to the correct number of units.",
    ],

    keyIdeas: [
      {
        title: "Order matters, units do not appear",
        text: "3 red and 5 blue: red to blue is 3 : 5, but blue to red is 5 : 3.\nA ratio has no units, so change both quantities to the same unit first: 50 cm to 2 m is 50 : 200 = 1 : 4.",
      },
      {
        title: "Equivalent ratios and simplest form",
        text: "Multiply or divide EVERY term by the same number: 2 : 3 = 4 : 6 = 10 : 15.\nA ratio is in its simplest form when the only common factor of its terms is 1: 12 : 18 = 2 : 3 (divide both by 6).",
      },
      {
        title: "Missing term",
        text: "Find what one term was multiplied or divided by, then do the same to the other term.\n3 : 5 = ? : 20. Since 5 × 4 = 20, the missing term is 3 × 4 = 12.",
      },
      {
        title: "Sharing in a ratio: find 1 unit",
        text: "Share $60 in the ratio 2 : 3. Total units = 2 + 3 = 5.\n5 units = $60, so 1 unit = $12. The shares are 2 × $12 = $24 and 3 × $12 = $36.",
      },
      {
        title: "Match the number to the right units",
        text: "For A : B = 5 : 2, the total is 7 units and the difference is 3 units.\nIf A has 18 more than B, then 3 units = 18 and 1 unit = 6.",
      },
    ],

    example: {
      question: "Ali, Ben and Chen have stickers in the ratio 2 : 3 : 5. Chen has 36 more stickers than Ali. How many stickers do the three boys have altogether?",
      steps: [
        "Draw a bar model: Ali has 2 units, Ben has 3 units and Chen has 5 units.",
        "Chen has 5 − 2 = 3 units more than Ali.",
        "3 units = 36, so 1 unit = 36 ÷ 3 = 12.",
        "Total number of units = 2 + 3 + 5 = 10.",
        "10 units = 10 × 12 = 120.",
      ],
      answer: "120 stickers",
    },

    vocab: [
      { term: "ratio", meaning: "A way to compare two or three quantities, written with a colon, such as 2 : 3. We read it as \"2 to 3\"." },
      { term: "term", meaning: "Each number in a ratio. In 2 : 3 : 5 the terms are 2, 3 and 5." },
      { term: "unit (or part)", meaning: "One of the equal boxes in a bar model. In 2 : 3, one bar has 2 units and the other has 3 units." },
      { term: "equivalent ratios", meaning: "Ratios that show the same comparison, such as 2 : 3, 4 : 6 and 20 : 30." },
      { term: "simplest form", meaning: "A ratio whose terms have no common factor other than 1, such as 2 : 3." },
      { term: "common factor", meaning: "A number that divides every term exactly. 6 is a common factor of 12 and 18." },
    ],

    watchOut: [
      "Writing the terms in the wrong order. Follow the order in the question: \"girls to boys\" puts the girls first.",
      "Dividing the total by one term instead of by the total number of units. To share 60 in the ratio 2 : 3, divide by 5, not by 2 or 3.",
      "Adding the same number to each term. 2 : 3 is NOT equal to 4 : 5. Equivalent ratios come from multiplying or dividing only.",
    ],
  },

  drill: {
    title: "Quick drill: ratios, simplest form and sharing",
    instructions: "Write each ratio with a colon, like 3 : 4. Give ratios in their simplest form when asked. No calculator.",
    make: makeRatioDrill,
  },

  problemSums: [
    {
      id: "sw27_p5_14_q1",
      title: "Apples and oranges",
      marks: 2,
      los: ["P5.RAT.1.4", "P5.RAT.1.5"],
      text: "A fruit stall has 48 apples and 60 oranges.\n(a) Find the ratio of the number of apples to the number of oranges. Give your answer in its simplest form.\n(b) Find the ratio of the number of oranges to the total number of fruits. Give your answer in its simplest form.",
      expected: "(a) 4 : 5 (b) 5 : 9",
      working: [
        "(a) Apples : oranges = 48 : 60",
        "Divide both terms by 12: 48 ÷ 12 = 4 and 60 ÷ 12 = 5",
        "Apples : oranges = 4 : 5",
        "(b) Total number of fruits = 48 + 60 = 108",
        "Oranges : total = 60 : 108",
        "Divide both terms by 12: 60 ÷ 12 = 5 and 108 ÷ 12 = 9",
        "Oranges : total = 5 : 9",
      ],
    },
    {
      id: "sw27_p5_14_q2",
      title: "Sharing prize money",
      marks: 3,
      los: ["P5.RAT.1.1", "P5.RAT.1.3", "P5.RAT.1.7"],
      text: "Mr Lim shared $420 among Aini, Bala and Chloe in the ratio 2 : 3 : 7.\n(a) How much did Bala receive?\n(b) How much more did Chloe receive than Aini?",
      expected: "(a) $105 (b) $175",
      working: [
        "Total number of units = 2 + 3 + 7 = 12",
        "12 units = $420",
        "1 unit = $420 ÷ 12 = $35",
        "(a) Bala received 3 units = 3 × $35 = $105",
        "(b) Chloe received 7 − 2 = 5 units more than Aini",
        "5 units = 5 × $35 = $175",
      ],
    },
    {
      id: "sw27_p5_14_q3",
      title: "Three colours of beads",
      marks: 4,
      los: ["P5.RAT.1.1", "P5.RAT.1.7"],
      text: "Siti has red, blue and green beads. The ratio of the number of red beads to the number of blue beads to the number of green beads is 3 : 5 : 4. There are 18 more blue beads than red beads.\n(a) How many green beads does Siti have?\n(b) How many beads does Siti have altogether?",
      expected: "(a) 36 green beads (b) 108 beads",
      working: [
        "Red has 3 units, blue has 5 units and green has 4 units.",
        "Blue has 5 − 3 = 2 units more than red.",
        "2 units = 18",
        "1 unit = 18 ÷ 2 = 9",
        "(a) Green beads = 4 units = 4 × 9 = 36",
        "(b) Total number of units = 3 + 5 + 4 = 12",
        "Total number of beads = 12 × 9 = 108",
      ],
    },
    {
      id: "sw27_p5_14_q4",
      title: "Two ratios, three boys",
      marks: 4,
      los: ["P5.RAT.1.2", "P5.RAT.1.6", "P5.RAT.1.7"],
      text: "The ratio of the number of Ahmad's stickers to the number of Bryan's stickers is 2 : 3. The ratio of the number of Bryan's stickers to the number of Chen's stickers is 6 : 7.\n(a) Find the ratio of the number of Ahmad's stickers to the number of Bryan's stickers to the number of Chen's stickers.\n(b) The three boys have 204 stickers altogether. How many stickers does Chen have?",
      expected: "(a) 4 : 6 : 7 (b) 84 stickers",
      working: [
        "(a) Bryan appears in both ratios, so make Bryan's term the same in both.",
        "Ahmad : Bryan = 2 : 3 = 4 : 6 (multiply both terms by 2)",
        "Bryan : Chen = 6 : 7",
        "Ahmad : Bryan : Chen = 4 : 6 : 7",
        "(b) Total number of units = 4 + 6 + 7 = 17",
        "17 units = 204",
        "1 unit = 204 ÷ 17 = 12",
        "Chen has 7 units = 7 × 12 = 84 stickers",
      ],
    },
  ],
};
