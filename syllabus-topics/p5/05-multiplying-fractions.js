// =====================================================================
// P5 · Topic 05 · Multiplying Fractions  (Term 2, Weeks 1–2)
//
// MOE 2021 learning objectives covered here:
//   P5.FR.2.2  multiplying a proper / improper fraction and a whole number
//              without a calculator (including a fraction of a quantity)
//   P5.FR.2.3  multiplying a proper fraction and a proper / improper fraction
//   P5.FR.2.4  multiplying two improper fractions
//   P5.FR.2.5  multiplying a mixed number and a whole number
//   P5.FR.2.6  solving word problems involving addition, subtraction and
//              multiplication of fractions (the "fraction of the remainder"
//              problems live here)
//
// The worksheet engine reads the default export: the notes page, the
// 20-item quick drill (repeatable from a seed) and four built-in problem
// sums. All text is the bank's plain notation: "3/4", "1 1/6", "$4.50".
// =====================================================================

import { swRng, swInt, swPick, swGcd, swFmt, swFrac } from "../../syllabus-kit.js";

// ---------------------------------------------------------------------
// Small exact helpers. Every fraction is kept as a pair of whole numbers,
// so no floating-point noise can ever reach an answer key.
// ---------------------------------------------------------------------

// A proper fraction in simplest form: { numerator, denominator }, with the
// denominator picked from the list given. `allowUnit` lets 1/d through.
function properFractionInSimplestForm(rng, denominators, allowUnit = true) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const denominator = swPick(rng, denominators);
    const numerator = swInt(rng, allowUnit ? 1 : 2, denominator - 1);
    if (numerator >= 1 && numerator < denominator && swGcd(numerator, denominator) === 1) {
      return { numerator, denominator };
    }
  }
  return { numerator: 3, denominator: 4 };
}

// An improper fraction in simplest form that is more than 1 and less than 3,
// e.g. 7/4, 5/2, 11/6.
function improperFractionInSimplestForm(rng, denominators) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const denominator = swPick(rng, denominators);
    const numerator = swInt(rng, denominator + 1, 3 * denominator - 1);
    if (swGcd(numerator, denominator) === 1) return { numerator, denominator };
  }
  return { numerator: 7, denominator: 4 };
}

// "3/4" for a { numerator, denominator } pair, written exactly as given
// (the QUESTION shows the fraction as it is; only answers are simplified).
function written(fraction) {
  return `${fraction.numerator}/${fraction.denominator}`;
}

// The product of two fractions as the answer text, in simplest form and as
// a whole or mixed number when it is more than 1.
function productAnswer(first, second) {
  return swFrac(first.numerator * second.numerator, first.denominator * second.denominator);
}

// Does this pair of fractions let you cancel across (a numerator with the
// OTHER fraction's denominator)?
function canCancelAcross(first, second) {
  return swGcd(first.numerator, second.denominator) > 1 || swGcd(second.numerator, first.denominator) > 1;
}

// One line of working for fraction × fraction: multiply the numerators and
// the denominators, then simplify. Ends "= <answer>".
function productWorking(first, second) {
  const top = first.numerator * second.numerator, bottom = first.denominator * second.denominator;
  const answer = swFrac(top, bottom);
  const raw = `${top}/${bottom}`;
  return `(${first.numerator} × ${second.numerator})/(${first.denominator} × ${second.denominator}) = ${raw}${raw === answer ? "" : ` = ${answer}`}`;
}
// Whole number × fraction, in either order.
function wholeTimesWorking(whole, fraction) {
  const top = whole * fraction.numerator;
  const answer = swFrac(top, fraction.denominator);
  const raw = `${top}/${fraction.denominator}`;
  return `(${whole} × ${fraction.numerator})/${fraction.denominator} = ${raw}${raw === answer ? "" : ` = ${answer}`}`;
}

