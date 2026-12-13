// =====================================================================
// P6 · Topic 3 · PERCENTAGE: THE WHOLE AND PERCENTAGE CHANGE
// (Term 1 · Weeks 7–9)
//
// MOE Primary Mathematics Syllabus (2021), Primary 6, Percentage:
//   P6.PCT.1.1  finding the whole given a part and the percentage
//               (30% is 45, so 1% is 1.5 and 100% is 150)
//   P6.PCT.1.2  finding percentage increase / decrease
//               (change ÷ ORIGINAL × 100%)
//   P6.PCT.1.3  solving word problems involving percentage
//               (discount then GST, the price before GST, one change
//               after another, a percentage of the remainder)
//
// Primary 5 already taught: a part of a whole as a percentage, a
// percentage of a quantity, discount, GST and annual interest. This
// topic goes BACKWARDS (from a part to the whole, from the new price
// to the original price) and compares a change with the original.
//
// GST in Singapore is 9% (since 1 January 2024).
//
// Notation: plain text, a new line is "\n", money is "$4.50", whole
// numbers of five digits or more are grouped with a space ("45 300").
//
// The worksheet's QR opens concept-apps/p6/03-percentage.html.
// =====================================================================

import { swRng, swInt, swPick, swFmt, swMoney, swGcd } from "../../syllabus-kit.js";

const GST_PERCENT = 9;

// ---------------------------------------------------------------------
// Small helpers for the drill generator
// ---------------------------------------------------------------------

// A percentage of a whole number, worked in whole numbers so that no
// floating-point dust can reach an answer. Every caller picks numbers
// that make the result a whole number (the guard below proves it).
function percentOfWhole(percent, quantity) {
  const timesHundred = percent * quantity;
  if (timesHundred % 100 !== 0) {
    throw new Error(`percentOfWhole(${percent}, ${quantity}) is not a whole number`);
  }
  return timesHundred / 100;
}

// A price with 9% GST added, in dollars. 109 × a whole number of dollars
// is a whole number of cents, so the result is exact to the cent.
function withGst(dollarsBeforeGst) {
  return (dollarsBeforeGst * (100 + GST_PERCENT)) / 100;
}

// One line of working for "p% is worth part; find 100%", going through
// the biggest handy percentage (10%, 20%, 25%…) that divides both p and 100.
// `show` formats the amounts (swFmt or swMoney).
function wholeFromPartWorking(percent, part, whole, show = swFmt) {
  const step = swGcd(percent, 100);
  const units = percent / step;
  const stepValue = (whole * step) / 100;
  if (units === 1) return `${percent}% → ${show(part)}, so 100% → ${show(part)} × ${100 / step} = ${show(whole)}`;
  return `${percent}% → ${show(part)}, so ${step}% → ${show(part)} ÷ ${units} = ${show(stepValue)}, 100% → ${show(stepValue)} × ${100 / step} = ${show(whole)}`;
}

// "24%"
function percentText(percent) {
  return `${swFmt(percent)}%`;
}

// Pairs (first, second) for "spent first% and then second% of the
// remainder" where the second amount is a whole-number percentage of the
// original whole, so every line of the working stays in whole numbers.
const REMAINDER_PAIRS = (() => {
  const pairs = [];
  for (const first of [10, 20, 30, 40, 50, 60, 70, 80]) {
    for (const second of [10, 20, 25, 30, 40, 50, 60, 70, 75, 80]) {
      const remainder = 100 - first;
      if ((remainder * second) % 100 === 0) {
        pairs.push({ first, second, secondOfWhole: (remainder * second) / 100 });
      }
    }
  }
  return pairs;
})();

const PUPIL_NAMES = ["Ali", "Siti", "Mei Ling", "Ravi", "Farah", "Jun Wei", "Devi", "Hafiz", "Xin Yi", "Kumar", "Aisha", "Daniel"];

