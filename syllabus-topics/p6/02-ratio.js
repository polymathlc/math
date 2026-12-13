// =====================================================================
// P6 · Topic 2 · RATIO: FRACTIONS AND CHANGING RATIOS
// (Term 1 · Weeks 4–6)
//
// MOE Primary Mathematics Syllabus (2021), Primary 6, Ratio:
//   P6.RAT.1.1  relationship between fraction and ratio
//               (A : B = 2 : 3 means A is 2/3 of B and 2/5 of the total)
//   P6.RAT.1.2  solving word problems involving ratio including
//               changing ratios
//               (before-and-after: one quantity unchanged, the total
//               unchanged, the difference unchanged, or both changed)
//
// Primary 5 already taught: writing a ratio, equivalent ratios, simplest
// form, the missing term and dividing a quantity in a given ratio. This
// topic joins ratio to fractions and then lets the ratio CHANGE.
//
// The one question behind every changing-ratio problem is
// "what stayed the same?". The unchanged part is given the same number
// of units in both ratios, and only then are the units compared.
//
// Notation: plain text, a ratio is written "3 : 4" with a space on each
// side of the colon, a fraction is "3/4", money is "$4.50", a new line
// is "\n".
//
// The worksheet's QR opens concept-apps/p6/02-ratio.html.
// =====================================================================

import { swRng, swInt, swPick, swShuffle, swGcd, swLcm, swFmt, swMoney, swFrac, swImproper } from "../../syllabus-kit.js";

// ---------------------------------------------------------------------
// Small helpers for the drill generator. Everything is worked in whole
// numbers of units, so no floating-point dust can reach an answer.
// ---------------------------------------------------------------------

// "3 : 4" from a list of whole numbers.
function ratioText(terms) {
  return terms.map(term => swFmt(term)).join(" : ");
}

