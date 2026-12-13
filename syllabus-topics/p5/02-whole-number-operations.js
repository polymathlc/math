// =====================================================================
// P5 · Topic 02 · Four Operations of Whole Numbers  (Term 1, Weeks 2–5)
//
// MOE Primary Mathematics Syllabus (2021) objectives taught here:
//   P5.WN.2.1  multiplying and dividing by 10, 100, 1000 and their
//              multiples without calculator
//   P5.WN.2.2  order of operations without calculator
//   P5.WN.2.3  use of brackets without calculator
//   P5.WN.2.4  solving word problems involving the 4 operations
//
// The worksheet content for the 🗺️ Syllabus Worksheets page: the notes
// page (with the QR to concept-apps/p5/02-whole-number-operations.html),
// a 20-item drill that is rebuilt identically from its seed, and four
// built-in problem sums. Plain-text notation only (see syllabus-kit.js).
// =====================================================================
import { swRng, swInt, swPick, swFmt, swMoney } from "../../syllabus-kit.js";

// A whole number in [lowest, highest] that does not end in 0, so that the
// zeros in a "× 100" or "÷ 100" item all come from the 10, 100 or 1000.
function wholeNumberNotEndingInZero(rng, lowest, highest) {
  let value = swInt(rng, lowest, highest);
  while (value % 10 === 0) value = swInt(rng, lowest, highest);
  return value;
}