// "p% of the <group> are <part>. There are N <part>. How many <group> …?"
const WHOLE_CONTEXTS = [
  { sentence: (percent, part) => `${percent}% of the pupils in a hall are boys. There are ${part} boys. How many pupils are there in the hall?`, unit: "pupils" },
  { sentence: (percent, part) => `${percent}% of the beads in a jar are red. There are ${part} red beads. How many beads are there in the jar?`, unit: "beads" },
  { sentence: (percent, part) => `Ali has read ${percent}% of a book. He has read ${part} pages. How many pages are there in the book?`, unit: "pages" },
  { sentence: (percent, part) => `${percent}% of the seats in a cinema are taken. ${part} seats are taken. How many seats are there in the cinema?`, unit: "seats" },
  { sentence: (percent, part) => `${percent}% of the fruits at a stall are mangoes. There are ${part} mangoes. How many fruits are there at the stall?`, unit: "fruits" },
];

const GROWING_CONTEXTS = [
  (before, after) => `The number of members in a chess club grew from ${before} to ${after}. Find the percentage increase.`,
  (before, after) => `The number of books in a class library went up from ${before} to ${after}. Find the percentage increase.`,
  (before, after) => `The number of visitors to a park rose from ${before} on Saturday to ${after} on Sunday. Find the percentage increase.`,
  (before, after) => `A baker made ${before} buns on Monday and ${after} buns on Tuesday. Find the percentage increase in the number of buns.`,
];

const SHRINKING_CONTEXTS = [
  (before, after) => `The number of visitors to a museum fell from ${before} to ${after}. Find the percentage decrease.`,
  (before, after) => `The number of pupils in a club dropped from ${before} to ${after}. Find the percentage decrease.`,
  (before, after) => `A farm had ${before} chickens last year and has ${after} chickens this year. Find the percentage decrease.`,
  (before, after) => `A shop sold ${before} umbrellas in June and ${after} umbrellas in July. Find the percentage decrease.`,
];

const SALE_ITEMS = ["bag", "watch", "lamp", "pair of shoes", "jacket", "kettle", "fan", "toy robot"];

const SPENDING_PAIRS = [
  ["a book", "a pen"], ["a shirt", "a cap"], ["a toy", "a snack"], ["a bag", "a file"], ["a game", "a drink"], ["shoes", "socks"],
];

const TWO_COLOUR_CONTEXTS = [
  { group: "beads in a box", more: "red", fewer: "blue", thing: "beads", where: "in the box" },
  { group: "pupils in a choir", more: "girls", fewer: "boys", thing: "pupils", where: "in the choir", plainNames: true },
  { group: "marbles in a bag", more: "green", fewer: "yellow", thing: "marbles", where: "in the bag" },
  { group: "stickers in an album", more: "animal stickers", fewer: "car stickers", thing: "stickers", where: "in the album", plainNames: true },
];