const DRILL_NAMES = ["Ali", "Mei Ling", "Ravi", "Siti", "Jun Hao", "Priya", "Wei Jie", "Farah"];
const DRILL_FOODS = ["cake", "pizza", "pie", "loaf of bread", "bar of chocolate"];

// The "spent a/b, then c/d of the remainder" pairs used by the drill. Each
// one keeps the units small enough to do in the head.
const REMAINDER_PAIRS = [
  { first: { numerator: 1, denominator: 3 }, second: { numerator: 1, denominator: 4 } },
  { first: { numerator: 1, denominator: 3 }, second: { numerator: 1, denominator: 2 } },
  { first: { numerator: 1, denominator: 4 }, second: { numerator: 1, denominator: 3 } },
  { first: { numerator: 1, denominator: 4 }, second: { numerator: 2, denominator: 3 } },
  { first: { numerator: 2, denominator: 5 }, second: { numerator: 1, denominator: 3 } },
  { first: { numerator: 2, denominator: 5 }, second: { numerator: 2, denominator: 3 } },
  { first: { numerator: 1, denominator: 5 }, second: { numerator: 1, denominator: 4 } },
  { first: { numerator: 1, denominator: 5 }, second: { numerator: 3, denominator: 4 } },
  { first: { numerator: 3, denominator: 5 }, second: { numerator: 1, denominator: 2 } },
  { first: { numerator: 1, denominator: 2 }, second: { numerator: 1, denominator: 3 } },
  { first: { numerator: 1, denominator: 2 }, second: { numerator: 3, denominator: 4 } },
  { first: { numerator: 1, denominator: 6 }, second: { numerator: 2, denominator: 5 } },
];

// ---------------------------------------------------------------------
// The drill item makers — one per kind of question. Each takes the seeded
// generator and returns { q, a }.
// ---------------------------------------------------------------------

// "Find 1/4 of 28." — a unit fraction of a quantity, whole-number answer.
function makeUnitFractionOfQuantity(rng) {
  const denominator = swPick(rng, [3, 4, 5, 6, 7, 8, 9]);
  const unitValue = swInt(rng, 3, 9);
  const quantity = denominator * unitValue;
  return { q: `Find 1/${denominator} of ${quantity}.`, a: String(unitValue), w: `Cut ${quantity} into ${denominator} equal parts: ${quantity} ÷ ${denominator} = ${unitValue}` };
}

// "Find 3/4 of 28." — a proper fraction of a quantity, whole-number answer.
function makeFractionOfQuantity(rng) {
  const fraction = properFractionInSimplestForm(rng, [3, 4, 5, 6, 7, 8], false);
  const unitValue = swInt(rng, 3, 9);
  const quantity = fraction.denominator * unitValue;
  return { q: `Find ${written(fraction)} of ${quantity}.`, a: String(fraction.numerator * unitValue),
    w: `1 unit = ${quantity} ÷ ${fraction.denominator} = ${unitValue}, so ${fraction.numerator} units = ${fraction.numerator} × ${unitValue} = ${fraction.numerator * unitValue}` };
}

// "5/6 × 42 =" — the same idea written with the × sign, a bigger quantity.
function makeFractionTimesMultiple(rng) {
  const fraction = properFractionInSimplestForm(rng, [4, 5, 6, 7, 8, 9, 10], false);
  const unitValue = swInt(rng, 6, 12);
  const quantity = fraction.denominator * unitValue;
  return { q: `${written(fraction)} × ${quantity} =`, a: swFmt(fraction.numerator * unitValue),
    w: `${quantity} ÷ ${fraction.denominator} = ${unitValue}, then ${fraction.numerator} × ${unitValue} = ${swFmt(fraction.numerator * unitValue)}` };
}

