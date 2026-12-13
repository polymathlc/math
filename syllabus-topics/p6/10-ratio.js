// =====================================================================
// P6 · Topic 2 · RATIO  (Term 1 · Weeks 4–6)
//
// MOE Primary Mathematics Syllabus (2021), Primary 6, Ratio. This ONE
// topic covers the whole of P6 Ratio, in the order it is taught:
//   P6.RAT.1.3  notation, representations and interpretation of a : b and
//               a : b : c (whole numbers only, no fractions or decimals
//               inside a ratio)
//   P6.RAT.1.4  equivalent ratios
//   P6.RAT.1.5  dividing a quantity in a given ratio
//   P6.RAT.1.6  expressing a ratio in its simplest form
//   P6.RAT.1.7  finding the ratio of two or three given quantities
//   P6.RAT.1.8  finding the missing term in a pair of equivalent ratios
//   P6.RAT.1.1  relationship between fraction and ratio
//               (A : B = 2 : 3 means A is 2/3 of B and 2/5 of the total)
//   P6.RAT.1.9  solving word problems involving ratio, up to PSLE
//               standard, including before-and-after problems (one
//               quantity, the total or the difference unchanged)
//
// It replaces p5-14-ratio (a : b basics) and p6-02-ratio (fraction and
// ratio, changing ratios); their files stay in the repo for old QR codes.
//
// Every drill item is { q, a, w }: the question, ONE clean answer the
// drill app can check (a ratio "2 : 3", a fraction "3/8", a number with or
// without its unit, money "$45", or a short word answer), and one short
// line of working or a hint shown after the pupil answers.
//
// Notation: plain text, a ratio is written "3 : 4" with a space on each
// side of the colon, a fraction is "3/4", money is "$4.50", a new line is
// "\n".
//
// The worksheet's QR opens concept-apps/p6/10-ratio.html.
// =====================================================================

import { swRng, swInt, swPick, swShuffle, swGcd, swLcm, swFmt, swMoney, swImproper } from "../../syllabus-kit.js";

// ---------------------------------------------------------------------
// Small helpers for the drill generator. Everything is worked in whole
// numbers of units, so no floating-point dust can reach an answer.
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

