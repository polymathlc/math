// =====================================================================
// P4 · Topic 5 · Mixed Numbers and Improper Fractions  (Term 2, Weeks 1–2)
//
// MOE Primary Mathematics Syllabus (2021):
//   P4.FR.1.1  mixed numbers, improper fractions and their relationships
//
// The worksheet content for the topic: the notes page, the 20-item drill
// generator (repeatable from its seed) and four built-in problem sums.
// The interactive app is concept-apps/p4/05-mixed-numbers.html.
//
// Notation is the bank's plain text: "3/4", "2 3/4", a new line is "\n".
// A mixed number is always written with its fraction part in simplest form
// unless a question deliberately asks for a given number of pieces.
// =====================================================================
import { swRng, swInt, swPick, swShuffle, swGcd, swFrac } from "../../syllabus-kit.js";

// ---------------------------------------------------------------------
// Small helpers for the drill generator
// ---------------------------------------------------------------------

// The denominators a P4 pupil meets (not more than 12).
const DENOMINATORS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12];
const EASY_DENOMINATORS = [2, 3, 4, 5, 6, 8];

// The names of the pieces, for "How many fifths …?" questions.
const PIECE_NAMES = {
  2: "halves", 3: "thirds", 4: "quarters", 5: "fifths", 6: "sixths", 7: "sevenths",
  8: "eighths", 9: "ninths", 10: "tenths", 12: "twelfths",
};

// A numerator that makes a proper fraction in simplest form: 3/4, never 2/4.
function simplestNumerator(rng, denominator) {
  const choices = [];
  for (let numerator = 1; numerator < denominator; numerator++) {
    if (swGcd(numerator, denominator) === 1) choices.push(numerator);
  }
  return swPick(rng, choices);
}

// A mixed number made of a whole number and a proper fraction in simplest form.
//   returns { whole, numerator, denominator, top }   (top = the improper numerator)
function makeMixed(rng, denominators, wholeLow, wholeHigh) {
  const denominator = swPick(rng, denominators);
  const numerator = simplestNumerator(rng, denominator);
  const whole = swInt(rng, wholeLow, wholeHigh);
  return { whole, numerator, denominator, top: whole * denominator + numerator };
}

function mixedText(mixed) {
  return `${mixed.whole} ${mixed.numerator}/${mixed.denominator}`;
}