// "4 × 2/3 =" — whole number × proper fraction, nothing cancels, the answer
// is a mixed number.
function makeWholeTimesProperNoCancel(rng) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const fraction = properFractionInSimplestForm(rng, [3, 4, 5, 7], false);
    const whole = swInt(rng, 2, 6);
    if (swGcd(whole, fraction.denominator) !== 1) continue;
    if (whole * fraction.numerator <= fraction.denominator) continue;
    return { q: `${whole} × ${written(fraction)} =`, a: swFrac(whole * fraction.numerator, fraction.denominator), w: wholeTimesWorking(whole, fraction) };
  }
  return { q: "4 × 2/3 =", a: "2 2/3", w: "(4 × 2)/3 = 8/3 = 2 2/3" };
}

// "3/8 × 6 =" — proper fraction × whole number where the whole number and
// the denominator share a factor, but the answer is still not whole.
function makeProperTimesWholeWithCancel(rng) {
  for (let attempt = 0; attempt < 300; attempt++) {
    const fraction = properFractionInSimplestForm(rng, [4, 6, 8, 9, 10, 12], false);
    const whole = swInt(rng, 2, 15);
    const common = swGcd(whole, fraction.denominator);
    if (common === 1 || common === fraction.denominator) continue;
    return { q: `${written(fraction)} × ${whole} =`, a: swFrac(whole * fraction.numerator, fraction.denominator), w: wholeTimesWorking(whole, fraction) };
  }
  return { q: "3/8 × 6 =", a: "2 1/4", w: "(6 × 3)/8 = 18/8 = 2 1/4" };
}

// "7/4 × 6 =" or "5 × 9/2 =" — improper fraction and a whole number.
function makeImproperAndWhole(rng, wholeFirst) {
  const fraction = improperFractionInSimplestForm(rng, [2, 3, 4, 5, 6]);
  const whole = swInt(rng, 2, 9);
  const answer = swFrac(whole * fraction.numerator, fraction.denominator);
  return wholeFirst
    ? { q: `${whole} × ${written(fraction)} =`, a: answer, w: wholeTimesWorking(whole, fraction) }
    : { q: `${written(fraction)} × ${whole} =`, a: answer, w: wholeTimesWorking(whole, fraction) };
}

// "1/3 × 2/5 =" — a unit fraction × a proper fraction, nothing to cancel.
function makeUnitTimesProper(rng) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const unit = { numerator: 1, denominator: swPick(rng, [2, 3, 4, 5]) };
    const other = properFractionInSimplestForm(rng, [3, 4, 5, 7], false);
    if (canCancelAcross(unit, other)) continue;
    return { q: `${written(unit)} × ${written(other)} =`, a: productAnswer(unit, other), w: productWorking(unit, other) };
  }
  return { q: "1/3 × 2/5 =", a: "2/15", w: "(1 × 2)/(3 × 5) = 2/15" };
}

// "2/3 × 4/5 =" — proper × proper, nothing to cancel.
function makeProperTimesProperNoCancel(rng) {
  for (let attempt = 0; attempt < 300; attempt++) {
    const first = properFractionInSimplestForm(rng, [3, 4, 5, 7], false);
    const second = properFractionInSimplestForm(rng, [3, 4, 5, 7, 8], false);
    if (canCancelAcross(first, second)) continue;
    return { q: `${written(first)} × ${written(second)} =`, a: productAnswer(first, second), w: productWorking(first, second) };
  }
  return { q: "2/3 × 4/5 =", a: "8/15", w: "(2 × 4)/(3 × 5) = 8/15" };
}

// "3/4 × 8/9 =" — proper × proper where something cancels (so the pupil
// should simplify first).
function makeProperTimesProperWithCancel(rng, needBothWays) {
  for (let attempt = 0; attempt < 500; attempt++) {
    const first = properFractionInSimplestForm(rng, [4, 5, 6, 8, 9, 10], false);
    const second = properFractionInSimplestForm(rng, [3, 4, 6, 7, 8, 9, 10, 12], false);
    const oneWay = swGcd(first.numerator, second.denominator) > 1;
    const otherWay = swGcd(second.numerator, first.denominator) > 1;
    if (needBothWays ? !(oneWay && otherWay) : !(oneWay || otherWay)) continue;
    return { q: `${written(first)} × ${written(second)} =`, a: productAnswer(first, second), w: productWorking(first, second) };
  }
  return { q: "4/9 × 3/8 =", a: "1/6", w: "(4 × 3)/(9 × 8) = 12/72 = 1/6" };
}

