// =====================================================================
// P5 · Topic 03 · Fraction and Division  (Term 1, Weeks 6–7)
//
// MOE 2021 learning objectives covered here:
//   P5.FR.1.1  dividing a whole number by a whole number with the quotient
//              as a fraction  (a ÷ b = a/b, answers as mixed numbers too)
//   P5.FR.1.2  converting fractions to decimals (by making the denominator
//              10, 100 or 1000, and by division; rounding to 2 or 3
//              decimal places where the division does not end)
//
// The worksheet engine reads the default export: the notes page, the
// 20-item quick drill (repeatable from a seed) and four built-in problem
// sums. All text is the bank's plain notation: "3/4", "1 1/6", "$4.50".
// =====================================================================

import { swRng, swInt, swPick, swShuffle, swGcd, swFrac } from "../../syllabus-kit.js";

// ---------------------------------------------------------------------
// Small exact helpers (whole-number arithmetic only, so no floating-point
// noise can ever reach an answer key).
// ---------------------------------------------------------------------

// The exact decimal for numerator ÷ denominator when the division ends
// (the denominator has no prime factors other than 2 and 5).
// exactDecimal(3, 8) → "0.375", exactDecimal(7, 4) → "1.75".
function exactDecimal(numerator, denominator) {
  const whole = Math.floor(numerator / denominator);
  let remainder = numerator % denominator;
  let digits = "";
  let guard = 0;
  while (remainder !== 0 && guard < 12) {
    remainder *= 10;
    digits += String(Math.floor(remainder / denominator));
    remainder %= denominator;
    guard += 1;
  }
  return digits ? `${whole}.${digits}` : String(whole);
}

// numerator ÷ denominator rounded (half up) to a number of decimal places,
// always showing every place: roundedDecimal(2, 7, 2) → "0.29".
function roundedDecimal(numerator, denominator, places) {
  const scale = 10 ** places;
  const scaled = Math.floor((2 * numerator * scale + denominator) / (2 * denominator));
  const whole = Math.floor(scaled / scale);
  const fraction = String(scaled % scale).padStart(places, "0");
  return `${whole}.${fraction}`;
}

// ---------------------------------------------------------------------
// One-line working for the drill app (no rng here).
// ---------------------------------------------------------------------
// a/b → a fraction over 10, 100 or 1000 (b has only 2s and 5s as factors).
function overPowerOfTen(numerator, denominator) {
  let power = 10;
  while (power % denominator !== 0) power *= 10;
  const k = power / denominator;
  return { k, top: numerator * k, power };
}
function decimalWork(numerator, denominator, lead) {
  const { k, top, power } = overPowerOfTen(numerator, denominator);
  const start = lead || `${numerator}/${denominator}`;
  return k === 1
    ? `${start} = ${top}/${power} = ${exactDecimal(numerator, denominator)}`
    : `× ${k} top and bottom: ${start} = ${top}/${power} = ${exactDecimal(numerator, denominator)}`;
}
function simplifyWork(numerator, denominator) {
  const g = swGcd(numerator, denominator);
  return `${numerator} ÷ ${denominator} = ${numerator}/${denominator}. Divide both by ${g}: ${numerator}/${denominator} = ${swFrac(numerator, denominator)}`;
}
function mixedWork(numerator, denominator) {
  const whole = Math.floor(numerator / denominator), rest = numerator % denominator;
  const g = swGcd(rest, denominator);
  return g > 1
    ? `${numerator} ÷ ${denominator} = ${whole} remainder ${rest} → ${whole} ${rest}/${denominator}; ÷ ${g} top and bottom = ${swFrac(numerator, denominator)}`
    : `${numerator} ÷ ${denominator} = ${whole} remainder ${rest}, so ${numerator} ÷ ${denominator} = ${swFrac(numerator, denominator)}`;
}
// Divide to one more place than asked, then round.
function roundWork(numerator, denominator, places) {
  const scale = 10 ** (places + 1);
  const scaled = Math.floor(numerator * scale / denominator);
  const shown = `${Math.floor(scaled / scale)}.${String(scaled % scale).padStart(places + 1, "0")}`;
  const next = scaled % 10;
  return `Divide to ${places + 1} places: ${numerator} ÷ ${denominator} → ${shown}…; the next digit is ${next}, so round ${next >= 5 ? "up" : "down"} = ${roundedDecimal(numerator, denominator, places)}`;
}

