// =====================================================================
// P5 · Topic 10 · Percentage  (Term 3 · Weeks 3–5)
//
// MOE Primary Mathematics Syllabus (2021), Primary 5, Percentage:
//   P5.PCT.1.1  expressing a part of a whole as a percentage
//   P5.PCT.1.2  use of %
//   P5.PCT.1.3  finding a percentage part of a whole
//   P5.PCT.1.4  finding discount, GST and annual interest
//   P5.PCT.1.5  solving up to 2-step word problems involving percentage
//
// Not in Primary 5 (it is Primary 6): finding the whole given a part and
// its percentage, and percentage increase / decrease. Nothing here asks
// for them.
//
// GST in Singapore is 9% (since 1 January 2024).
//
// The worksheet's QR opens concept-apps/p5/10-percentage.html.
// =====================================================================
import { swRng, swInt, swPick, swGcd, swDec, swMoney, swFrac } from "../../syllabus-kit.js";

const GST_PERCENT = 9;

// A percentage of a whole-number quantity, free of floating-point dust.
function percentOf(percent, quantity) {
  return Math.round(percent * quantity * 100) / 10000;
}

// Pick from a list, but never the value already used by an earlier item,
// so two items of the same kind are never the same question.
function pickDifferent(rng, list, used) {
  let choice = swPick(rng, list);
  let guard = 0;
  while (used.includes(choice) && guard < 50) { choice = swPick(rng, list); guard++; }
  used.push(choice);
  return choice;
}

// A fraction n/d in simplest form whose denominator comes from the list.
function properFraction(rng, denominators) {
  const den = swPick(rng, denominators);
  let num = 1;
  if (den > 2) {
    do { num = swInt(rng, 1, den - 1); } while (swGcd(num, den) !== 1);
  }
  return { num, den };
}

function makeDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const add = (q, a, w) => items.push({ q, a, w });

  // ---- 1. Use of %: the whole is 100% -------------------------------
  {
    const part = 5 * swInt(rng, 3, 17);
    const story = swPick(rng, [
      [`${part}% of the pupils in a class are boys. What percentage are girls?`, 100 - part],
      [`${part}% of a wall is painted. What percentage is not painted?`, 100 - part],
      [`Ali has read ${part}% of a book. What percentage has he not read?`, 100 - part],
    ]);
    add(story[0], `${story[1]}%`,
      `The whole is 100%: 100% − ${part}% = ${story[1]}%`);
  }

  // ---- 2–3. A fraction as a percentage ------------------------------
  {
    const easy = properFraction(rng, [2, 4, 5, 10]);
    add(`Express ${easy.num}/${easy.den} as a percentage.`, `${easy.num * 100 / easy.den}%`,
      `Make the denominator 100: ${easy.num}/${easy.den} = ${easy.num * 100 / easy.den}/100 = ${easy.num * 100 / easy.den}%`);
    const harder = properFraction(rng, [20, 25, 50]);
    add(`Express ${harder.num}/${harder.den} as a percentage.`, `${harder.num * 100 / harder.den}%`,
      `Make the denominator 100: ${harder.num}/${harder.den} = ${harder.num * 100 / harder.den}/100 = ${harder.num * 100 / harder.den}%`);
  }

  // ---- 4. A decimal as a percentage ---------------------------------
  const usedHundredths = [];
  {
    const hundredths = pickDifferent(rng, [3, 6, 8, 9, 12, 15, 27, 34, 40, 48, 56, 60, 72, 85, 90], usedHundredths);
    add(`Write ${swDec(hundredths / 100)} as a percentage.`, `${hundredths}%`,
      `${swDec(hundredths / 100)} = ${hundredths}/100 = ${hundredths}%`);
  }

  // ---- 5–6. A percentage as a decimal -------------------------------
  {
    const twoDigit = pickDifferent(rng, [13, 18, 24, 35, 45, 52, 64, 75, 81, 96], usedHundredths);
    add(`Write ${twoDigit}% as a decimal.`, swDec(twoDigit / 100),
      `${twoDigit}% = ${twoDigit}/100 = ${swDec(twoDigit / 100)}`);
    const oneDigit = pickDifferent(rng, [1, 2, 4, 5, 7], usedHundredths);
    add(`Write ${oneDigit}% as a decimal.`, swDec(oneDigit / 100),
      `${oneDigit}% = ${oneDigit}/100 = ${swDec(oneDigit / 100)}`);
  }

  // ---- 7–8. A percentage as a fraction in simplest form -------------
  {
    const usedPercents = [];
    const first = pickDifferent(rng, [10, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90], usedPercents);
    add(`Write ${first}% as a fraction in its simplest form.`, swFrac(first, 100),
      `${first}% = ${first}/100; divide both by the HCF ${swGcd(first, 100)}: ${first}/100 = ${swFrac(first, 100)}`);
    const second = pickDifferent(rng, [4, 5, 8, 12, 15, 16, 24, 35, 36, 45, 48, 55, 64, 65, 85, 95], usedPercents);
    add(`Write ${second}% as a fraction in its simplest form.`, swFrac(second, 100),
      `${second}% = ${second}/100; divide both by the HCF ${swGcd(second, 100)}: ${second}/100 = ${swFrac(second, 100)}`);
  }

  // ---- 9–10. A part of a whole as a percentage ----------------------
  {
    const small = swPick(rng, [{ whole: 20, step: 5 }, { whole: 25, step: 4 }, { whole: 40, step: 5 }, { whole: 50, step: 2 }]);
    const smallPercent = small.step * swInt(rng, Math.ceil(10 / small.step), Math.floor(90 / small.step));
    add(`Express ${small.whole * smallPercent / 100} out of ${small.whole} as a percentage.`, `${smallPercent}%`,
      `${small.whole * smallPercent / 100}/${small.whole} × 100% = ${smallPercent}%`);
    const bigWhole = swPick(rng, [200, 300, 400, 500]);
    const bigPercent = swInt(rng, 11, 89);
    add(`Express ${bigWhole * bigPercent / 100} out of ${bigWhole} as a percentage.`, `${bigPercent}%`,
      `${bigWhole * bigPercent / 100}/${bigWhole} × 100% = ${bigPercent}%`);
  }

  // ---- 11–13. A percentage of a quantity ----------------------------
  {
    const benchmark = swPick(rng, [10, 20, 25, 50, 75]);
    const benchmarkWhole = swPick(rng, [40, 60, 80, 120, 160, 240, 360]);
    add(`Find ${benchmark}% of ${benchmarkWhole} kg.`, `${swDec(percentOf(benchmark, benchmarkWhole))} kg`,
      `${benchmark}/100 × ${benchmarkWhole} kg = ${swDec(percentOf(benchmark, benchmarkWhole))} kg`);

    const moneyPercent = swPick(rng, [15, 30, 35, 40, 45, 60, 65, 70]);
    const moneyWhole = swPick(rng, [80, 120, 200, 300, 400, 600]);
    add(`Find ${moneyPercent}% of ${swMoney(moneyWhole)}.`, swMoney(percentOf(moneyPercent, moneyWhole)),
      `${moneyPercent}/100 × ${swMoney(moneyWhole)} = ${swMoney(percentOf(moneyPercent, moneyWhole))}`);

    const lengthPercent = swPick(rng, [5, 55, 85, 95, 12, 36, 48]);
    const lengthWhole = swPick(rng, [200, 300, 500, 700, 900]);
    const unit = swPick(rng, ["m", "ml", "cm", "g"]);
    add(`Find ${lengthPercent}% of ${lengthWhole} ${unit}.`, `${swDec(percentOf(lengthPercent, lengthWhole))} ${unit}`,
      `${lengthPercent}/100 × ${lengthWhole} ${unit} = ${swDec(percentOf(lengthPercent, lengthWhole))} ${unit}`);
  }

  // ---- 14–15. Discount ----------------------------------------------
  {
    const usualA = swPick(rng, [40, 60, 80, 150, 200, 250]);
    const discountA = swPick(rng, [10, 20, 30, 40]);
    const thingA = swPick(rng, ["bag", "lamp", "toy car", "jacket"]);
    add(`The usual price of a ${thingA} is ${swMoney(usualA)}. It is sold at a ${discountA}% discount. How much is the discount?`, swMoney(percentOf(discountA, usualA)),
      `Discount = ${discountA}/100 × ${swMoney(usualA)} = ${swMoney(percentOf(discountA, usualA))}`);

    const usualB = swPick(rng, [120, 160, 240, 360, 480]);
    const discountB = swPick(rng, [15, 25, 35, 45]);
    const thingB = swPick(rng, ["chair", "printer", "suitcase", "rice cooker"]);
    add(`The usual price of a ${thingB} is ${swMoney(usualB)}. It is sold at a ${discountB}% discount. Find the sale price.`, swMoney(usualB - percentOf(discountB, usualB)),
      `Discount: ${discountB}/100 × ${swMoney(usualB)} = ${swMoney(percentOf(discountB, usualB))}; ${swMoney(usualB)} − ${swMoney(percentOf(discountB, usualB))} = ${swMoney(usualB - percentOf(discountB, usualB))}`);
  }

  // ---- 16–17. GST (9%) ----------------------------------------------
  {
    const priceA = swPick(rng, [20, 50, 100, 200, 300]);
    add(`A meal costs ${swMoney(priceA)} before GST. Find the ${GST_PERCENT}% GST.`, swMoney(percentOf(GST_PERCENT, priceA)),
      `GST = ${GST_PERCENT}/100 × ${swMoney(priceA)} = ${swMoney(percentOf(GST_PERCENT, priceA))}`);

    const priceB = swPick(rng, [30, 40, 60, 80, 150, 400]);
    const thing = swPick(rng, ["fan", "kettle", "watch", "bag"]);
    add(`A ${thing} costs ${swMoney(priceB)} before GST. Find its price with ${GST_PERCENT}% GST.`, swMoney(priceB + percentOf(GST_PERCENT, priceB)),
      `GST: ${GST_PERCENT}/100 × ${swMoney(priceB)} = ${swMoney(percentOf(GST_PERCENT, priceB))}; ${swMoney(priceB)} + ${swMoney(percentOf(GST_PERCENT, priceB))} = ${swMoney(priceB + percentOf(GST_PERCENT, priceB))}`);
  }

  // ---- 18–19. Annual interest (1 year) ------------------------------
  {
    const depositA = swPick(rng, [500, 800, 1000, 2000, 4000]);
    const rateA = swPick(rng, [2, 3, 4, 5]);
    add(`${swMoney(depositA)} is put in a bank that pays ${rateA}% interest per year. Find the interest for 1 year.`, swMoney(percentOf(rateA, depositA)),
      `Interest = ${rateA}/100 × ${swMoney(depositA)} = ${swMoney(percentOf(rateA, depositA))}`);

    const depositB = swPick(rng, [600, 1500, 2500, 3000, 6000]);
    const rateB = swPick(rng, [1, 2, 3, 4]);
    add(`${swMoney(depositB)} is put in a bank that pays ${rateB}% interest per year. How much is in the bank after 1 year?`, swMoney(depositB + percentOf(rateB, depositB)),
      `Interest: ${rateB}/100 × ${swMoney(depositB)} = ${swMoney(percentOf(rateB, depositB))}; ${swMoney(depositB)} + ${swMoney(percentOf(rateB, depositB))} = ${swMoney(depositB + percentOf(rateB, depositB))}`);
  }

  // ---- 20. Two steps: the rest of the whole -------------------------
  {
    const total = swPick(rng, [40, 60, 80, 120, 200]);
    const girlsPercent = 5 * swInt(rng, 5, 15);
    add(`There are ${total} pupils. ${girlsPercent}% are girls. How many boys are there?`, `${percentOf(100 - girlsPercent, total)} boys`,
      `Boys are 100% − ${girlsPercent}% = ${100 - girlsPercent}%; ${100 - girlsPercent}/100 × ${total} = ${percentOf(100 - girlsPercent, total)}`);
  }

  return items;
}

