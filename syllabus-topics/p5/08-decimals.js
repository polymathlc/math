// =====================================================================
// P5 · Topic 08 · Decimals: × and ÷ by 10, 100, 1000 and Measurement
//                                                (Term 2, Weeks 8–10)
//
// MOE Primary Mathematics Syllabus (2021) objectives taught here:
//   P5.DEC.1.1  multiplying and dividing decimals (up to 3 decimal places)
//               by 10, 100, 1000 and their multiples without calculator
//   P5.DEC.1.2  converting a measurement from a smaller unit to a larger
//               unit in decimal form, and vice versa (km and m, m and cm,
//               kg and g, ℓ and ml)
//   P5.DEC.1.3  solving word problems involving the 4 operations
//
// The worksheet content for the 🗺️ Syllabus Worksheets page: the notes
// page (with the QR to concept-apps/p5/08-decimals.html), a 20-item drill
// that is rebuilt identically from its seed, and four built-in problem
// sums. Plain-text notation only (see syllabus-kit.js).
//
// Every decimal in the drill is held as a WHOLE NUMBER OF THOUSANDTHS
// (2.45 is 2450), so no answer can ever pick up floating-point noise.
// =====================================================================
import { swRng, swInt, swPick, swFmt, swMoney } from "../../syllabus-kit.js";

// 2450 → "2.45", 7200000 → "7200", 12500000 → "12 500", 48 → "0.048"
function formatThousandths(thousandths) {
  const wholePart = Math.floor(thousandths / 1000);
  const fractionPart = thousandths % 1000;
  if (fractionPart === 0) return swFmt(wholePart);
  return swFmt(wholePart) + "." + String(fractionPart).padStart(3, "0").replace(/0+$/, "");
}

// A whole number in [lowest, highest] that does not end in 0, so the number
// of decimal places in an item is exactly what the item meant it to be.
function notEndingInZero(rng, lowest, highest) {
  let value = swInt(rng, lowest, highest);
  while (value % 10 === 0) value = swInt(rng, lowest, highest);
  return value;
}

// A decimal with exactly `places` decimal places, as thousandths.
// mantissa 245 with 2 places is 2.45 → 2450 thousandths.
function decimalWithPlaces(rng, places, lowestMantissa, highestMantissa) {
  return notEndingInZero(rng, lowestMantissa, highestMantissa) * 10 ** (3 - places);
}

const UNIT_PAIRS = {
  distance: { big: "km", small: "m", factor: 1000 },
  length: { big: "m", small: "cm", factor: 100 },
  mass: { big: "kg", small: "g", factor: 1000 },
  volume: { big: "ℓ", small: "ml", factor: 1000 },
};