// A pair { a, b } with a < b that is already in simplest form.
function properCoprimePair(rng, smallestDenominator, largestDenominator) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const b = swInt(rng, smallestDenominator, largestDenominator);
    const a = swInt(rng, 1, b - 1);
    if (swGcd(a, b) === 1 && a !== 1) return { a, b };
  }
  return { a: 3, b: 7 };
}

// A pair { a, b } with a < b that still needs simplifying (common factor > 1).
function properReduciblePair(rng) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const factor = swPick(rng, [2, 3, 4, 5, 6]);
    const smallDenominator = swInt(rng, 3, 9);
    const smallNumerator = swInt(rng, 1, smallDenominator - 1);
    if (swGcd(smallNumerator, smallDenominator) !== 1) continue;
    if (smallDenominator * factor > 48) continue;
    return { a: smallNumerator * factor, b: smallDenominator * factor };
  }
  return { a: 6, b: 8 };
}

// A pair { a, b } with a > b, not a whole-number answer, already coprime.
function improperCoprimePair(rng) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const b = swInt(rng, 3, 9);
    const a = swInt(rng, b + 1, b * 6);
    if (a % b !== 0 && swGcd(a, b) === 1) return { a, b };
  }
  return { a: 17, b: 5 };
}

// A pair { a, b } with a > b whose fraction part must be simplified.
function improperReduciblePair(rng) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const b = swPick(rng, [4, 6, 8, 9, 10, 12]);
    const a = swInt(rng, b + 1, b * 5);
    const common = swGcd(a, b);
    if (a % b !== 0 && common > 1) return { a, b };
  }
  return { a: 14, b: 4 };
}

