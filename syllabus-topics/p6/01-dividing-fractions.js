// =====================================================================
// P6 · Topic 01 · DIVIDING FRACTIONS  (Term 1, Weeks 1–4)
//
// MOE 2021 Primary Mathematics syllabus, P6 Fractions (four operations):
//   P6.FR.1.1  dividing a proper fraction by a whole number without a
//              calculator
//   P6.FR.1.2  dividing a whole number / proper fraction by a proper
//              fraction without a calculator
//   P6.FR.1.3  solving word problems involving the 4 operations with
//              fractions
//
// P6 level only: the divisor is always a whole number or a PROPER
// fraction, and the dividend is a whole number or a proper fraction
// (no dividing by mixed numbers or improper fractions).
//
// The worksheet engine reads the default export: the notes page, the
// 20-item quick drill (repeatable from a seed) and four built-in problem
// sums. All text is the bank's plain notation: a fraction is "3/4", a
// mixed number is "1 1/6", a new line is "\n", litres are "ℓ".
// =====================================================================

import { swRng, swInt, swPick, swGcd, swFmt, swFrac, swImproper } from "../../syllabus-kit.js";

// ---------------------------------------------------------------------
// Small exact helpers. Every fraction is kept as a pair of whole numbers,
// so no floating-point noise can ever reach an answer key.
// ---------------------------------------------------------------------

// A proper fraction in its simplest form: { numerator, denominator }, with
// the denominator picked from the list given. `smallestNumerator` is 1 when
// unit fractions such as 1/5 are welcome, 2 when they are not.
function properFractionInSimplestForm(rng, denominators, smallestNumerator = 1) {
  for (let attempt = 0; attempt < 300; attempt++) {
    const denominator = swPick(rng, denominators);
    if (denominator - 1 < smallestNumerator) continue;
    const numerator = swInt(rng, smallestNumerator, denominator - 1);
    if (swGcd(numerator, denominator) === 1) return { numerator, denominator };
  }
  return { numerator: 3, denominator: 4 };
}

// "3/4" for a { numerator, denominator } pair, written exactly as given
// (the QUESTION shows the fraction as it is; only answers are simplified).
function written(fraction) {
  return `${fraction.numerator}/${fraction.denominator}`;
}

// fraction ÷ whole number, as answer text in its simplest form.
//   n/d ÷ k = n/d × 1/k = n/(d × k)
function fractionDividedByWhole(fraction, wholeNumber) {
  return swFrac(fraction.numerator, fraction.denominator * wholeNumber);
}

// whole number ÷ fraction, as answer text (a whole or mixed number).
//   w ÷ n/d = w × d/n = (w × d)/n
function wholeDividedByFraction(wholeNumber, fraction) {
  return swFrac(wholeNumber * fraction.denominator, fraction.numerator);
}

// fraction ÷ fraction, as answer text in its simplest form.
//   a/b ÷ c/d = a/b × d/c = (a × d)/(b × c)
function fractionDividedByFraction(dividend, divisor) {
  return swFrac(dividend.numerator * divisor.denominator, dividend.denominator * divisor.numerator);
}

// The value of a ÷ b for two fractions, as an exact { numerator, denominator }
// pair in simplest form (used to steer the generator, never printed).
function exactQuotient(dividend, divisor) {
  const numerator = dividend.numerator * divisor.denominator;
  const denominator = dividend.denominator * divisor.numerator;
  const commonFactor = swGcd(numerator, denominator) || 1;
  return { numerator: numerator / commonFactor, denominator: denominator / commonFactor };
}

// "piece" / "pieces", "bag" / "bags" …
function countOf(count, singular, plural) {
  return `${swFmt(count)} ${count === 1 ? singular : plural}`;
}

// ---------------------------------------------------------------------
// Hand-picked number sets for the items where random numbers would often
// be ugly. Each set has been checked to give the kind of answer the item
// is meant to practise.
// ---------------------------------------------------------------------

// fraction ÷ whole number where the numerator and the whole number share a
// common factor but the numerator is NOT a multiple of the whole number, so
// the pupil has to simplify: 4/9 ÷ 6 = 4/54 = 2/27.
const SIMPLIFY_AFTER_SHARING = [
  { numerator: 4, denominator: 9, wholeNumber: 6 },
  { numerator: 6, denominator: 7, wholeNumber: 4 },
  { numerator: 8, denominator: 9, wholeNumber: 6 },
  { numerator: 9, denominator: 10, wholeNumber: 6 },
  { numerator: 4, denominator: 5, wholeNumber: 6 },
  { numerator: 6, denominator: 11, wholeNumber: 9 },
  { numerator: 8, denominator: 11, wholeNumber: 12 },
  { numerator: 9, denominator: 10, wholeNumber: 12 },
  { numerator: 10, denominator: 11, wholeNumber: 4 },
  { numerator: 6, denominator: 7, wholeNumber: 10 },
  { numerator: 4, denominator: 7, wholeNumber: 10 },
  { numerator: 9, denominator: 11, wholeNumber: 6 },
];