// Three (or four) different whole numbers, so an expression never repeats a number.
function allDifferent(values) {
  return new Set(values).size === values.length;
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
  const sum = (question, answer, working) => ({ q: `${question} =`, a: swFmt(answer), w: working || `${question} = ${swFmt(answer)}` });

  // ---------- P5.WN.2.1 — × and ÷ by 10, 100, 1000 ----------
  // 1. a 2- or 3-digit number × 10
  addItem(() => {
    const number = wholeNumberNotEndingInZero(rng, 12, 999);
    return sum(`${swFmt(number)} × 10`, number * 10, `× 10: each digit moves 1 place to the left, add one 0: ${swFmt(number)} × 10 = ${swFmt(number * 10)}`);
  });
  // 2. a 2- or 3-digit number × 100
  addItem(() => {
    const number = wholeNumberNotEndingInZero(rng, 12, 999);
    return sum(`${swFmt(number)} × 100`, number * 100, `× 100: each digit moves 2 places to the left, add two 0s: ${swFmt(number)} × 100 = ${swFmt(number * 100)}`);
  });
  // 3. a number × 1000
  addItem(() => {
    const number = wholeNumberNotEndingInZero(rng, 6, 480);
    return sum(`${swFmt(number)} × 1000`, number * 1000, `× 1000: each digit moves 3 places left, add three 0s: ${swFmt(number)} × 1000 = ${swFmt(number * 1000)}`);
  });
  // 4. ÷ 10 or ÷ 100 (the answer may itself end in a zero)
  addItem(() => {
    const divisor = swPick(rng, [10, 100]);
    const answer = wholeNumberNotEndingInZero(rng, 12, 999) * swPick(rng, [1, 1, 10]);
    return sum(`${swFmt(answer * divisor)} ÷ ${divisor}`, answer, `÷ ${divisor}: each digit moves ${divisor === 10 ? "1 place" : "2 places"} to the right: ${swFmt(answer * divisor)} ÷ ${divisor} = ${swFmt(answer)}`);
  });
  // 5. ÷ 1000
  addItem(() => {
    const answer = wholeNumberNotEndingInZero(rng, 12, 870) * swPick(rng, [1, 1, 10]);
    return sum(`${swFmt(answer * 1000)} ÷ 1000`, answer, `÷ 1000: each digit moves 3 places to the right: ${swFmt(answer * 1000)} ÷ 1000 = ${swFmt(answer)}`);
  });

  // ---------- P5.WN.2.1 — multiples of 10, 100, 1000 ----------
  // 6. 2-digit number × a multiple of 10
  addItem(() => {
    const number = wholeNumberNotEndingInZero(rng, 12, 45);
    const multiple = swInt(rng, 2, 9) * 10;
    return sum(`${number} × ${multiple}`, number * multiple, `${number} × ${multiple / 10} = ${number * multiple / 10}, then × 10: ${number * multiple / 10} × 10 = ${swFmt(number * multiple)}`);
  });
  // 7. a number × a multiple of 100 or 1000
  addItem(() => {
    const number = wholeNumberNotEndingInZero(rng, 7, 32);
    const digit = swInt(rng, 2, 9);
    const place = swPick(rng, [100, 1000]);
    const multiple = digit * place;
    return sum(`${number} × ${swFmt(multiple)}`, number * multiple, `${number} × ${multiple / place} = ${number * multiple / place}, then × ${swFmt(place)}: ${number * multiple / place} × ${swFmt(place)} = ${swFmt(number * multiple)}`);
  });
  // 8. a multiple × a multiple (the basic fact may end in 0 — count the zeros with care)
  addItem(() => {
    const firstDigit = swInt(rng, 2, 9);
    const firstPlace = swPick(rng, [10, 100]);
    const secondDigit = swInt(rng, 2, 9);
    const secondPlace = swPick(rng, [10, 100, 1000]);
    const first = firstDigit * firstPlace;
    const second = secondDigit * secondPlace;
    return sum(`${swFmt(first)} × ${swFmt(second)}`, first * second,
      `${firstDigit} × ${secondDigit} = ${firstDigit * secondDigit}, then × ${swFmt(firstPlace * secondPlace)}: ${firstDigit * secondDigit} × ${swFmt(firstPlace * secondPlace)} = ${swFmt(first * second)}`);
  });
  // 9. ÷ a multiple of 10
  addItem(() => {
    const divisor = swInt(rng, 2, 9) * 10;
    const answer = swInt(rng, 12, 48);
    return sum(`${swFmt(answer * divisor)} ÷ ${divisor}`, answer,
      `÷ 10 first, then ÷ ${divisor / 10}: ${swFmt(answer * divisor)} ÷ 10 = ${swFmt(answer * divisor / 10)}, ${swFmt(answer * divisor / 10)} ÷ ${divisor / 10} = ${answer}`);
  });
  // 10. ÷ a multiple of 100 or 1000
  addItem(() => {
    const divisorDigit = swInt(rng, 2, 9);
    const divisorPlace = swPick(rng, [100, 1000]);
    const divisor = divisorDigit * divisorPlace;
    const answer = swPick(rng, [swInt(rng, 6, 12), swInt(rng, 13, 36), swInt(rng, 2, 9) * 10]);
    return sum(`${swFmt(answer * divisor)} ÷ ${swFmt(divisor)}`, answer,
      `÷ ${swFmt(divisorPlace)} first: ${swFmt(answer * divisor)} ÷ ${swFmt(divisorPlace)} = ${swFmt(answer * divisorDigit)}, then ${swFmt(answer * divisorDigit)} ÷ ${divisorDigit} = ${answer}`);
  });

  // ---------- P5.WN.2.2 — order of operations (no brackets) ----------
  // 11. a + b × c
  addItem(() => {
    let a, b, c;
    do { a = swInt(rng, 12, 60); b = swInt(rng, 3, 9); c = swInt(rng, 4, 9); } while (!allDifferent([a, b, c]));
    return sum(`${a} + ${b} × ${c}`, a + b * c, `× before +: ${b} × ${c} = ${b * c}, then ${a} + ${b * c} = ${a + b * c}`);
  });
  // 12. a − b ÷ c
  addItem(() => {
    let a, b, c, quotient;
    do {
      c = swInt(rng, 3, 9); quotient = swInt(rng, 3, 12); b = c * quotient; a = quotient + swInt(rng, 16, 60);
    } while (!allDifferent([a, b, c]) || a <= b);
    return sum(`${a} − ${b} ÷ ${c}`, a - quotient, `÷ before −: ${b} ÷ ${c} = ${quotient}, then ${a} − ${quotient} = ${a - quotient}`);
  });
  // 13. same-level operations: left to right
  addItem(() => {
    if (swInt(rng, 0, 1) === 0) {
      let a, b, c;
      do { b = swInt(rng, 12, 30); a = b + swInt(rng, 8, 30); c = swInt(rng, 5, 25); } while (!allDifferent([a, b, c]));
      return sum(`${a} − ${b} + ${c}`, a - b + c, `Left to right: ${a} − ${b} = ${a - b}, then ${a - b} + ${c} = ${a - b + c}`);
    }
    let a, b, c, quotient;
    do { b = swInt(rng, 3, 9); quotient = swInt(rng, 3, 9); a = b * quotient; c = swInt(rng, 3, 9); } while (!allDifferent([a, b, c]));
    return sum(`${a} ÷ ${b} × ${c}`, quotient * c, `Left to right: ${a} ÷ ${b} = ${quotient}, then ${quotient} × ${c} = ${quotient * c}`);
  });
  // 14. two × or ÷ parts joined by + or −
  addItem(() => {
    let a, b, c, d, quotient;
    do {
      a = swInt(rng, 4, 9); b = swInt(rng, 6, 12); d = swInt(rng, 3, 9); quotient = swInt(rng, 2, 9); c = d * quotient;
    } while (!allDifferent([a, b, c, d]) || a * b <= quotient);
    return swInt(rng, 0, 1) === 0
      ? sum(`${a} × ${b} − ${c} ÷ ${d}`, a * b - quotient, `${a} × ${b} = ${a * b} and ${c} ÷ ${d} = ${quotient}, then ${a * b} − ${quotient} = ${a * b - quotient}`)
      : sum(`${a} × ${b} + ${c} ÷ ${d}`, a * b + quotient, `${a} × ${b} = ${a * b} and ${c} ÷ ${d} = ${quotient}, then ${a * b} + ${quotient} = ${a * b + quotient}`);
  });

  // ---------- P5.WN.2.3 — brackets ----------
  // 15. (a + b) × c  or  (a − b) × c
  addItem(() => {
    let a, b, c;
    do { a = swInt(rng, 16, 40); b = swInt(rng, 5, 14); c = swInt(rng, 3, 9); } while (!allDifferent([a, b, c]));
    return swInt(rng, 0, 1) === 0
      ? sum(`(${a} + ${b}) × ${c}`, (a + b) * c, `Brackets first: ${a} + ${b} = ${a + b}, then ${a + b} × ${c} = ${(a + b) * c}`)
      : sum(`(${a} − ${b}) × ${c}`, (a - b) * c, `Brackets first: ${a} − ${b} = ${a - b}, then ${a - b} × ${c} = ${(a - b) * c}`);
  });
  // 16. a ÷ (b − c)  or  a − (b + c)
  addItem(() => {
    if (swInt(rng, 0, 1) === 0) {
      let a, b, c, divisor, quotient;
      do {
        divisor = swInt(rng, 3, 9); quotient = swInt(rng, 4, 12); a = divisor * quotient; c = swInt(rng, 2, 9); b = divisor + c;
      } while (!allDifferent([a, b, c]));
      return sum(`${a} ÷ (${b} − ${c})`, quotient, `Brackets first: ${b} − ${c} = ${divisor}, then ${a} ÷ ${divisor} = ${quotient}`);
    }
    let a, b, c;
    do { b = swInt(rng, 8, 30); c = swInt(rng, 8, 30); a = b + c + swInt(rng, 5, 40); } while (!allDifferent([a, b, c]));
    return sum(`${a} − (${b} + ${c})`, a - (b + c), `Brackets first: ${b} + ${c} = ${b + c}, then ${a} − ${b + c} = ${a - (b + c)}`);
  });
  // 17. a + (b − c) × d
  addItem(() => {
    let a, b, c, d, difference;
    do {
      a = swInt(rng, 10, 50); c = swInt(rng, 3, 12); difference = swInt(rng, 2, 9); b = c + difference; d = swInt(rng, 3, 9);
    } while (!allDifferent([a, b, c, d]));
    return sum(`${a} + (${b} − ${c}) × ${d}`, a + difference * d, `(${b} − ${c}) = ${difference}, ${difference} × ${d} = ${difference * d}, then ${a} + ${difference * d} = ${a + difference * d}`);
  });
  // 18. (a + b) × (c − d)  or  a × (b + c) − d
  addItem(() => {
    if (swInt(rng, 0, 1) === 0) {
      let a, b, c, d, difference;
      do {
        a = swInt(rng, 3, 9); b = swInt(rng, 3, 9); d = swInt(rng, 2, 9); difference = swInt(rng, 2, 9); c = d + difference;
      } while (!allDifferent([a, b, c, d]));
      return sum(`(${a} + ${b}) × (${c} − ${d})`, (a + b) * difference, `Brackets first: ${a} + ${b} = ${a + b} and ${c} − ${d} = ${difference}, then ${a + b} × ${difference} = ${(a + b) * difference}`);
    }
    let a, b, c, d;
    do { a = swInt(rng, 3, 9); b = swInt(rng, 4, 12); c = swInt(rng, 3, 9); d = swInt(rng, 5, 20); } while (!allDifferent([a, b, c, d]));
    return sum(`${a} × (${b} + ${c}) − ${d}`, a * (b + c) - d, `${b} + ${c} = ${b + c}, ${a} × ${b + c} = ${a * (b + c)}, then ${a * (b + c)} − ${d} = ${a * (b + c) - d}`);
  });

  // ---------- P5.WN.2.4 — word problems in one line ----------
  // 19. one step, with multiples of 10, 100, 1000
  addItem(() => {
    const thing = swPick(rng, ["pens", "beads", "clips", "cards", "nails"]);
    if (swInt(rng, 0, 1) === 0) {
      const inEachBox = swInt(rng, 2, 9) * 10;
      const boxes = swInt(rng, 2, 9) * 100;
      return { q: `A box has ${inEachBox} ${thing}. How many ${thing} are in ${boxes} boxes?`, a: `${swFmt(inEachBox * boxes)} ${thing}`, w: `${inEachBox} × ${boxes}: ${inEachBox / 10} × ${boxes / 100} = ${inEachBox * boxes / 1000}, then × 1000 = ${swFmt(inEachBox * boxes)}` };
    }
    const inEachBox = swInt(rng, 2, 9) * 10;
    const boxes = swPick(rng, [swInt(rng, 12, 36), swInt(rng, 2, 9) * 10]);
    return { q: `${swFmt(inEachBox * boxes)} ${thing} are packed equally into boxes of ${inEachBox}. How many boxes are there?`, a: `${boxes} boxes`, w: `${swFmt(inEachBox * boxes)} ÷ ${inEachBox} = ${boxes}` };
  });
  // 20. two steps: multiply first, then subtract (or add)
  addItem(() => {
    const [name, pronoun] = swPick(rng, [["Mei", "She"], ["Ravi", "He"], ["Siti", "She"], ["Jun", "He"], ["Devi", "She"]]);
    const price = swInt(rng, 6, 12);
    const howMany = swInt(rng, 3, 8);
    if (swInt(rng, 0, 1) === 0) {
      const leftOver = swInt(rng, 4, 28);
      const moneyAtFirst = price * howMany + leftOver;
      return { q: `${name} has ${swMoney(moneyAtFirst)}. ${pronoun} buys ${howMany} books at ${swMoney(price)} each. How much is left?`, a: swMoney(leftOver), w: `Books: ${howMany} × ${swMoney(price)} = ${swMoney(price * howMany)}. Left: ${swMoney(moneyAtFirst)} − ${swMoney(price * howMany)} = ${swMoney(leftOver)}` };
    }
    const bagPrice = swInt(rng, 15, 45);
    return { q: `${name} buys ${howMany} books at ${swMoney(price)} each and a bag at ${swMoney(bagPrice)}. How much does ${pronoun.toLowerCase()} spend altogether?`, a: swMoney(price * howMany + bagPrice), w: `Books: ${howMany} × ${swMoney(price)} = ${swMoney(price * howMany)}. Total: ${swMoney(price * howMany)} + ${swMoney(bagPrice)} = ${swMoney(price * howMany + bagPrice)}` };
  });

  return items;
}

