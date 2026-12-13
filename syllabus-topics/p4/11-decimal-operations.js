// =====================================================================
// P4 · Topic 11 · Four Operations of Decimals        (Term 3, Weeks 2–5)
//
// MOE Primary Mathematics Syllabus (2021) objectives taught here:
//   P4.DEC.2.1  adding and subtracting decimals (up to 2 decimal places)
//   P4.DEC.3.1  multiplying and dividing decimals (up to 2 decimal places)
//               by a 1-digit whole number
//   P4.DEC.3.2  solving up to 2-step word problems involving the 4 operations
//   P4.DEC.3.3  rounding off answers to a specified degree of accuracy
//
// The worksheet content for the 🗺️ Syllabus Worksheets page: the notes
// page (with the QR to concept-apps/p4/11-decimal-operations.html), a
// 20-item drill that is rebuilt identically from its seed, and four
// built-in problem sums. Plain-text notation only (see syllabus-kit.js).
//
// Every decimal in the drill is held as a WHOLE NUMBER OF HUNDREDTHS
// (2.45 is 245), so no answer can ever pick up floating-point noise.
// Rounding is done with whole-number arithmetic too ("round half up").
// =====================================================================
import { swRng, swInt, swPick, swFmt, swMoney } from "../../syllabus-kit.js";

// 245 → "2.45", 240 → "2.4", 300 → "3", 1250000 → "12 500"
function formatHundredths(hundredths) {
  const wholePart = Math.floor(hundredths / 100);
  const fractionPart = hundredths % 100;
  if (fractionPart === 0) return swFmt(wholePart);
  return swFmt(wholePart) + "." + String(fractionPart).padStart(2, "0").replace(/0+$/, "");
}

// A rounded answer keeps exactly the places it was rounded to:
// fixedPlaces(30, 1) → "3.0", fixedPlaces(87, 2) → "0.87", fixedPlaces(4, 0) → "4".
function fixedPlaces(scaledValue, places) {
  if (places === 0) return swFmt(scaledValue);
  const divisor = 10 ** places;
  const wholePart = Math.floor(scaledValue / divisor);
  const fractionPart = scaledValue % divisor;
  return swFmt(wholePart) + "." + String(fractionPart).padStart(places, "0");
}

// Round x / y to the nearest whole number, half up, using whole numbers only.
function roundedQuotient(x, y) {
  return Math.floor((2 * x + y) / (2 * y));
}

// A whole number in [lowest, highest] that does not end in 0, so a decimal
// built from it has exactly the number of decimal places the item meant.
function notEndingInZero(rng, lowest, highest) {
  let value = swInt(rng, lowest, highest);
  while (value % 10 === 0) value = swInt(rng, lowest, highest);
  return value;
}

const PLACE_NAMES = { 0: "the nearest whole number", 1: "1 decimal place", 2: "2 decimal places" };

// "Line up the points: 4.60 + 2.38 = 6.98" — both written to 2 places when one has 2.
function lineUpWorking(first, sign, second, answer) {
  const places = first % 10 || second % 10 ? 2 : 1;
  const show = (value) => fixedPlaces(places === 2 ? value : value / 10, places);
  return `Line up the decimal points: ${show(first)} ${sign} ${show(second)} = ${formatHundredths(answer)}`;
}

// "12.45 × 3 = 12 × 3 + 0.45 × 3 = 36 + 1.35 = 37.35" — wholes and the decimal part.
function multiplyWorking(decimal, multiplier) {
  const whole = Math.floor(decimal / 100), part = decimal % 100;
  return `${formatHundredths(decimal)} × ${multiplier} = ${whole} × ${multiplier} + ${formatHundredths(part)} × ${multiplier} = ${swFmt(whole * multiplier)} + ${formatHundredths(part * multiplier)} = ${formatHundredths(decimal * multiplier)}`;
}