// ---------------------------------------------------------------------
// The drill: 20 items, easy → harder, all on P4.FR.1.1.
//   1      proper or improper?
//   2–4    a whole and whole numbers as improper fractions (and back)
//   5–8    mixed number → improper fraction
//   9–12   improper fraction → mixed number
//   13–14  the missing number
//   15     improper fraction → mixed number in simplest form
//   16–18  "how many pieces?", comparing, the smallest of three
//   19–20  one-line word problems
// ---------------------------------------------------------------------
function makeDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const seen = new Set();

  // Adds the first item from the maker that has not been asked already.
  function add(maker) {
    let item = maker();
    for (let attempt = 0; attempt < 60 && seen.has(item.q); attempt++) item = maker();
    seen.add(item.q);
    items.push(item);
  }

  // 1. Proper or improper?
  add(() => {
    const denominator = swPick(rng, DENOMINATORS);
    const isImproper = rng() < 0.6;
    const numerator = isImproper ? swInt(rng, denominator + 1, denominator * 2 + 3) : swInt(rng, 1, denominator - 1);
    return {
      q: `Is ${numerator}/${denominator} a proper fraction or an improper fraction?`,
      a: isImproper ? "improper" : "proper",
      w: isImproper
        ? `The numerator ${numerator} is greater than the denominator ${denominator}, so it is more than 1: improper.`
        : `The numerator ${numerator} is smaller than the denominator ${denominator}, so it is less than 1: proper.`,
    };
  });

  // 2. One whole as an improper fraction
  add(() => {
    const denominator = swPick(rng, [3, 4, 5, 6, 7, 8, 9, 10, 12]);
    return { q: `1 = ?/${denominator}`, a: String(denominator), w: `1 whole has ${denominator} ${PIECE_NAMES[denominator]}: 1 = ${denominator}/${denominator}` };
  });

  // 3. A whole number as an improper fraction
  add(() => {
    const denominator = swPick(rng, [2, 3, 4, 5, 6, 8, 10]);
    const whole = swInt(rng, 2, 7);
    return { q: `${whole} = ?/${denominator}`, a: String(whole * denominator), w: `Each whole has ${denominator} ${PIECE_NAMES[denominator]}: ${whole} × ${denominator} = ${whole * denominator}` };
  });

  // 4. An improper fraction that is a whole number
  add(() => {
    const denominator = swPick(rng, [2, 3, 4, 5, 6, 7, 8, 9]);
    const whole = swInt(rng, 2, 9);
    return { q: `${whole * denominator}/${denominator} =`, a: String(whole), w: `Divide the numerator by the denominator: ${whole * denominator} ÷ ${denominator} = ${whole}` };
  });

  // 5–8. Mixed number → improper fraction (easy denominators first)
  const toImproper = (denominators, wholeLow, wholeHigh) => () => {
    const mixed = makeMixed(rng, denominators, wholeLow, wholeHigh);
    return { q: `Express ${mixedText(mixed)} as an improper fraction.`, a: `${mixed.top}/${mixed.denominator}`,
      w: `${mixed.whole} × ${mixed.denominator} + ${mixed.numerator} = ${mixed.top}, so ${mixedText(mixed)} = ${mixed.top}/${mixed.denominator}` };
  };
  add(toImproper([2, 3, 4], 1, 3));
  add(toImproper(EASY_DENOMINATORS, 2, 4));
  add(toImproper(DENOMINATORS, 3, 6));
  add(toImproper([7, 8, 9, 10, 12], 4, 9));

  // 9–12. Improper fraction → mixed number (the fraction part is already in simplest form)
  const toMixed = (denominators, wholeLow, wholeHigh) => () => {
    const mixed = makeMixed(rng, denominators, wholeLow, wholeHigh);
    return { q: `Express ${mixed.top}/${mixed.denominator} as a mixed number.`, a: mixedText(mixed),
      w: `${mixed.top} ÷ ${mixed.denominator} = ${mixed.whole} R ${mixed.numerator}, so ${mixed.top}/${mixed.denominator} = ${mixedText(mixed)}` };
  };
  add(toMixed([2, 3, 4], 1, 3));
  add(toMixed(EASY_DENOMINATORS, 2, 5));
  add(toMixed(DENOMINATORS, 3, 7));
  add(toMixed([7, 8, 9, 10, 12], 4, 9));

  // 13. The missing numerator of the improper fraction
  add(() => {
    const mixed = makeMixed(rng, DENOMINATORS, 2, 8);
    return { q: `${mixedText(mixed)} = ?/${mixed.denominator}`, a: String(mixed.top), w: `${mixed.whole} × ${mixed.denominator} + ${mixed.numerator} = ${mixed.top}` };
  });

  // 14. The missing numerator of the mixed number
  add(() => {
    const mixed = makeMixed(rng, DENOMINATORS, 2, 8);
    return { q: `${mixed.top}/${mixed.denominator} = ${mixed.whole} ?/${mixed.denominator}`, a: String(mixed.numerator), w: `Take away the wholes: ${mixed.top} − ${mixed.whole} × ${mixed.denominator} = ${mixed.numerator}` };
  });

  // 15. Improper fraction → mixed number in simplest form (the remainder needs simplifying)
  add(() => {
    const [denominator, numerator] = swPick(rng, [[4, 2], [6, 2], [6, 3], [6, 4], [8, 2], [8, 4], [8, 6], [9, 3], [9, 6], [10, 2], [10, 4], [10, 5], [10, 6], [10, 8], [12, 3], [12, 4], [12, 6], [12, 8], [12, 9]]);
    const whole = swInt(rng, 1, 5);
    const top = whole * denominator + numerator;
    return { q: `Express ${top}/${denominator} as a mixed number in its simplest form.`, a: swFrac(top, denominator),
      w: `${top} ÷ ${denominator} = ${whole} R ${numerator}: ${whole} ${numerator}/${denominator} in simplest form = ${swFrac(top, denominator)}` };
  });

  // 16. How many pieces are there in a mixed number?
  add(() => {
    const mixed = makeMixed(rng, DENOMINATORS, 2, 7);
    return { q: `How many ${PIECE_NAMES[mixed.denominator]} are there in ${mixedText(mixed)}?`, a: String(mixed.top),
      w: `${mixed.whole} × ${mixed.denominator} + ${mixed.numerator} = ${mixed.top}` };
  });

  // 17. Which is greater? An improper fraction against a mixed number
  //     (the same or related denominators, never equal).
  add(() => {
    for (let attempt = 0; attempt < 100; attempt++) {
      const [improperDenominator, mixedDenominator] = swPick(rng, [[4, 2], [6, 3], [8, 4], [6, 2], [10, 5], [8, 2], [12, 4], [12, 6], [5, 5], [7, 7], [9, 3]]);
      const whole = swInt(rng, 2, 5);
      const mixedNumerator = simplestNumerator(rng, mixedDenominator);
      const improperTop = whole * improperDenominator + swInt(rng, 1, improperDenominator - 1);
      const mixedValue = (whole * mixedDenominator + mixedNumerator) * improperDenominator;  // both × the two denominators
      const improperValue = improperTop * mixedDenominator;
      if (mixedValue === improperValue) continue;
      const improper = `${improperTop}/${improperDenominator}`;
      const mixed = `${whole} ${mixedNumerator}/${mixedDenominator}`;
      const [first, second] = rng() < 0.5 ? [improper, mixed] : [mixed, improper];
      const mixedTop = (whole * mixedDenominator + mixedNumerator) * (improperDenominator / mixedDenominator);
      return { q: `Which is greater: ${first} or ${second}?`, a: improperValue > mixedValue ? improper : mixed,
        w: `${mixed} = ${mixedTop}/${improperDenominator}. Compare ${mixedTop}/${improperDenominator} with ${improper}: greater = ${improperValue > mixedValue ? improper : mixed}` };
    }
    return { q: "Which is greater: 11/4 or 2 1/2?", a: "11/4", w: "2 1/2 = 10/4. Compare 10/4 with 11/4: greater = 11/4" };
  });

  // 18. The smallest of three: an improper fraction, a mixed number and a
  //     second improper fraction, all in halves, quarters and eighths (or thirds, sixths, twelfths).
  add(() => {
    for (let attempt = 0; attempt < 200; attempt++) {
      const family = swPick(rng, [[2, 4, 8], [3, 6, 12], [2, 4, 12], [5, 10, 10]]);
      const common = family[2];
      const whole = swInt(rng, 1, 3);
      const values = new Set();
      const choices = [];
      // an improper fraction in the middle denominator
      const firstDenominator = family[1];
      const firstTop = whole * firstDenominator + swInt(rng, 1, firstDenominator - 1);
      choices.push({ text: `${firstTop}/${firstDenominator}`, value: firstTop * (common / firstDenominator) });
      // a mixed number in the smallest denominator
      const mixedNumerator = simplestNumerator(rng, family[0]);
      choices.push({ text: `${whole} ${mixedNumerator}/${family[0]}`, value: (whole * family[0] + mixedNumerator) * (common / family[0]) });
      // an improper fraction in the largest denominator
      const lastTop = whole * common + swInt(rng, 1, common - 1);
      choices.push({ text: `${lastTop}/${common}`, value: lastTop });
      choices.forEach(choice => values.add(choice.value));
      if (values.size < 3) continue;
      const smallest = choices.reduce((best, choice) => (choice.value < best.value ? choice : best));
      const shown = swShuffle(rng, choices).map(choice => choice.text).join(", ");
      return { q: `Which is the smallest: ${shown}?`, a: smallest.text,
        w: `Use ${common} as the denominator: ${choices.map(choice => (/^\d+\/\d+$/.test(choice.text) && choice.text.endsWith(`/${common}`) ? choice.text : `${choice.text} = ${choice.value}/${common}`)).join(", ")}. Smallest = ${smallest.text}` };
    }
    return { q: "Which is the smallest: 9/4, 2 1/2, 17/8?", a: "17/8", w: "Use 8 as the denominator: 9/4 = 18/8, 2 1/2 = 20/8, 17/8. Smallest = 17/8" };
  });

  // 19. Word problem: a mixed number of things cut into equal pieces
  add(() => {
    const mixed = makeMixed(rng, [4, 6, 8, 10, 12], 2, 5);
    const stories = swShuffle(rng, [
      { text: `Each cake is cut into ${mixed.denominator} equal slices. How many slices are there in ${mixedText(mixed)} cakes?`, unit: "slices" },
      { text: `Each pizza is cut into ${mixed.denominator} equal slices. How many slices are there in ${mixedText(mixed)} pizzas?`, unit: "slices" },
      { text: `A chocolate bar has ${mixed.denominator} equal pieces. How many pieces are there in ${mixedText(mixed)} bars?`, unit: "pieces" },
    ]);
    return { q: stories[0].text, a: `${mixed.top} ${stories[0].unit}`, w: `${mixed.whole} × ${mixed.denominator} + ${mixed.numerator} = ${mixed.top}` };
  });

  // 20. Word problem: many small equal parts written as a mixed number
  add(() => {
    const story = swPick(rng, [
      { denominator: 4, text: count => `A jug is filled with ${count} cups of water. Each cup holds 1/4 ℓ. How many litres of water are in the jug? Give your answer as a mixed number.`, unit: "ℓ" },
      { denominator: 3, text: count => `Ravi joins ${count} pieces of string end to end. Each piece is 1/3 m long. How long is the string altogether? Give your answer as a mixed number.`, unit: "m" },
      { denominator: 5, text: count => `A baker uses ${count} scoops of flour. Each scoop holds 1/5 kg. How many kilograms of flour does he use? Give your answer as a mixed number.`, unit: "kg" },
    ]);
    const mixed = { whole: swInt(rng, 2, 6), numerator: simplestNumerator(rng, story.denominator), denominator: story.denominator };
    const count = mixed.whole * mixed.denominator + mixed.numerator;
    return { q: story.text(count), a: `${mixedText(mixed)} ${story.unit}`,
      w: `${count} ÷ ${story.denominator} = ${mixed.whole} R ${mixed.numerator}, so ${count} × 1/${story.denominator} = ${count}/${story.denominator} = ${mixedText(mixed)} ${story.unit}` };
  });

  return items;
}