// "3/5 × 10/9 =" — a proper fraction × an improper fraction.
function makeProperTimesImproper(rng, properFirst) {
  for (let attempt = 0; attempt < 300; attempt++) {
    const proper = properFractionInSimplestForm(rng, [3, 4, 5, 6, 8], false);
    const improper = improperFractionInSimplestForm(rng, [2, 3, 4, 5, 6, 7, 9]);
    if (improper.numerator > 15) continue;
    if (!canCancelAcross(proper, improper) && proper.denominator * improper.denominator > 30) continue;
    const answer = productAnswer(proper, improper);
    return properFirst
      ? { q: `${written(proper)} × ${written(improper)} =`, a: answer, w: productWorking(proper, improper) }
      : { q: `${written(improper)} × ${written(proper)} =`, a: answer, w: productWorking(improper, proper) };
  }
  return { q: "3/5 × 10/9 =", a: "2/3", w: "(3 × 10)/(5 × 9) = 30/45 = 2/3" };
}

// "7/4 × 8/3 =" — two improper fractions.
function makeImproperTimesImproper(rng, mustCancel) {
  for (let attempt = 0; attempt < 400; attempt++) {
    const first = improperFractionInSimplestForm(rng, [2, 3, 4, 5, 6]);
    const second = improperFractionInSimplestForm(rng, [2, 3, 4, 5, 7]);
    if (first.numerator > 13 || second.numerator > 13) continue;
    if (mustCancel && !canCancelAcross(first, second)) continue;
    if (!mustCancel && canCancelAcross(first, second)) continue;
    if (!mustCancel && first.denominator * second.denominator > 20) continue;
    return { q: `${written(first)} × ${written(second)} =`, a: productAnswer(first, second), w: productWorking(first, second) };
  }
  return mustCancel
    ? { q: "7/4 × 8/3 =", a: "4 2/3", w: "(7 × 8)/(4 × 3) = 56/12 = 4 2/3" }
    : { q: "3/2 × 5/3 =", a: "2 1/2", w: "(3 × 5)/(2 × 3) = 15/6 = 2 1/2" };
}

// "2 1/3 × 4 =" — a mixed number × a whole number.
function makeMixedTimesWhole(rng, answerMustBeWhole) {
  for (let attempt = 0; attempt < 400; attempt++) {
    const wholePart = swInt(rng, 1, 4);
    const fractionPart = properFractionInSimplestForm(rng, [2, 3, 4, 5, 6, 8]);
    const multiplier = swInt(rng, 2, 9);
    const improperNumerator = wholePart * fractionPart.denominator + fractionPart.numerator;
    const answerIsWhole = (improperNumerator * multiplier) % fractionPart.denominator === 0;
    if (answerIsWhole !== answerMustBeWhole) continue;
    return {
      q: `${wholePart} ${written(fractionPart)} × ${multiplier} =`,
      a: swFrac(improperNumerator * multiplier, fractionPart.denominator),
      w: `${wholePart} ${written(fractionPart)} = ${improperNumerator}/${fractionPart.denominator}; ${improperNumerator}/${fractionPart.denominator} × ${multiplier} = ${improperNumerator * multiplier}/${fractionPart.denominator} = ${swFrac(improperNumerator * multiplier, fractionPart.denominator)}`,
    };
  }
  return answerMustBeWhole
    ? { q: "2 1/2 × 4 =", a: "10", w: "2 1/2 = 5/2; 5/2 × 4 = 20/2 = 10" }
    : { q: "2 1/3 × 4 =", a: "9 1/3", w: "2 1/3 = 7/3; 7/3 × 4 = 28/3 = 9 1/3" };
}