export default {
  id: "p5-10-percentage",
  appTitle: "Percentage",

  notes: {
    big: "Per cent means “out of 100”. A percentage tells you how big a part is when the whole is taken as 100%, so you can use it to compare parts and to work out discount, GST and bank interest.",
    learn: [
      "I can express a part of a whole as a percentage.",
      "I can write a percentage as a fraction or a decimal, and change them back.",
      "I can find a percentage of a quantity.",
      "I can find discount, GST (9%) and the interest for 1 year.",
      "I can solve percentage word problems in up to two steps.",
    ],
    keyIdeas: [
      {
        title: "Per cent means out of 100",
        text: "35% = 35/100 = 0.35\nThe whole is always 100%. If 35% of a class are boys, then 100% − 35% = 65% are girls.",
      },
      {
        title: "A part of a whole as a percentage",
        text: "Write the part as a fraction of the whole, then multiply by 100%.\n18 out of 40 = 18/40 × 100% = 45%\nOr make the denominator 100: 3/5 = 60/100 = 60%",
      },
      {
        title: "A percentage of a quantity",
        text: "30% of $80 = 30/100 × $80 = $24\nOr find 1% first: 100% → $80, 1% → $0.80, 30% → 30 × $0.80 = $24",
      },
      {
        title: "Discount is taken off",
        text: "Discount = discount % × usual price\nSale price = usual price − discount\nA 20% discount means you pay 80% of the usual price.",
      },
      {
        title: "GST and interest are added on",
        text: "GST = 9% × price. Price with GST = price + GST.\nInterest for 1 year = interest rate × money deposited. Money after 1 year = money deposited + interest.",
      },
    ],
    example: {
      question: "The usual price of a pair of shoes is $80. Ali buys it at a 25% discount. GST of 9% is then added to the sale price. How much does Ali pay?",
      steps: [
        "Discount = 25% × $80 = 25/100 × $80 = $20",
        "Sale price = $80 − $20 = $60",
        "GST = 9% × $60 = 9/100 × $60 = $5.40",
        "Amount paid = $60 + $5.40 = $65.40",
      ],
      answer: "Ali pays $65.40.",
    },
    vocab: [
      { term: "per cent (%)", meaning: "out of 100; 35% means 35 out of 100" },
      { term: "usual price", meaning: "the price before any discount; it is the whole, 100%" },
      { term: "discount", meaning: "the amount taken off the usual price" },
      { term: "sale price", meaning: "what you pay after the discount: usual price − discount" },
      { term: "GST", meaning: "Goods and Services Tax; in Singapore it is 9% of the price, added on" },
      { term: "interest", meaning: "extra money a bank pays on your savings; the interest rate is a percentage per year (per annum)" },
    ],
    watchOut: [
      "“12 out of 40” is not 12%. The whole is 40, not 100: 12/40 × 100% = 30%.",
      "5% is 0.05, not 0.5. Dividing by 100 moves each digit 2 places.",
      "Read what is asked: the discount or the sale price? The GST or the price with GST? When there is a discount, GST is 9% of the sale price.",
    ],
  },

  drill: {
    title: "Quick drill: fractions, decimals, percentages and money",
    instructions: "Work mentally where you can. Give fractions in their simplest form and write money with the $ sign. GST is 9%.",
    make: makeDrill,
  },

  problemSums: [
    {
      id: "sw27_p5_10_q1",
      title: "Walking to school",
      marks: 2,
      los: ["P5.PCT.1.1", "P5.PCT.1.2"],
      text: "There are 40 pupils in a class. 14 of them walk to school.\n(a) What percentage of the pupils walk to school?\n(b) What percentage of the pupils do not walk to school?",
      expected: "(a) 35% (b) 65%",
      working: [
        "(a) Fraction of the pupils who walk to school = 14/40",
        "14/40 × 100% = 35%",
        "(b) The whole class is 100%.",
        "100% − 35% = 65%",
      ],
    },
    {
      id: "sw27_p5_10_q2",
      title: "Interest on savings",
      marks: 3,
      los: ["P5.PCT.1.3", "P5.PCT.1.4"],
      text: "Mr Lim put $4500 in a savings account. The bank pays 3% interest per year.\n(a) How much interest does he earn in 1 year?\n(b) How much money does he have in the account at the end of 1 year?",
      expected: "(a) $135 (b) $4635",
      working: [
        "(a) Interest = 3% × $4500",
        "= 3/100 × $4500",
        "= $135",
        "(b) Money at the end of 1 year = $4500 + $135",
        "= $4635",
      ],
    },
    {
      id: "sw27_p5_10_q3",
      title: "Buns at the bakery",
      marks: 4,
      los: ["P5.PCT.1.1", "P5.PCT.1.3", "P5.PCT.1.5"],
      text: "A baker made 480 buns. 35% of the buns were chicken buns, 120 were tuna buns and the rest were cheese buns.\n(a) How many chicken buns did the baker make?\n(b) What percentage of the buns were cheese buns?",
      expected: "(a) 168 chicken buns (b) 40%",
      working: [
        "(a) Number of chicken buns = 35% × 480",
        "= 35/100 × 480",
        "= 168",
        "(b) Number of cheese buns = 480 − 168 − 120 = 192",
        "192/480 × 100% = 40%",
      ],
    },
    {
      id: "sw27_p5_10_q4",
      title: "Bicycle on sale",
      marks: 4,
      los: ["P5.PCT.1.3", "P5.PCT.1.4", "P5.PCT.1.5"],
      text: "The usual price of a bicycle is $350. During a sale, it is sold at a discount of 20%.\n(a) What is the sale price of the bicycle?\n(b) GST of 9% is added to the sale price. How much does a customer pay for the bicycle altogether?",
      expected: "(a) $280 (b) $305.20",
      working: [
        "(a) Discount = 20% × $350 = 20/100 × $350 = $70",
        "Sale price = $350 − $70 = $280",
        "(b) GST = 9% × $280 = 9/100 × $280 = $25.20",
        "Amount paid = $280 + $25.20 = $305.20",
      ],
    },
  ],
};