// ---------------------------------------------------------------------
// The drill: 20 items, easy → harder, every objective covered.
//   1–4    a ÷ b as a proper fraction (the last two need simplifying)
//   5–8    a ÷ b as a mixed number (the last two need simplifying)
//   9–10   a fraction back into a division / a missing dividend
//   11–14  fraction → decimal by making the denominator 10, 100 or 1000
//   15–17  a ÷ b and a mixed number as a decimal (by division)
//   18–20  decimals correct to 2 or 3 decimal places
// ---------------------------------------------------------------------
function makeDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const usedQuestions = new Set();

  // Add an item only if its question has not been used; report success.
  function add(question, answer, working) {
    if (usedQuestions.has(question)) return false;
    usedQuestions.add(question);
    items.push({ q: question, a: String(answer), w: working });
    return true;
  }
  // Keep asking a builder for an item until a fresh one is added.
  function addFresh(builder) {
    for (let attempt = 0; attempt < 60; attempt++) {
      const made = builder();
      if (made && add(made.q, made.a, made.w)) return;
    }
    // A builder that somehow ran dry still must not shorten the sheet.
    add(`Write ${items.length + 2} ÷ ${items.length + 31} as a fraction in its simplest form.`, swFrac(items.length + 2, items.length + 31),
      swGcd(items.length + 2, items.length + 31) > 1 ? simplifyWork(items.length + 2, items.length + 31) : `${items.length + 2} ÷ ${items.length + 31} = ${swFrac(items.length + 2, items.length + 31)}`);
  }

  // --- 1–2: a ÷ b = a/b, already in simplest form ---------------------
  addFresh(() => {
    const { a, b } = properCoprimePair(rng, 3, 9);
    return { q: `Write ${a} ÷ ${b} as a fraction.`, a: swFrac(a, b), w: `${a} things shared among ${b}: each gets ${a}/${b}, so ${a} ÷ ${b} = ${a}/${b}` };
  });
  addFresh(() => {
    const { a, b } = properCoprimePair(rng, 7, 15);
    return { q: `Write ${a} ÷ ${b} as a fraction.`, a: swFrac(a, b), w: `The dividend goes on top, the divisor below: ${a} ÷ ${b} = ${a}/${b}` };
  });

  // --- 3–4: a ÷ b where the fraction must be simplified ----------------
  for (let count = 0; count < 2; count++) {
    addFresh(() => {
      const { a, b } = properReduciblePair(rng);
      return { q: `Write ${a} ÷ ${b} as a fraction in its simplest form.`, a: swFrac(a, b), w: simplifyWork(a, b) };
    });
  }

  // --- 5–6: a ÷ b as a mixed number -----------------------------------
  for (let count = 0; count < 2; count++) {
    addFresh(() => {
      const { a, b } = improperCoprimePair(rng);
      return { q: `Write ${a} ÷ ${b} as a mixed number.`, a: swFrac(a, b), w: mixedWork(a, b) };
    });
  }

  // --- 7–8: a ÷ b as a mixed number in simplest form -------------------
  for (let count = 0; count < 2; count++) {
    addFresh(() => {
      const { a, b } = improperReduciblePair(rng);
      return { q: `Write ${a} ÷ ${b} as a mixed number in its simplest form.`, a: swFrac(a, b), w: mixedWork(a, b) };
    });
  }

  // --- 9: a fraction written back as a division ------------------------
  addFresh(() => {
    const { a, b } = properCoprimePair(rng, 5, 12);
    return { q: `Fill in the blanks: ${a}/${b} = ___ ÷ ___`, a: `${a} ÷ ${b}`, w: `A fraction is the top divided by the bottom: ${a}/${b} = ${a} ÷ ${b}` };
  });

  // --- 10: the missing dividend of a mixed-number quotient -------------
  addFresh(() => {
    const b = swInt(rng, 3, 9);
    const whole = swInt(rng, 2, 6);
    const rest = swInt(rng, 1, b - 1);
    if (swGcd(rest, b) !== 1) return null;
    const a = whole * b + rest;
    return { q: `Find the missing number: ___ ÷ ${b} = ${whole} ${rest}/${b}`, a: String(a), w: `${whole} wholes of ${b} parts, plus ${rest} more: ${whole} × ${b} + ${rest} = ${a}` };
  });

  // --- 11: tenths (denominator 2 or 5) ---------------------------------
  addFresh(() => {
    const b = swPick(rng, [2, 5, 5, 5]);
    const a = b === 2 ? 1 : swInt(rng, 1, 4);
    return { q: `Write ${a}/${b} as a decimal.`, a: exactDecimal(a, b), w: decimalWork(a, b) };
  });

  // --- 12–13: hundredths (denominator 4, 20, 25 or 50) ------------------
  const hundredthDenominators = swShuffle(rng, [4, 20, 25, 50]);
  for (let count = 0; count < 2; count++) {
    const b = hundredthDenominators[count];
    addFresh(() => {
      const a = swInt(rng, 1, b - 1);
      if (swGcd(a, b) !== 1) return null;
      return { q: `Write ${a}/${b} as a decimal.`, a: exactDecimal(a, b), w: decimalWork(a, b) };
    });
  }

  // --- 14: thousandths (denominator 8, 40, 125, 200, 250 or 500) --------
  addFresh(() => {
    const b = swPick(rng, [8, 8, 40, 125, 200, 250, 500]);
    const a = swInt(rng, 1, Math.min(b - 1, 99));
    if (swGcd(a, b) !== 1) return null;
    // Keep only the fractions that truly need thousandths.
    if ((a * 100) % b === 0) return null;
    return { q: `Write ${a}/${b} as a decimal.`, a: exactDecimal(a, b), w: decimalWork(a, b) };
  });

  // --- 15–16: a ÷ b with the answer as a decimal -------------------------
  addFresh(() => {
    const b = swPick(rng, [4, 5, 20, 25]);
    const a = swInt(rng, b + 1, b * 4);
    if (a % b === 0) return null;
    return { q: `Find ${a} ÷ ${b}. Give your answer as a decimal.`, a: exactDecimal(a, b), w: decimalWork(a, b, `${a} ÷ ${b} = ${a}/${b}`) };
  });
  addFresh(() => {
    const b = 8;
    const a = swInt(rng, 9, 47);
    if (a % 2 === 0) return null;
    return { q: `Find ${a} ÷ ${b}. Give your answer as a decimal.`, a: exactDecimal(a, b), w: decimalWork(a, b, `${a} ÷ ${b} = ${a}/${b}`) };
  });

  // --- 17: a mixed number as a decimal ----------------------------------
  addFresh(() => {
    const b = swPick(rng, [4, 5, 8, 20, 25]);
    const whole = swInt(rng, 2, 9);
    const rest = swInt(rng, 1, b - 1);
    if (swGcd(rest, b) !== 1) return null;
    return { q: `Write ${whole} ${rest}/${b} as a decimal.`, a: exactDecimal(whole * b + rest, b), w: `${rest}/${b} = ${overPowerOfTen(rest, b).top}/${overPowerOfTen(rest, b).power} = ${exactDecimal(rest, b)}, so ${whole} ${rest}/${b} = ${exactDecimal(whole * b + rest, b)}` };
  });

  // --- 18: a fraction correct to 2 decimal places ------------------------
  let fractionRoundedTo2Places = "";
  addFresh(() => {
    const b = swPick(rng, [3, 6, 7, 9, 11]);
    const a = swInt(rng, 1, b - 1);
    if (swGcd(a, b) !== 1) return null;
    fractionRoundedTo2Places = `${a}/${b}`;
    return { q: `Write ${a}/${b} as a decimal, correct to 2 decimal places.`, a: roundedDecimal(a, b, 2), w: roundWork(a, b, 2) };
  });

  // --- 19: a ÷ b (more than 1) correct to 2 decimal places ----------------
  addFresh(() => {
    const b = swPick(rng, [3, 6, 7, 9]);
    const a = swInt(rng, b + 1, b * 5);
    if (swGcd(a, b) !== 1) return null;
    return { q: `Find ${a} ÷ ${b}, correct to 2 decimal places.`, a: roundedDecimal(a, b, 2), w: roundWork(a, b, 2) };
  });

  // --- 20: a fraction correct to 3 decimal places ------------------------
  addFresh(() => {
    const b = swPick(rng, [7, 9, 11, 12, 13]);
    const a = swInt(rng, 2, b - 1);
    if (swGcd(a, b) !== 1) return null;
    if (`${a}/${b}` === fractionRoundedTo2Places) return null;   // not the same fraction as item 18
    return { q: `Write ${a}/${b} as a decimal, correct to 3 decimal places.`, a: roundedDecimal(a, b, 3), w: roundWork(a, b, 3) };
  });

  return items;
}