// "1/3 of a cake is eaten. What fraction of the whole cake is 1/4 of the
// remainder?" — the heart of every remainder problem, as one multiplication.
function makeFractionOfRemainder(rng) {
  const pair = swPick(rng, REMAINDER_PAIRS);
  const food = swPick(rng, DRILL_FOODS);
  const remainderNumerator = pair.first.denominator - pair.first.numerator;
  return {
    q: `${written(pair.first)} of a ${food} is eaten. What fraction of the whole ${food} is ${written(pair.second)} of the remainder?`,
    a: swFrac(pair.second.numerator * remainderNumerator, pair.second.denominator * pair.first.denominator),
    w: `Remainder = 1 − ${written(pair.first)} = ${remainderNumerator}/${pair.first.denominator}. ${productWorking(pair.second, { numerator: remainderNumerator, denominator: pair.first.denominator })}`,
  };
}

// "Ali spends 1/3 of $60, then 1/2 of the remainder. How much is left?"
function makeMoneyLeftAfterRemainder(rng) {
  const pair = swPick(rng, REMAINDER_PAIRS);
  const name = swPick(rng, DRILL_NAMES);
  const total = pair.first.denominator * pair.second.denominator * swPick(rng, [1, 2, 3, 5, 10]);
  const remainder = total / pair.first.denominator * (pair.first.denominator - pair.first.numerator);
  const left = remainder / pair.second.denominator * (pair.second.denominator - pair.second.numerator);
  return {
    q: `${name} spends ${written(pair.first)} of $${swFmt(total)}, then ${written(pair.second)} of the remainder. How much is left?`,
    a: `$${swFmt(left)}`,
    w: `Remainder: $${swFmt(total)} − $${swFmt(total - remainder)} = $${swFmt(remainder)}. Left: $${swFmt(remainder)} − $${swFmt(remainder - left)} = $${swFmt(left)}`,
  };
}