// The same ratio in its simplest form.
function simplestForm(terms) {
  const commonFactor = terms.reduce((soFar, term) => swGcd(soFar, term), 0) || 1;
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

// The same, with the smaller number first.
function coprimePairAscending(rng, lo, hi) {
  const [first, second] = coprimePair(rng, lo, hi);
  return first < second ? [first, second] : [second, first];
}

const NAME_PAIRS = [
  ["Ali", "Ben"], ["Siti", "Devi"], ["Ravi", "Kumar"], ["Farah", "Aisha"],
  ["Mei Ling", "Xin Yi"], ["Jun Wei", "Hafiz"], ["Nurul", "Hui Min"], ["Daniel", "Wei Jie"],
];

const COUNTED_THINGS = ["stickers", "marbles", "beads", "cards", "stamps", "erasers"];

// Two kinds of thing in one place, for "ratio ↔ fraction" items.
const TWO_KIND_CONTEXTS = [
  { where: "in a jar", first: "red beads", second: "blue beads", whole: "beads" },
  { where: "in a choir", first: "boys", second: "girls", whole: "pupils" },
  { where: "in a basket", first: "apples", second: "oranges", whole: "fruits" },
  { where: "on a farm", first: "ducks", second: "chickens", whole: "birds" },
  { where: "on a shelf", first: "storybooks", second: "comics", whole: "books" },
  { where: "in a bag", first: "green marbles", second: "yellow marbles", whole: "marbles" },
];

// Proper fractions in simplest form for "p/q of A is equal to r/s of B".
const EQUAL_FRACTION_POOL = [
  [1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 8],
];

// ---- "What stays the same?" stories (drill items 9 and 10) ------------
// Each maker returns { story, answer }. The question that follows the
// story is the same every time, so the pupil must read the story.
const UNCHANGED_QUESTION = "Which stays the same: the first person's amount, the second person's amount, the total, the difference, or none of them?";

const UNCHANGED_STORIES = {
  oneQuantity: [
    (rng, names, thing) => ({
      story: `${names[0]} and ${names[1]} each have some ${thing}. ${names[0]} buys ${swInt(rng, 6, 30)} more ${thing}.`,
      answer: `${names[1]}'s amount (the second person's amount)`,
    }),
    (rng, names) => ({
      story: `${names[0]} and ${names[1]} each have some money. ${names[1]} spends ${swMoney(swInt(rng, 5, 40))}.`,
      answer: `${names[0]}'s amount (the first person's amount)`,
    }),
  ],
  total: [
    (rng, names, thing) => ({
      story: `${names[0]} and ${names[1]} each have some ${thing}. ${names[0]} gives ${names[1]} ${swInt(rng, 4, 25)} ${thing}.`,
      answer: "Their total",
    }),
    (rng, names) => ({
      story: `${names[0]} and ${names[1]} each have some money. ${names[1]} gives ${swMoney(swInt(rng, 5, 30))} to ${names[0]}.`,
      answer: "Their total",
    }),
  ],
  difference: [
    (rng, names) => ({
      story: `${names[0]} and ${names[1]} each have some money. Each of them spends ${swMoney(swInt(rng, 5, 30))}.`,
      answer: "Their difference",
    }),
    (rng, names) => ({
      story: `${names[0]} and ${names[1]} are different ages. ${swInt(rng, 3, 9)} years pass, so both of them are older.`,
      answer: "Their difference",
    }),
  ],
  nothing: [
    (rng, names) => {
      const spent = 5 * swInt(rng, 2, 8);
      let received = 5 * swInt(rng, 2, 8);
      if (received === spent) received += 5;
      return {
        story: `${names[0]} and ${names[1]} each have some money. ${names[0]} spends ${swMoney(spent)} and ${names[1]} receives ${swMoney(received)} from an uncle.`,
        answer: "None of them",
      };
    },
    (rng, names, thing) => {
      const bought = swInt(rng, 5, 20);
      let lost = swInt(rng, 2, 12);
      if (lost === bought) lost += 1;
      return {
        story: `${names[0]} and ${names[1]} each have some ${thing}. ${names[0]} buys ${bought} more ${thing} and ${names[1]} loses ${lost} ${thing}.`,
        answer: "None of them",
      };
    },
  ],
};

// ---- Plans for the changing-ratio items -------------------------------
// Each plan is found by trying small ratios until every number of units
// is a small whole number, with a fixed fallback (taken from the concept
// app's own worked examples) so the generator can never fail.

// ONE QUANTITY UNCHANGED. The "keeper" does not change; the "changer"
// gains (direction +1) or loses (direction −1).
// Returns the two ratios as [changer, keeper] in simplest form, and the
// numbers of units once the keeper's units have been made the same.
function planOneUnchanged(rng, direction, mustNeedMatching) {
  for (let attempt = 0; attempt < 400; attempt++) {
    const [changerBefore, keeperBefore] = coprimePair(rng, 1, 7);
    const [changerAfter, keeperAfter] = coprimePair(rng, 1, 9);
    if (mustNeedMatching && keeperBefore === keeperAfter) continue;
    if (!mustNeedMatching && keeperBefore !== keeperAfter) continue;
    const keeperUnits = swLcm(keeperBefore, keeperAfter);
    if (keeperUnits > 30) continue;
    const changerUnitsBefore = changerBefore * (keeperUnits / keeperBefore);
    const changerUnitsAfter = changerAfter * (keeperUnits / keeperAfter);
    const changeInUnits = (changerUnitsAfter - changerUnitsBefore) * direction;
    if (changeInUnits < 1 || changeInUnits > 7) continue;
    return { before: [changerBefore, keeperBefore], after: [changerAfter, keeperAfter], keeperUnits, changerUnitsBefore, changerUnitsAfter, changeInUnits };
  }
  if (direction > 0) {
    return mustNeedMatching
      ? { before: [2, 3], after: [5, 6], keeperUnits: 6, changerUnitsBefore: 4, changerUnitsAfter: 5, changeInUnits: 1 }
      : { before: [2, 5], after: [4, 5], keeperUnits: 5, changerUnitsBefore: 2, changerUnitsAfter: 4, changeInUnits: 2 };
  }
  return mustNeedMatching
    ? { before: [5, 6], after: [2, 3], keeperUnits: 6, changerUnitsBefore: 5, changerUnitsAfter: 4, changeInUnits: 1 }
    : { before: [4, 5], after: [2, 5], keeperUnits: 5, changerUnitsBefore: 4, changerUnitsAfter: 2, changeInUnits: 2 };
}

// THE TOTAL UNCHANGED (a transfer from the first person to the second).
// Returns the two ratios as [giver, receiver] in simplest form, and the
// numbers of units once the totals have been made the same.
function planTransfer(rng, mustNeedMatching) {
  for (let attempt = 0; attempt < 400; attempt++) {
    const [giverBefore, receiverBefore] = coprimePair(rng, 1, 8);
    const [giverAfter, receiverAfter] = coprimePair(rng, 1, 8);
    const totalBefore = giverBefore + receiverBefore;
    const totalAfter = giverAfter + receiverAfter;
    if (mustNeedMatching && totalBefore === totalAfter) continue;
    if (!mustNeedMatching && totalBefore !== totalAfter) continue;
    const totalUnits = swLcm(totalBefore, totalAfter);
    if (totalUnits > 30) continue;
    const giverUnitsBefore = giverBefore * (totalUnits / totalBefore);
    const giverUnitsAfter = giverAfter * (totalUnits / totalAfter);
    const movedUnits = giverUnitsBefore - giverUnitsAfter;
    if (movedUnits < 1 || movedUnits > 6) continue;
    return { before: [giverBefore, receiverBefore], after: [giverAfter, receiverAfter], totalUnits, giverUnitsBefore, giverUnitsAfter, movedUnits };
  }
  return mustNeedMatching
    ? { before: [5, 3], after: [1, 1], totalUnits: 8, giverUnitsBefore: 5, giverUnitsAfter: 4, movedUnits: 1 }
    : { before: [5, 3], after: [3, 5], totalUnits: 8, giverUnitsBefore: 5, giverUnitsAfter: 3, movedUnits: 2 };
}

// THE DIFFERENCE UNCHANGED (both receive the same amount). The first
// person has less. Returns the ratios as [smaller, larger] and the
// numbers of units once the differences have been made the same.
function planSameGain(rng) {
  for (let attempt = 0; attempt < 400; attempt++) {
    const [smallerBefore, largerBefore] = coprimePairAscending(rng, 1, 8);
    const [smallerAfter, largerAfter] = coprimePairAscending(rng, 1, 9);
    const gapBefore = largerBefore - smallerBefore;
    const gapAfter = largerAfter - smallerAfter;
    const gapUnits = swLcm(gapBefore, gapAfter);
    if (gapUnits > 12) continue;
    const smallerUnitsBefore = smallerBefore * (gapUnits / gapBefore);
    const smallerUnitsAfter = smallerAfter * (gapUnits / gapAfter);
    const gainUnits = smallerUnitsAfter - smallerUnitsBefore;
    if (gainUnits < 1 || gainUnits > 6) continue;
    if (smallerUnitsAfter + gapUnits > 24) continue;
    return { before: [smallerBefore, largerBefore], after: [smallerAfter, largerAfter], gapUnits, smallerUnitsBefore, smallerUnitsAfter, gainUnits };
  }
  return { before: [1, 4], after: [1, 2], gapUnits: 3, smallerUnitsBefore: 1, smallerUnitsAfter: 3, gainUnits: 2 };
}

// AGES (the difference never changes). Every sensible combination of
// "child now, parent now, years to wait, ratio then" is listed once, so
// the drill only has to pick one.
const AGE_PLANS = (() => {
  const plans = [];
  const laterRatios = [[1, 2], [1, 3], [1, 4], [1, 5], [2, 5], [2, 7], [3, 7], [3, 8], [4, 9]];
  for (const [childTerm, parentTerm] of laterRatios) {
    for (let unit = 2; unit <= 40; unit++) {
      const ageGap = (parentTerm - childTerm) * unit;
      if (ageGap < 22 || ageGap > 36) continue;
      const childLater = childTerm * unit;
      for (let years = 2; years <= 12; years++) {
        const childNow = childLater - years;
        if (childNow < 3 || childNow > 14) continue;
        plans.push({ childNow, parentNow: childNow + ageGap, years, laterRatio: [childTerm, parentTerm] });
      }
    }
  }
  return plans;
})();

const AGE_PAIRS = [
  { child: "Siti", adult: "her mother" },
  { child: "Ravi", adult: "his father" },
  { child: "Mei Ling", adult: "her aunt" },
  { child: "Jun Wei", adult: "his uncle" },
  { child: "Aisha", adult: "her father" },
  { child: "Daniel", adult: "his mother" },
];

// BOTH CHANGE, NOTHING STAYS THE SAME. The first person spends, the
// second person receives a different amount.
function planBothChange(rng) {
  for (let attempt = 0; attempt < 600; attempt++) {
    const [firstBefore, secondBefore] = coprimePair(rng, 1, 5);
    const [firstAfter, secondAfter] = coprimePair(rng, 1, 5);
    const unitBefore = swPick(rng, [10, 15, 20, 25, 30, 40, 50]);
    const unitAfter = swPick(rng, [5, 10, 15, 20, 25, 30, 35, 40, 50, 60]);
    const spent = firstBefore * unitBefore - firstAfter * unitAfter;
    const received = secondAfter * unitAfter - secondBefore * unitBefore;
    if (spent < 10 || received < 10 || spent > 120 || received > 120 || spent === received) continue;
    return { before: [firstBefore, secondBefore], after: [firstAfter, secondAfter], unitBefore, spent, received };
  }
  // The concept app's own example: 3 : 2, spend $40, receive $20, then 1 : 2.
  return { before: [3, 2], after: [1, 2], unitBefore: 25, spent: 40, received: 20 };
}

// ---------------------------------------------------------------------
// The drill: 20 quick items, easy → harder, every objective covered.
//   1–3    from a ratio to a fraction                          (P6.RAT.1.1)
//   4–8    from a fraction sentence to a ratio                 (P6.RAT.1.1)
//   9–10   what stays the same?                                (P6.RAT.1.2)
//   11–13  one quantity unchanged                              (P6.RAT.1.2)
//   14–16  the total unchanged (a transfer)                    (P6.RAT.1.2)
//   17–19  the difference unchanged (ages, the same amount)    (P6.RAT.1.2)
//   20     both change and nothing stays the same              (P6.RAT.1.2)
// ---------------------------------------------------------------------
function makeChangingRatioDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const add = (question, answer) => items.push({ q: question, a: String(answer) });

  // ---- 1. One quantity as a fraction of the other (less than 1) --------
  {
    const context = swPick(rng, TWO_KIND_CONTEXTS);
    const [first, second] = coprimePairAscending(rng, 1, 9);
    add(`The ratio of ${context.first} to ${context.second} ${context.where} is ${ratioText([first, second])}. Express the number of ${context.first} as a fraction of the number of ${context.second}.`,
      swImproper(first, second));
  }

  // ---- 2. One quantity as a fraction of the TOTAL ----------------------
  {
    const context = swPick(rng, TWO_KIND_CONTEXTS);
    const [first, second] = coprimePair(rng, 1, 8);
    const askSecond = rng() < 0.5;
    add(`The ratio of ${context.first} to ${context.second} ${context.where} is ${ratioText([first, second])}. What fraction of the ${context.whole} are ${askSecond ? context.second : context.first}?`,
      swImproper(askSecond ? second : first, first + second));
  }

  // ---- 3. A fraction of the other that is MORE than 1 ------------------
  {
    const names = swPick(rng, NAME_PAIRS);
    const thing = swPick(rng, COUNTED_THINGS);
    const [smaller, larger] = coprimePairAscending(rng, 2, 9);
    add(`The ratio of ${names[0]}'s ${thing} to ${names[1]}'s ${thing} is ${ratioText([larger, smaller])}. Express ${names[0]}'s ${thing} as a fraction of ${names[1]}'s ${thing}.`,
      `${swImproper(larger, smaller)} (or ${swFrac(larger, smaller)})`);
  }

  // ---- 4. "p/q as many as" → a ratio (watch the order) -----------------
  {
    const names = swPick(rng, NAME_PAIRS);
    const thing = swPick(rng, COUNTED_THINGS);
    const [numerator, denominator] = coprimePairAscending(rng, 2, 9);
    const askSwapped = rng() < 0.5;
    const askedOrder = askSwapped ? [names[1], names[0]] : [names[0], names[1]];
    add(`${names[0]} has ${numerator}/${denominator} as many ${thing} as ${names[1]}. Write the ratio of ${askedOrder[0]}'s ${thing} to ${askedOrder[1]}'s ${thing}.`,
      ratioText(askSwapped ? [denominator, numerator] : [numerator, denominator]));
  }

  // ---- 5. A fraction of the total, "and the rest" → a ratio ------------
  {
    const context = swPick(rng, TWO_KIND_CONTEXTS);
    const [numerator, denominator] = coprimePairAscending(rng, 1, 9);
    const rest = denominator - numerator;
    if (rest === numerator) {
      // Only 1/2 gives equal parts; nudge it to 1/3 so the answer is not 1 : 1.
      add(`1/3 of the ${context.whole} ${context.where} are ${context.first} and the rest are ${context.second}. Find the ratio of ${context.first} to ${context.second}.`,
        ratioText([1, 2]));
    } else {
      add(`${numerator}/${denominator} of the ${context.whole} ${context.where} are ${context.first} and the rest are ${context.second}. Find the ratio of ${context.first} to ${context.second}.`,
        ratioText([numerator, rest]));
    }
  }

  // ---- 6. Equal unit fractions → a ratio -------------------------------
  {
    const names = swPick(rng, NAME_PAIRS);
    const thing = swPick(rng, COUNTED_THINGS);
    const firstDenominator = swInt(rng, 2, 7);
    let secondDenominator = swInt(rng, 2, 7);
    if (secondDenominator === firstDenominator) secondDenominator = firstDenominator === 7 ? 3 : firstDenominator + 1;
    add(`1/${firstDenominator} of ${names[0]}'s ${thing} is the same as 1/${secondDenominator} of ${names[1]}'s ${thing}. Find the ratio of ${names[0]}'s ${thing} to ${names[1]}'s ${thing} in its simplest form.`,
      ratioText(simplestForm([firstDenominator, secondDenominator])));
  }

  // ---- 7. Equal fractions with different numerators → a ratio ----------
  {
    const names = swPick(rng, NAME_PAIRS);
    let firstFraction = swPick(rng, EQUAL_FRACTION_POOL);
    let secondFraction = swPick(rng, EQUAL_FRACTION_POOL);
    let guard = 0;
    while ((firstFraction[0] === secondFraction[0] || firstFraction === secondFraction) && guard < 60) {
      firstFraction = swPick(rng, EQUAL_FRACTION_POOL);
      secondFraction = swPick(rng, EQUAL_FRACTION_POOL);
      guard++;
    }
    if (firstFraction[0] === secondFraction[0]) { firstFraction = [2, 3]; secondFraction = [1, 2]; }
    // p/q of A = r/s of B, so A : B = r × q : p × s.
    const ratio = simplestForm([secondFraction[0] * firstFraction[1], firstFraction[0] * secondFraction[1]]);
    add(`${firstFraction[0]}/${firstFraction[1]} of ${names[0]}'s money is equal to ${secondFraction[0]}/${secondFraction[1]} of ${names[1]}'s money. Find the ratio of ${names[0]}'s money to ${names[1]}'s money in its simplest form.`,
      ratioText(ratio));
  }

  // ---- 8. A fraction sentence, then share the total --------------------
  {
    const names = swPick(rng, NAME_PAIRS);
    const [numerator, denominator] = coprimePairAscending(rng, 2, 9);
    const unitValue = swPick(rng, [4, 5, 6, 8, 9, 10, 12, 15]);
    const total = (numerator + denominator) * unitValue;
    const askSecond = rng() < 0.5;
    add(`${names[0]} has ${numerator}/${denominator} as much money as ${names[1]}. They have ${swMoney(total)} altogether. How much money does ${askSecond ? names[1] : names[0]} have?`,
      swMoney((askSecond ? denominator : numerator) * unitValue));
  }

  // ---- 9 and 10. What stays the same? ----------------------------------
  {
    const kinds = swShuffle(rng, ["oneQuantity", "total", "difference", "nothing"]).slice(0, 2);
    for (const kind of kinds) {
      const names = swPick(rng, NAME_PAIRS);
      const thing = swPick(rng, COUNTED_THINGS);
      const makeStory = swPick(rng, UNCHANGED_STORIES[kind]);
      const { story, answer } = makeStory(rng, names, thing);
      add(`${story} ${UNCHANGED_QUESTION}`, answer);
    }
  }

  // ---- 11. One quantity unchanged, units already match -----------------
  {
    const names = swPick(rng, NAME_PAIRS);
    const thing = swPick(rng, COUNTED_THINGS);
    const plan = planOneUnchanged(rng, +1, false);
    const unitValue = swInt(rng, 3, 12);
    add(`The ratio of ${names[0]}'s ${thing} to ${names[1]}'s ${thing} was ${ratioText(plan.before)}. After ${names[0]} bought ${swFmt(plan.changeInUnits * unitValue)} more ${thing}, the ratio became ${ratioText(plan.after)}. How many ${thing} does ${names[1]} have?`,
      `${swFmt(plan.keeperUnits * unitValue)} ${thing}`);
  }

  // ---- 12. One quantity unchanged, make its units the same -------------
  {
    const names = swPick(rng, NAME_PAIRS);
    const thing = swPick(rng, COUNTED_THINGS);
    const plan = planOneUnchanged(rng, +1, true);
    const unitValue = swInt(rng, 2, 9);
    add(`The ratio of ${names[0]}'s ${thing} to ${names[1]}'s ${thing} was ${ratioText(plan.before)}. After ${names[0]} bought ${swFmt(plan.changeInUnits * unitValue)} more ${thing}, the ratio became ${ratioText(plan.after)}. How many ${thing} does ${names[1]} have?`,
      `${swFmt(plan.keeperUnits * unitValue)} ${thing}`);
  }

  // ---- 13. One quantity unchanged, the other one spends ----------------
  {
    const names = swPick(rng, NAME_PAIRS);
    const plan = planOneUnchanged(rng, -1, true);
    const unitValue = swPick(rng, [5, 6, 8, 10, 12, 15, 20]);
    // The first person keeps the same amount, so the keeper is written first.
    const beforeAsWritten = [plan.before[1], plan.before[0]];
    const afterAsWritten = [plan.after[1], plan.after[0]];
    add(`The ratio of ${names[0]}'s savings to ${names[1]}'s savings was ${ratioText(beforeAsWritten)}. After ${names[1]} spent ${swMoney(plan.changeInUnits * unitValue)}, the ratio became ${ratioText(afterAsWritten)}. How much did ${names[1]} have at first?`,
      swMoney(plan.changerUnitsBefore * unitValue));
  }

  // ---- 14. A transfer, the totals already match ------------------------
  {
    const names = swPick(rng, NAME_PAIRS);
    const thing = swPick(rng, COUNTED_THINGS);
    const plan = planTransfer(rng, false);
    const unitValue = swInt(rng, 3, 12);
    add(`The ratio of ${names[0]}'s ${thing} to ${names[1]}'s ${thing} was ${ratioText(plan.before)}. After ${names[0]} gave ${names[1]} ${swFmt(plan.movedUnits * unitValue)} ${thing}, the ratio became ${ratioText(plan.after)}. How many ${thing} did ${names[0]} have at first?`,
      `${swFmt(plan.giverUnitsBefore * unitValue)} ${thing}`);
  }

  // ---- 15. A transfer, make the totals the same ------------------------
  {
    const names = swPick(rng, NAME_PAIRS);
    const plan = planTransfer(rng, true);
    const unitValue = swPick(rng, [4, 5, 6, 8, 10, 12, 15]);
    add(`The ratio of ${names[0]}'s money to ${names[1]}'s money was ${ratioText(plan.before)}. After ${names[0]} gave ${names[1]} ${swMoney(plan.movedUnits * unitValue)}, the ratio became ${ratioText(plan.after)}. How much money did they have altogether?`,
      swMoney(plan.totalUnits * unitValue));
  }

  // ---- 16. A transfer of a FRACTION: find the new ratio ----------------
  {
    const names = swPick(rng, NAME_PAIRS);
    const thing = swPick(rng, COUNTED_THINGS);
    const [first, second] = coprimePair(rng, 1, 6);
    const pieces = swPick(rng, [2, 3, 4, 5]);
    // Cut every unit into "pieces" smaller units so that 1/pieces of the
    // first person's amount is a whole number of small units.
    const firstAfter = first * (pieces - 1);
    const secondAfter = second * pieces + first;
    add(`The ratio of ${names[0]}'s ${thing} to ${names[1]}'s ${thing} is ${ratioText([first, second])}. ${names[0]} gives ${names[1]} 1/${pieces} of ${names[0]}'s ${thing}. Find the new ratio of ${names[0]}'s ${thing} to ${names[1]}'s ${thing} in its simplest form.`,
      ratioText(simplestForm([firstAfter, secondAfter])));
  }

  // ---- 17. Ages: the difference never changes --------------------------
  {
    const pair = swPick(rng, AGE_PAIRS);
    const plan = swPick(rng, AGE_PLANS);
    add(`${pair.child} is ${plan.childNow} years old and ${pair.adult} is ${plan.parentNow} years old. In how many years' time will the ratio of ${pair.child}'s age to ${pair.adult}'s age be ${ratioText(plan.laterRatio)}?`,
      `${plan.years} years`);
  }

  // ---- 18. Both receive the same amount --------------------------------
  {
    const names = swPick(rng, NAME_PAIRS);
    const plan = planSameGain(rng);
    const unitValue = swPick(rng, [5, 6, 8, 10, 12, 15, 20]);
    add(`The ratio of ${names[0]}'s savings to ${names[1]}'s savings was ${ratioText(plan.before)}. After each of them saved another ${swMoney(plan.gainUnits * unitValue)}, the ratio became ${ratioText(plan.after)}. How much did ${names[0]} have at first?`,
      swMoney(plan.smallerUnitsBefore * unitValue));
  }

  // ---- 19. The same amount at first, different amounts spent -----------
  {
    const names = swPick(rng, NAME_PAIRS);
    const [leftSmaller, leftLarger] = coprimePairAscending(rng, 1, 7);
    const unitValue = swPick(rng, [5, 10, 15, 20]);
    const spentBySecond = swPick(rng, [10, 15, 20, 25, 30, 40]);
    const spentByFirst = spentBySecond + (leftLarger - leftSmaller) * unitValue;
    const amountAtFirst = leftSmaller * unitValue + spentByFirst;
    add(`${names[0]} and ${names[1]} had the same amount of money at first. After ${names[0]} spent ${swMoney(spentByFirst)} and ${names[1]} spent ${swMoney(spentBySecond)}, the ratio of their money became ${ratioText([leftSmaller, leftLarger])}. How much money did each of them have at first?`,
      swMoney(amountAtFirst));
  }

  // ---- 20. Both change and nothing stays the same ----------------------
  {
    const names = swPick(rng, NAME_PAIRS);
    const plan = planBothChange(rng);
    add(`The ratio of ${names[0]}'s money to ${names[1]}'s money was ${ratioText(plan.before)}. After ${names[0]} spent ${swMoney(plan.spent)} and ${names[1]} received ${swMoney(plan.received)}, the ratio became ${ratioText(plan.after)}. How much money did ${names[0]} have at first?`,
      swMoney(plan.before[0] * plan.unitBefore));
  }

  return items;
}