export default {
  id: "p5-03-fraction-and-division",
  appTitle: "Fraction and Division",

  notes: {
    big: "A fraction is a division in disguise: a ÷ b is the same number as a/b. Because of that, every fraction can also be written as a decimal, just by dividing.",
    learn: [
      "I can write a whole number divided by a whole number as a fraction: a ÷ b = a/b.",
      "I can give the answer of a division as a mixed number in its simplest form.",
      "I can change a fraction to a decimal by making its denominator 10, 100 or 1000.",
      "I can change a fraction to a decimal by dividing, and round the answer to 2 or 3 decimal places when the division does not end.",
    ],
    keyIdeas: [
      {
        title: "Sharing gives a fraction",
        text: "3 pizzas shared equally among 4 children: cut every pizza into 4 equal slices and give each child 1 slice from each pizza.\nEach child gets 3 quarters, so 3 ÷ 4 = 3/4.",
      },
      {
        title: "First number on top",
        text: "a ÷ b = a/b. The number being shared (the dividend) is the numerator. The number of equal shares (the divisor) is the denominator.\n2 ÷ 5 = 2/5, but 5 ÷ 2 = 5/2 = 2 1/2.",
      },
      {
        title: "More than 1? Write a mixed number",
        text: "17 ÷ 5 = 3 remainder 2. Share the remainder too: 2 ÷ 5 = 2/5.\nSo 17 ÷ 5 = 17/5 = 3 2/5. Always check that the fraction part is in its simplest form.",
      },
      {
        title: "Fraction to decimal, method 1",
        text: "Make the denominator 10, 100 or 1000 with an equivalent fraction.\n3/5 = 6/10 = 0.6      7/20 = 35/100 = 0.35      3/8 = 375/1000 = 0.375",
      },
      {
        title: "Fraction to decimal, method 2",
        text: "Divide the numerator by the denominator: 3/8 = 3 ÷ 8 = 0.375.\nIf the division never ends, round it: 2/7 = 2 ÷ 7 = 0.2857… ≈ 0.29 (2 decimal places).",
      },
    ],
    example: {
      question: "Mrs Tan had a rope 18 m long. She cut off 3 m and then cut the rest of the rope into 4 equal pieces.\n(a) Find the length of each piece. Give your answer as a mixed number.\n(b) Express the length of each piece as a decimal.",
      steps: [
        "Find what is left to cut: 18 − 3 = 15 m.",
        "Divide into 4 equal pieces: 15 ÷ 4 = 15/4.",
        "Change to a mixed number: 15 ÷ 4 = 3 remainder 3, so 15/4 = 3 3/4.",
        "Change the fraction part to a decimal: 3/4 = 75/100 = 0.75, so 3 3/4 = 3.75.",
        "Check: 4 × 3.75 = 15 ✓",
      ],
      answer: "(a) 3 3/4 m   (b) 3.75 m",
    },
    vocab: [
      { term: "dividend", meaning: "the number being divided (shared out); it becomes the numerator" },
      { term: "divisor", meaning: "the number you divide by (the number of equal shares); it becomes the denominator" },
      { term: "quotient", meaning: "the answer to a division" },
      { term: "mixed number", meaning: "a whole number and a proper fraction together, such as 3 2/5" },
      { term: "simplest form", meaning: "a fraction whose numerator and denominator have no common factor other than 1" },
      { term: "decimal place", meaning: "a place after the decimal point: tenths, hundredths, thousandths" },
    ],
    watchOut: [
      "Putting the numbers the wrong way round. 3 ÷ 8 is 3/8, not 8/3. The number being shared always goes on top.",
      "Stopping at a remainder. 17 ÷ 5 is not just \"3 R 2\": the remainder is shared too, so the answer is 3 2/5.",
      "Reading the digits of a fraction as a decimal. 1/4 is not 1.4 or 0.14. Work it out: 1/4 = 25/100 = 0.25.",
    ],
  },

  drill: {
    title: "Quick drill: fractions, divisions and decimals",
    instructions: "No calculator. Give fractions in their simplest form, and write answers greater than 1 as mixed numbers unless a decimal is asked for.",
    make: makeDrill,
  },

  problemSums: [
    {
      id: "sw27_p5_03_q1",
      title: "Flour for cakes",
      marks: 2,
      los: ["P5.FR.1.1", "P5.FR.1.2"],
      text: "A baker used 9 kg of flour to bake 12 identical cakes. She used the same amount of flour for each cake.\n(a) How many kilograms of flour did she use for each cake? Give your answer as a fraction in its simplest form.\n(b) Express your answer in (a) as a decimal.",
      expected: "(a) 3/4 kg (b) 0.75 kg",
      working: [
        "(a) Flour for each cake = 9 ÷ 12 = 9/12",
        "9/12 = 3/4 (divide the numerator and the denominator by 3)",
        "She used 3/4 kg of flour for each cake.",
        "(b) 3/4 = 75/100 = 0.75",
        "She used 0.75 kg of flour for each cake.",
      ],
    },
    {
      id: "sw27_p5_03_q2",
      title: "Cutting ribbon",
      marks: 3,
      los: ["P5.FR.1.1", "P5.FR.1.2"],
      text: "Mrs Lim had 26 m of ribbon. She used 3 m of it to wrap a present. She cut the rest of the ribbon into 4 equal pieces.\n(a) Find the length of each piece. Give your answer as a mixed number.\n(b) Express the length of each piece as a decimal.",
      expected: "(a) 5 3/4 m (b) 5.75 m",
      working: [
        "Ribbon left = 26 − 3 = 23 m",
        "(a) Length of each piece = 23 ÷ 4 = 23/4",
        "23 ÷ 4 = 5 remainder 3, so 23/4 = 5 3/4",
        "Each piece is 5 3/4 m long.",
        "(b) 3/4 = 75/100 = 0.75, so 5 3/4 = 5.75",
        "Each piece is 5.75 m long.",
      ],
    },
    {
      id: "sw27_p5_03_q3",
      title: "Jugs and bottles of fruit punch",
      marks: 4,
      los: ["P5.FR.1.1", "P5.FR.1.2"],
      text: "Ali mixed 5 ℓ of mango juice with 9 ℓ of water to make fruit punch.\n(a) He poured all the fruit punch equally into 8 jugs. How many litres of fruit punch were there in each jug? Give your answer as a mixed number in its simplest form.\n(b) If he had poured all the fruit punch equally into 6 bottles instead, how many litres would there be in each bottle? Give your answer as a decimal, correct to 2 decimal places.",
      expected: "(a) 1 3/4 ℓ (b) 2.33 ℓ",
      working: [
        "Total fruit punch = 5 + 9 = 14 ℓ",
        "(a) Fruit punch in each jug = 14 ÷ 8 = 14/8",
        "14 ÷ 8 = 1 remainder 6, so 14/8 = 1 6/8 = 1 3/4",
        "There were 1 3/4 ℓ of fruit punch in each jug.",
        "(b) Fruit punch in each bottle = 14 ÷ 6 = 2.333…",
        "The digit in the third decimal place is 3, which is less than 5, so round down: 2.333… ≈ 2.33",
        "There would be 2.33 ℓ of fruit punch in each bottle.",
      ],
    },
    {
      id: "sw27_p5_03_q4",
      title: "Pizza party",
      marks: 5,
      los: ["P5.FR.1.1", "P5.FR.1.2"],
      text: "Mrs Goh bought 3 identical pizzas for 8 children to share equally.\n(a) What fraction of a pizza would each child get?\n(b) Express your answer in (a) as a decimal.\n(c) Just before the pizzas were cut, 2 more children joined the group, and the 3 pizzas were shared equally among all the children instead. How much less pizza did each of the first 8 children get? Give your answer as a decimal.",
      expected: "(a) 3/8 of a pizza (b) 0.375 of a pizza (c) 0.075 of a pizza",
      working: [
        "(a) Share of each child = 3 ÷ 8 = 3/8 of a pizza",
        "(b) 3/8 = 3 ÷ 8 = 0.375 (or 3/8 = 375/1000 = 0.375)",
        "(c) Number of children in the end = 8 + 2 = 10",
        "New share of each child = 3 ÷ 10 = 3/10 = 0.3 of a pizza",
        "Difference = 0.375 − 0.3 = 0.075",
        "Each of the first 8 children got 0.075 of a pizza less.",
      ],
    },
  ],
};