// A measurement in small units → the same measurement in big units, as thousandths.
function bigUnitThousandths(smallUnits, pair) {
  return smallUnits * (1000 / pair.factor);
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
  const sum = (question, answerThousandths, working) => ({ q: `${question} =`, a: formatThousandths(answerThousandths), w: working });
  const F = formatThousandths;
  const MOVE = { 10: "1 place", 100: "2 places", 1000: "3 places" };
  const timesW = (start, by) => `× ${swFmt(by)}: move each digit ${MOVE[by]} to the left. ${F(start)} × ${swFmt(by)} = ${F(start * by)}`;
  const divideW = (start, by) => `÷ ${swFmt(by)}: move each digit ${MOVE[by]} to the right. ${F(start)} ÷ ${swFmt(by)} = ${F(start / by)}`;

  // ---------- P5.DEC.1.1 — × 10, 100, 1000 ----------
  // 1. a decimal with 1 or 2 places × 10
  addItem(() => {
    const places = swPick(rng, [1, 2]);
    const start = decimalWithPlaces(rng, places, 12, places === 1 ? 199 : 999);
    return sum(`${formatThousandths(start)} × 10`, start * 10, timesW(start, 10));
  });
  // 2. a decimal with 1, 2 or 3 places × 100
  addItem(() => {
    const places = swPick(rng, [1, 2, 3]);
    const start = decimalWithPlaces(rng, places, 12, places === 3 ? 4999 : 999);
    return sum(`${formatThousandths(start)} × 100`, start * 100, timesW(start, 100));
  });
  // 3. a decimal × 1000 (place-holder zeros appear when there are fewer than 3 places)
  addItem(() => {
    const places = swPick(rng, [1, 2, 3]);
    const start = decimalWithPlaces(rng, places, 3, places === 3 ? 2999 : 99);
    return sum(`${formatThousandths(start)} × 1000`, start * 1000, timesW(start, 1000));
  });

  // ---------- P5.DEC.1.1 — ÷ 10, 100, 1000 ----------
  // 4. a whole number or a 1- or 2-place decimal ÷ 10
  addItem(() => {
    const places = swPick(rng, [0, 1, 2]);
    const start = decimalWithPlaces(rng, places, 12, 999);
    return sum(`${formatThousandths(start)} ÷ 10`, start / 10, divideW(start, 10));
  });
  // 5. a whole number or a 1-place decimal ÷ 100
  addItem(() => {
    const places = swPick(rng, [0, 1]);
    const start = decimalWithPlaces(rng, places, 3, 999);
    return sum(`${formatThousandths(start)} ÷ 100`, start / 100, divideW(start, 100));
  });
  // 6. a whole number ÷ 1000 (often needs place-holder zeros: 45 ÷ 1000 = 0.045)
  addItem(() => {
    const start = decimalWithPlaces(rng, 0, 3, swPick(rng, [99, 999, 4999]));
    return sum(`${swFmt(start / 1000)} ÷ 1000`, start / 1000, divideW(start, 1000));
  });

  // ---------- P5.DEC.1.1 — × multiples of 10, 100, 1000 ----------
  // 7. tenths × a multiple of 10   (0.6 × 40)
  addItem(() => {
    const start = decimalWithPlaces(rng, 1, 2, 49);
    const multiple = swInt(rng, 2, 9) * 10;
    return sum(`${formatThousandths(start)} × ${multiple}`, start * multiple, `${F(start)} × ${multiple / 10} = ${F(start * multiple / 10)}, then × 10: ${F(start * multiple / 10)} × 10 = ${F(start * multiple)}`);
  });
  // 8. hundredths × a multiple of 100   (2.45 × 300)
  addItem(() => {
    const start = decimalWithPlaces(rng, 2, 11, 499);
    const multiple = swInt(rng, 2, 9) * 100;
    return sum(`${formatThousandths(start)} × ${multiple}`, start * multiple, `${F(start)} × ${multiple / 100} = ${F(start * multiple / 100)}, then × 100: ${F(start * multiple / 100)} × 100 = ${F(start * multiple)}`);
  });
  // 9. a small decimal × a multiple of 1000   (0.07 × 4000, 0.012 × 3000)
  addItem(() => {
    const places = swPick(rng, [2, 3]);
    const start = decimalWithPlaces(rng, places, 2, places === 2 ? 39 : 29);
    const multiple = swInt(rng, 2, 9) * 1000;
    return sum(`${formatThousandths(start)} × ${swFmt(multiple)}`, start * multiple, `${F(start)} × ${multiple / 1000} = ${F(start * multiple / 1000)}, then × 1000: ${F(start * multiple / 1000)} × 1000 = ${F(start * multiple)}`);
  });

  // ---------- P5.DEC.1.1 — ÷ multiples of 10, 100, 1000 ----------
  // The answer is chosen first so every division is exact within 3 decimal places.
  // 10. ÷ a multiple of 10   (7.2 ÷ 40 = 0.18)
  addItem(() => {
    const digit = swInt(rng, 2, 9);
    const answer = decimalWithPlaces(rng, swPick(rng, [2, 2, 3]), 2, 29);
    const start = answer * digit * 10;
    return sum(`${formatThousandths(start)} ÷ ${digit * 10}`, answer, `${F(start)} ÷ ${digit} = ${F(start / digit)}, then ÷ 10: ${F(start / digit)} ÷ 10 = ${F(answer)}`);
  });
  // 11. ÷ a multiple of 100   (63 ÷ 700 = 0.09, 12.6 ÷ 200 = 0.063)
  addItem(() => {
    const digit = swInt(rng, 2, 9);
    const answer = decimalWithPlaces(rng, swPick(rng, [2, 3]), 2, 29);
    const start = answer * digit * 100;
    return sum(`${formatThousandths(start)} ÷ ${digit * 100}`, answer, `${F(start)} ÷ ${digit} = ${F(start / digit)}, then ÷ 100: ${F(start / digit)} ÷ 100 = ${F(answer)}`);
  });
  // 12. ÷ a multiple of 1000   (84 ÷ 4000 = 0.021)
  addItem(() => {
    const digit = swInt(rng, 2, 9);
    const answer = decimalWithPlaces(rng, 3, 2, 29);
    const start = answer * digit * 1000;
    return sum(`${formatThousandths(start)} ÷ ${swFmt(digit * 1000)}`, answer, `${F(start)} ÷ ${digit} = ${F(start / digit)}, then ÷ 1000: ${F(start / digit)} ÷ 1000 = ${F(answer)}`);
  });

  // ---------- P5.DEC.1.2 — a bigger unit to a smaller unit (multiply) ----------
  const toSmaller = (pair, smallUnits) => ({
    q: `${formatThousandths(bigUnitThousandths(smallUnits, pair))} ${pair.big} = ? ${pair.small}`,
    a: `${swFmt(smallUnits)} ${pair.small}`,
    w: `1 ${pair.big} = ${swFmt(pair.factor)} ${pair.small}, so multiply by ${swFmt(pair.factor)}: ${F(bigUnitThousandths(smallUnits, pair))} × ${swFmt(pair.factor)} = ${swFmt(smallUnits)}`,
  });
  // 13. km → m
  addItem(() => toSmaller(UNIT_PAIRS.distance, swInt(rng, 1, 9) * 1000 + swPick(rng, [50, 200, 250, 400, 600, 750, 800])));
  // 14. kg → g or ℓ → ml, less than 1 big unit, often with place-holder zeros (0.045 kg = 45 g)
  addItem(() => toSmaller(swPick(rng, [UNIT_PAIRS.mass, UNIT_PAIRS.volume]), swPick(rng, [5, 8, 45, 60, 75, 90, 125, 305, 480, 650])));
  // 15. m → cm
  addItem(() => toSmaller(UNIT_PAIRS.length, swInt(rng, 1, 9) * 100 + swPick(rng, [5, 8, 20, 45, 60, 75])));

  // ---------- P5.DEC.1.2 — a smaller unit to a bigger unit (divide) ----------
  const toBigger = (pair, smallUnits) => ({
    q: `${swFmt(smallUnits)} ${pair.small} = ? ${pair.big}`,
    a: `${formatThousandths(bigUnitThousandths(smallUnits, pair))} ${pair.big}`,
    w: `1 ${pair.big} = ${swFmt(pair.factor)} ${pair.small}, so divide by ${swFmt(pair.factor)}: ${swFmt(smallUnits)} ÷ ${swFmt(pair.factor)} = ${F(bigUnitThousandths(smallUnits, pair))}`,
  });
  // 16. g → kg or ml → ℓ
  addItem(() => toBigger(swPick(rng, [UNIT_PAIRS.mass, UNIT_PAIRS.volume]), swPick(rng, [swInt(rng, 1, 9) * 1000 + swPick(rng, [40, 250, 375, 600, 805]), swPick(rng, [35, 80, 250, 480, 705, 960])])));
  // 17. cm → m or m → km
  addItem(() => (swInt(rng, 0, 1) === 0
    ? toBigger(UNIT_PAIRS.length, swPick(rng, [6, 9, 35, 70, 85, 108, 240, 365]))
    : toBigger(UNIT_PAIRS.distance, swPick(rng, [70, 90, 350, 600, 850, 1050, 2400, 3075]))));

  // ---------- P5.DEC.1.2 — two units in one measurement ----------
  // 18. two units → one decimal   (4 kg 60 g = 4.06 kg)
  addItem(() => {
    const pair = swPick(rng, [UNIT_PAIRS.mass, UNIT_PAIRS.volume, UNIT_PAIRS.distance, UNIT_PAIRS.length]);
    const bigCount = swInt(rng, 1, 9);
    const smallCount = pair.factor === 1000 ? swPick(rng, [5, 8, 20, 45, 60, 75, 90, 105, 250, 508]) : swPick(rng, [5, 8, 9, 20, 45, 70]);
    return {
      q: `${bigCount} ${pair.big} ${smallCount} ${pair.small} = ? ${pair.big}`,
      a: `${formatThousandths(bigUnitThousandths(bigCount * pair.factor + smallCount, pair))} ${pair.big}`,
      w: `${smallCount} ${pair.small} ÷ ${swFmt(pair.factor)} = ${F(bigUnitThousandths(smallCount, pair))} ${pair.big}, so ${bigCount} + ${F(bigUnitThousandths(smallCount, pair))} = ${F(bigUnitThousandths(bigCount * pair.factor + smallCount, pair))}`,
    };
  });
  // 19. one decimal → two units   (2.045 kg = 2 kg 45 g)
  addItem(() => {
    const pair = swPick(rng, [UNIT_PAIRS.mass, UNIT_PAIRS.volume, UNIT_PAIRS.distance, UNIT_PAIRS.length]);
    const bigCount = swInt(rng, 1, 9);
    const smallCount = pair.factor === 1000 ? swPick(rng, [6, 9, 30, 45, 70, 85, 120, 400, 650]) : swPick(rng, [4, 6, 7, 30, 50, 65]);
    return {
      q: `${formatThousandths(bigUnitThousandths(bigCount * pair.factor + smallCount, pair))} ${pair.big} = ? ${pair.big} ? ${pair.small}`,
      a: `${bigCount} ${pair.big} ${smallCount} ${pair.small}`,
      w: `Keep the whole ${bigCount} ${pair.big}; the decimal part ${F(bigUnitThousandths(smallCount, pair))} ${pair.big} × ${swFmt(pair.factor)} = ${smallCount} ${pair.small}`,
    };
  });

  // ---------- P5.DEC.1.3 — a one-step money sum ----------
  // 20. the cost of a multiple of 10 items, or the cost of 1 item from 100
  addItem(() => {
    const thing = swPick(rng, ["pen", "sticker", "eraser", "badge", "pencil"]);
    if (swInt(rng, 0, 1) === 0) {
      const priceCents = swPick(rng, [35, 45, 65, 85, 120, 135, 145, 165]);
      const howMany = swInt(rng, 2, 9) * 10;
      return { q: `${thing === "eraser" ? "An" : "A"} ${thing} costs ${swMoney(priceCents / 100)}. Find the cost of ${howMany} ${thing}s.`, a: swMoney(priceCents * howMany / 100), w: `${swMoney(priceCents / 100)} × ${howMany / 10} = ${swMoney(priceCents * howMany / 1000)}, then × 10 = ${swMoney(priceCents * howMany / 100)}` };
    }
    const priceCents = swPick(rng, [15, 25, 35, 45, 60, 85, 95]);
    return { q: `100 ${thing}s cost ${swMoney(priceCents)}. Find the cost of 1 ${thing}.`, a: swMoney(priceCents / 100), w: `÷ 100: move each digit 2 places to the right. ${swMoney(priceCents)} ÷ 100 = ${swMoney(priceCents / 100)}` };
  });

  return items;
}