// The same, with the smaller number first.
function coprimePairAscending(rng, lo, hi) {
  const [first, second] = coprimePair(rng, lo, hi);
  return first < second ? [first, second] : [second, first];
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

// "1 unit" / "3 units"
function unitsText(count) {
  return `${swFmt(count)} ${count === 1 ? "unit" : "units"}`;
}

// ---------------------------------------------------------------------
// Names and things to count
// ---------------------------------------------------------------------

const NAME_PAIRS = [
  ["Ali", "Ben"], ["Siti", "Devi"], ["Ravi", "Kumar"], ["Farah", "Aisha"],
  ["Mei Ling", "Xin Yi"], ["Jun Wei", "Hafiz"], ["Nurul", "Hui Min"], ["Daniel", "Wei Jie"],
];

const NAME_TRIPLES = [
  ["Ali", "Ben", "Chen"], ["Siti", "Mei Ling", "Devi"], ["Ravi", "Jun Wei", "Hafiz"],
  ["Farah", "Xin Yi", "Kavya"],
];

const COUNTED_THINGS = ["stickers", "marbles", "beads", "cards", "stamps", "erasers"];

// Pairs of things to compare, written so that
// "In a pencil case there are 5 <first> and 8 <second>" reads naturally.
const COUNTING_CONTEXTS = [
  { place: "In a pencil case there are", first: "red pens", second: "blue pens", whole: "pens" },
  { place: "On a farm there are", first: "ducks", second: "chickens", whole: "birds" },
  { place: "In a fruit basket there are", first: "apples", second: "oranges", whole: "fruits" },
  { place: "In a fish tank there are", first: "guppies", second: "goldfish", whole: "fish" },
  { place: "On a shelf there are", first: "storybooks", second: "comics", whole: "books" },
  { place: "In a choir there are", first: "boys", second: "girls", whole: "pupils" },
  { place: "In a vase there are", first: "roses", second: "lilies", whole: "flowers" },
  { place: "On a tray there are", first: "chicken puffs", second: "curry puffs", whole: "puffs" },
];

const TRIPLE_CONTEXTS = [
  { place: "A fruit stall has", names: ["apples", "pears", "mangoes"] },
  { place: "A jar has", names: ["red beads", "blue beads", "green beads"] },
  { place: "A pet shop has", names: ["hamsters", "rabbits", "terrapins"] },
  { place: "A stationery set has", names: ["pencils", "pens", "markers"] },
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
// Plans for the before-and-after items. Each plan is found by trying small
// ratios until every number of units is a small whole number, with a fixed
// fallback (taken from the concept app's own worked examples) so the
// generator can never fail.
// ---------------------------------------------------------------------

// ONE QUANTITY UNCHANGED. The "keeper" does not change; the "changer"
// gains. The keeper's units must be matched with a common multiple.
// Returns the ratios as [changer, keeper] in simplest form.
function planOneUnchanged(rng) {
  for (let attempt = 0; attempt < 400; attempt++) {
    const [changerBefore, keeperBefore] = coprimePair(rng, 1, 7);
    const [changerAfter, keeperAfter] = coprimePair(rng, 1, 9);
    if (keeperBefore === keeperAfter) continue;
    const keeperUnits = swLcm(keeperBefore, keeperAfter);
    if (keeperUnits > 30) continue;
    const changerUnitsBefore = changerBefore * (keeperUnits / keeperBefore);
    const changerUnitsAfter = changerAfter * (keeperUnits / keeperAfter);
    const changeInUnits = changerUnitsAfter - changerUnitsBefore;
    if (changeInUnits < 1 || changeInUnits > 7) continue;
    return { before: [changerBefore, keeperBefore], after: [changerAfter, keeperAfter], keeperUnits, changerUnitsBefore, changerUnitsAfter, changeInUnits };
  }
  return { before: [2, 3], after: [5, 6], keeperUnits: 6, changerUnitsBefore: 4, changerUnitsAfter: 5, changeInUnits: 1 };
}

// THE TOTAL UNCHANGED (a transfer from the first person to the second).
// The totals must be matched with a common multiple.
function planTransfer(rng) {
  for (let attempt = 0; attempt < 400; attempt++) {
    const [giverBefore, receiverBefore] = coprimePair(rng, 1, 8);
    const [giverAfter, receiverAfter] = coprimePair(rng, 1, 8);
    const totalBefore = giverBefore + receiverBefore;
    const totalAfter = giverAfter + receiverAfter;
    if (totalBefore === totalAfter) continue;
    const totalUnits = swLcm(totalBefore, totalAfter);
    if (totalUnits > 30) continue;
    const giverUnitsBefore = giverBefore * (totalUnits / totalBefore);
    const giverUnitsAfter = giverAfter * (totalUnits / totalAfter);
    const movedUnits = giverUnitsBefore - giverUnitsAfter;
    if (movedUnits < 1 || movedUnits > 6) continue;
    return { before: [giverBefore, receiverBefore], after: [giverAfter, receiverAfter], totalUnits, giverUnitsBefore, giverUnitsAfter, movedUnits };
  }
  return { before: [5, 3], after: [1, 1], totalUnits: 8, giverUnitsBefore: 5, giverUnitsAfter: 4, movedUnits: 1 };
}

// THE DIFFERENCE UNCHANGED (both receive the same amount). The first
// person has less. Returns the ratios as [smaller, larger].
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
// "child now, adult now, years to wait, ratio then" is listed once, so the
// drill only has to pick one.
const AGE_PLANS = (() => {
  const plans = [];
  const laterRatios = [[1, 2], [1, 3], [1, 4], [1, 5], [2, 5], [2, 7], [3, 7], [3, 8], [4, 9]];
  for (const [childTerm, adultTerm] of laterRatios) {
    for (let unit = 2; unit <= 40; unit++) {
      const ageGap = (adultTerm - childTerm) * unit;
      if (ageGap < 22 || ageGap > 36) continue;
      const childLater = childTerm * unit;
      for (let years = 2; years <= 12; years++) {
        const childNow = childLater - years;
        if (childNow < 3 || childNow > 14) continue;
        plans.push({ childNow, adultNow: childNow + ageGap, years, laterRatio: [childTerm, adultTerm], unit, ageGap });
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

// ---------------------------------------------------------------------
// The drill: 20 items, easy → harder, every objective covered. The sheet
// prints them with working space, so the later ones are short 1–2 step
// computations.
//   1–3    reading and writing a : b and a : b : c          (P6.RAT.1.3)
//   4–5    simplest form, two and three terms                (P6.RAT.1.6)
//   6–7    the ratio of two given quantities                 (P6.RAT.1.7)
//   8      an equivalent ratio                               (P6.RAT.1.4)
//   9–10   the missing term                                  (P6.RAT.1.8)
//   11–12  dividing a quantity in a given ratio              (P6.RAT.1.5)
//   13–15  ratio and fraction                                (P6.RAT.1.1)
//   16     a fraction sentence, then share the total         (P6.RAT.1.1, 1.9)
//   17     the difference or one quantity known              (P6.RAT.1.9)
//   18     one quantity unchanged                            (P6.RAT.1.9)
//   19     the total unchanged (a transfer)                  (P6.RAT.1.9)
//   20     the difference unchanged (ages, or the same gain) (P6.RAT.1.9)
// ---------------------------------------------------------------------
function makeRatioDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const add = (question, answer, working) => items.push({ q: question, a: String(answer), w: working });

  // ---- 1. Write a ratio in the order asked -----------------------------
  {
    const context = swPick(rng, COUNTING_CONTEXTS);
    const [first, second] = coprimePair(rng, 2, 11);
    const swapped = rng() < 0.5;
    const asked = swapped ? [context.second, context.first] : [context.first, context.second];
    add(`${context.place} ${first} ${context.first} and ${second} ${context.second}. Write the ratio of the number of ${asked[0]} to the number of ${asked[1]}.`,
      ratioText(swapped ? [second, first] : [first, second]),
      `The ${asked[0]} are named first, so their number goes first.`);
  }

  // ---- 2. A part compared with the whole --------------------------------
  {
    const context = swPick(rng, COUNTING_CONTEXTS);
    const [first, second] = coprimePair(rng, 2, 9);
    const askSecond = rng() < 0.5;
    const part = askSecond ? second : first;
    add(`${context.place} ${first} ${context.first} and ${second} ${context.second}. Write the ratio of the number of ${askSecond ? context.second : context.first} to the total number of ${context.whole}.`,
      ratioText([part, first + second]),
      `Total = ${first} + ${second} = ${first + second}, so the ratio is ${part} : ${first + second}.`);
  }

  // ---- 3. Three quantities ----------------------------------------------
  {
    const context = swPick(rng, TRIPLE_CONTEXTS);
    const [first, second, third] = coprimeTriple(rng, 2, 9);
    add(`${context.place} ${first} ${context.names[0]}, ${second} ${context.names[1]} and ${third} ${context.names[2]}. Write the ratio of the number of ${context.names[2]} to ${context.names[0]} to ${context.names[1]}.`,
      ratioText([third, first, second]),
      `Follow the order of the words: ${context.names[2]}, then ${context.names[0]}, then ${context.names[1]}.`);
  }

  // ---- 4. Simplest form, two terms --------------------------------------
  {
    const base = coprimePair(rng, 2, 9);
    const factor = swPick(rng, [4, 6, 7, 8, 9, 12]);
    const terms = base.map(term => term * factor);
    add(`Write ${ratioText(terms)} in its simplest form.`, ratioText(base),
      `Divide both terms by ${factor}, their greatest common factor.`);
  }

  // ---- 5. Simplest form, three terms ------------------------------------
  {
    const base = coprimeTriple(rng, 1, 7);
    const factor = swPick(rng, [2, 3, 4, 5, 6, 8]);
    const terms = base.map(term => term * factor);
    add(`Write ${ratioText(terms)} in its simplest form.`, ratioText(base),
      `Divide every term by ${factor}, the greatest common factor of all three.`);
  }

  // ---- 6. Ratio of two quantities in different units --------------------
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
    const bigInSmall = bigValue * pair.perBig;
    const inSmallUnits = smallFirst ? [smallValue, bigInSmall] : [bigInSmall, smallValue];
    add(`Find the ratio of ${smallFirst ? smallText : bigText} to ${smallFirst ? bigText : smallText}. Give your answer in its simplest form.`,
      ratioText(simplestForm(inSmallUnits)),
      `Same unit first: ${bigText} = ${swFmt(bigInSmall)} ${pair.small}. Then ${ratioText(inSmallUnits)} = ${ratioText(simplestForm(inSmallUnits))}.`);
  }

  // ---- 7. Ratio of two given quantities, one of them the total ----------
  {
    const context = swPick(rng, COUNTING_CONTEXTS);
    const base = coprimePair(rng, 1, 8);
    const factor = swPick(rng, [3, 4, 5, 6, 8]);
    const firstCount = base[0] * factor;
    const total = (base[0] + base[1]) * factor;
    const secondCount = total - firstCount;
    add(`There are ${total} ${context.whole} altogether: ${firstCount} are ${context.first} and the rest are ${context.second}. Find the ratio of the number of ${context.second} to the number of ${context.first} in its simplest form.`,
      ratioText(simplestForm([secondCount, firstCount])),
      `${context.second}: ${total} − ${firstCount} = ${secondCount}. ${secondCount} : ${firstCount}, divide both by ${factor}.`);
  }

  // ---- 8. An equivalent ratio with a given term -------------------------
  {
    const [first, second] = coprimePair(rng, 2, 9);
    const factor = swInt(rng, 3, 9);
    add(`Write ${first} : ${second} as an equivalent ratio whose first term is ${first * factor}.`,
      ratioText([first * factor, second * factor]),
      `${first} × ${factor} = ${first * factor}, so multiply ${second} by ${factor} too.`);
  }

  // ---- 9. The missing term (multiply or divide) -------------------------
  {
    const [first, second] = coprimePair(rng, 2, 9);
    const factor = swInt(rng, 3, 9);
    if (rng() < 0.5) {
      add(`Find the missing number: ${first} : ${second} = ? : ${second * factor}`, swFmt(first * factor),
        `${second} × ${factor} = ${second * factor}, so the missing term is ${first} × ${factor}.`);
    } else {
      add(`Find the missing number: ${first * factor} : ${second * factor} = ${first} : ?`, swFmt(second),
        `${first * factor} ÷ ${factor} = ${first}, so the missing term is ${second * factor} ÷ ${factor}.`);
    }
  }

  // ---- 10. The missing term in a three-term ratio -----------------------
  {
    const [first, second, third] = coprimeTriple(rng, 2, 8);
    const factor = swInt(rng, 3, 8);
    add(`Find the missing number: ${first} : ${second} : ${third} = ${first * factor} : ? : ${third * factor}`, swFmt(second * factor),
      `Every term is multiplied by ${factor}: ${second} × ${factor} = ${second * factor}.`);
  }

  // ---- 11. Share money between two people -------------------------------
  {
    const names = swPick(rng, NAME_PAIRS);
    const [first, second] = coprimePair(rng, 1, 7);
    const unitValue = swPick(rng, [4, 5, 6, 8, 9, 12, 15, 20]);
    const totalUnits = first + second;
    const total = totalUnits * unitValue;
    const askSecond = rng() < 0.5;
    add(`${names[0]} and ${names[1]} share ${swMoney(total)} in the ratio ${first} : ${second}. How much does ${askSecond ? names[1] : names[0]} get?`,
      swMoney((askSecond ? second : first) * unitValue),
      `${totalUnits} units = ${swMoney(total)}, so 1 unit = ${swMoney(unitValue)}.`);
  }

  // ---- 12. Divide a length into three parts ------------------------------
  {
    const [first, second, third] = coprimeTriple(rng, 1, 6);
    const unitValue = swPick(rng, [5, 6, 8, 10, 12, 15, 20]);
    const totalUnits = first + second + third;
    const total = totalUnits * unitValue;
    const wantLongest = rng() < 0.5;
    const piece = (wantLongest ? Math.max(first, second, third) : Math.min(first, second, third)) * unitValue;
    add(`A ribbon ${swFmt(total)} cm long is cut into three pieces in the ratio ${first} : ${second} : ${third}. How long is the ${wantLongest ? "longest" : "shortest"} piece?`,
      `${swFmt(piece)} cm`,
      `${first} + ${second} + ${third} = ${totalUnits} units = ${swFmt(total)} cm, so 1 unit = ${unitValue} cm.`);
  }

  // ---- 13. One quantity as a fraction of the other ----------------------
  {
    const names = swPick(rng, NAME_PAIRS);
    const thing = swPick(rng, COUNTED_THINGS);
    const [smaller, larger] = coprimePairAscending(rng, 2, 9);
    const flip = rng() < 0.5;
    const ratio = flip ? [larger, smaller] : [smaller, larger];
    add(`The ratio of ${names[0]}'s ${thing} to ${names[1]}'s ${thing} is ${ratioText(ratio)}. Express ${names[0]}'s ${thing} as a fraction of ${names[1]}'s ${thing}.`,
      swImproper(ratio[0], ratio[1]),
      `${names[1]} comes after "of", so ${names[1]}'s ${ratio[1]} units go in the denominator.`);
  }

  // ---- 14. One quantity as a fraction of the total ----------------------
  {
    const context = swPick(rng, COUNTING_CONTEXTS);
    const [first, second] = coprimePair(rng, 1, 8);
    const askSecond = rng() < 0.5;
    add(`The ratio of the number of ${context.first} to the number of ${context.second} is ${ratioText([first, second])}. What fraction of the ${context.whole} are ${askSecond ? context.second : context.first}?`,
      swImproper(askSecond ? second : first, first + second),
      `The total is ${first} + ${second} = ${first + second} units, so it goes in the denominator.`);
  }

  // ---- 15. A fraction sentence → a ratio ---------------------------------
  {
    const style = swPick(rng, ["rest", "equalPieces"]);
    if (style === "rest") {
      const context = swPick(rng, COUNTING_CONTEXTS);
      let [numerator, denominator] = coprimePairAscending(rng, 1, 9);
      if (denominator - numerator === numerator) { numerator = 1; denominator = 3; }
      const rest = denominator - numerator;
      add(`${numerator}/${denominator} of the ${context.whole} are ${context.first} and the rest are ${context.second}. Find the ratio of the number of ${context.first} to the number of ${context.second}.`,
        ratioText([numerator, rest]),
        `Whole = ${unitsText(denominator)}. ${context.second}: ${denominator} − ${numerator} = ${unitsText(rest)}.`);
    } else {
      const names = swPick(rng, NAME_PAIRS);
      const [firstDenominator, secondDenominator] = coprimePair(rng, 2, 7);
      add(`1/${firstDenominator} of ${names[0]}'s money is equal to 1/${secondDenominator} of ${names[1]}'s money. Find the ratio of ${names[0]}'s money to ${names[1]}'s money.`,
        ratioText([firstDenominator, secondDenominator]),
        `One equal piece is 1 unit: ${names[0]} has ${firstDenominator} pieces, ${names[1]} has ${secondDenominator}.`);
    }
  }

  // ---- 16. A fraction sentence, then share the total --------------------
  {
    const names = swPick(rng, NAME_PAIRS);
    const [numerator, denominator] = coprimePairAscending(rng, 2, 9);
    const unitValue = swPick(rng, [4, 5, 6, 8, 9, 10, 12, 15]);
    const totalUnits = numerator + denominator;
    const total = totalUnits * unitValue;
    const askSecond = rng() < 0.5;
    add(`${names[0]} has ${numerator}/${denominator} as much money as ${names[1]}. They have ${swMoney(total)} altogether. How much money does ${askSecond ? names[1] : names[0]} have?`,
      swMoney((askSecond ? denominator : numerator) * unitValue),
      `${names[0]} : ${names[1]} = ${numerator} : ${denominator}. ${totalUnits} units = ${swMoney(total)}, 1 unit = ${swMoney(unitValue)}.`);
  }

  // ---- 17. The difference or one quantity is known ----------------------
  {
    const names = swPick(rng, NAME_TRIPLES);
    const item = swPick(rng, COUNTED_THINGS);
    const units = coprimeTriple(rng, 1, 7);
    const order = units.map((value, index) => index).sort((a, b) => units[a] - units[b]);
    const fewest = order[0];
    const most = order[2];
    const unitValue = swInt(rng, 4, 12);
    const differenceUnits = units[most] - units[fewest];
    const totalUnits = units[0] + units[1] + units[2];
    add(`${names[0]}, ${names[1]} and ${names[2]} have ${item} in the ratio ${ratioText(units)}. ${names[most]} has ${swFmt(differenceUnits * unitValue)} more ${item} than ${names[fewest]}. How many ${item} do they have altogether?`,
      `${swFmt(totalUnits * unitValue)} ${item}`,
      `${units[most]} − ${units[fewest]} = ${unitsText(differenceUnits)} = ${swFmt(differenceUnits * unitValue)}, so 1 unit = ${unitValue}. Total = ${totalUnits} units.`);
  }

  // ---- 18. One quantity unchanged ---------------------------------------
  {
    const names = swPick(rng, NAME_PAIRS);
    const thing = swPick(rng, COUNTED_THINGS);
    const plan = planOneUnchanged(rng);
    const unitValue = swInt(rng, 2, 9);
    add(`The ratio of ${names[0]}'s ${thing} to ${names[1]}'s ${thing} was ${ratioText(plan.before)}. After ${names[0]} bought ${swFmt(plan.changeInUnits * unitValue)} more ${thing}, the ratio became ${ratioText(plan.after)}. How many ${thing} does ${names[1]} have?`,
      `${swFmt(plan.keeperUnits * unitValue)} ${thing}`,
      `${names[1]} is unchanged: make ${names[1]} ${unitsText(plan.keeperUnits)} in both. ${names[0]} gains ${unitsText(plan.changeInUnits)}.`);
  }

  // ---- 19. The total unchanged (a transfer) ------------------------------
  {
    const names = swPick(rng, NAME_PAIRS);
    const plan = planTransfer(rng);
    const unitValue = swPick(rng, [4, 5, 6, 8, 10, 12, 15]);
    const askTotal = rng() < 0.5;
    add(`The ratio of ${names[0]}'s money to ${names[1]}'s money was ${ratioText(plan.before)}. After ${names[0]} gave ${names[1]} ${swMoney(plan.movedUnits * unitValue)}, the ratio became ${ratioText(plan.after)}. ${askTotal ? "How much money did they have altogether?" : `How much money did ${names[0]} have at first?`}`,
      swMoney((askTotal ? plan.totalUnits : plan.giverUnitsBefore) * unitValue),
      `A transfer keeps the total: make both totals ${unitsText(plan.totalUnits)}. ${unitsText(plan.movedUnits)} moved.`);
  }

  // ---- 20. The difference unchanged (ages, or the same gain) ------------
  {
    if (rng() < 0.5) {
      const pair = swPick(rng, AGE_PAIRS);
      const plan = swPick(rng, AGE_PLANS);
      const gapUnits = plan.laterRatio[1] - plan.laterRatio[0];
      add(`${pair.child} is ${plan.childNow} years old and ${pair.adult} is ${plan.adultNow} years old. In how many years' time will the ratio of ${pair.child}'s age to ${pair.adult}'s age be ${ratioText(plan.laterRatio)}?`,
        `${plan.years} years`,
        `The age gap ${plan.ageGap} stays the same = ${unitsText(gapUnits)}, so 1 unit = ${plan.unit} years.`);
    } else {
      const names = swPick(rng, NAME_PAIRS);
      const plan = planSameGain(rng);
      const unitValue = swPick(rng, [5, 6, 8, 10, 12, 15, 20]);
      add(`The ratio of ${names[0]}'s savings to ${names[1]}'s savings was ${ratioText(plan.before)}. After each of them saved another ${swMoney(plan.gainUnits * unitValue)}, the ratio became ${ratioText(plan.after)}. How much did ${names[0]} have at first?`,
        swMoney(plan.smallerUnitsBefore * unitValue),
        `Both saved the same, so the difference stays: make it ${unitsText(plan.gapUnits)} in both ratios.`);
    }
  }

  return items;
}

// ---------------------------------------------------------------------
// The topic
// ---------------------------------------------------------------------
export default {
  id: "p6-10-ratio",
  appTitle: "Ratio",

  notes: {
    big: "A ratio such as 2 : 3 compares quantities by counting equal units. Find the value of 1 unit and you can share an amount, turn the ratio into fractions (2/3 of B, 2/5 of the total) and solve before-and-after problems by asking what stayed the same.",

    learn: [
      "I can read and write a ratio such as 2 : 3 or 2 : 3 : 5 in the correct order, and find the ratio of two or three quantities in the same unit.",
      "I can find equivalent ratios, write a ratio in its simplest form and find a missing term.",
      "I can divide a quantity in a given ratio by finding the value of 1 unit.",
      "I can change a ratio into a fraction of the other quantity or of the total, and change a fraction sentence into a ratio.",
      "I can solve ratio word problems, including before-and-after problems where one quantity, the total or the difference stays the same.",
    ],

    keyIdeas: [
      {
        title: "Writing a ratio",
        text: "Follow the order of the words: 3 red and 5 blue gives red : blue = 3 : 5, but blue : red = 5 : 3.\nUse the same unit and write no units: 50 cm to 2 m is 50 : 200 = 1 : 4.",
      },
      {
        title: "Equivalent ratios, simplest form and the missing term",
        text: "Multiply or divide EVERY term by the same number: 2 : 3 = 4 : 6 = 10 : 15.\nSimplest form: divide by the greatest common factor, 12 : 18 : 30 = 2 : 3 : 5.\n3 : 5 = ? : 20. Since 5 × 4 = 20, the missing term is 3 × 4 = 12.",
      },
      {
        title: "Sharing in a ratio: find 1 unit",
        text: "Share $60 in the ratio 2 : 3. Total = 2 + 3 = 5 units.\n5 units = $60, so 1 unit = $12. The shares are $24 and $36.",
      },
      {
        title: "A ratio hides fractions",
        text: "If A : B = 2 : 3, then A is 2/3 of B and B is 3/2 of A. A is 2/5 of the total and B is 3/5 of the total.\n\"2/5 of the beads are red, the rest are blue\" gives red : blue = 2 : 3.",
      },
      {
        title: "Before and after: what stayed the same?",
        text: "One quantity is unchanged when only the other changes. The total is unchanged in a transfer. The difference is unchanged when both change by the same amount (and for ages).\nGive that part the same number of units in both ratios, then find 1 unit.",
      },
    ],

    example: {
      question: "The ratio of the number of Ali's stickers to the number of Ben's stickers was 2 : 3. After Ali bought 12 more stickers, the ratio became 5 : 6. How many stickers does Ben have?",
      steps: [
        "Only Ali bought stickers, so the number of Ben's stickers stayed the same.",
        "Make Ben's units the same in both ratios. Before: 2 : 3 = 4 : 6. After: 5 : 6.",
        "Ali went from 4 units to 5 units, a gain of 1 unit.",
        "1 unit = 12 stickers.",
        "Ben has 6 units = 6 × 12 = 72 stickers.",
        "Check: Ali had 4 × 12 = 48. After buying, 60 : 72 = 5 : 6.",
      ],
      answer: "72 stickers",
    },

    vocab: [
      { term: "ratio", meaning: "A way to compare two or three quantities, written with a colon, such as 2 : 3 or 2 : 3 : 5. Each number is a term." },
      { term: "unit", meaning: "One of the equal boxes in a bar model. In 2 : 3, one bar has 2 units and the other has 3 units." },
      { term: "equivalent ratios", meaning: "Ratios that show the same comparison, such as 2 : 3, 4 : 6 and 20 : 30." },
      { term: "simplest form", meaning: "A ratio whose terms have no common factor other than 1, such as 2 : 3." },
      { term: "transfer", meaning: "Moving some from one person to the other. Nothing is added or lost, so the total stays the same." },
      { term: "unchanged quantity", meaning: "The part of a before-and-after problem that stays the same. Give it the same number of units in both ratios." },
    ],

    watchOut: [
      "Dividing by one term. To share $60 in the ratio 2 : 3, divide by the total, 2 + 3 = 5 units, not by 2 or 3. Equivalent ratios come from × or ÷ only, never + or −.",
      "Mixing up \"of the other\" and \"of the total\". If A : B = 2 : 3, A is 2/3 of B but 2/5 of the total. \"2/5 of the beads are red\" gives red : blue = 2 : 3, not 2 : 5.",
      "Comparing units too early. Before 2 : 3 and after 5 : 6 does NOT mean Ali gained 3 units. Match the unchanged part first: 4 : 6 became 5 : 6, so Ali gained 1 unit.",
    ],
  },

  drill: {
    title: "Quick drill: ratio",
    instructions: "Write each ratio with a colon, like 3 : 4, and give ratios and fractions in their simplest form. Show a line of working for the longer ones. For a changing ratio, ask what stays the same before you compare units. No calculator.",
    make: makeRatioDrill,
  },

  problemSums: [
    {
      id: "sw27_p6_10_q1",
      title: "Apples and oranges",
      marks: 2,
      los: ["P6.RAT.1.6", "P6.RAT.1.7", "P6.RAT.1.1"],
      text: "A fruit stall has 48 apples and 60 oranges.\n(a) Find the ratio of the number of apples to the number of oranges. Give your answer in its simplest form.\n(b) What fraction of the fruits are oranges? Give your answer in its simplest form.",
      expected: "(a) 4 : 5 (b) 5/9",
      working: [
        "(a) Apples : oranges = 48 : 60",
        "Divide both terms by 12, their greatest common factor: 48 ÷ 12 = 4 and 60 ÷ 12 = 5",
        "Apples : oranges = 4 : 5",
        "(b) Apples have 4 units and oranges have 5 units, so the total is 4 + 5 = 9 units.",
        "Oranges are 5 units out of 9 units, so 5/9 of the fruits are oranges.",
        "Check: 48 + 60 = 108 fruits and 60/108 = 5/9.",
      ],
    },
    {
      id: "sw27_p6_10_q2",
      title: "Two ratios, three boys",
      marks: 3,
      los: ["P6.RAT.1.3", "P6.RAT.1.4", "P6.RAT.1.8", "P6.RAT.1.5"],
      text: "The ratio of the number of Ahmad's stickers to the number of Bryan's stickers is 2 : 3. The ratio of the number of Bryan's stickers to the number of Chen's stickers is 6 : 7.\n(a) Find the ratio of the number of Ahmad's stickers to the number of Bryan's stickers to the number of Chen's stickers.\n(b) The three boys have 204 stickers altogether. How many stickers does Chen have?",
      expected: "(a) 4 : 6 : 7 (b) 84 stickers",
      working: [
        "(a) Bryan appears in both ratios, so make Bryan's term the same in both.",
        "2 : 3 = ? : 6. Since 3 × 2 = 6, the missing term is 2 × 2 = 4, so Ahmad : Bryan = 4 : 6.",
        "Bryan : Chen = 6 : 7",
        "Ahmad : Bryan : Chen = 4 : 6 : 7",
        "(b) Total number of units = 4 + 6 + 7 = 17",
        "17 units = 204",
        "1 unit = 204 ÷ 17 = 12",
        "Chen has 7 units = 7 × 12 = 84 stickers.",
        "Check: Ahmad 48 + Bryan 72 + Chen 84 = 204.",
      ],
    },
    {
      id: "sw27_p6_10_q3",
      title: "Siti adds red beads",
      marks: 4,
      los: ["P6.RAT.1.1", "P6.RAT.1.9"],
      text: "At first, the number of red beads in a box was 3/5 of the number of blue beads. Siti then added 42 red beads to the box. The ratio of the number of red beads to the number of blue beads became 9 : 10.\n(a) How many blue beads are there in the box?\n(b) What fraction of the beads in the box are red now?",
      expected: "(a) 140 blue beads (b) 9/19",
      working: [
        "At first, red : blue = 3 : 5.",
        "(a) Only red beads were added, so the number of blue beads stayed the same.",
        "Make the blue units the same in both ratios. A common multiple of 5 and 10 is 10.",
        "Before: 3 : 5 = 6 : 10. After: 9 : 10.",
        "Red went from 6 units to 9 units, a gain of 9 − 6 = 3 units.",
        "3 units = 42, so 1 unit = 42 ÷ 3 = 14",
        "Blue beads = 10 units = 10 × 14 = 140",
        "(b) Now red has 9 units and blue has 10 units, a total of 9 + 10 = 19 units.",
        "Red beads are 9/19 of the beads now.",
        "Check: red at first = 6 × 14 = 84 and 84/140 = 3/5. After adding, red = 126 and 126 : 140 = 9 : 10.",
      ],
    },
    {
      id: "sw27_p6_10_q4",
      title: "Savings that both change",
      marks: 5,
      los: ["P6.RAT.1.1", "P6.RAT.1.5", "P6.RAT.1.9"],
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
        "The new ratio 4 : 3 has 4 + 3 = 7 parts. 7 parts = $420, so 1 part = $420 ÷ 7 = $60.",
        "Aisha now has 4 parts = 4 × $60 = $240.",
        "Farah gave Aisha $240 − $180 = $60.",
      ],
    },
  ],
};