// fraction ÷ fraction where you can simplify twice before multiplying and
// the answer is a mixed number: 9/10 ÷ 3/5 = 9/10 × 5/3 = 3/2 = 1 1/2.
const SIMPLIFY_TWICE = [
  { dividend: { numerator: 9, denominator: 10 }, divisor: { numerator: 3, denominator: 5 } },
  { dividend: { numerator: 8, denominator: 9 }, divisor: { numerator: 4, denominator: 15 } },
  { dividend: { numerator: 5, denominator: 6 }, divisor: { numerator: 10, denominator: 21 } },
  { dividend: { numerator: 7, denominator: 8 }, divisor: { numerator: 7, denominator: 12 } },
  { dividend: { numerator: 9, denominator: 14 }, divisor: { numerator: 3, denominator: 8 } },
  { dividend: { numerator: 4, denominator: 5 }, divisor: { numerator: 8, denominator: 15 } },
  { dividend: { numerator: 15, denominator: 16 }, divisor: { numerator: 5, denominator: 12 } },
  { dividend: { numerator: 6, denominator: 7 }, divisor: { numerator: 9, denominator: 14 } },
  { dividend: { numerator: 11, denominator: 12 }, divisor: { numerator: 11, denominator: 18 } },
  { dividend: { numerator: 14, denominator: 15 }, divisor: { numerator: 7, denominator: 10 } },
];

// "A <thing> W <unit> long is cut into as many pieces of n/d <unit> as
// possible": every set leaves a little over, so the pupil must see that the
// leftover is a fraction of a PIECE, and work out its real length.
const LEFTOVER_CUTS = [
  { wholeNumber: 5, numerator: 3, denominator: 4 },   // 6 pieces, 1/2 left
  { wholeNumber: 4, numerator: 3, denominator: 5 },   // 6 pieces, 2/5 left
  { wholeNumber: 3, numerator: 2, denominator: 5 },   // 7 pieces, 1/5 left
  { wholeNumber: 7, numerator: 2, denominator: 3 },   // 10 pieces, 1/3 left
  { wholeNumber: 6, numerator: 4, denominator: 5 },   // 7 pieces, 2/5 left
  { wholeNumber: 5, numerator: 2, denominator: 3 },   // 7 pieces, 1/3 left
  { wholeNumber: 4, numerator: 3, denominator: 8 },   // 10 pieces, 1/4 left
  { wholeNumber: 2, numerator: 3, denominator: 10 },  // 6 pieces, 1/5 left
  { wholeNumber: 8, numerator: 3, denominator: 4 },   // 10 pieces, 1/2 left
  { wholeNumber: 3, numerator: 4, denominator: 7 },   // 5 pieces, 1/7 left
];

const SHARING_STORIES = [
  { opening: amount => `A carton holds ${amount} ℓ of juice. The juice is poured equally into`, groups: "cups", ask: "How much juice is in each cup?", unit: "ℓ" },
  { opening: amount => `${amount} kg of rice is packed equally into`, groups: "bags", ask: "What is the mass of rice in each bag?", unit: "kg" },
  { opening: amount => `A ribbon ${amount} m long is cut into`, groups: "equal pieces", ask: "How long is each piece?", unit: "m" },
  { opening: amount => `${amount} ℓ of paint is shared equally among`, groups: "painters", ask: "How much paint does each painter get?", unit: "ℓ" },
  { opening: amount => `${amount} kg of clay is divided equally among`, groups: "pupils", ask: "What mass of clay does each pupil get?", unit: "kg" },
];

const CUTTING_STORIES = [
  { opening: total => `A rope ${total} m long is cut into pieces that are each`, unit: "m", ask: "How many pieces are there?", singular: "piece", plural: "pieces" },
  { opening: total => `${total} ℓ of soup is poured into bowls that each hold`, unit: "ℓ", ask: "How many bowls can be filled?", singular: "bowl", plural: "bowls" },
  { opening: total => `${total} kg of flour is packed into bags that each hold`, unit: "kg", ask: "How many bags are there?", singular: "bag", plural: "bags" },
  { opening: total => `A plank ${total} m long is sawn into pieces that are each`, unit: "m", ask: "How many pieces are there?", singular: "piece", plural: "pieces" },
  { opening: total => `${total} ℓ of milk is poured into glasses that each hold`, unit: "ℓ", ask: "How many glasses can be filled?", singular: "glass", plural: "glasses" },
];