// A quotient worked to one more place than asked, then rounded.
function roundingWorking(dividend, divisor, places) {
  const scale = 10 ** (places + 1);
  const worked = Math.floor(dividend * scale / (100 * divisor));
  const exact = (dividend * scale) % (100 * divisor) === 0;
  const digit = worked % 10;
  return `${formatHundredths(dividend)} ÷ ${divisor} = ${fixedPlaces(worked, places + 1)}${exact ? "" : "…"} Next digit ${digit}: ${digit >= 5 ? "round up" : "round down"}. Rounded = ${fixedPlaces(roundedQuotient(dividend * 10 ** places, divisor * 100), places)}`;
}

function makeDrillItems(seed) {
  const rng = swRng(seed);
  const items = [];
  const questionsUsed = new Set();

  // Add one item; if the generator happens to repeat a question, ask it again.
  function addItem(buildItem) {
    let item = buildItem();
    for (let attempt = 0; attempt < 60 && questionsUsed.has(item.q); attempt++) item = buildItem();
    questionsUsed.add(item.q);
    items.push(item);
  }
  const sum = (question, answerHundredths, working) => ({ q: `${question} =`, a: formatHundredths(answerHundredths), w: working });

  // ---------- P4.DEC.2.1 — addition (line up the decimal points) ----------
  // 1. tenths + tenths, renaming 10 tenths as 1 one   (3.7 + 2.5 = 6.2)
  addItem(() => {
    let first = notEndingInZero(rng, 11, 89);
    let second = notEndingInZero(rng, 11, 69);
    while ((first % 10) + (second % 10) < 10) { first = notEndingInZero(rng, 11, 89); second = notEndingInZero(rng, 11, 69); }
    return sum(`${formatHundredths(first * 10)} + ${formatHundredths(second * 10)}`, (first + second) * 10,
      `${first % 10} tenths + ${second % 10} tenths = ${(first % 10) + (second % 10)} tenths, so rename 10 tenths as 1 one: answer = ${formatHundredths((first + second) * 10)}`);
  });
  // 2. hundredths + hundredths, renaming 10 hundredths as 1 tenth   (4.68 + 2.57)
  addItem(() => {
    let first = notEndingInZero(rng, 105, 795);
    let second = notEndingInZero(rng, 105, 595);
    while ((first % 10) + (second % 10) < 10) { first = notEndingInZero(rng, 105, 795); second = notEndingInZero(rng, 105, 595); }
    return sum(`${formatHundredths(first)} + ${formatHundredths(second)}`, first + second,
      `${first % 10} hundredths + ${second % 10} hundredths = ${(first % 10) + (second % 10)} hundredths, so rename 10 hundredths as 1 tenth: answer = ${formatHundredths(first + second)}`);
  });
  // 3. a 1-place decimal + a 2-place decimal   (4.6 + 2.38: write 4.60)
  addItem(() => {
    const tenths = notEndingInZero(rng, 12, 98) * 10;
    const hundredths = notEndingInZero(rng, 105, 895);
    return swInt(rng, 0, 1) === 0
      ? sum(`${formatHundredths(tenths)} + ${formatHundredths(hundredths)}`, tenths + hundredths, `Write ${formatHundredths(tenths)} as ${fixedPlaces(tenths, 2)}. ${lineUpWorking(tenths, "+", hundredths, tenths + hundredths)}`)
      : sum(`${formatHundredths(hundredths)} + ${formatHundredths(tenths)}`, tenths + hundredths, `Write ${formatHundredths(tenths)} as ${fixedPlaces(tenths, 2)}. ${lineUpWorking(hundredths, "+", tenths, tenths + hundredths)}`);
  });
  // 4. two decimals that make a whole number, or a whole number + a decimal
  addItem(() => {
    if (swInt(rng, 0, 1) === 0) {
      const target = swInt(rng, 3, 12) * 100;
      const first = notEndingInZero(rng, 105, target - 105);
      return sum(`${formatHundredths(first)} + ${formatHundredths(target - first)}`, target, lineUpWorking(first, "+", target - first, target));
    }
    const whole = swInt(rng, 2, 19) * 100;
    const decimal = notEndingInZero(rng, 105, 995);
    return sum(`${formatHundredths(whole)} + ${formatHundredths(decimal)}`, whole + decimal, `Write ${formatHundredths(whole)} as ${fixedPlaces(whole, 2)}: ${fixedPlaces(whole, 2)} + ${formatHundredths(decimal)} = ${formatHundredths(whole + decimal)}`);
  });

  // ---------- P4.DEC.2.1 — subtraction (rename when there are not enough) ----------
  // 5. tenths − tenths with renaming   (7.3 − 2.8)
  addItem(() => {
    let first = notEndingInZero(rng, 31, 99);
    let second = notEndingInZero(rng, 11, first - 11);
    let guard = 0;
    while ((first % 10) >= (second % 10) && guard++ < 50) { first = notEndingInZero(rng, 31, 99); second = notEndingInZero(rng, 11, first - 11); }
    return sum(`${formatHundredths(first * 10)} − ${formatHundredths(second * 10)}`, (first - second) * 10,
      (first % 10) < (second % 10) ? `${first % 10} tenth${first % 10 === 1 ? "" : "s"} is not enough to take ${second % 10}, so rename 1 one as 10 tenths: answer = ${formatHundredths((first - second) * 10)}` : lineUpWorking(first * 10, "−", second * 10, (first - second) * 10));
  });
  // 6. hundredths − hundredths with renaming   (8.42 − 3.67)
  addItem(() => {
    let first = notEndingInZero(rng, 405, 995);
    let second = notEndingInZero(rng, 105, first - 105);
    let guard = 0;
    while ((first % 10) >= (second % 10) && guard++ < 50) { first = notEndingInZero(rng, 405, 995); second = notEndingInZero(rng, 105, first - 105); }
    return sum(`${formatHundredths(first)} − ${formatHundredths(second)}`, first - second,
      (first % 10) < (second % 10) ? `${first % 10} hundredth${first % 10 === 1 ? "" : "s"} is not enough to take ${second % 10}, so rename 1 tenth as 10 hundredths: answer = ${formatHundredths(first - second)}` : lineUpWorking(first, "−", second, first - second));
  });
  // 7. a whole number − a 2-place decimal   (5 − 2.36: write 5.00)
  addItem(() => {
    const whole = swInt(rng, 3, 20) * 100;
    const decimal = notEndingInZero(rng, 105, whole - 15);
    return sum(`${formatHundredths(whole)} − ${formatHundredths(decimal)}`, whole - decimal, `Write ${formatHundredths(whole)} as ${fixedPlaces(whole, 2)}: ${fixedPlaces(whole, 2)} − ${formatHundredths(decimal)} = ${formatHundredths(whole - decimal)}`);
  });
  // 8. a 1-place decimal − a 2-place decimal   (6.4 − 1.75: write 6.40)
  addItem(() => {
    const first = notEndingInZero(rng, 31, 129) * 10;
    const second = notEndingInZero(rng, 105, first - 15);
    return sum(`${formatHundredths(first)} − ${formatHundredths(second)}`, first - second, `Write ${formatHundredths(first)} as ${fixedPlaces(first, 2)}: ${fixedPlaces(first, 2)} − ${formatHundredths(second)} = ${formatHundredths(first - second)}`);
  });

  // ---------- P4.DEC.3.1 — multiplying by a 1-digit whole number ----------
  // 9. tenths × 1 digit   (2.7 × 4 = 10.8)
  addItem(() => {
    const decimal = notEndingInZero(rng, 12, 89) * 10;
    const multiplier = swInt(rng, 3, 9);
    return sum(`${formatHundredths(decimal)} × ${multiplier}`, decimal * multiplier, multiplyWorking(decimal, multiplier));
  });
  // 10. hundredths × 1 digit   (1.36 × 5 = 6.8)
  addItem(() => {
    const decimal = notEndingInZero(rng, 105, 495);
    const multiplier = swInt(rng, 2, 9);
    return sum(`${formatHundredths(decimal)} × ${multiplier}`, decimal * multiplier, multiplyWorking(decimal, multiplier));
  });
  // 11. a bigger decimal × 1 digit, with carrying in every place   (12.45 × 3)
  addItem(() => {
    const decimal = notEndingInZero(rng, 1005, 2995);
    const multiplier = swInt(rng, 3, 8);
    return sum(`${formatHundredths(decimal)} × ${multiplier}`, decimal * multiplier, multiplyWorking(decimal, multiplier));
  });
  // 12. money × 1 digit   ($3.85 × 6 = $23.10)
  addItem(() => {
    const cents = swPick(rng, [65, 85, 95, 125, 135, 145, 175, 215, 245, 285, 315, 385, 405, 465]);
    const multiplier = swInt(rng, 3, 9);
    return { q: `${swMoney(cents / 100)} × ${multiplier} =`, a: swMoney(cents * multiplier / 100),
      w: `${swMoney(cents / 100)} is ${cents} cents: ${cents} × ${multiplier} = ${cents * multiplier} cents = ${swMoney(cents * multiplier / 100)}` };
  });

  // ---------- P4.DEC.3.1 — dividing by a 1-digit whole number ----------
  // The answer is chosen first, so every one of these divides exactly.
  // 13. 1-place decimal ÷ 1 digit   (9.6 ÷ 4 = 2.4)
  addItem(() => {
    const answer = notEndingInZero(rng, 11, 49) * 10;
    const divisor = swInt(rng, 2, 9);
    return sum(`${formatHundredths(answer * divisor)} ÷ ${divisor}`, answer,
      `${formatHundredths(answer * divisor)} is ${answer * divisor / 10} tenths: ${answer * divisor / 10} ÷ ${divisor} = ${answer / 10} tenths = ${formatHundredths(answer)}`);
  });
  // 14. 2-place decimal ÷ 1 digit   (8.52 ÷ 4 = 2.13)
  addItem(() => {
    const divisor = swInt(rng, 3, 9);
    let answer = notEndingInZero(rng, 105, 395);
    while ((answer * divisor) % 10 === 0) answer = notEndingInZero(rng, 105, 395);
    return sum(`${formatHundredths(answer * divisor)} ÷ ${divisor}`, answer,
      `${formatHundredths(answer * divisor)} is ${answer * divisor} hundredths: ${answer * divisor} ÷ ${divisor} = ${answer} hundredths = ${formatHundredths(answer)}`);
  });
  // 15. the quotient is less than 1   (2.45 ÷ 7 = 0.35)
  addItem(() => {
    const divisor = swInt(rng, 3, 9);
    let answer = notEndingInZero(rng, 12, 98);
    while ((answer * divisor) % 10 === 0 || answer * divisor < 100) answer = notEndingInZero(rng, 12, 98);
    return sum(`${formatHundredths(answer * divisor)} ÷ ${divisor}`, answer,
      `${formatHundredths(answer * divisor)} is ${answer * divisor} hundredths: ${answer * divisor} ÷ ${divisor} = ${answer} hundredths = ${formatHundredths(answer)}`);
  });
  // 16. write a 0 at the end to keep dividing   (4.7 ÷ 2 = 2.35)
  addItem(() => {
    const divisor = swPick(rng, [2, 4, 5, 6, 8]);
    let answer;
    if (divisor === 5) {
      answer = swInt(rng, 11, 79) * 10 + swPick(rng, [2, 4, 6, 8]);
    } else {
      answer = swInt(rng, 11, 79) * 10 + 5;
    }
    return sum(`${formatHundredths(answer * divisor)} ÷ ${divisor}`, answer,
      `Write ${formatHundredths(answer * divisor)} as ${fixedPlaces(answer * divisor, 2)}: ${answer * divisor} hundredths ÷ ${divisor} = ${answer} hundredths = ${formatHundredths(answer)}`);
  });

  // ---------- P4.DEC.3.3 — rounding off an answer ----------
  // 17. divide, then round to the nearest whole number or to 1 decimal place
  addItem(() => {
    const places = swPick(rng, [0, 1, 1]);
    const divisor = swPick(rng, [3, 6, 7, 9]);
    let dividend = notEndingInZero(rng, 51, 299) * 10;        // a 1-place decimal, in hundredths
    while ((dividend * 10) % divisor === 0) dividend = notEndingInZero(rng, 51, 299) * 10;
    const scale = places === 0 ? 100 : 10;                      // hundredths per unit of the answer
    const rounded = roundedQuotient(dividend, divisor * scale);
    return {
      q: `${formatHundredths(dividend)} ÷ ${divisor}, rounded to ${PLACE_NAMES[places]} =`,
      a: fixedPlaces(rounded, places),
      w: roundingWorking(dividend, divisor, places),
    };
  });
  // 18. divide, then round to 2 decimal places (work out 3 places first)
  addItem(() => {
    const divisor = swPick(rng, [3, 6, 7, 9]);
    let dividend = notEndingInZero(rng, 105, 899);
    while (dividend % divisor === 0) dividend = notEndingInZero(rng, 105, 899);
    const rounded = roundedQuotient(dividend, divisor);
    return {
      q: `${formatHundredths(dividend)} ÷ ${divisor}, rounded to 2 decimal places =`,
      a: fixedPlaces(rounded, 2),
      w: roundingWorking(dividend, divisor, 2),
    };
  });

  // ---------- P4.DEC.3.2 — 2-step word problems ----------
  // 19. buy several of one thing, pay with a note: how much change?
  addItem(() => {
    const thing = swPick(rng, [["file", "files"], ["notebook", "notebooks"], ["packet of juice", "packets of juice"], ["box of crayons", "boxes of crayons"], ["sandwich", "sandwiches"]]);
    const name = swPick(rng, ["Mei Ling", "Arif", "Kumar", "Hui Min", "Daniel", "Siti"]);
    const count = swInt(rng, 3, 6);
    const priceCents = swPick(rng, [85, 95, 115, 135, 145, 165, 175, 185, 215, 245, 265]);
    const costCents = priceCents * count;
    const pronoun = ["Arif", "Kumar", "Daniel"].includes(name) ? ["He", "he"] : ["She", "she"];
    const noteCents = costCents < 1000 ? 1000 : (costCents < 2000 ? 2000 : 5000);
    return {
      q: `${name} bought ${count} ${thing[1]} at ${swMoney(priceCents / 100)} each. ${pronoun[0]} paid with a ${swMoney(noteCents / 100)} note. How much change did ${pronoun[1]} get?`,
      a: swMoney((noteCents - costCents) / 100),
      w: `Cost: ${swMoney(priceCents / 100)} × ${count} = ${swMoney(costCents / 100)}. Change: ${swMoney(noteCents / 100)} − ${swMoney(costCents / 100)} = ${swMoney((noteCents - costCents) / 100)}`,
    };
  });
  // 20. take some away, then share the rest equally
  addItem(() => {
    const story = swPick(rng, ["ribbon", "water"]);
    const parts = swInt(rng, 3, 6);
    let piece = notEndingInZero(rng, 35, 185);                 // hundredths, the answer
    const takenAway = notEndingInZero(rng, 15, 95) * swPick(rng, [1, 10]);
    if (story === "ribbon") {
      const totalLength = piece * parts + takenAway;
      return {
        q: `A ribbon is ${formatHundredths(totalLength)} m long. Jia Hui cuts off ${formatHundredths(takenAway)} m. She cuts the rest into ${parts} equal pieces. How long is each piece?`,
        a: `${formatHundredths(piece)} m`,
        w: `Left: ${formatHundredths(totalLength)} − ${formatHundredths(takenAway)} = ${formatHundredths(piece * parts)} m. Each: ${formatHundredths(piece * parts)} ÷ ${parts} = ${formatHundredths(piece)} m`,
      };
    }
    piece = notEndingInZero(rng, 105, 245);
    const totalVolume = piece * parts + takenAway;
    return {
      q: `A pail holds ${formatHundredths(totalVolume)} ℓ of water. Mr Goh pours out ${formatHundredths(takenAway)} ℓ. He shares the rest equally among ${parts} bottles. How much water is in each bottle?`,
      a: `${formatHundredths(piece)} ℓ`,
      w: `Left: ${formatHundredths(totalVolume)} − ${formatHundredths(takenAway)} = ${formatHundredths(piece * parts)} ℓ. Each: ${formatHundredths(piece * parts)} ÷ ${parts} = ${formatHundredths(piece)} ℓ`,
    };
  });

  return items;
}