export default {
  id: "p5-08-decimals",
  appTitle: "Decimals: × and ÷ by 10, 100, 1000 and Measurement",

  notes: {
    big: "Each place in a number is worth 10 times the place on its right. So when we multiply a decimal by 10, 100 or 1000 the digits slide to the left, and when we divide they slide to the right. The same idea changes km to m, kg to g and ℓ to ml.",
    learn: [
      "I can multiply a decimal by 10, 100, 1000 and by multiples like 30, 400 and 5000 without a calculator.",
      "I can divide a decimal by 10, 100, 1000 and by multiples like 40, 200 and 6000 without a calculator.",
      "I can change a measurement between km and m, m and cm, kg and g, ℓ and ml using decimals.",
      "I can solve word problems on money and measurement using the four operations with decimals.",
    ],
    keyIdeas: [
      {
        title: "The digits move, the decimal point stays",
        text: "× 10, × 100, × 1000: every digit moves 1, 2, 3 places to the LEFT.\n÷ 10, ÷ 100, ÷ 1000: every digit moves 1, 2, 3 places to the RIGHT.\n3.47 × 100 = 347 and 3.47 ÷ 10 = 0.347",
      },
      {
        title: "Fill empty places with 0",
        text: "When a place is left empty, write 0 there as a place holder.\n7.2 × 1000 = 7200 and 7.2 ÷ 100 = 0.072",
      },
      {
        title: "Split the multiple",
        text: "2.45 × 300 = 2.45 × 3 × 100 = 7.35 × 100 = 735\n7.2 ÷ 40 = 7.2 ÷ 10 ÷ 4 = 0.72 ÷ 4 = 0.18",
      },
      {
        title: "Changing units",
        text: "1 km = 1000 m, 1 m = 100 cm, 1 kg = 1000 g, 1 ℓ = 1000 ml\nBigger unit to smaller unit, multiply: 3.6 km = 3.6 × 1000 = 3600 m\nSmaller unit to bigger unit, divide: 450 g = 450 ÷ 1000 = 0.45 kg",
      },
      {
        title: "Two units in one measurement",
        text: "Change the small part first, then add.\n2 kg 45 g = 2 kg + 0.045 kg = 2.045 kg\n3 m 8 cm = 3 m + 0.08 m = 3.08 m",
      },
    ],
    example: {
      question: "Mrs Tan bought 20 bottles of orange juice. Each bottle contained 0.35 ℓ of juice. She poured all the juice into a container and then used 2 ℓ 450 ml of it to make jelly. How much juice was left in the container? Give your answer in litres.",
      steps: [
        "Total juice: 0.35 × 20 = 0.35 × 2 × 10 = 0.7 × 10 = 7 ℓ",
        "Make the units the same: 2 ℓ 450 ml = 2 ℓ + 0.45 ℓ = 2.45 ℓ",
        "Juice left: 7 − 2.45 = 4.55 ℓ",
        "Check: 4.55 + 2.45 = 7, and 7 ℓ is the total, so the answer makes sense.",
      ],
      answer: "4.55 ℓ",
    },
    vocab: [
      { term: "decimal place", meaning: "a place after the decimal point: tenths, hundredths, thousandths" },
      { term: "place holder", meaning: "a 0 that keeps the other digits in their correct places, as in 0.072 or 7200" },
      { term: "multiple of 10", meaning: "a number like 30, 40 or 90 that is a whole number times 10 (300 = 3 × 100, 5000 = 5 × 1000)" },
      { term: "convert", meaning: "to write the same measurement in another unit, for example 1.5 km = 1500 m" },
      { term: "kilo-, centi-, milli-", meaning: "kilo means 1000 (1 km = 1000 m), centi means 1 out of 100 (100 cm = 1 m), milli means 1 out of 1000 (1000 ml = 1 ℓ)" },
    ],
    watchOut: [
      "2.45 × 10 is NOT 2.450. Adding a zero at the end of a decimal does not change it. The digits must move: 2.45 × 10 = 24.5",
      "2 kg 45 g is NOT 2.45 kg. 45 g = 0.045 kg, so 2 kg 45 g = 2.045 kg. (3 m 8 cm = 3.08 m, not 3.8 m.)",
      "Count the zeros: 100 has 2 zeros, so the digits move 2 places. 7.2 ÷ 100 = 0.072, not 0.72",
    ],
  },

  drill: {
    title: "Quick drill: decimals × and ÷ by 10, 100, 1000 and changing units",
    instructions: "No calculator. Think about which way the digits move and how many places. Write each answer in the box, with its unit if there is one.",
    make(seed) { return makeDrillItems(seed); },
  },

  problemSums: [
    {
      id: "sw27_p5_08_q1",
      title: "Pieces of rope",
      marks: 2,
      los: ["P5.DEC.1.1", "P5.DEC.1.3"],
      text: "Mr Lim cut a rope into 40 equal pieces. Each piece was 0.65 m long. After cutting, he still had 1.5 m of the rope left over. What was the length of the rope at first?",
      expected: "27.5 m",
      working: [
        "Total length of the 40 pieces = 0.65 × 40 = 0.65 × 4 × 10 = 2.6 × 10 = 26 m",
        "Length of the rope at first = 26 + 1.5 = 27.5 m",
      ],
    },
    {
      id: "sw27_p5_08_q2",
      title: "Cups of fruit punch",
      marks: 3,
      los: ["P5.DEC.1.1", "P5.DEC.1.2", "P5.DEC.1.3"],
      text: "A jug contained 3.6 ℓ of fruit punch. Mrs Devi poured all the fruit punch equally into 30 cups.\n(a) How many millilitres of fruit punch were there in each cup?\n(b) Her guests drank 18 cups of the fruit punch. How many litres of fruit punch did they drink?",
      expected: "(a) 120 ml (b) 2.16 ℓ",
      working: [
        "(a) 3.6 ℓ = 3.6 × 1000 = 3600 ml",
        "Fruit punch in each cup = 3600 ÷ 30 = 3600 ÷ 10 ÷ 3 = 360 ÷ 3 = 120 ml",
        "(b) Fruit punch in 18 cups = 120 × 18 = 2160 ml",
        "2160 ml = 2160 ÷ 1000 = 2.16 ℓ",
      ],
    },
    {
      id: "sw27_p5_08_q3",
      title: "Pencils and erasers",
      marks: 4,
      los: ["P5.DEC.1.1", "P5.DEC.1.3"],
      text: "At a bookshop, 100 pencils cost $38 and 20 erasers cost $13. All the pencils cost the same and all the erasers cost the same.\n(a) Find the cost of 1 pencil.\n(b) Mr Rahman bought 30 pencils and 50 erasers. How much did he pay altogether?",
      expected: "(a) $0.38 (b) $43.90",
      working: [
        "(a) Cost of 1 pencil = $38 ÷ 100 = $0.38",
        "(b) Cost of 1 eraser = $13 ÷ 20 = $13 ÷ 10 ÷ 2 = $1.30 ÷ 2 = $0.65",
        "Cost of 30 pencils = $0.38 × 30 = $0.38 × 3 × 10 = $1.14 × 10 = $11.40",
        "Cost of 50 erasers = $0.65 × 50 = $0.65 × 5 × 10 = $3.25 × 10 = $32.50",
        "Total paid = $11.40 + $32.50 = $43.90",
      ],
    },
    {
      id: "sw27_p5_08_q4",
      title: "Tins of paint in a box",
      marks: 5,
      los: ["P5.DEC.1.1", "P5.DEC.1.2", "P5.DEC.1.3"],
      text: "A box containing 40 identical tins of paint has a total mass of 33.4 kg. When 30 of the tins are taken out, the mass of the box and the remaining tins is 8.8 kg.\n(a) Find the mass of 1 tin of paint. Give your answer in grams.\n(b) Find the mass of the empty box. Give your answer in kilograms.",
      expected: "(a) 820 g (b) 0.6 kg",
      working: [
        "(a) Mass of the 30 tins taken out = 33.4 − 8.8 = 24.6 kg",
        "Mass of 1 tin = 24.6 ÷ 30 = 24.6 ÷ 10 ÷ 3 = 2.46 ÷ 3 = 0.82 kg",
        "0.82 kg = 0.82 × 1000 = 820 g",
        "(b) Mass of 40 tins = 0.82 × 40 = 0.82 × 4 × 10 = 3.28 × 10 = 32.8 kg",
        "Mass of the empty box = 33.4 − 32.8 = 0.6 kg",
        "Check: the box and the 10 tins left = 0.6 + 0.82 × 10 = 0.6 + 8.2 = 8.8 kg, which matches.",
      ],
    },
  ],
};