export default {
  id: "p5-05-multiplying-fractions",
  appTitle: "Multiplying Fractions",

  notes: {
    big: "Multiplying by a fraction means finding a part OF something: 3/4 × 20 means 3/4 of 20. To multiply fractions, multiply the numerators, multiply the denominators, and write the answer in its simplest form.",
    learn: [
      "I can multiply a fraction and a whole number, and find a fraction of a quantity (3/4 of 20 = 15).",
      "I can multiply two fractions, proper or improper, and give the answer in its simplest form.",
      "I can simplify first (divide a numerator and a denominator by a common factor) to keep the numbers small.",
      "I can multiply a mixed number by a whole number.",
      "I can solve word problems with fractions, including \"fraction of the remainder\" problems, using a bar model.",
    ],
    keyIdeas: [
      {
        title: "× means \"of\"",
        text: "3/4 × 20 means 3/4 of 20.\n4 units = 20, so 1 unit = 20 ÷ 4 = 5 and 3 units = 3 × 5 = 15.",
      },
      {
        title: "Fraction × fraction",
        text: "Multiply the numerators. Multiply the denominators.\n2/3 × 4/5 = (2 × 4)/(3 × 5) = 8/15. You do NOT need a common denominator.",
      },
      {
        title: "Simplify first",
        text: "Divide one numerator and one denominator by a common factor before you multiply.\n4/9 × 3/8: 4 and 8 ÷ 4, 3 and 9 ÷ 3, so it becomes 1/3 × 1/2 = 1/6.",
      },
      {
        title: "Mixed number × whole number",
        text: "Change the mixed number to an improper fraction first.\n2 1/3 × 4 = 7/3 × 4 = 28/3 = 9 1/3.",
      },
      {
        title: "Fraction of the remainder",
        text: "Find the remainder first, then take the fraction of THAT.\nSpent 1/3, so the remainder is 2/3. Then 1/4 of the remainder = 1/4 × 2/3 = 1/6 of the total.",
      },
    ],
    example: {
      question: "Mrs Lim had $240. She spent 1/3 of it on a bag and 3/4 of the remainder on a pair of shoes. How much money did she have left?",
      steps: [
        "Bag: 1/3 × $240 = $80",
        "Remainder: $240 − $80 = $160",
        "Shoes: 3/4 × $160 = $120 (3/4 of the REMAINDER, not of $240)",
        "Left: $160 − $120 = $40",
        "Check with fractions: left = 1/4 × 2/3 = 1/6 of the money, and 1/6 × $240 = $40",
      ],
      answer: "$40",
    },
    vocab: [
      { term: "of", meaning: "In fractions, \"of\" means multiply: 2/3 of 12 = 2/3 × 12." },
      { term: "product", meaning: "The answer when numbers are multiplied." },
      { term: "improper fraction", meaning: "A fraction equal to or more than 1 whole: the numerator is equal to or greater than the denominator, like 7/4." },
      { term: "mixed number", meaning: "A whole number and a proper fraction together, like 2 1/3." },
      { term: "simplest form", meaning: "A fraction whose numerator and denominator have no common factor other than 1." },
      { term: "remainder", meaning: "The part that is left after some has been used, spent or given away." },
    ],
    watchOut: [
      "Do not look for a common denominator when you multiply. That is only for adding and subtracting fractions.",
      "\"1/4 of the remainder\" is not 1/4 of the total. Work out the remainder first.",
      "2 1/3 × 4 is not 8 1/3. The fraction part must be multiplied too: change 2 1/3 to 7/3 first.",
    ],
  },

  drill: {
    title: "Quick drill: multiplying fractions",
    instructions: "No calculator. Give every answer in its simplest form. Write answers greater than 1 as whole numbers or mixed numbers.",
    make(seed) {
      const rng = swRng(seed);
      const items = [];
      const questionsUsed = new Set();

      // Add one item from a maker, trying again if the same question has
      // already been used on this sheet (so all 20 are different).
      function addDifferent(maker) {
        let item = maker();
        for (let attempt = 0; attempt < 60 && questionsUsed.has(item.q); attempt++) item = maker();
        questionsUsed.add(item.q);
        items.push(item);
      }

      // P5.FR.2.2 — fraction of a quantity (whole-number answers)
      addDifferent(() => makeUnitFractionOfQuantity(rng));
      addDifferent(() => makeFractionOfQuantity(rng));
      addDifferent(() => makeFractionTimesMultiple(rng));
      // P5.FR.2.2 — whole number × proper fraction (mixed-number answers)
      addDifferent(() => makeWholeTimesProperNoCancel(rng));
      addDifferent(() => makeProperTimesWholeWithCancel(rng));
      addDifferent(() => makeProperTimesWholeWithCancel(rng));
      // P5.FR.2.2 — improper fraction and a whole number
      addDifferent(() => makeImproperAndWhole(rng, false));
      addDifferent(() => makeImproperAndWhole(rng, true));
      // P5.FR.2.3 — proper fraction × proper fraction
      addDifferent(() => makeUnitTimesProper(rng));
      addDifferent(() => makeProperTimesProperNoCancel(rng));
      addDifferent(() => makeProperTimesProperWithCancel(rng, false));
      addDifferent(() => makeProperTimesProperWithCancel(rng, true));
      // P5.FR.2.3 — proper fraction × improper fraction
      addDifferent(() => makeProperTimesImproper(rng, true));
      addDifferent(() => makeProperTimesImproper(rng, false));
      // P5.FR.2.4 — improper fraction × improper fraction
      addDifferent(() => makeImproperTimesImproper(rng, false));
      addDifferent(() => makeImproperTimesImproper(rng, true));
      // P5.FR.2.5 — mixed number × whole number
      addDifferent(() => makeMixedTimesWhole(rng, true));
      addDifferent(() => makeMixedTimesWhole(rng, false));
      // P5.FR.2.6 — the remainder idea
      addDifferent(() => makeFractionOfRemainder(rng));
      addDifferent(() => makeMoneyLeftAfterRemainder(rng));

      return items;
    },
  },

  problemSums: [
    {
      id: "sw27_p5_05_q1",
      title: "Pupils in a hall",
      marks: 2,
      los: ["P5.FR.2.2", "P5.FR.2.6"],
      text: "There are 168 pupils in a school hall. 4/7 of them are girls. How many boys are there in the hall?",
      expected: "72 boys",
      working: [
        "Girls: 4/7 × 168 = 4 × 24 = 96",
        "Boys: 168 − 96 = 72",
        "Check: the boys are 3/7 of the pupils, and 3/7 × 168 = 3 × 24 = 72",
        "There are 72 boys in the hall.",
      ],
    },
    {
      id: "sw27_p5_05_q2",
      title: "Flour for buns",
      marks: 3,
      los: ["P5.FR.2.5", "P5.FR.2.6"],
      text: "A baker uses 2 3/4 kg of flour to bake one batch of buns. She had 20 kg of flour at first and baked 6 batches of buns.\n(a) How much flour did she use altogether? Give your answer as a mixed number.\n(b) How much flour did she have left?",
      expected: "(a) 16 1/2 kg (b) 3 1/2 kg",
      working: [
        "(a) 2 3/4 = 11/4",
        "Flour used: 11/4 × 6 = 66/4 = 33/2 = 16 1/2 kg",
        "(b) Flour left: 20 − 16 1/2 = 3 1/2 kg",
        "She used 16 1/2 kg of flour and had 3 1/2 kg left.",
      ],
    },
    {
      id: "sw27_p5_05_q3",
      title: "A watch and a pair of shoes",
      marks: 4,
      los: ["P5.FR.2.2", "P5.FR.2.3", "P5.FR.2.6"],
      text: "Mr Tan had $360. He spent 2/5 of his money on a watch and 1/3 of the remainder on a pair of shoes.\n(a) What fraction of his money did he spend on the pair of shoes? Give your answer in its simplest form.\n(b) How much money did he have left?",
      expected: "(a) 1/5 (b) $144",
      working: [
        "(a) Remainder after the watch: 1 − 2/5 = 3/5 of his money",
        "Shoes: 1/3 of the remainder = 1/3 × 3/5 = 3/15 = 1/5 of his money",
        "(b) Fraction left: 3/5 − 1/5 = 2/5 of his money",
        "Money left: 2/5 × $360 = 2 × $72 = $144",
        "Check: watch = 2/5 × $360 = $144, remainder = $216, shoes = 1/3 × $216 = $72, left = $216 − $72 = $144",
      ],
    },
    {
      id: "sw27_p5_05_q4",
      title: "Beads for a necklace and a bracelet",
      marks: 5,
      los: ["P5.FR.2.2", "P5.FR.2.3", "P5.FR.2.6"],
      text: "Siti had a box of beads. She used 4/9 of the beads to make a necklace and 3/10 of the remainder to make a bracelet. She then had 84 beads left.\n(a) What fraction of all her beads did she use to make the bracelet? Give your answer in its simplest form.\n(b) How many beads did she have at first?\n(c) How many more beads did she use for the necklace than for the bracelet?",
      expected: "(a) 1/6 (b) 216 beads (c) 60 beads",
      working: [
        "(a) Remainder after the necklace: 1 − 4/9 = 5/9 of the beads",
        "Bracelet: 3/10 of the remainder = 3/10 × 5/9 = 15/90 = 1/6 of the beads",
        "(b) Fraction left: 7/10 of the remainder = 7/10 × 5/9 = 35/90 = 7/18 of the beads",
        "7 units = 84 beads, so 1 unit = 84 ÷ 7 = 12 beads",
        "Beads at first: 18 units = 18 × 12 = 216",
        "(c) Necklace: 4/9 × 216 = 4 × 24 = 96 beads",
        "Bracelet: 1/6 × 216 = 36 beads",
        "Difference: 96 − 36 = 60 beads",
        "Check: 96 + 36 + 84 = 216",
      ],
    },
  ],
};