export default {
  id: "p5-02-whole-number-operations",
  appTitle: "Four Operations of Whole Numbers",

  notes: {
    big: "When you multiply or divide by 10, 100 or 1000, every digit simply moves to a new place. When a number sentence has more than one operation, there is a fixed order to follow, and brackets tell you what to do first.",
    learn: [
      "I can multiply and divide by 10, 100, 1000 and their multiples (like 40, 300 or 6000) without a calculator.",
      "I can work out a number sentence that has several operations in the correct order.",
      "I can use brackets, and I work out what is inside them first.",
      "I can solve word problems that need more than one step, and check my answer.",
    ],
    keyIdeas: [
      {
        title: "× and ÷ by 10, 100, 1000",
        text: "× 10, × 100, × 1000: each digit moves 1, 2, 3 places to the LEFT. Zeros fill the empty places.\n36 × 100 = 3600\n÷ 10, ÷ 100, ÷ 1000: each digit moves 1, 2, 3 places to the RIGHT.\n52 000 ÷ 100 = 520",
      },
      {
        title: "Multiples: split them",
        text: "300 = 3 × 100, so × 300 is × 3, then × 100.\n24 × 300 = 24 × 3 × 100 = 72 × 100 = 7200\n÷ 300 is ÷ 100, then ÷ 3.\n7200 ÷ 300 = 72 ÷ 3 = 24",
      },
      {
        title: "Order of operations",
        text: "1. Brackets first.\n2. Then × and ÷, from left to right.\n3. Then + and −, from left to right.\n20 − 4 × 3 = 20 − 12 = 8\n(20 − 4) × 3 = 16 × 3 = 48",
      },
      {
        title: "Word problems: 4 steps",
        text: "1. Read and underline the numbers and the question.\n2. Draw a model.\n3. Write a number sentence for each step.\n4. Check: does the answer make sense? Work backwards.",
      },
    ],
    example: {
      question: "Mr Tan bought 30 boxes of markers. Each box had 40 markers. He kept 150 markers and packed the rest equally into 50 bags. How many markers were in each bag?",
      steps: [
        "Total number of markers = 30 × 40 = 3 × 4 × 10 × 10 = 1200",
        "Markers packed into bags = 1200 − 150 = 1050",
        "Markers in each bag = 1050 ÷ 50 = 105 ÷ 5 = 21",
        "In one number sentence: (30 × 40 − 150) ÷ 50 = 21",
        "Check: 21 × 50 = 1050 and 1050 + 150 = 1200 ✓",
      ],
      answer: "21 markers",
    },
    vocab: [
      { term: "product", meaning: "the answer when you multiply (the product of 6 and 4 is 24)" },
      { term: "quotient", meaning: "the answer when you divide (the quotient of 24 ÷ 6 is 4)" },
      { term: "multiple", meaning: "what you get when you multiply a number by 1, 2, 3, … (300 is a multiple of 100)" },
      { term: "order of operations", meaning: "the agreed order: brackets, then × and ÷, then + and −" },
      { term: "remainder", meaning: "what is left over after dividing (50 ÷ 8 = 6 R 2)" },
    ],
    watchOut: [
      "Do not just go from left to right. In 20 − 4 × 3, multiply first: 20 − 12 = 8 (not 48).",
      "Do not lose a zero. 50 × 400: 5 × 4 = 20, then write 3 more zeros → 20 000 (not 2000).",
      "Look at the remainder in a word problem. 130 pupils in buses of 40: 130 ÷ 40 = 3 R 10, so 4 buses are needed.",
    ],
  },

  drill: {
    title: "Quick drill: four operations",
    instructions: "No calculator. Move the digits for × and ÷ by 10, 100, 1000. Remember the order: brackets, then × and ÷, then + and −.",
    make(seed) {
      return makeDrillItems(seed);
    },
  },

  problemSums: [
    {
      id: "sw27_p5_02_q1",
      title: "Pencils in packets",
      marks: 3,
      los: ["P5.WN.2.1", "P5.WN.2.4"],
      text: "A bookshop ordered 60 boxes of pencils. Each box had 400 pencils.\n(a) How many pencils did the bookshop order altogether?\n(b) The bookshop repacked all the pencils equally into packets of 30. How many packets of pencils were there?",
      expected: "(a) 24 000 pencils (b) 800 packets",
      working: [
        "(a) Total number of pencils = 60 × 400",
        "= 6 × 4 × 10 × 100 = 24 × 1000 = 24 000",
        "(b) Number of packets = 24 000 ÷ 30",
        "= 24 000 ÷ 10 ÷ 3 = 2400 ÷ 3 = 800",
        "Check: 800 × 30 = 24 000 ✓",
      ],
    },
    {
      id: "sw27_p5_02_q2",
      title: "Shirts, shoes and change",
      marks: 3,
      los: ["P5.WN.2.2", "P5.WN.2.3", "P5.WN.2.4"],
      text: "Mrs Lim bought 12 shirts at $18 each and 5 pairs of shoes at $64 each. She gave the cashier $600. How much change did she receive?",
      expected: "$64",
      working: [
        "Cost of the shirts = 12 × $18 = $216",
        "Cost of the shoes = 5 × $64 = $320",
        "Total cost = $216 + $320 = $536",
        "Change = $600 − $536 = $64",
        "In one number sentence: 600 − (12 × 18 + 5 × 64) = 600 − 536 = 64",
      ],
    },
    {
      id: "sw27_p5_02_q3",
      title: "Trading cards before and after",
      marks: 4,
      los: ["P5.WN.2.3", "P5.WN.2.4"],
      text: "Ali and Ben had 2460 trading cards altogether. After Ali gave 180 cards to Ben, Ali still had 300 more cards than Ben.\n(a) How many cards did Ben have in the end?\n(b) How many cards did Ali have at first?",
      expected: "(a) 1080 cards (b) 1560 cards",
      working: [
        "The total number of cards stays the same: 2460.",
        "In the end, Ali has 300 more than Ben. Draw Ben as 1 unit and Ali as 1 unit + 300.",
        "(a) 2 units = 2460 − 300 = 2160",
        "1 unit = 2160 ÷ 2 = 1080, so Ben had 1080 cards in the end.",
        "(b) Ali in the end = 1080 + 300 = 1380",
        "Ali at first = 1380 + 180 = 1560",
        "Check: Ben at first = 1080 − 180 = 900, and 1560 + 900 = 2460 ✓",
      ],
    },
    {
      id: "sw27_p5_02_q4",
      title: "Stickers for the class",
      marks: 5,
      los: ["P5.WN.2.1", "P5.WN.2.3", "P5.WN.2.4"],
      text: "Miss Tan has some stickers for her pupils. If she gives each pupil 12 stickers, she will have 50 stickers left over. If she gives each pupil 15 stickers, she will need 70 more stickers.\n(a) How many pupils does Miss Tan have?\n(b) How many stickers does Miss Tan have?\n(c) Miss Tan decides to give each pupil 20 stickers. Stickers are sold in packets of 40. What is the least number of packets she must buy?",
      expected: "(a) 40 pupils (b) 530 stickers (c) 7 packets",
      working: [
        "(a) Giving 15 instead of 12 stickers uses 15 − 12 = 3 more stickers for each pupil.",
        "Extra stickers needed for all the pupils = 50 + 70 = 120",
        "Number of pupils = (50 + 70) ÷ (15 − 12) = 120 ÷ 3 = 40",
        "(b) Number of stickers = 40 × 12 + 50 = 480 + 50 = 530",
        "Check: 40 × 15 − 70 = 600 − 70 = 530 ✓",
        "(c) Stickers needed = 40 × 20 = 800",
        "More stickers needed = 800 − 530 = 270",
        "270 ÷ 40 = 6 R 30. 6 packets are not enough, so she must buy 7 packets.",
      ],
    },
  ],
};