// ---------------------------------------------------------------------
// The topic
// ---------------------------------------------------------------------
export default {
  id: "p4-05-mixed-numbers",
  appTitle: "Mixed Numbers and Improper Fractions",

  notes: {
    big: "Some fractions are more than 1 whole. We can write them in two ways: as an improper fraction such as 11/4, or as a mixed number such as 2 3/4. Both name the same amount, so we can change one into the other.",

    learn: [
      "I can tell proper fractions, improper fractions and mixed numbers apart.",
      "I can show a mixed number or an improper fraction with pictures and on a number line.",
      "I can change a mixed number into an improper fraction.",
      "I can change an improper fraction into a mixed number or a whole number.",
      "I can use mixed numbers and improper fractions to solve word problems.",
    ],

    keyIdeas: [
      {
        title: "Three kinds of fractions",
        text: "Proper fraction: numerator smaller than the denominator, less than 1 (3/4).\nImproper fraction: numerator equal to or greater than the denominator, 1 or more (4/4, 11/4).\nMixed number: a whole number and a proper fraction (2 3/4).",
      },
      {
        title: "Mixed number → improper fraction",
        text: "Change the wholes into pieces, then add the pieces you already have.\n2 3/4: 2 wholes = 2 × 4 = 8 quarters. 8 + 3 = 11 quarters, so 2 3/4 = 11/4.",
      },
      {
        title: "Improper fraction → mixed number",
        text: "Divide the numerator by the denominator. The quotient is the number of wholes; the remainder is the pieces left over.\n17/5: 17 ÷ 5 = 3 remainder 2, so 17/5 = 3 2/5.",
      },
      {
        title: "Sometimes it is a whole number",
        text: "When there is no remainder, the improper fraction is a whole number: 12/4 = 3.\nAny whole number can be written as an improper fraction too: 3 = 12/4 = 15/5.",
      },
      {
        title: "Same point on the number line",
        text: "On a number line marked in quarters, 11/4 and 2 3/4 are the same point: 3 quarters past 2. Change both to the same form to compare them.",
      },
    ],

    example: {
      question: "Mrs Goh cut some pies into 6 equal slices each. After a party, 23 slices were left.\n(a) Express the number of pies left as an improper fraction.\n(b) Express it as a mixed number.",
      steps: [
        "Each slice is 1/6 of a pie, so 23 slices = 23/6 of a pie.",
        "(a) 23/6 pies",
        "To change 23/6 into a mixed number, divide: 23 ÷ 6 = 3 remainder 5.",
        "3 groups of 6 slices make 3 whole pies, and 5 slices are left over: 5/6 of a pie.",
        "(b) 23/6 = 3 5/6 pies",
        "Check: 3 × 6 + 5 = 18 + 5 = 23 ✓",
      ],
      answer: "(a) 23/6 pies (b) 3 5/6 pies",
    },

    vocab: [
      { term: "proper fraction", meaning: "A fraction less than 1. The numerator is smaller than the denominator, such as 3/4." },
      { term: "improper fraction", meaning: "A fraction equal to or greater than 1. The numerator is equal to or greater than the denominator, such as 11/4." },
      { term: "mixed number", meaning: "A whole number and a proper fraction together, such as 2 3/4 (two and three quarters)." },
      { term: "numerator", meaning: "The top number: how many pieces we have." },
      { term: "denominator", meaning: "The bottom number: how many equal pieces make 1 whole." },
      { term: "remainder", meaning: "What is left over after dividing. 17 ÷ 5 = 3 remainder 2." },
    ],

    watchOut: [
      "Keep the denominator the same. 2 3/4 = 11/4, not 11/8 and not 5/4 (do not just add 2 + 3).",
      "Multiply the whole number by the DENOMINATOR, then add the numerator: 3 2/5 = (3 × 5 + 2)/5 = 17/5, not (3 × 2 + 5)/5.",
      "The remainder becomes the numerator, not the quotient: 17/5 = 3 2/5, not 2 3/5. Check: 3 × 5 + 2 = 17.",
    ],
  },

  drill: {
    title: "Quick drill: mixed numbers and improper fractions",
    instructions: "No calculator. Write the fraction part of a mixed number in its simplest form. Use the same denominator when you change a mixed number into an improper fraction.",
    make(seed) {
      return makeDrill(seed);
    },
  },

  problemSums: [
    {
      id: "sw27_p4_05_q1",
      title: "Pizza slices at a party",
      marks: 2,
      los: ["P4.FR.1.1"],
      text: "Mdm Wong cut 5 pizzas into quarters. Each pizza was cut into 4 equal slices. At a party, the children ate 17 slices.\n(a) Express the number of pizzas the children ate as an improper fraction.\n(b) Express your answer in (a) as a mixed number.",
      expected: "(a) 17/4 pizzas (b) 4 1/4 pizzas",
      working: [
        "(a) Each slice is 1/4 of a pizza, so 17 slices = 17/4 pizzas.",
        "17 ÷ 4 = 4 remainder 1: 4 whole pizzas and 1 slice (1/4 of a pizza).",
        "(b) 17/4 = 4 1/4 pizzas",
      ],
    },
    {
      id: "sw27_p4_05_q2",
      title: "Cutting a ribbon into thirds",
      marks: 3,
      los: ["P4.FR.1.1"],
      text: "Ali has a ribbon 4 2/3 m long. He cuts all of it into pieces. Each piece is 1/3 m long.\n(a) How many pieces of ribbon does he get?\n(b) He gives 4 pieces to his sister. What is the total length of the pieces he has left? Give your answer as a mixed number.",
      expected: "(a) 14 pieces (b) 3 1/3 m",
      working: [
        "(a) 4 2/3 = (4 × 3 + 2)/3 = 14/3",
        "14/3 m is 14 thirds of a metre, and each piece is 1/3 m, so he gets 14 pieces.",
        "(b) Pieces left = 14 − 4 = 10. 10 pieces of 1/3 m = 10/3 m",
        "10 ÷ 3 = 3 remainder 1, so 10/3 = 3 1/3. The pieces left are 3 1/3 m long altogether.",
      ],
    },
    {
      id: "sw27_p4_05_q3",
      title: "Filling cups with juice",
      marks: 4,
      los: ["P4.FR.1.1"],
      text: "Each cup holds 1/4 ℓ of juice. Siti has 3 3/4 ℓ of orange juice and 2 1/4 ℓ of apple juice.\n(a) How many cups can she fill with the orange juice?\n(b) She has 30 empty cups. She fills cups with all the orange juice and all the apple juice. How many more litres of juice does she need to fill the rest of the cups? Give your answer as a mixed number in its simplest form.",
      expected: "(a) 15 cups (b) 1 1/2 ℓ",
      working: [
        "(a) 3 3/4 = (3 × 4 + 3)/4 = 15/4",
        "15/4 ℓ is 15 quarter-litres, so she can fill 15 cups with orange juice.",
        "(b) 2 1/4 = (2 × 4 + 1)/4 = 9/4, so the apple juice fills 9 cups.",
        "Cups filled = 15 + 9 = 24. Cups still empty = 30 − 24 = 6",
        "Juice needed = 6 quarter-litres = 6/4 ℓ. 6 ÷ 4 = 1 remainder 2, so 6/4 = 1 2/4 = 1 1/2 ℓ more juice.",
      ],
    },
    {
      id: "sw27_p4_05_q4",
      title: "Muffins packed in boxes",
      marks: 5,
      los: ["P4.FR.1.1", "P4.WN.3.3"],
      text: "Mr Tan packs muffins into boxes. Each box holds 6 muffins when it is full.\nOn Monday he baked 47 muffins.\n(a) How many boxes of muffins did he bake on Monday? Give your answer as a mixed number.\nOn Tuesday he baked enough muffins to fill 5 2/3 boxes.\n(b) How many muffins did he bake on Tuesday?\n(c) He wants to pack all the muffins from both days into full boxes, with none left over. What is the smallest number of extra muffins he must bake?",
      expected: "(a) 7 5/6 boxes (b) 34 muffins (c) 3 muffins",
      working: [
        "(a) Each muffin is 1/6 of a box. 47 muffins = 47/6 boxes. 47 ÷ 6 = 7 remainder 5, so 47/6 = 7 5/6 boxes.",
        "(b) 5 2/3 = 5 4/6 (2/3 = 4/6)",
        "5 4/6 = (5 × 6 + 4)/6 = 34/6, so he baked 34 muffins on Tuesday.",
        "(c) Muffins on both days = 47 + 34 = 81",
        "81 ÷ 6 = 13 remainder 3: 13 full boxes and 3 left over. To fill the 14th box he needs 6 − 3 = 3 more muffins.",
        "Check: 81 + 3 = 84 = 14 × 6 ✓",
      ],
    },
  ],
};
