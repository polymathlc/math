// =====================================================================
// P6 · Topic 7 · PIE CHARTS  (Term 2, Weeks 9–10)
//
// MOE 2021 Primary Mathematics syllabus, P6 Data Representation and
// Interpretation:
//   P6.DRI.1.1  reading and interpreting data from pie charts
//               (a sector as a fraction, a percentage or an angle out of
//               the 360° at the centre of the circle)
//   P6.DRI.1.2  solving 1-step problems using data from pie charts
//
// The worksheet prints no diagrams with these questions, so every chart
// is described fully in words: "the sector for apples is 1/4 of the
// circle", "the sector for bus has a right angle at the centre", and so on.
//
// Notation: plain text, a fraction is "1/4", a percentage is "25%",
// an angle is "90°", money is "$4.50", a new line is "\n".
// =====================================================================

import { swRng, swInt, swPick, swFmt, swMoney, swFrac } from "../../syllabus-kit.js";

// ---------------------------------------------------------------------
// Small helpers for the drill generator
// ---------------------------------------------------------------------

// "25%" from a whole-number percentage.
function percentText(percentage) {
  return `${percentage}%`;
}

// Pick a context and never pick the same one twice in one drill sheet,
// so that no two questions on a sheet look alike.
function makeContextPicker(rng, contexts) {
  let unused = contexts.slice();
  return function pickContext() {
    if (unused.length === 0) unused = contexts.slice();
    const index = Math.floor(rng() * unused.length);
    return unused.splice(index, 1)[0];
  };
}

// What a pie chart can show. "whole" names all the things in the chart,
// "sectors" are sector names that read well after "the sector for …",
// and "counted" is the word used when counting them.
const PIE_CONTEXTS = [
  { whole: "pupils", topic: "the favourite fruits of", sectors: ["apples", "oranges", "pears", "mangoes"], counted: "pupils", verb: "chose" },
  { whole: "pupils", topic: "the favourite sports of", sectors: ["football", "badminton", "swimming", "basketball"], counted: "pupils", verb: "chose" },
  { whole: "pupils", topic: "how", sectors: ["bus", "car", "MRT", "walking"], counted: "pupils", verb: "travel by", travel: true },
  { whole: "children", topic: "the favourite colours of", sectors: ["red", "blue", "green", "yellow"], counted: "children", verb: "chose" },
  { whole: "people", topic: "the favourite drinks of", sectors: ["barley", "soya milk", "lime juice", "bandung"], counted: "people", verb: "chose" },
  { whole: "members", topic: "the favourite games of", sectors: ["chess", "checkers", "carrom", "congkak"], counted: "members", verb: "chose" },
];

// Things a shop or a person can have, for "a pie chart shows 120 books".
const STOCK_CONTEXTS = [
  { whole: "books", part: "comics" },
  { whole: "pets", part: "cats" },
  { whole: "fruits", part: "durians" },
  { whole: "flowers", part: "roses" },
  { whole: "stickers", part: "star stickers" },
  { whole: "marbles", part: "red marbles" },
  { whole: "cupcakes", part: "chocolate cupcakes" },
  { whole: "T-shirts", part: "blue T-shirts" },
];

// Things money is spent on, for "a pie chart shows how $800 is spent".
const SPENDING_CONTEXTS = [
  { person: "Mr Tan", items: ["food", "rent", "transport", "savings"] },
  { person: "Mrs Lee", items: ["groceries", "bills", "transport", "savings"] },
  { person: "Mr Kumar", items: ["food", "school fees", "petrol", "savings"] },
  { person: "Mdm Siti", items: ["food", "clothes", "bills", "savings"] },
];

// Fractions of a circle whose percentages are whole numbers.
const FRACTIONS_WITH_WHOLE_PERCENTAGES = [
  [1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10], [1, 20], [3, 20], [1, 25],
];

// Angles at the centre that give a neat fraction of the 360° circle.
const NEAT_ANGLES = [30, 36, 45, 60, 72, 90, 120, 135, 144, 150, 180, 216, 240, 270];

// Fractions of a circle whose angles at the centre are whole numbers.
const FRACTIONS_WITH_NEAT_ANGLES = [
  [1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1, 8], [1, 10], [1, 12], [2, 3], [3, 4], [2, 5], [3, 8], [5, 12], [5, 6],
];