// ---------------------------------------------------------------------
// The drill: 20 quick items, easy → harder, every objective covered.
//   1–8    finding the whole from a part and its percentage   (P6.PCT.1.1)
//   9–12   percentage increase and decrease                    (P6.PCT.1.2)
//   13–17  the original amount, discount and GST               (P6.PCT.1.3)
//   18–20  a percentage of the remainder, and the difference   (P6.PCT.1.3)
// ---------------------------------------------------------------------
function makePercentageDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const add = (question, answer, working) => items.push({ q: question, a: String(answer), w: working });
  // "Change = new − old; change/old × 100% = p%"
  const changeWorking = (word, original, newValue, percent, show = swFmt) => {
    const change = Math.abs(newValue - original);
    const [big, small] = newValue > original ? [newValue, original] : [original, newValue];
    return `${word} = ${show(big)} − ${show(small)} = ${show(change)}; ${swFmt(change)}/${swFmt(original)} × 100% = ${percentText(percent)}`;
  };

  // ---- 1. 10% is known: multiply by 10 --------------------------------
  {
    const part = swInt(rng, 3, 25);
    add(`10% of a number is ${part}. What is the number?`, swFmt(part * 10),
      `10% → ${part}, so 100% → ${part} × 10 = ${swFmt(part * 10)}`);
  }

  // ---- 2. 25% is known: multiply by 4 ---------------------------------
  {
    const part = swInt(rng, 4, 30);
    add(`25% of a number is ${part}. What is the number?`, swFmt(part * 4),
      `25% → ${part}, so 100% → ${part} × 4 = ${swFmt(part * 4)}`);
  }

  // ---- 3. 20%, 50% or 5% is known --------------------------------------
  {
    const choice = swPick(rng, [{ percent: 20, times: 5 }, { percent: 50, times: 2 }, { percent: 5, times: 20 }]);
    const part = choice.percent === 5 ? swInt(rng, 2, 12) : swInt(rng, 6, 40);
    add(`${choice.percent}% of a number is ${part}. Find the number.`, swFmt(part * choice.times),
      `${choice.percent}% → ${part}, so 100% → ${part} × ${choice.times} = ${swFmt(part * choice.times)}`);
  }

  // ---- 4. From a known percentage to 10% -------------------------------
  {
    const percent = swPick(rng, [30, 40, 60, 70, 90]);
    const tenPercent = swInt(rng, 4, 25);
    const part = (percent / 10) * tenPercent;
    add(`${percent}% of a number is ${swFmt(part)}. What is 10% of the number?`, swFmt(tenPercent),
      `${percent}% is ${percent / 10} lots of 10%, so 10% → ${swFmt(part)} ÷ ${percent / 10} = ${swFmt(tenPercent)}`);
  }

  // ---- 5. A multiple of 10%: find 100% ---------------------------------
  {
    const percent = swPick(rng, [30, 40, 60, 70, 80, 90]);
    const whole = 10 * swInt(rng, 5, 40);
    const part = percentOfWhole(percent, whole);
    add(`${percent}% of a number is ${swFmt(part)}. What is the number?`, swFmt(whole),
      wholeFromPartWorking(percent, part, whole));
  }

  // ---- 6. An awkward percentage: go through 1% (or 5%) -----------------
  {
    const percent = swPick(rng, [15, 35, 45, 55, 65, 85]);
    const whole = 20 * swInt(rng, 2, 20);
    const part = percentOfWhole(percent, whole);
    add(`${percent}% of a number is ${swFmt(part)}. Find the number.`, swFmt(whole),
      wholeFromPartWorking(percent, part, whole));
  }

  // ---- 7. The whole, in a story -----------------------------------------
  {
    const context = swPick(rng, WHOLE_CONTEXTS);
    const percent = swPick(rng, [20, 25, 40, 60, 75, 80]);
    const whole = 20 * swInt(rng, 3, 15);
    const part = percentOfWhole(percent, whole);
    add(context.sentence(percent, swFmt(part)), `${swFmt(whole)} ${context.unit}`,
      wholeFromPartWorking(percent, part, whole));
  }

  // ---- 8. The REST is known, not the part that was spent ---------------
  {
    const name = swPick(rng, PUPIL_NAMES);
    const spentPercent = swPick(rng, [20, 25, 30, 40, 60, 70, 75, 80]);
    const whole = 20 * swInt(rng, 2, 20);
    const left = percentOfWhole(100 - spentPercent, whole);
    add(`${name} spent ${spentPercent}% of a sum of money and had ${swMoney(left)} left. How much money was there at first?`, swMoney(whole),
      `Left: ` + wholeFromPartWorking(100 - spentPercent, left, whole, swMoney));
  }

  // ---- 9. Percentage increase, small numbers ----------------------------
  {
    const original = swPick(rng, [20, 40, 50, 80, 100, 200]);
    const percent = original === 50 ? swPick(rng, [10, 20, 30, 50]) : swPick(rng, [10, 20, 25, 50]);
    const newValue = original + percentOfWhole(percent, original);
    add(`A number is increased from ${original} to ${newValue}. Find the percentage increase.`, percentText(percent),
      changeWorking("Increase", original, newValue, percent));
  }

  // ---- 10. Percentage decrease, small numbers ---------------------------
  {
    const original = swPick(rng, [20, 40, 60, 80, 120, 200]);
    const percent = swPick(rng, [10, 20, 25, 30, 40, 50, 75]);
    const newValue = original - percentOfWhole(percent, original);
    add(`The price of a toy drops from ${swMoney(original)} to ${swMoney(newValue)}. Find the percentage decrease.`, percentText(percent),
      changeWorking("Decrease", original, newValue, percent, swMoney));
  }

  // ---- 11. Percentage increase, bigger numbers --------------------------
  {
    const context = swPick(rng, GROWING_CONTEXTS);
    const original = 20 * swInt(rng, 6, 25);
    const percent = swPick(rng, [5, 15, 35, 45, 60, 120, 150]);
    const newValue = original + percentOfWhole(percent, original);
    add(context(swFmt(original), swFmt(newValue)), percentText(percent),
      changeWorking("Increase", original, newValue, percent));
  }

  // ---- 12. Percentage decrease, bigger numbers --------------------------
  {
    const context = swPick(rng, SHRINKING_CONTEXTS);
    const original = 20 * swInt(rng, 6, 30);
    const percent = swPick(rng, [5, 15, 35, 45, 55, 65, 85]);
    const newValue = original - percentOfWhole(percent, original);
    add(context(swFmt(original), swFmt(newValue)), percentText(percent),
      changeWorking("Decrease", original, newValue, percent));
  }

  // ---- 13. The new amount as a percentage of the original ---------------
  {
    const kind = swPick(rng, ["increase", "decrease", "gst"]);
    const percent = swPick(rng, [5, 10, 15, 20, 30, 35, 40]);
    if (kind === "increase") {
      add(`A price is increased by ${percent}%. What percentage of the original price is the new price?`, percentText(100 + percent),
      `The original price is 100%: 100% + ${percent}% = ${percentText(100 + percent)}`);
    } else if (kind === "decrease") {
      add(`A shirt is sold at a ${percent}% discount. What percentage of the usual price is the sale price?`, percentText(100 - percent),
      `The usual price is 100%: 100% − ${percent}% = ${percentText(100 - percent)}`);
    } else {
      add(`${GST_PERCENT}% GST is added to a bill. What percentage of the bill before GST is the amount paid?`, percentText(100 + GST_PERCENT),
      `The bill before GST is 100%: 100% + ${GST_PERCENT}% = ${percentText(100 + GST_PERCENT)}`);
    }
  }

  // ---- 14. The original number before an increase -----------------------
  {
    const percent = swPick(rng, [10, 20, 25, 50]);
    const original = 20 * swInt(rng, 2, 15);
    const newValue = original + percentOfWhole(percent, original);
    add(`A number is increased by ${percent}% and becomes ${swFmt(newValue)}. What was the number at first?`, swFmt(original),
      wholeFromPartWorking(100 + percent, newValue, original));
  }

  // ---- 15. The usual price before a discount ----------------------------
  {
    const item = swPick(rng, SALE_ITEMS);
    const percent = swPick(rng, [10, 20, 25, 30, 40]);
    const usualPrice = 20 * swInt(rng, 2, 12);
    const salePrice = usualPrice - percentOfWhole(percent, usualPrice);
    add(`After a ${percent}% discount, a ${item} costs ${swMoney(salePrice)}. Find its usual price.`, swMoney(usualPrice),
      wholeFromPartWorking(100 - percent, salePrice, usualPrice, swMoney));
  }

  // ---- 16. The price before 9% GST --------------------------------------
  {
    const beforeGst = swPick(rng, [20, 30, 40, 50, 60, 80, 100, 120, 150, 200]);
    const afterGst = withGst(beforeGst);
    const thing = swPick(rng, ["A meal", "A haircut", "A pair of jeans", "A board game", "A ticket"]);
    add(`${thing} costs ${swMoney(afterGst)} after ${GST_PERCENT}% GST is added. What was the cost before GST?`, swMoney(beforeGst),
      `${100 + GST_PERCENT}% → ${swMoney(afterGst)}, so 100% → ${swMoney(afterGst)} ÷ ${100 + GST_PERCENT} × 100 = ${swMoney(beforeGst)}`);
  }

  // ---- 17. Discount first, then GST on the discounted price -------------
  {
    const item = swPick(rng, SALE_ITEMS);
    const usualPrice = 100 * swInt(rng, 1, 5);
    const discountPercent = swPick(rng, [10, 20, 30, 40, 50]);
    const discountedPrice = usualPrice - percentOfWhole(discountPercent, usualPrice);
    const amountPaid = withGst(discountedPrice);
    add(`The usual price of a ${item} is ${swMoney(usualPrice)}. It is sold at a ${discountPercent}% discount, and ${GST_PERCENT}% GST is then added to the discounted price. How much is paid?`,
      swMoney(amountPaid),
      `Sale price: ${100 - discountPercent}% of ${swMoney(usualPrice)} = ${swMoney(discountedPrice)}. With GST: ${swMoney(discountedPrice)} × 109% = ${swMoney(amountPaid)}`);
  }

  // ---- 18. A percentage of the remainder: what percentage is left? ------
  let pairUsedInItem18;
  {
    const name = swPick(rng, PUPIL_NAMES);
    const things = swPick(rng, SPENDING_PAIRS);
    const pair = swPick(rng, REMAINDER_PAIRS);
    pairUsedInItem18 = pair;
    const leftPercent = 100 - pair.first - pair.secondOfWhole;
    add(`${name} spent ${pair.first}% of a sum of money on ${things[0]} and ${pair.second}% of the remainder on ${things[1]}. What percentage of the money was left?`,
      percentText(leftPercent),
      `${pair.second}% of the remaining ${100 - pair.first}% = ${pair.secondOfWhole}%. Left: 100% − ${pair.first}% − ${pair.secondOfWhole}% = ${percentText(leftPercent)}`);
  }

  // ---- 19. A percentage of the remainder, with dollars ------------------
  {
    const name = swPick(rng, PUPIL_NAMES);
    const things = swPick(rng, SPENDING_PAIRS);
    let pair = swPick(rng, REMAINDER_PAIRS);
    let guard = 0;
    while (pair === pairUsedInItem18 && guard < 20) { pair = swPick(rng, REMAINDER_PAIRS); guard++; }
    const startAmount = 100 * swInt(rng, 1, 6);
    const leftPercent = 100 - pair.first - pair.secondOfWhole;
    const leftAmount = percentOfWhole(leftPercent, startAmount);
    add(`${name} had ${swMoney(startAmount)}. ${pair.first}% of it was spent on ${things[0]} and ${pair.second}% of the remainder on ${things[1]}. How much money was left?`,
      swMoney(leftAmount),
      `${pair.second}% of ${100 - pair.first}% = ${pair.secondOfWhole}%. Left: ${leftPercent}% of ${swMoney(startAmount)} = ${swMoney(leftAmount)}`);
  }

  // ---- 20. The DIFFERENCE is known: match it to its percentage ----------
  {
    const context = swPick(rng, TWO_COLOUR_CONTEXTS);
    const morePercent = swPick(rng, [55, 60, 65, 70, 75, 80]);
    const differencePercent = morePercent - (100 - morePercent);
    const whole = 20 * swInt(rng, 2, 15);
    const difference = percentOfWhole(differencePercent, whole);
    const moreName = context.plainNames ? context.more : `${context.more} ${context.thing}`;
    const fewerName = context.plainNames ? context.fewer : `${context.fewer} ${context.thing}`;
    add(`${morePercent}% of the ${context.group} are ${context.more} and the rest are ${context.fewer}. There are ${swFmt(difference)} more ${moreName} than ${fewerName}. How many ${context.thing} are there ${context.where}?`,
      `${swFmt(whole)} ${context.thing}`,
      `Difference: ${morePercent}% − ${100 - morePercent}% = ${differencePercent}%. ` + wholeFromPartWorking(differencePercent, difference, whole));
  }

  return items;
}