const PACKING_STORIES = [
  { item: "nuts", unit: "kg", container: "packets", singular: "packet" },
  { item: "tea leaves", unit: "kg", container: "tins", singular: "tin" },
  { item: "syrup", unit: "ℓ", container: "bottles", singular: "bottle" },
  { item: "beads", unit: "kg", container: "boxes", singular: "box" },
  { item: "honey", unit: "ℓ", container: "jars", singular: "jar" },
];

const LEFTOVER_THINGS = ["ribbon", "string", "wire", "tape", "rope"];

// ---------------------------------------------------------------------
// The drill: 20 quick items, easy → harder, every objective covered.
//   1–5    a proper fraction ÷ a whole number            (P6.FR.1.1)
//   6–10   a whole number ÷ a proper fraction             (P6.FR.1.2)
//   11–16  a proper fraction ÷ a proper fraction          (P6.FR.1.2)
//   17–20  one- and two-step word problems                (P6.FR.1.3)
// ---------------------------------------------------------------------
function makeDividingFractionsDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const add = (question, answer, working) => items.push({ q: question, a: String(answer), w: working });
  // "a × b = p/q = answer": the multiplication by the reciprocal, then the simplest form.
  const timesLine = (first, second, num, den, answer) => {
    const raw = den === 1 ? String(num) : `${num}/${den}`;
    return `${first} × ${second} = ${raw}${raw === String(answer) ? "" : ` = ${answer}`}`;
  };

  // ---- 1. A unit fraction shared into equal parts ----------------------
  {
    const denominator = swInt(rng, 2, 6);
    const wholeNumber = swInt(rng, 2, 5);
    add(`1/${denominator} ÷ ${wholeNumber} =`, fractionDividedByWhole({ numerator: 1, denominator }, wholeNumber),
      timesLine(`1/${denominator}`, `1/${wholeNumber}`, 1, denominator * wholeNumber, fractionDividedByWhole({ numerator: 1, denominator }, wholeNumber)));
  }

  // ---- 2. The numerator can be shared exactly: 6/7 ÷ 3 = 2/7 ------------
  {
    const wholeNumber = swInt(rng, 2, 4);
    let answerNumerator = 1, denominator = 7;
    for (let attempt = 0; attempt < 200; attempt++) {
      answerNumerator = swInt(rng, 1, 3);
      denominator = swPick(rng, [5, 7, 9, 10, 11, 13]);
      const numerator = answerNumerator * wholeNumber;
      if (numerator < denominator && swGcd(numerator, denominator) === 1) break;
      answerNumerator = 1; denominator = 7;
    }
    const fraction = { numerator: answerNumerator * wholeNumber, denominator };
    add(`${written(fraction)} ÷ ${wholeNumber} =`, fractionDividedByWhole(fraction, wholeNumber),
      timesLine(written(fraction), `1/${wholeNumber}`, fraction.numerator, fraction.denominator * wholeNumber, fractionDividedByWhole(fraction, wholeNumber)));
  }

  // ---- 3. Nothing to simplify: 3/4 ÷ 2 = 3/8 ----------------------------
  {
    let fraction = { numerator: 3, denominator: 4 }, wholeNumber = 2;
    for (let attempt = 0; attempt < 200; attempt++) {
      const candidate = properFractionInSimplestForm(rng, [3, 4, 5, 6, 7, 8], 2);
      const candidateWhole = swInt(rng, 2, 6);
      if (swGcd(candidate.numerator, candidateWhole) === 1) { fraction = candidate; wholeNumber = candidateWhole; break; }
    }
    add(`${written(fraction)} ÷ ${wholeNumber} =`, fractionDividedByWhole(fraction, wholeNumber),
      timesLine(written(fraction), `1/${wholeNumber}`, fraction.numerator, fraction.denominator * wholeNumber, fractionDividedByWhole(fraction, wholeNumber)));
  }

  // ---- 4. Simplify after sharing: 4/9 ÷ 6 = 2/27 ------------------------
  {
    const set = swPick(rng, SIMPLIFY_AFTER_SHARING);
    add(`${set.numerator}/${set.denominator} ÷ ${set.wholeNumber} =`, fractionDividedByWhole(set, set.wholeNumber),
      timesLine(written(set), `1/${set.wholeNumber}`, set.numerator, set.denominator * set.wholeNumber, fractionDividedByWhole(set, set.wholeNumber)));
  }

  // ---- 5. The rule itself: ÷ 3 is the same as × 1/3 ---------------------
  {
    const fraction = properFractionInSimplestForm(rng, [5, 6, 7, 8, 9, 10], 2);
    const wholeNumber = swInt(rng, 3, 9);
    add(`Find the missing fraction: ${written(fraction)} ÷ ${wholeNumber} = ${written(fraction)} × ?`, `1/${wholeNumber}`,
      `Sharing into ${wholeNumber} equal parts is taking 1/${wholeNumber} of it, so ÷ ${wholeNumber} = × 1/${wholeNumber}`);
  }

  // ---- 6. A whole number ÷ a unit fraction ------------------------------
  {
    const wholeNumber = swInt(rng, 2, 9);
    const denominator = swInt(rng, 2, 8);
    add(`${wholeNumber} ÷ 1/${denominator} =`, wholeDividedByFraction(wholeNumber, { numerator: 1, denominator }),
      `1 whole = ${denominator} × 1/${denominator}, so ${wholeNumber} × ${denominator} = ${wholeDividedByFraction(wholeNumber, { numerator: 1, denominator })}`);
  }

  // ---- 7. The same idea in words: how many fit? --------------------------
  {
    const wholeNumber = swInt(rng, 3, 12);
    const denominator = swPick(rng, [3, 4, 5, 6, 8, 10]);
    const fractionWords = { 3: "thirds", 4: "quarters", 5: "fifths", 6: "sixths", 8: "eighths", 10: "tenths" }[denominator];
    add(`How many ${fractionWords} (1/${denominator}) are there in ${wholeNumber} wholes?`, swFmt(wholeNumber * denominator),
      `Each whole has ${denominator} ${fractionWords}: ${wholeNumber} × ${denominator} = ${swFmt(wholeNumber * denominator)}`);
  }

  // ---- 8. A whole number ÷ a proper fraction, whole-number answer -------
  {
    const fraction = properFractionInSimplestForm(rng, [3, 4, 5, 7, 8], 2);
    const groups = swInt(rng, 2, 5);
    const wholeNumber = fraction.numerator * groups;      // so the answer is groups × denominator
    add(`${wholeNumber} ÷ ${written(fraction)} =`, wholeDividedByFraction(wholeNumber, fraction),
      timesLine(String(wholeNumber), `${fraction.denominator}/${fraction.numerator}`, wholeNumber * fraction.denominator, fraction.numerator, wholeDividedByFraction(wholeNumber, fraction)));
  }

  // ---- 9. A whole number ÷ a proper fraction, mixed-number answer -------
  {
    let fraction = { numerator: 3, denominator: 4 }, wholeNumber = 2;
    for (let attempt = 0; attempt < 300; attempt++) {
      const candidate = properFractionInSimplestForm(rng, [3, 4, 5, 6, 7, 8], 2);
      const candidateWhole = swInt(rng, 2, 7);
      const product = candidateWhole * candidate.denominator;
      const leavesAFraction = product % candidate.numerator !== 0;
      const staysSmall = product / candidate.numerator < 16;               // a quick drill, not a long division
      if (leavesAFraction && staysSmall) { fraction = candidate; wholeNumber = candidateWhole; break; }
    }
    add(`${wholeNumber} ÷ ${written(fraction)} =`, wholeDividedByFraction(wholeNumber, fraction),
      timesLine(String(wholeNumber), `${fraction.denominator}/${fraction.numerator}`, wholeNumber * fraction.denominator, fraction.numerator, wholeDividedByFraction(wholeNumber, fraction)));
  }

  // ---- 10. The rule itself: ÷ 2/5 is the same as × 5/2 ------------------
  {
    const fraction = properFractionInSimplestForm(rng, [3, 5, 7, 8, 9, 11], 2);
    const wholeNumber = swInt(rng, 3, 12);
    add(`Find the missing fraction: ${wholeNumber} ÷ ${written(fraction)} = ${wholeNumber} × ?`, swImproper(fraction.denominator, fraction.numerator),
      `Keep, change ÷ to ×, flip the divisor: the reciprocal of ${written(fraction)} = ${swImproper(fraction.denominator, fraction.numerator)}`);
  }

  // ---- 11. A unit fraction ÷ a smaller unit fraction --------------------
  {
    const bigDenominator = swInt(rng, 2, 4);
    const times = swInt(rng, 2, 4);
    const dividend = { numerator: 1, denominator: bigDenominator };
    const divisor = { numerator: 1, denominator: bigDenominator * times };
    add(`${written(dividend)} ÷ ${written(divisor)} =`, fractionDividedByFraction(dividend, divisor),
      timesLine(written(dividend), `${divisor.denominator}/${divisor.numerator}`, dividend.numerator * divisor.denominator, dividend.denominator * divisor.numerator, fractionDividedByFraction(dividend, divisor)));
  }

  // ---- 12. The same denominator: 6/7 ÷ 3/7 = 6 ÷ 3 ----------------------
  {
    let dividend = { numerator: 6, denominator: 7 }, divisor = { numerator: 3, denominator: 7 };
    for (let attempt = 0; attempt < 300; attempt++) {
      const denominator = swPick(rng, [7, 9, 10, 11, 12, 13]);
      const divisorNumerator = swInt(rng, 2, 5);
      const dividendNumerator = swInt(rng, divisorNumerator + 1, denominator - 1);
      if (swGcd(divisorNumerator, denominator) === 1 && swGcd(dividendNumerator, denominator) === 1) {
        dividend = { numerator: dividendNumerator, denominator };
        divisor = { numerator: divisorNumerator, denominator };
        break;
      }
    }
    add(`${written(dividend)} ÷ ${written(divisor)} =`, fractionDividedByFraction(dividend, divisor),
      timesLine(written(dividend), `${divisor.denominator}/${divisor.numerator}`, dividend.numerator * divisor.denominator, dividend.denominator * divisor.numerator, fractionDividedByFraction(dividend, divisor)));
  }

  // ---- 13. Fraction ÷ fraction with a whole-number answer ---------------
  {
    let dividend = { numerator: 3, denominator: 4 }, divisor = { numerator: 3, denominator: 8 };
    for (let attempt = 0; attempt < 400; attempt++) {
      // The divisor is never a unit fraction here, so this item can never repeat item 11.
      const candidateDivisor = properFractionInSimplestForm(rng, [8, 9, 10, 12, 15, 16, 20], 2);
      const groups = swInt(rng, 2, 5);
      const numerator = candidateDivisor.numerator * groups;
      if (numerator >= candidateDivisor.denominator) continue;            // the dividend must stay a proper fraction
      const commonFactor = swGcd(numerator, candidateDivisor.denominator);
      if (commonFactor === 1) continue;                                    // the dividend should look different from the divisor
      dividend = { numerator: numerator / commonFactor, denominator: candidateDivisor.denominator / commonFactor };
      divisor = candidateDivisor;
      break;
    }
    add(`${written(dividend)} ÷ ${written(divisor)} =`, fractionDividedByFraction(dividend, divisor),
      timesLine(written(dividend), `${divisor.denominator}/${divisor.numerator}`, dividend.numerator * divisor.denominator, dividend.denominator * divisor.numerator, fractionDividedByFraction(dividend, divisor)));
  }

  // ---- 14. The answer is LESS than 1: 1/4 ÷ 1/2 = 1/2 -------------------
  {
    let dividend = { numerator: 1, denominator: 4 }, divisor = { numerator: 1, denominator: 2 };
    for (let attempt = 0; attempt < 400; attempt++) {
      const first = properFractionInSimplestForm(rng, [3, 4, 5, 6, 8, 9, 10], 1);
      const second = properFractionInSimplestForm(rng, [2, 3, 4, 5, 6], 1);
      const quotient = exactQuotient(first, second);
      const isLessThanOne = quotient.numerator < quotient.denominator;
      if (isLessThanOne && first.denominator !== second.denominator && quotient.denominator <= 20) { dividend = first; divisor = second; break; }
    }
    add(`${written(dividend)} ÷ ${written(divisor)} =`, fractionDividedByFraction(dividend, divisor),
      timesLine(written(dividend), `${divisor.denominator}/${divisor.numerator}`, dividend.numerator * divisor.denominator, dividend.denominator * divisor.numerator, fractionDividedByFraction(dividend, divisor)));
  }

  // ---- 15. The answer is a mixed number: 5/6 ÷ 2/3 = 1 1/4 --------------
  {
    let dividend = { numerator: 5, denominator: 6 }, divisor = { numerator: 2, denominator: 3 };
    for (let attempt = 0; attempt < 400; attempt++) {
      const first = properFractionInSimplestForm(rng, [3, 4, 5, 6, 8], 2);
      const second = properFractionInSimplestForm(rng, [3, 4, 5, 6, 8, 9], 1);
      const quotient = exactQuotient(first, second);
      const isMixedNumber = quotient.numerator > quotient.denominator && quotient.denominator > 1;
      if (isMixedNumber && first.denominator !== second.denominator && quotient.denominator <= 12) { dividend = first; divisor = second; break; }
    }
    add(`${written(dividend)} ÷ ${written(divisor)} =`, fractionDividedByFraction(dividend, divisor),
      timesLine(written(dividend), `${divisor.denominator}/${divisor.numerator}`, dividend.numerator * divisor.denominator, dividend.denominator * divisor.numerator, fractionDividedByFraction(dividend, divisor)));
  }

  // ---- 16. Simplify twice before multiplying ----------------------------
  {
    const set = swPick(rng, SIMPLIFY_TWICE);
    add(`${written(set.dividend)} ÷ ${written(set.divisor)} =`, fractionDividedByFraction(set.dividend, set.divisor),
      timesLine(written(set.dividend), `${set.divisor.denominator}/${set.divisor.numerator}`, set.dividend.numerator * set.divisor.denominator, set.dividend.denominator * set.divisor.numerator, fractionDividedByFraction(set.dividend, set.divisor)));
  }

  // ---- 17. Word problem: sharing a fraction (fraction ÷ whole number) ---
  {
    const story = swPick(rng, SHARING_STORIES);
    let fraction = { numerator: 3, denominator: 4 }, groups = 6;
    for (let attempt = 0; attempt < 200; attempt++) {
      const candidate = properFractionInSimplestForm(rng, [3, 4, 5, 8, 10], 2);
      const candidateGroups = swInt(rng, 3, 9);
      if (candidate.denominator * candidateGroups <= 60) { fraction = candidate; groups = candidateGroups; break; }
    }
    add(`${story.opening(written(fraction))} ${groups} ${story.groups}. ${story.ask}`,
      `${fractionDividedByWhole(fraction, groups)} ${story.unit}`,
      timesLine(written(fraction), `1/${groups}`, fraction.numerator, fraction.denominator * groups, fractionDividedByWhole(fraction, groups)) + ` ${story.unit}`);
  }

  // ---- 18. Word problem: how many pieces? (whole number ÷ fraction) -----
  {
    const story = swPick(rng, CUTTING_STORIES);
    const fraction = properFractionInSimplestForm(rng, [3, 4, 5, 8], 2);
    const groups = swInt(rng, 2, 4);
    const total = fraction.numerator * groups;            // the answer is groups × denominator, a whole number
    const pieces = groups * fraction.denominator;
    add(`${story.opening(total)} ${written(fraction)} ${story.unit}${story.unit === "m" ? " long" : ""}. ${story.ask}`,
      countOf(pieces, story.singular, story.plural),
      `${total} ÷ ${written(fraction)} = ` + timesLine(String(total), `${fraction.denominator}/${fraction.numerator}`, total * fraction.denominator, fraction.numerator, swFmt(pieces)));
  }

  // ---- 19. Word problem: how many packets? (fraction ÷ fraction) --------
  {
    const story = swPick(rng, PACKING_STORIES);
    let total = { numerator: 3, denominator: 4 }, packet = { numerator: 1, denominator: 8 }, count = 6;
    for (let attempt = 0; attempt < 400; attempt++) {
      const candidatePacket = properFractionInSimplestForm(rng, [8, 10, 12, 16, 20], 1);
      const candidateCount = swInt(rng, 2, 8);
      const numerator = candidatePacket.numerator * candidateCount;
      if (numerator >= candidatePacket.denominator) continue;
      const commonFactor = swGcd(numerator, candidatePacket.denominator);
      if (commonFactor === 1) continue;
      total = { numerator: numerator / commonFactor, denominator: candidatePacket.denominator / commonFactor };
      packet = candidatePacket;
      count = candidateCount;
      break;
    }
    add(`${written(total)} ${story.unit} of ${story.item} is packed into ${story.container} of ${written(packet)} ${story.unit} each. How many ${story.container} are there?`,
      countOf(count, story.singular, story.container),
      `${written(total)} ÷ ${written(packet)} = ` + timesLine(written(total), `${packet.denominator}/${packet.numerator}`, total.numerator * packet.denominator, total.denominator * packet.numerator, swFmt(count)));
  }

  // ---- 20. Word problem with a leftover ---------------------------------
  {
    const set = swPick(rng, LEFTOVER_CUTS);
    const thing = swPick(rng, LEFTOVER_THINGS);
    const fullPieces = Math.floor((set.wholeNumber * set.denominator) / set.numerator);
    // leftover = W − fullPieces × n/d = (W × d − fullPieces × n)/d
    const leftover = swFrac(set.wholeNumber * set.denominator - fullPieces * set.numerator, set.denominator);
    add(`A ${thing} ${set.wholeNumber} m long is cut into as many pieces of ${set.numerator}/${set.denominator} m as possible. How many pieces are cut, and what length of ${thing} is left over?`,
      `${countOf(fullPieces, "piece", "pieces")}, ${leftover} m left over`,
      `${set.wholeNumber} ÷ ${written(set)} = ${swFrac(set.wholeNumber * set.denominator, set.numerator)}, so ${fullPieces} pieces. Left: ${set.wholeNumber} − ${fullPieces} × ${written(set)} = ${leftover} m`);
  }

  return items;
}