// ---------------------------------------------------------------------
// The topic
// ---------------------------------------------------------------------
export default {
  id: "p6-02-ratio",
  appTitle: "Ratio: Fractions and Changing Ratios",

  notes: {
    big: "A ratio and a fraction tell the same story: if A : B = 2 : 3, then A is 2/3 of B and 2/5 of the total. When a ratio changes, first ask what stayed the same, and give that part the same number of units in both ratios.",

    learn: [
      "I can write a ratio as a fraction of the other quantity or as a fraction of the total.",
      "I can turn a fraction sentence, such as \"3/4 as many as\" or \"2/5 of the beads are red\", into a ratio.",
      "I can tell what stays the same in a before-and-after problem: one quantity, the total or the difference.",
      "I can make the unchanged part the same number of units in both ratios, then find 1 unit.",
      "I can solve a problem where both quantities change by writing each amount as units plus or minus the change.",
    ],

    keyIdeas: [
      {
        title: "A ratio hides fractions",
        text: "Ali : Ben = 2 : 3. Ali has 2 units, Ben has 3 units and the total is 5 units.\nAli has 2/3 as many as Ben, and Ben has 3/2 as many as Ali.\nAli has 2/5 of the total and Ben has 3/5 of the total. Whatever comes after \"of\" goes in the denominator.",
      },
      {
        title: "From a fraction to a ratio: a fraction of what?",
        text: "\"Siti has 3/4 as many beads as Devi\" means Siti : Devi = 3 : 4.\n\"2/5 of the beads are red and the rest are blue\" means red : blue = 2 : 3, because 5 − 2 = 3.\n\"1/2 of A is the same as 1/3 of B\" means A : B = 2 : 3.",
      },
      {
        title: "A changing ratio: what stayed the same?",
        text: "One quantity is unchanged when only the other one gains or loses.\nThe total is unchanged in a transfer (\"Ali gave Ben 9\").\nThe difference is unchanged when both gain or lose the same amount, and for ages.",
      },
      {
        title: "Make the unchanged part the same number of units",
        text: "Before 2 : 3, after 5 : 6, and Ben did not change. Rewrite 2 : 3 as 4 : 6.\nNow 4 : 6 became 5 : 6, so Ali gained 1 unit.\nIf Ali bought 12 more, 1 unit = 12 and Ben has 6 × 12 = 72.",
      },
      {
        title: "Both change and nothing stays the same",
        text: "Keep the \"before\" units and write each amount as units plus or minus the change.\nBefore 3 : 2. Ali spends $40 and Ben receives $20, and the ratio becomes 1 : 2.\n2 × (3 units − $40) = 2 units + $20, so 4 units = $100 and 1 unit = $25.",
      },
    ],

    example: {
      question: "The ratio of Siti's savings to Devi's savings was 2 : 5. After each of them saved another $45, the ratio became 1 : 2. How much did Siti have at first?",
      steps: [
        "Both girls saved the same amount, so the difference between their savings stayed the same.",
        "Before: 2 : 5, a difference of 5 − 2 = 3 units. After: 1 : 2, a difference of 2 − 1 = 1 unit.",
        "Make the differences the same. Multiply 1 : 2 by 3 to get 3 : 6, which also has a difference of 3 units.",
        "Before 2 : 5, after 3 : 6. Each girl gained 1 unit, so 1 unit = $45.",
        "Siti at first = 2 units = 2 × $45 = $90.",
        "Check: Devi had 5 × $45 = $225. After saving, $135 : $270 = 1 : 2.",
      ],
      answer: "$90",
    },

    vocab: [
      { term: "before-and-after problem", meaning: "A problem where something happens and the ratio changes. Compare the ratio before with the ratio after." },
      { term: "unchanged quantity", meaning: "The part that stays the same. It must have the same number of units in both ratios." },
      { term: "transfer", meaning: "Moving some from one person to the other. Nothing is added or lost, so the total stays the same." },
      { term: "difference", meaning: "How much more one quantity is than the other. It stays the same when both change by the same amount." },
      { term: "equivalent ratios", meaning: "Ratios that show the same comparison, such as 2 : 3 and 4 : 6. Multiply every term by the same number." },
      { term: "common multiple", meaning: "A number that two numbers both divide exactly. 6 is a common multiple of 3 and 6, so both can become 6 units." },
    ],

    watchOut: [
      "Comparing units too early. Before 2 : 3 and after 5 : 6 does NOT mean Ali gained 3 units. Match the unchanged part first: 4 : 6 became 5 : 6, so Ali gained 1 unit.",
      "Mixing up \"of the other\" and \"of the total\". If A : B = 2 : 3, A is 2/3 of B but 2/5 of the total. And \"2/5 of the beads are red\" gives red : blue = 2 : 3, not 2 : 5.",
      "Matching the wrong part. \"Ali gave Ben 9\" is a transfer, so match the total. \"Each of them got 9 more\" means match the difference.",
    ],
  },

  drill: {
    title: "Quick drill: ratio and fractions, and changing ratios",
    instructions: "Write a ratio with a colon, like 3 : 4, and give ratios and fractions in their simplest form. For a changing ratio, ask what stays the same before you compare units. No calculator.",
    make: makeChangingRatioDrill,
  },

  problemSums: [
    {
      id: "sw27_p6_02_q1",
      title: "Boys and girls in a choir",
      marks: 2,
      los: ["P6.RAT.1.1"],
      text: "In a school choir, the number of boys is 3/5 of the number of girls.\n(a) What fraction of the pupils in the choir are boys?\n(b) There are 72 pupils in the choir. How many girls are there in the choir?",
      expected: "(a) 3/8 (b) 45 girls",
      working: [
        "The number of boys is 3/5 of the number of girls, so boys : girls = 3 : 5.",
        "(a) Total number of units = 3 + 5 = 8",
        "Boys are 3 units out of 8 units, so 3/8 of the pupils are boys.",
        "(b) 8 units = 72",
        "1 unit = 72 ÷ 8 = 9",
        "Girls = 5 units = 5 × 9 = 45",
        "There are 45 girls in the choir.",
      ],
    },
    {
      id: "sw27_p6_02_q2",
      title: "Mei Ling buys more beads",
      marks: 3,
      los: ["P6.RAT.1.2"],
      text: "The ratio of the number of Mei Ling's beads to the number of Devi's beads was 3 : 4. After Mei Ling bought 84 more beads, the ratio became 5 : 2. How many beads did Mei Ling have at first?",
      expected: "36 beads",
      working: [
        "Only Mei Ling bought beads, so the number of Devi's beads stayed the same.",
        "Make Devi's units the same in both ratios. Before: 3 : 4. After: 5 : 2 = 10 : 4.",
        "Mei Ling went from 3 units to 10 units, a gain of 10 − 3 = 7 units.",
        "7 units = 84",
        "1 unit = 84 ÷ 7 = 12",
        "Mei Ling at first = 3 units = 3 × 12 = 36",
        "Check: Devi has 4 × 12 = 48 beads. After buying, 36 + 84 = 120 and 120 : 48 = 5 : 2.",
      ],
    },
    {
      id: "sw27_p6_02_q3",
      title: "Passing marbles",
      marks: 4,
      los: ["P6.RAT.1.1", "P6.RAT.1.2"],
      text: "At first, the number of Hafiz's marbles was 3/5 of the number of Daniel's marbles. After Daniel gave Hafiz 14 marbles, the ratio of the number of Hafiz's marbles to the number of Daniel's marbles became 5 : 7.\n(a) How many marbles did Daniel have at first?\n(b) How many more marbles must Daniel give Hafiz so that the two boys have the same number of marbles?",
      expected: "(a) 210 marbles (b) 28 marbles",
      working: [
        "At first, Hafiz : Daniel = 3 : 5.",
        "(a) Daniel gave marbles to Hafiz, so the total number of marbles stayed the same.",
        "Before: 3 + 5 = 8 units in total. After: 5 + 7 = 12 units in total. A common multiple of 8 and 12 is 24.",
        "Before: 3 : 5 = 9 : 15. After: 5 : 7 = 10 : 14. Both totals are now 24 units.",
        "Hafiz went from 9 units to 10 units, so 1 unit = 14.",
        "Daniel at first = 15 units = 15 × 14 = 210",
        "(b) Total = 24 units = 24 × 14 = 336",
        "For the same number, each boy needs 336 ÷ 2 = 168 marbles.",
        "Daniel now has 14 units = 14 × 14 = 196 marbles.",
        "Daniel must give 196 − 168 = 28 more marbles.",
        "Check: Hafiz had 9 × 14 = 126 marbles at first, and 126/210 = 3/5. After the first gift, 140 : 196 = 5 : 7.",
      ],
    },
    {
      id: "sw27_p6_02_q4",
      title: "Savings that both change",
      marks: 5,
      los: ["P6.RAT.1.1", "P6.RAT.1.2"],
      text: "The ratio of Aisha's savings to Farah's savings was 5 : 3. After Aisha spent $120 and Farah saved another $60, Aisha had 3/4 as much money as Farah.\n(a) How much money did Aisha have at first?\n(b) Farah then gave some of her money to Aisha, and the ratio of Aisha's money to Farah's money became 4 : 3. How much money did Farah give Aisha?",
      expected: "(a) $300 (b) $60",
      working: [
        "(a) Aisha's money went down and Farah's went up by a different amount, so no quantity, total or difference stayed the same.",
        "Keep the units of the first ratio. At first Aisha had 5 units and Farah had 3 units.",
        "After the changes, Aisha had 5 units − $120 and Farah had 3 units + $60.",
        "Aisha had 3/4 as much as Farah, so Aisha : Farah = 3 : 4. This means 4 × Aisha's money = 3 × Farah's money.",
        "4 × (5 units − $120) = 20 units − $480",
        "3 × (3 units + $60) = 9 units + $180",
        "20 units − $480 = 9 units + $180, so 11 units = $480 + $180 = $660",
        "1 unit = $660 ÷ 11 = $60",
        "Aisha at first = 5 units = 5 × $60 = $300",
        "Check: Aisha had $300 − $120 = $180 and Farah had 3 × $60 + $60 = $240. 180/240 = 3/4.",
        "(b) Farah gave money to Aisha, so their total stayed the same: $180 + $240 = $420.",
        "New ratio 4 : 3 has 4 + 3 = 7 parts. 7 parts = $420, so 1 part = $420 ÷ 7 = $60.",
        "Aisha now has 4 parts = 4 × $60 = $240.",
        "Farah gave Aisha $240 − $180 = $60.",
      ],
    },
  ],
};