// Pairs of fractions that leave a third sector: the two always add up to less than 1.
const FRACTION_PAIRS = [
  [[1, 4], [1, 3]], [[1, 2], [1, 3]], [[1, 2], [1, 5]], [[1, 4], [1, 5]], [[1, 3], [1, 6]], [[1, 2], [1, 8]],
  [[1, 4], [3, 8]], [[1, 5], [3, 10]], [[2, 5], [1, 4]], [[1, 3], [1, 5]], [[1, 6], [1, 4]], [[1, 2], [3, 10]],
];

// A big sector and a small sector where the big one is a whole number of
// times as large as the small one.
const TIMES_AS_LARGE_PAIRS = [
  [60, 15], [60, 20], [45, 15], [40, 10], [50, 10], [40, 20], [60, 12], [75, 25], [36, 12], [48, 16], [30, 10], [45, 9], [72, 18], [56, 14],
];

// ---------------------------------------------------------------------
// The drill: 20 quick items, easy → harder, both objectives covered.
//   1–5    the whole circle is 1 whole = 100% = 360° (fraction, %, angle)
//   6–8    the missing sector, with the right-angle and straight-line clues
//   9–12   from a sector to a number, and from a number to a sector
//   13–16  from a sector back to the whole
//   17–20  1-step problems: comparing sectors and using the clues
// ---------------------------------------------------------------------
function makePieChartDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const add = (question, answer) => items.push({ q: question, a: String(answer) });

  const pickPieContext = makeContextPicker(rng, PIE_CONTEXTS);
  const pickStockContext = makeContextPicker(rng, STOCK_CONTEXTS);
  const pickSpendingContext = makeContextPicker(rng, SPENDING_CONTEXTS);

  // ---- 1. Fraction of the circle → percentage -------------------------
  {
    const [numerator, denominator] = swPick(rng, FRACTIONS_WITH_WHOLE_PERCENTAGES);
    add(`A sector is ${numerator}/${denominator} of a pie chart. What percentage of the circle is it?`,
      percentText(numerator * 100 / denominator));
  }

  // ---- 2. Percentage of the circle → fraction in simplest form -------
  {
    const percentage = swPick(rng, [5, 10, 15, 20, 25, 30, 35, 40, 45, 60, 70, 75, 80]);
    add(`A sector is ${percentText(percentage)} of a pie chart. What fraction of the circle is it? Give your answer in its simplest form.`,
      swFrac(percentage, 100));
  }

  // ---- 3. The two picture clues ---------------------------------------
  {
    const clue = swPick(rng, [
      { text: "A sector of a pie chart has a right angle at the centre. What fraction of the circle is it?", answer: "1/4" },
      { text: "A sector of a pie chart has a right angle at the centre. What percentage of the circle is it?", answer: "25%" },
      { text: "A straight line through the centre of a pie chart cuts off one sector. What fraction of the circle is that sector?", answer: "1/2" },
      { text: "A straight line through the centre of a pie chart cuts off one sector. What percentage of the circle is that sector?", answer: "50%" },
    ]);
    add(clue.text, clue.answer);
  }

  // ---- 4. Angle at the centre → fraction ------------------------------
  {
    const angle = swPick(rng, NEAT_ANGLES);
    add(`The angle at the centre of a sector is ${angle}°. What fraction of the circle is the sector? Give your answer in its simplest form.`,
      swFrac(angle, 360));
  }

  // ---- 5. Fraction → angle at the centre ------------------------------
  {
    const [numerator, denominator] = swPick(rng, FRACTIONS_WITH_NEAT_ANGLES);
    add(`A sector is ${numerator}/${denominator} of a pie chart. What is the angle at the centre of the sector?`,
      `${numerator * 360 / denominator}°`);
  }

  // ---- 6. Missing percentage, three sectors known ---------------------
  {
    const first = swInt(rng, 3, 8) * 5;     // 15% to 40%
    const second = swInt(rng, 2, 6) * 5;    // 10% to 30%
    const third = swInt(rng, 1, 4) * 5;     // 5% to 20%
    add(`A pie chart has four sectors. Three of them are ${percentText(first)}, ${percentText(second)} and ${percentText(third)} of the circle. What percentage of the circle is the fourth sector?`,
      percentText(100 - first - second - third));
  }

  // ---- 7. Missing percentage, with a picture clue ---------------------
  {
    const useRightAngle = rng() < 0.5;
    if (useRightAngle) {
      const known = swInt(rng, 4, 12) * 5;   // 20% to 60%
      add(`A pie chart has three sectors. One sector has a right angle at the centre and another is ${percentText(known)} of the circle. What percentage of the circle is the third sector?`,
        percentText(75 - known));
    } else {
      const known = swInt(rng, 2, 8) * 5;    // 10% to 40%
      add(`A pie chart has three sectors. One sector is exactly half of the circle and another is ${percentText(known)} of the circle. What percentage of the circle is the third sector?`,
        percentText(50 - known));
    }
  }

  // ---- 8. Missing fraction --------------------------------------------
  {
    const [[firstNumerator, firstDenominator], [secondNumerator, secondDenominator]] = swPick(rng, FRACTION_PAIRS);
    const commonDenominator = firstDenominator * secondDenominator;
    const remainingNumerator = commonDenominator - firstNumerator * secondDenominator - secondNumerator * firstDenominator;
    add(`A pie chart has three sectors. Two of them are ${firstNumerator}/${firstDenominator} and ${secondNumerator}/${secondDenominator} of the circle. What fraction of the circle is the third sector? Give your answer in its simplest form.`,
      swFrac(remainingNumerator, commonDenominator));
  }

  // ---- 9. A fraction of the total -------------------------------------
  {
    const context = pickPieContext();
    const [numerator, denominator] = swPick(rng, [[1, 4], [1, 5], [1, 3], [1, 6], [1, 8], [3, 4], [2, 5], [3, 8], [2, 3], [1, 10]]);
    const onePart = swPick(rng, [12, 15, 20, 24, 30, 40, 50]);
    const total = denominator * onePart;
    const sectorName = swPick(rng, context.sectors);
    const topicPhrase = context.travel ? `how ${swFmt(total)} ${context.whole} go to school` : `${context.topic} ${swFmt(total)} ${context.whole}`;
    add(`A pie chart shows ${topicPhrase}. The sector for ${sectorName} is ${numerator}/${denominator} of the circle. How many ${context.counted} does this sector stand for?`,
      `${swFmt(numerator * onePart)} ${context.counted}`);
  }

  // ---- 10. A percentage of an amount of money -------------------------
  {
    const context = pickSpendingContext();
    const total = swPick(rng, [200, 400, 500, 600, 800, 1200, 1500, 2000]);
    const percentage = swPick(rng, [5, 10, 15, 20, 25, 30, 35, 40, 45, 60]);
    const item = swPick(rng, context.items.slice(0, 3));
    add(`A pie chart shows how ${context.person} spends ${swMoney(total)}. The sector for ${item} is ${percentText(percentage)} of the circle. How much is spent on ${item}?`,
      swMoney(total * percentage / 100));
  }

  // ---- 11. A number → the fraction of the circle ----------------------
  {
    const context = pickStockContext();
    const [numerator, denominator] = swPick(rng, [[1, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [1, 6], [5, 6], [1, 8], [3, 8], [3, 10]]);
    const onePart = swPick(rng, [10, 12, 15, 20, 25, 30]);
    add(`A pie chart shows ${swFmt(denominator * onePart)} ${context.whole}. ${swFmt(numerator * onePart)} of them are ${context.part}. What fraction of the circle is the sector for ${context.part}? Give your answer in its simplest form.`,
      `${numerator}/${denominator}`);
  }

  // ---- 12. A number → the percentage of the circle --------------------
  {
    const context = pickStockContext();
    const total = swPick(rng, [50, 150, 200, 250, 300, 400, 500]);
    const percentage = swPick(rng, [10, 20, 30, 40, 60, 70]);
    add(`A pie chart shows ${swFmt(total)} ${context.whole}. ${swFmt(total * percentage / 100)} of them are ${context.part}. What percentage of the circle is the sector for ${context.part}?`,
      percentText(percentage));
  }

  // ---- 13. A fraction sector → the whole ------------------------------
  {
    const context = pickStockContext();
    const [numerator, denominator] = swPick(rng, [[1, 3], [1, 4], [1, 5], [1, 6], [1, 8], [2, 5], [3, 4], [2, 3], [3, 10]]);
    const onePart = swPick(rng, [9, 12, 15, 18, 24, 25, 35]);
    add(`The sector for ${context.part} is ${numerator}/${denominator} of a pie chart and stands for ${swFmt(numerator * onePart)} ${context.whole}. How many ${context.whole} does the whole pie chart show?`,
      `${swFmt(denominator * onePart)} ${context.whole}`);
  }

  // ---- 14. A percentage sector → the whole ----------------------------
  {
    const context = pickStockContext();
    const percentage = swPick(rng, [5, 10, 20, 25, 30, 40, 60, 75]);
    const total = swPick(rng, [80, 120, 160, 180, 200, 240, 300, 360, 400]);
    add(`The sector for ${context.part} is ${percentText(percentage)} of a pie chart and stands for ${swFmt(total * percentage / 100)} ${context.whole}. How many ${context.whole} does the whole pie chart show?`,
      `${swFmt(total)} ${context.whole}`);
  }

  // ---- 15. The missing sector as a number -----------------------------
  {
    const context = pickPieContext();
    const total = swPick(rng, [120, 160, 180, 200, 240, 300]);
    const first = swInt(rng, 3, 7) * total / 20;
    const second = swInt(rng, 2, 6) * total / 20;
    const names = context.sectors;
    const topicPhrase = context.travel ? `how ${swFmt(total)} ${context.whole} go to school` : `${context.topic} ${swFmt(total)} ${context.whole}`;
    add(`A pie chart with three sectors shows ${topicPhrase}. The sector for ${names[0]} stands for ${swFmt(first)} ${context.counted} and the sector for ${names[1]} stands for ${swFmt(second)} ${context.counted}. How many ${context.counted} does the sector for ${names[2]} stand for?`,
      `${swFmt(total - first - second)} ${context.counted}`);
  }

  // ---- 16. The straight-line clue → the whole -------------------------
  {
    const context = pickStockContext();
    const half = swInt(rng, 7, 30) * 5;      // 35 to 150
    add(`A straight line through the centre of a pie chart cuts off the sector for ${context.part}. This sector stands for ${swFmt(half)} ${context.whole}. How many ${context.whole} does the whole pie chart show?`,
      `${swFmt(half * 2)} ${context.whole}`);
  }

  // ---- 17. How many more: compare two sectors -------------------------
  {
    const context = pickPieContext();
    const total = swPick(rng, [200, 300, 400, 500, 600]);
    const larger = swPick(rng, [30, 35, 40, 45]);
    const smaller = swPick(rng, [10, 15, 20, 25]);
    const names = context.sectors;
    const topicPhrase = context.travel ? `how ${swFmt(total)} ${context.whole} go to school` : `${context.topic} ${swFmt(total)} ${context.whole}`;
    add(`A pie chart shows ${topicPhrase}. The sector for ${names[0]} is ${percentText(larger)} of the circle and the sector for ${names[1]} is ${percentText(smaller)} of the circle. How many more ${context.counted} are in the ${names[0]} sector than in the ${names[1]} sector?`,
      `${swFmt(total * (larger - smaller) / 100)} ${context.counted}`);
  }

  // ---- 18. How many times as large ------------------------------------
  {
    const context = pickPieContext();
    const [larger, smaller] = swPick(rng, TIMES_AS_LARGE_PAIRS);
    const names = context.sectors;
    add(`In a pie chart, the sector for ${names[2]} is ${percentText(larger)} of the circle and the sector for ${names[3]} is ${percentText(smaller)} of the circle. How many times as large as the ${names[3]} sector is the ${names[2]} sector?`,
      `${larger / smaller} times`);
  }

  // ---- 19. Find the missing sector, then its number -------------------
  {
    const context = pickSpendingContext();
    const total = swPick(rng, [80, 120, 160, 200, 240, 360, 400]) * 10;
    const second = swInt(rng, 4, 7) * 5;     // 20% to 35%
    const third = swInt(rng, 2, 5) * 5;      // 10% to 25%
    const remaining = 75 - second - third;   // 15% to 45%
    const [firstItem, secondItem, thirdItem, lastItem] = context.items;
    add(`A pie chart shows how ${context.person} uses ${swMoney(total)}. The sector for ${firstItem} is 1/4 of the circle, ${secondItem} is ${percentText(second)}, ${thirdItem} is ${percentText(third)} and the rest is ${lastItem}. How much is the sector for ${lastItem}?`,
      swMoney(total * remaining / 100));
  }

  // ---- 20. Right-angle clue → the whole → another sector --------------
  {
    const context = pickStockContext();
    const quarter = swPick(rng, [15, 20, 25, 35, 45, 50, 55, 65, 75]);
    const percentage = swPick(rng, [10, 15, 20, 30, 35, 40]);
    add(`In a pie chart of ${context.whole}, the sector with a right angle at the centre stands for ${swFmt(quarter)} ${context.whole}. Another sector is ${percentText(percentage)} of the circle. How many ${context.whole} does the ${percentText(percentage)} sector stand for?`,
      `${swFmt(quarter * 4 * percentage / 100)} ${context.whole}`);
  }

  return items;
}