// ---------------------------------------------------------------------
// The topic
// ---------------------------------------------------------------------
export default {
  id: "p6-03-percentage",
  appTitle: "Percentage: the Whole and Percentage Change",

  notes: {
    big: "The whole is always 100%. If you know what one percentage is worth, find 1% first and you can find 100% or any other percentage. A percentage increase or decrease always compares the change with the ORIGINAL amount.",

    learn: [
      "I can find the whole (100%) when I know a part and its percentage, by finding 1% first.",
      "I can find a percentage increase or decrease by comparing the change with the original amount.",
      "I can find the original price when I know the price after a discount, an increase or 9% GST.",
      "I can solve word problems with a discount and then GST, one percentage change after another, and a percentage of the remainder.",
    ],

    keyIdeas: [
      {
        title: "Find the whole: go through 1%",
        text: "30% of a number is 45. Find the number.\n30% → 45\n1% → 45 ÷ 30 = 1.5\n100% → 1.5 × 100 = 150",
      },
      {
        title: "Percentage change: compare with the ORIGINAL",
        text: "Percentage change = change ÷ original × 100%.\nA club grows from 80 to 92 members. Increase = 92 − 80 = 12.\n12/80 × 100% = 15% increase. Never divide by the new amount.",
      },
      {
        title: "After a change, the new amount is (100 ± change)%",
        text: "A 20% discount means you pay 100% − 20% = 80% of the usual price. 9% GST means you pay 109%.\nA bag costs $48 after a 20% discount: 80% → $48, 1% → $0.60, 100% → $60.",
      },
      {
        title: "Discount first, then GST",
        text: "Each percentage has its own whole. Usual price $80, discount 15%: 85% of $80 = $68.\nGST is 9% of the discounted price: 9% of $68 = $6.12. Amount paid = $68 + $6.12 = $74.12.",
      },
      {
        title: "A percentage of the remainder",
        text: "Spend 40%, then 25% of the REMAINDER. Remainder = 100% − 40% = 60%.\n25% of 60% = 15% of the whole. Left = 60% − 15% = 45% of the whole.",
      },
    ],

    example: {
      question: "Siti spent 40% of her money on a dress and 25% of the remainder on a book. She had $135 left. How much money did Siti have at first?",
      steps: [
        "Let the money Siti had at first be 100%.",
        "Remainder after buying the dress = 100% − 40% = 60%.",
        "Book = 25% of 60% = 25/100 × 60% = 15% of her money.",
        "Money left = 60% − 15% = 45% of her money.",
        "45% → $135, so 1% → $135 ÷ 45 = $3.",
        "100% → $3 × 100 = $300.",
      ],
      answer: "$300",
    },

    vocab: [
      { term: "the whole (100%)", meaning: "The full amount that a percentage is a part of. It is also called the base." },
      { term: "original amount", meaning: "The amount before a change. It is the 100% for a percentage increase or decrease." },
      { term: "percentage increase", meaning: "How much an amount has gone up, as a percentage of the original amount." },
      { term: "percentage decrease", meaning: "How much an amount has gone down, as a percentage of the original amount." },
      { term: "remainder", meaning: "What is left after a part is taken away. \"25% of the remainder\" uses the remainder as its whole." },
      { term: "GST", meaning: "Goods and Services Tax. In Singapore it is 9% of the price, added on top, so you pay 109%." },
    ],

    watchOut: [
      "Dividing by the new amount. From 80 to 100 the increase is 20/80 × 100% = 25%, not 20/100 × 100% = 20%. The original amount is the 100%.",
      "Adding the discount back onto the sale price. $48 after a 20% discount is 80% of the usual price, so the usual price is $48 ÷ 80 × 100 = $60, not $48 + 20% of $48.",
      "Adding percentages that have different wholes. 40% and then 25% of the remainder is 40% + 15% = 55% of the whole, not 65%.",
    ],
  },

  drill: {
    title: "Quick drill: the whole, percentage change and the original price",
    instructions: "Write % or $ in your answer where it is needed. Remember: the whole is 100%, and a change is compared with the original amount. No calculator.",
    make: makePercentageDrill,
  },

  problemSums: [
    {
      id: "sw27_p6_03_q1",
      title: "Muffins left over",
      marks: 2,
      los: ["P6.PCT.1.1"],
      text: "Mrs Tan baked some muffins for a school fair. She sold 65% of the muffins and had 84 muffins left. How many muffins did Mrs Tan bake?",
      expected: "240 muffins",
      working: [
        "Let the number of muffins Mrs Tan baked be 100%.",
        "Percentage of muffins left = 100% − 65% = 35%",
        "35% → 84",
        "1% → 84 ÷ 35 = 2.4",
        "100% → 2.4 × 100 = 240",
        "Mrs Tan baked 240 muffins.",
      ],
    },
    {
      id: "sw27_p6_03_q2",
      title: "Chess club members",
      marks: 3,
      los: ["P6.PCT.1.2"],
      text: "Last year a chess club had 80 members. This year the club has 92 members.\n(a) Find the percentage increase in the number of members from last year to this year.\n(b) Next year, the number of members is expected to be 25% fewer than this year. How many members is the club expected to have next year?",
      expected: "(a) 15% (b) 69 members",
      working: [
        "(a) Increase in the number of members = 92 − 80 = 12",
        "Compare the increase with the ORIGINAL number, 80.",
        "Percentage increase = 12/80 × 100% = 15%",
        "(b) The original number is now 92, so 92 members is 100%.",
        "Expected number next year = 100% − 25% = 75% of 92",
        "75/100 × 92 = 69",
        "The club is expected to have 69 members next year.",
      ],
    },
    {
      id: "sw27_p6_03_q3",
      title: "Shoes, then a bag",
      marks: 4,
      los: ["P6.PCT.1.1", "P6.PCT.1.3"],
      text: "Jun Wei spent 30% of his savings on a pair of shoes and 40% of the remainder on a bag. He then had $126 left.\n(a) What percentage of his savings did Jun Wei spend on the bag?\n(b) How much were Jun Wei's savings at first?",
      expected: "(a) 28% (b) $300",
      working: [
        "Let Jun Wei's savings at first be 100%.",
        "(a) Remainder after buying the shoes = 100% − 30% = 70%",
        "Bag = 40% of 70% = 40/100 × 70% = 28% of his savings",
        "(b) Percentage of his savings left = 70% − 28% = 42%",
        "42% → $126",
        "1% → $126 ÷ 42 = $3",
        "100% → $3 × 100 = $300",
        "Check: shoes $90, remainder $210, bag 40% of $210 = $84, left $210 − $84 = $126.",
      ],
    },
    {
      id: "sw27_p6_03_q4",
      title: "A tablet on sale",
      marks: 5,
      los: ["P6.PCT.1.1", "P6.PCT.1.2", "P6.PCT.1.3"],
      text: "During a sale, a shop sold a tablet at a discount of 15% off its usual price. Mr Lim bought the tablet during the sale. He paid 9% GST on the discounted price, and paid $370.60 altogether.\n(a) What was the discounted price of the tablet before GST?\n(b) What was the usual price of the tablet before GST?\n(c) After the sale, the shop raised the price of the tablet from the discounted price to $391 before GST. Find the percentage increase in the price.",
      expected: "(a) $340 (b) $400 (c) 15%",
      working: [
        "(a) The discounted price is 100%. With 9% GST, Mr Lim paid 100% + 9% = 109% of the discounted price.",
        "109% → $370.60",
        "1% → $370.60 ÷ 109 = $3.40",
        "100% → $3.40 × 100 = $340",
        "The discounted price before GST was $340.",
        "(b) The usual price is 100%. After a 15% discount, the discounted price is 100% − 15% = 85% of the usual price.",
        "85% → $340",
        "1% → $340 ÷ 85 = $4",
        "100% → $4 × 100 = $400",
        "The usual price before GST was $400.",
        "(c) Increase in price = $391 − $340 = $51",
        "Compare the increase with the ORIGINAL price, $340.",
        "Percentage increase = 51/340 × 100% = 15%",
        "(A 15% increase on $340 does not bring the price back to $400, because 15% of $340 is smaller than 15% of $400.)",
      ],
    },
  ],
};