// ---------------------------------------------------------------------
// The topic
// ---------------------------------------------------------------------
export default {
  id: "p6-01-dividing-fractions",
  appTitle: "Dividing Fractions",

  notes: {
    big: "Dividing by a whole number SHARES a fraction into equal parts. Dividing by a fraction asks HOW MANY of that fraction fit. Both are worked out the same way: multiply by the reciprocal of the number you are dividing by.",

    learn: [
      "I can divide a proper fraction by a whole number without a calculator (3/4 ÷ 2 = 3/8).",
      "I can divide a whole number or a proper fraction by a proper fraction without a calculator (2 ÷ 1/3 = 6 and 3/4 ÷ 3/8 = 2).",
      "I can explain why dividing is the same as multiplying by the reciprocal, and give my answer in its simplest form.",
      "I can solve word problems that use +, −, × and ÷ with fractions, including remainder and leftover problems.",
    ],

    keyIdeas: [
      {
        title: "Fraction ÷ whole number: sharing",
        text: "3/4 ÷ 2 means 3/4 is shared into 2 equal parts. Each part is 1/2 of 3/4.\n3/4 ÷ 2 = 3/4 × 1/2 = 3/8. The answer is smaller than 3/4.",
      },
      {
        title: "÷ a fraction: how many fit?",
        text: "2 ÷ 1/3 asks how many thirds are in 2 wholes. Each whole has 3 thirds, so 2 ÷ 1/3 = 2 × 3 = 6.\nDividing by a proper fraction gives a BIGGER answer.",
      },
      {
        title: "Multiply by the reciprocal",
        text: "Keep the first number, change ÷ to ×, flip the second number (the divisor).\n4 ÷ 2/3 = 4 × 3/2 = 6 and 3/4 ÷ 3/8 = 3/4 × 8/3 = 2.",
      },
      {
        title: "Simplify before you multiply",
        text: "After flipping, divide a numerator and a denominator by a common factor.\n9/10 ÷ 3/5 = 9/10 × 5/3. Divide 9 and 3 by 3, and 5 and 10 by 5: 3/2 × 1/1 = 3/2 = 1 1/2.",
      },
      {
        title: "Leftovers are a fraction of a PIECE",
        text: "5 m of ribbon cut into 3/4 m pieces: 5 ÷ 3/4 = 6 2/3, so 6 full pieces and 2/3 of a piece left.\nThe leftover length is 5 − 6 × 3/4 = 1/2 m, not 2/3 m.",
      },
    ],

    example: {
      question: "Mrs Lee had 6 kg of rice. She cooked 1/4 of it and packed the remainder into bags of 3/8 kg each. How many bags of rice did she pack?",
      steps: [
        "Fraction of the rice left: 1 − 1/4 = 3/4",
        "Mass of rice left: 3/4 × 6 = 18/4 = 9/2 kg (that is 4 1/2 kg)",
        "Number of bags: 9/2 ÷ 3/8 = 9/2 × 8/3 (keep, change ÷ to ×, flip the divisor)",
        "Simplify first: 9 and 3 ÷ 3, 8 and 2 ÷ 2, so 9/2 × 8/3 = 3 × 4 = 12",
        "Check: 12 bags × 3/8 kg = 36/8 = 4 1/2 kg",
      ],
      answer: "12 bags",
    },

    vocab: [
      { term: "dividend", meaning: "The number being divided. In 3/4 ÷ 2, the dividend is 3/4." },
      { term: "divisor", meaning: "The number you divide by. In 3/4 ÷ 2, the divisor is 2. This is the number you flip." },
      { term: "quotient", meaning: "The answer to a division. In 3/4 ÷ 2 = 3/8, the quotient is 3/8." },
      { term: "reciprocal", meaning: "The number you get when you flip a fraction. The reciprocal of 2/3 is 3/2, and the reciprocal of 4 (which is 4/1) is 1/4." },
      { term: "simplest form", meaning: "A fraction whose numerator and denominator have no common factor other than 1, such as 3/8." },
      { term: "remainder", meaning: "The part that is left after some has been used, spent or given away." },
    ],

    watchOut: [
      "Flipping the wrong number. Only the divisor (the number AFTER the ÷ sign) is flipped: 3/4 ÷ 2 = 3/4 × 1/2, not 4/3 × 2.",
      "Swapping the order. 6 ÷ 3/4 = 8 (how many 3/4s fit in 6) is not the same as 3/4 ÷ 6 = 1/8 (3/4 shared into 6 equal parts).",
      "Thinking that dividing always makes a number smaller. Dividing by a proper fraction makes it bigger: 4 ÷ 1/2 = 8.",
    ],
  },

  drill: {
    title: "Quick drill: dividing fractions",
    instructions: "No calculator. Give every answer in its simplest form. Write answers greater than 1 as whole numbers or mixed numbers.",
    make: makeDividingFractionsDrill,
  },

  problemSums: [
    {
      id: "sw27_p6_01_q1",
      title: "Orange juice in glasses",
      marks: 2,
      los: ["P6.FR.1.1", "P6.FR.1.3"],
      text: "Mrs Goh poured 4/5 ℓ of orange juice equally into 6 glasses. How much orange juice was there in each glass? Give your answer as a fraction in its simplest form.",
      expected: "2/15 ℓ",
      working: [
        "Sharing equally into 6 glasses means dividing by 6.",
        "4/5 ÷ 6 = 4/5 × 1/6",
        "= 4/30",
        "= 2/15 (divide the numerator and the denominator by 2)",
        "There was 2/15 ℓ of orange juice in each glass.",
        "Check: 6 × 2/15 = 12/15 = 4/5 ℓ",
      ],
    },
    {
      id: "sw27_p6_01_q2",
      title: "Cutting a ribbon",
      marks: 3,
      los: ["P6.FR.1.2", "P6.FR.1.3"],
      text: "Devi had 6 m of ribbon. She cut all of it into pieces that were each 2/5 m long.\n(a) How many pieces of ribbon did she get?\n(b) She used 1/3 of the pieces to tie presents. How many pieces did she have left?",
      expected: "(a) 15 pieces (b) 10 pieces",
      working: [
        "(a) Number of pieces = 6 ÷ 2/5",
        "= 6 × 5/2 (keep 6, change ÷ to ×, flip 2/5)",
        "= 30/2 = 15 pieces",
        "Check: 15 × 2/5 = 30/5 = 6 m",
        "(b) Pieces used: 1/3 × 15 = 5",
        "Pieces left: 15 − 5 = 10 pieces",
      ],
    },
    {
      id: "sw27_p6_01_q3",
      title: "Jugs of barley water",
      marks: 4,
      los: ["P6.FR.1.2", "P6.FR.1.3"],
      text: "Mr Rahman made 8 ℓ of barley water. He poured it into jugs that hold 3/4 ℓ each, filling as many jugs completely as he could.\n(a) How many jugs did he fill completely?\n(b) How much barley water was left over? Give your answer as a fraction of a litre.",
      expected: "(a) 10 jugs (b) 1/2 ℓ",
      working: [
        "(a) 8 ÷ 3/4 = 8 × 4/3 = 32/3 = 10 2/3",
        "10 2/3 means 10 full jugs and 2/3 of another jug.",
        "He filled 10 jugs completely.",
        "(b) Barley water in the 10 full jugs: 10 × 3/4 = 30/4 = 7 1/2 ℓ",
        "Left over: 8 − 7 1/2 = 1/2 ℓ",
        "Check: the leftover is 2/3 of a jug, and 2/3 × 3/4 = 6/12 = 1/2 ℓ (it is NOT 2/3 ℓ)",
      ],
    },
    {
      id: "sw27_p6_01_q4",
      title: "A bag of flour",
      marks: 5,
      los: ["P6.FR.1.1", "P6.FR.1.2", "P6.FR.1.3"],
      text: "Mrs Tan bought a bag of flour. She used 1/4 of the flour to bake bread and 2/3 of the remainder to bake cakes. She then packed the rest of the flour equally into 5 small tins.\n(a) What fraction of the bag of flour was in each tin? Give your answer in its simplest form.\n(b) Each tin contained 3/20 kg of flour. What was the mass of the flour in the bag at first?\n(c) Each cake needed 3/8 kg of flour. How many cakes did Mrs Tan bake?",
      expected: "(a) 1/20 (b) 3 kg (c) 4 cakes",
      working: [
        "(a) Remainder after the bread: 1 − 1/4 = 3/4 of the flour",
        "Cakes: 2/3 of the remainder = 2/3 × 3/4 = 6/12 = 1/2 of the flour",
        "Rest of the flour: 3/4 − 1/2 = 3/4 − 2/4 = 1/4 of the flour",
        "Each tin: 1/4 ÷ 5 = 1/4 × 1/5 = 1/20 of the flour",
        "(b) 1/20 of the flour = 3/20 kg",
        "Flour at first: 3/20 ÷ 1/20 = 3/20 × 20/1 = 3 kg",
        "(c) Flour used for cakes: 1/2 × 3 = 3/2 kg",
        "Number of cakes: 3/2 ÷ 3/8 = 3/2 × 8/3 = 24/6 = 4 cakes",
        "Check: bread 3/4 kg + cakes 1 1/2 kg + tins 5 × 3/20 = 3/4 kg makes 3 kg",
      ],
    },
  ],
};