// ---------------------------------------------------------------------
// The topic
// ---------------------------------------------------------------------
export default {
  id: "p6-07-pie-charts",
  appTitle: "Pie Charts",

  notes: {
    big: "A pie chart is a circle that shows how a whole is shared out. The whole circle is 1 whole = 100% = 360°, and each sector (slice) shows one part of the whole as a fraction, a percentage or a number.",

    learn: [
      "I can read a pie chart and say what the whole circle and each sector stand for.",
      "I can give the size of a sector as a fraction or a percentage, using clues such as a right angle (1/4) or a straight line through the centre (1/2).",
      "I can find a missing sector by subtracting the other sectors from 1 whole or from 100%.",
      "I can use a sector to find a number, use a number to find the whole, and solve 1-step problems with data from a pie chart.",
    ],

    keyIdeas: [
      {
        title: "The whole circle is the total",
        text: "The whole circle = 1 whole = 100% = 360°.\nAll the sectors together make the total: the fractions add up to 1 and the percentages add up to 100%.",
      },
      {
        title: "Look for the picture clues",
        text: "A right-angle mark at the centre means the sector is 1/4 of the circle (25%).\nA straight line through the centre cuts the circle into halves, so each side is 1/2 (50%).",
      },
      {
        title: "Find a missing sector",
        text: "Subtract the sectors you know from the whole.\n100% − 25% − 40% − 15% = 20%, or 1 − 1/2 − 1/4 = 1/4.",
      },
      {
        title: "From a sector to a number",
        text: "Multiply the total by the sector's fraction or percentage.\n1/4 of 240 = 240 ÷ 4 = 60. 30% of 240 = 30/100 × 240 = 72.",
      },
      {
        title: "From a number back to the whole",
        text: "Find 1 part or 1% first.\nIf 1/4 of the circle is 45, the whole is 4 × 45 = 180. If 30% is 72, then 1% is 72 ÷ 30 = 2.4 and 100% is 2.4 × 100 = 240.",
      },
    ],

    example: {
      question: "A pie chart shows the favourite fruits of 240 pupils. The sector for apples has a right angle at the centre. The sector for oranges is 30% of the circle and the sector for pears is 15% of the circle. The rest of the pupils chose mangoes. How many pupils chose mangoes?",
      steps: [
        "A right angle at the centre means the sector for apples is 1/4 of the circle = 25%.",
        "The whole circle is 100%.",
        "Mangoes = 100% − 25% − 30% − 15% = 30%.",
        "30% of 240 = 30/100 × 240 = 72.",
      ],
      answer: "72 pupils",
    },

    vocab: [
      { term: "pie chart", meaning: "A circle cut into sectors to show how a whole is shared among different groups." },
      { term: "sector", meaning: "One slice of a pie chart, shaped like a slice of pizza. A bigger sector stands for a bigger share." },
      { term: "the whole", meaning: "Everything the pie chart shows: the full circle, 1 whole, 100% or 360°." },
      { term: "right angle at the centre", meaning: "A 90° corner, marked with a small square. Its sector is 1/4 of the circle because 90° is 1/4 of 360°." },
      { term: "straight line through the centre", meaning: "A line that cuts the circle into two equal halves, so each side is 1/2 or 50%." },
      { term: "percentage", meaning: "A number out of 100. A sector of 30% means 30 out of every 100." },
    ],

    watchOut: [
      "Reading a percentage as a number. A sector of 30% in a chart of 240 pupils stands for 30/100 × 240 = 72 pupils, not 30 pupils.",
      "Missing the picture clues. A right angle at the centre is 1/4 (25%) and a straight line through the centre is 1/2 (50%), even when no number is written.",
      "Forgetting that the sectors must make the whole. Check that your percentages add up to 100% (or your numbers add up to the total).",
    ],
  },

  drill: {
    title: "Quick drill: reading sectors of a pie chart",
    instructions: "The whole circle is 1 whole = 100% = 360°. Write fractions in their simplest form and remember the units. No calculator.",
    make: makePieChartDrill,
  },

  problemSums: [
    {
      id: "sw27_p6_07_q1",
      title: "Favourite fruits",
      marks: 2,
      los: ["P6.DRI.1.1", "P6.DRI.1.2"],
      text: "A pie chart shows the favourite fruits of 240 pupils. The sector for apples is 1/4 of the circle and the sector for oranges is 30% of the circle.\n(a) How many pupils chose apples?\n(b) How many pupils chose oranges?",
      expected: "(a) 60 pupils (b) 72 pupils",
      working: [
        "The whole circle stands for 240 pupils.",
        "(a) Apples = 1/4 of 240 = 240 ÷ 4 = 60 pupils",
        "(b) Oranges = 30% of 240 = 30/100 × 240 = 72 pupils",
      ],
    },
    {
      id: "sw27_p6_07_q2",
      title: "Going to school",
      marks: 3,
      los: ["P6.DRI.1.1", "P6.DRI.1.2"],
      text: "A pie chart shows how the 180 Primary 6 pupils of a school travel to school. The sector for bus has a right angle at the centre. The sector for walking is 40% of the circle and the sector for car is 15% of the circle. The rest of the pupils cycle to school.\n(a) What percentage of the pupils cycle to school?\n(b) How many pupils cycle to school?",
      expected: "(a) 20% (b) 36 pupils",
      working: [
        "A right angle at the centre means the sector for bus is 1/4 of the circle = 25%.",
        "(a) The whole circle is 100%.",
        "Percentage who cycle = 100% − 25% − 40% − 15% = 20%",
        "(b) Number who cycle = 20% of 180 = 20/100 × 180 = 36 pupils",
      ],
    },
    {
      id: "sw27_p6_07_q3",
      title: "Mr Lim's salary",
      marks: 4,
      los: ["P6.DRI.1.1", "P6.DRI.1.2"],
      text: "A pie chart shows how Mr Lim used his salary last month. He spent 35% of it on food, 1/4 of it on rent and 15% of it on transport. He saved the rest. He spent $1260 on food.\n(a) What was Mr Lim's salary last month?\n(b) How much more did he spend on food than he saved?",
      expected: "(a) $3600 (b) $360",
      working: [
        "(a) 35% of the salary = $1260",
        "1% of the salary = $1260 ÷ 35 = $36",
        "100% of the salary = 100 × $36 = $3600",
        "(b) Rent = 1/4 = 25%",
        "Savings = 100% − 35% − 25% − 15% = 25%",
        "Food − savings = 35% − 25% = 10%",
        "10% of the salary = 10 × $36 = $360",
      ],
    },
    {
      id: "sw27_p6_07_q4",
      title: "Books at the book fair",
      marks: 4,
      los: ["P6.DRI.1.1", "P6.DRI.1.2"],
      text: "A pie chart shows the four types of books sold at a book fair. The sector for storybooks is exactly half of the circle. The sector for comics has a right angle at the centre and stands for 135 books. The rest of the circle is shared between magazines and guidebooks. Twice as many magazines as guidebooks were sold.\n(a) How many books were sold altogether?\n(b) How many magazines were sold?\n(c) What fraction of the books sold were guidebooks? Give your answer in its simplest form.",
      expected: "(a) 540 books (b) 90 magazines (c) 1/12",
      working: [
        "(a) A right angle at the centre means comics = 1/4 of the circle.",
        "1/4 of the books = 135",
        "All the books = 4 × 135 = 540 books",
        "(b) Storybooks = 1/2 of 540 = 270",
        "Magazines and guidebooks together = 540 − 270 − 135 = 135",
        "Magazines : guidebooks = 2 : 1, so 3 units = 135",
        "1 unit = 135 ÷ 3 = 45",
        "Magazines = 2 units = 2 × 45 = 90 magazines",
        "(c) Guidebooks = 1 unit = 45",
        "Fraction of the books that were guidebooks = 45/540 = 1/12",
      ],
    },
  ],
};