export default {
  id: "p4-11-decimal-operations",
  appTitle: "Four Operations of Decimals",

  notes: {
    big: "We add, subtract, multiply and divide decimals in the same way as whole numbers, as long as every digit stays in its correct place. Line up the decimal points, rename when a place has 10 or more (or not enough), and round the answer only when the question asks you to.",
    learn: [
      "I can add and subtract decimals with up to 2 decimal places by lining up the decimal points.",
      "I can multiply and divide a decimal with up to 2 decimal places by a 1-digit whole number.",
      "I can solve 1-step and 2-step word problems using the four operations on decimals.",
      "I can round off an answer to the nearest whole number, 1 decimal place or 2 decimal places.",
    ],
    keyIdeas: [
      {
        title: "Line up the decimal points",
        text: "Ones under ones, tenths under tenths, hundredths under hundredths.\nFill an empty place with 0: 3.5 + 1.27 is 3.50 + 1.27 = 4.77\nA whole number has its point at the end: 5 = 5.00",
      },
      {
        title: "Rename, just like whole numbers",
        text: "10 hundredths = 1 tenth and 10 tenths = 1 one.\nAdding: 0.08 + 0.05 = 0.13 (carry 1 tenth).\nSubtracting: 5.00 − 2.36: rename 1 one as 10 tenths, then 1 tenth as 10 hundredths. Answer 2.64",
      },
      {
        title: "Multiply each place, then carry",
        text: "1.36 × 4: 6 hundredths × 4 = 24 hundredths, 3 tenths × 4 = 12 tenths, 1 one × 4 = 4 ones.\n1.36 × 4 = 5.44\nThe answer has the same number of decimal places as the decimal you started with (before you drop end zeros).",
      },
      {
        title: "Divide from the biggest place",
        text: "Share the ones first, rename what is left over as tenths, then hundredths.\n7.56 ÷ 3 = 2.52\nNeed to keep going? Write a 0 at the end: 4.7 ÷ 2 = 4.70 ÷ 2 = 2.35",
      },
      {
        title: "Round off only at the end",
        text: "To round to 2 decimal places, work out 3 decimal places first, then look at the 3rd digit: 5 or more, round up; less than 5, round down.\n2.6 ÷ 3 = 0.866… ≈ 0.87 (2 d.p.) ≈ 0.9 (1 d.p.)",
      },
    ],
    example: {
      question: "Mrs Ong bought 3 bottles of cooking oil at $4.65 each and a bag of rice for $8.90. She paid with a $50 note. How much change did she get?",
      steps: [
        "Cost of 3 bottles of oil: $4.65 × 3 = $13.95",
        "Total cost: $13.95 + $8.90 = $22.85",
        "Change: $50.00 − $22.85 = $27.15",
        "Check with an estimate: about $5 × 3 + $9 = $24, and $50 − $24 = $26, which is close to $27.15.",
      ],
      answer: "$27.15",
    },
    vocab: [
      { term: "decimal point", meaning: "the dot that separates the whole number part from the tenths and hundredths" },
      { term: "decimal place", meaning: "a place after the decimal point; 4.27 has 2 decimal places" },
      { term: "rename (regroup)", meaning: "to change 1 of a place into 10 of the next smaller place, or 10 of a place into 1 of the next bigger place" },
      { term: "quotient", meaning: "the answer to a division; in 7.56 ÷ 3 = 2.52, the quotient is 2.52" },
      { term: "round off", meaning: "to write a number to a given degree of accuracy, e.g. 0.866 ≈ 0.87 to 2 decimal places" },
      { term: "estimate", meaning: "a quick, rough answer used to check that the real answer makes sense" },
    ],
    watchOut: [
      "Line up the decimal POINTS, not the last digits. 3.5 + 1.27 is NOT 1.62 or 16.2. Write 3.50 + 1.27 = 4.77",
      "When subtracting from a whole number, write the zeros first: 5 − 2.36 = 5.00 − 2.36 = 2.64 (not 3.36)",
      "Do not round in the middle of a sum. To give 2 decimal places, find 3 first: 2.6 ÷ 3 = 0.866… ≈ 0.87, not 0.86",
    ],
  },

  drill: {
    title: "Quick drill: add, subtract, multiply and divide decimals",
    instructions: "No calculator. Line up the decimal points in your head (or in the margin). Where it says rounded, give exactly that many decimal places. Write units and $ where the question has them.",
    make(seed) { return makeDrillItems(seed); },
  },

  problemSums: [
    {
      id: "sw27_p4_11_q1",
      title: "Ribbon for presents",
      marks: 2,
      los: ["P4.DEC.2.1", "P4.DEC.3.2"],
      text: "Siti had 5 m of ribbon. She used 1.35 m of it to wrap a present and 2.4 m of it to make a bow. How much ribbon did she have left?",
      expected: "1.25 m",
      working: [
        "Ribbon used = 1.35 + 2.4 = 1.35 + 2.40 = 3.75 m",
        "Ribbon left = 5 − 3.75 = 5.00 − 3.75 = 1.25 m",
        "Check: 1.25 + 3.75 = 5.00, which is the length she started with.",
      ],
    },
    {
      id: "sw27_p4_11_q2",
      title: "Juice and a sandwich",
      marks: 3,
      los: ["P4.DEC.3.1", "P4.DEC.2.1", "P4.DEC.3.2"],
      text: "Jun Wei bought 4 packets of juice at $1.35 each and a sandwich for $2.85.\n(a) How much did the 4 packets of juice cost?\n(b) He paid with a $10 note. How much change did he get?",
      expected: "(a) $5.40 (b) $1.75",
      working: [
        "(a) Cost of 4 packets of juice = $1.35 × 4 = $5.40",
        "(b) Total cost = $5.40 + $2.85 = $8.25",
        "Change = $10.00 − $8.25 = $1.75",
      ],
    },
    {
      id: "sw27_p4_11_q3",
      title: "Towels and bath mats",
      marks: 4,
      los: ["P4.DEC.3.1", "P4.DEC.3.3", "P4.DEC.2.1", "P4.DEC.3.2"],
      text: "Mrs Kumar paid $14.50 for 3 identical towels.\n(a) Find the cost of 1 towel. Give your answer correct to the nearest cent.\n(b) She also bought 2 bath mats at $6.85 each. How much did she pay for the towels and the bath mats altogether?",
      expected: "(a) $4.83 (b) $28.20",
      working: [
        "(a) Cost of 1 towel = $14.50 ÷ 3 = $4.833… (work out 3 decimal places: 4.833)",
        "The 3rd decimal place is 3, which is less than 5, so round down: $4.83 (to the nearest cent, which is 2 decimal places)",
        "(b) Cost of 2 bath mats = $6.85 × 2 = $13.70",
        "Total paid = $14.50 + $13.70 = $28.20",
      ],
    },
    {
      id: "sw27_p4_11_q4",
      title: "Pens and files",
      marks: 5,
      los: ["P4.DEC.3.1", "P4.DEC.2.1", "P4.DEC.3.2"],
      text: "3 pens and 2 files cost $9.70 altogether. Each file costs $1.25 more than each pen. All the pens cost the same and all the files cost the same.\n(a) Find the cost of 1 pen.\n(b) How much do 4 pens and 3 files cost altogether?",
      expected: "(a) $1.44 (b) $13.83",
      working: [
        "(a) Model: 1 file = 1 pen + $1.25, so 2 files = 2 pens + $1.25 × 2 = 2 pens + $2.50",
        "3 pens + 2 files = 5 pens + $2.50 = $9.70",
        "5 pens = $9.70 − $2.50 = $7.20",
        "1 pen = $7.20 ÷ 5 = $1.44",
        "(b) 1 file = $1.44 + $1.25 = $2.69",
        "4 pens = $1.44 × 4 = $5.76 and 3 files = $2.69 × 3 = $8.07",
        "4 pens and 3 files = $5.76 + $8.07 = $13.83",
        "Check (a): 3 × $1.44 + 2 × $2.69 = $4.32 + $5.38 = $9.70",
      ],
    },
  ],
};
