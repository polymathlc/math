// =====================================================================
// P4 · Topic 03 · Four Operations of Whole Numbers  (Term 1, Weeks 6–8)
//
// MOE Primary Mathematics Syllabus (2021) objectives taught here:
//   P4.WN.3.1  multiplication algorithm
//              (up to 4 digits by 1 digit, up to 3 digits by 2 digits)
//   P4.WN.3.2  division algorithm (up to 4 digits by 1 digit)
//   P4.WN.3.3  solving up to 3-step word problems involving the 4 operations
//
// The worksheet content for the 🗺️ Syllabus Worksheets page: the notes
// page (with the QR to concept-apps/p4/03-whole-number-operations.html),
// a 20-item drill that is rebuilt identically from its seed, and four
// built-in problem sums. Plain-text notation only (see syllabus-kit.js).
//
// P4 in Term 1 has not met decimals yet, so every amount of money here is
// a whole number of dollars, and nothing needs the P5 order-of-operations
// rules: every word problem is worked one number sentence at a time.
// =====================================================================
import { swRng, swInt, swPick, swFmt, swMoney } from "../../syllabus-kit.js";

// A whole number in [lowest, highest] whose last digit is not 0, so a
// multiplication or division always has some carrying or regrouping to do.
function numberNotEndingInZero(rng, lowest, highest) {
  let value = swInt(rng, lowest, highest);
  while (value % 10 === 0) value = swInt(rng, lowest, highest);
  return value;
}

// "721 R 3" when there is a remainder, "721" when there is none.
function quotientText(dividend, divisor) {
  const quotient = Math.floor(dividend / divisor);
  const remainder = dividend % divisor;
  return remainder ? `${swFmt(quotient)} R ${remainder}` : swFmt(quotient);
}

const PEOPLE = [
  ["Mei", "She"], ["Ravi", "He"], ["Siti", "She"], ["Jun Hao", "He"], ["Devi", "She"],
  ["Ahmad", "He"], ["Hui Min", "She"], ["Kumar", "He"], ["Aisha", "She"], ["Wei Ming", "He"],
];

// One line of working for a × b: split the number by place, or the 2-digit multiplier into tens and ones.
function multiplyWorking(number, multiplier) {
  if (multiplier < 10) {
    const place = number >= 100 ? 100 : 10;
    const big = number - number % place, rest = number % place;
    if (!rest) return `${swFmt(number)} × ${multiplier} = ${swFmt(number * multiplier)}`;
    return `${swFmt(number)} × ${multiplier} = ${swFmt(big)} × ${multiplier} + ${rest} × ${multiplier} = ${swFmt(big * multiplier)} + ${swFmt(rest * multiplier)} = ${swFmt(number * multiplier)}`;
  }
  if (multiplier % 10 === 0) {
    return `${swFmt(number)} × ${multiplier} = ${swFmt(number)} × ${multiplier / 10} × 10 = ${swFmt(number * multiplier / 10)} × 10 = ${swFmt(number * multiplier)}`;
  }
  const tens = multiplier - multiplier % 10, ones = multiplier % 10;
  return `${swFmt(number)} × ${tens} + ${swFmt(number)} × ${ones} = ${swFmt(number * tens)} + ${swFmt(number * ones)} = ${swFmt(number * multiplier)}`;
}

// One line of working for a ÷ d: split the number into two easy parts.
function divideWorking(dividend, divisor) {
  const quotient = Math.floor(dividend / divisor);
  const place = 10 ** (String(quotient).length - 1);
  const big = quotient - quotient % place;
  const first = big * divisor, rest = dividend - first;
  const restText = rest < divisor ? `${rest} left over` : `${swFmt(rest)} ÷ ${divisor} = ${quotientText(rest, divisor)}`;
  return `${swFmt(dividend)} = ${swFmt(first)} + ${swFmt(rest)}: ${swFmt(first)} ÷ ${divisor} = ${swFmt(big)}, ${restText}. Answer = ${quotientText(dividend, divisor)}`;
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
  const sum = (question, answer, working) => ({ q: `${question} =`, a: typeof answer === "number" ? swFmt(answer) : answer, w: working });

  // ---------- P4.WN.3.1 — multiplication by a 1-digit number ----------
  // 1. 3-digit × 1-digit
  addItem(() => {
    const number = numberNotEndingInZero(rng, 112, 489);
    const multiplier = swInt(rng, 3, 6);
    return sum(`${number} × ${multiplier}`, number * multiplier, multiplyWorking(number, multiplier));
  });
  // 2. 4-digit × 1-digit (smaller multiplier)
  addItem(() => {
    const number = numberNotEndingInZero(rng, 1023, 2468);
    const multiplier = swInt(rng, 3, 4);
    return sum(`${swFmt(number)} × ${multiplier}`, number * multiplier, multiplyWorking(number, multiplier));
  });
  // 3. 4-digit × 1-digit with a zero inside the number (carry into a 0)
  addItem(() => {
    const thousands = swInt(rng, 1, 4), tens = swInt(rng, 1, 9), ones = swInt(rng, 2, 9);
    const number = thousands * 1000 + tens * 10 + ones;          // e.g. 2047
    const multiplier = swInt(rng, 5, 9);
    return sum(`${swFmt(number)} × ${multiplier}`, number * multiplier, multiplyWorking(number, multiplier));
  });
  // 4. 4-digit × 1-digit (bigger multiplier, answer past 10 000)
  addItem(() => {
    const number = numberNotEndingInZero(rng, 1256, 3897);
    const multiplier = swInt(rng, 6, 9);
    return sum(`${swFmt(number)} × ${multiplier}`, number * multiplier, multiplyWorking(number, multiplier));
  });

  // ---------- P4.WN.3.1 — multiplication by a 2-digit number ----------
  // 5. 3-digit × a multiple of 10 (the placeholder zero)
  addItem(() => {
    const number = numberNotEndingInZero(rng, 114, 389);
    const multiplier = swInt(rng, 2, 8) * 10;
    return sum(`${number} × ${multiplier}`, number * multiplier, multiplyWorking(number, multiplier));
  });
  // 6. 2-digit × 2-digit
  addItem(() => {
    const first = numberNotEndingInZero(rng, 23, 89);
    const second = numberNotEndingInZero(rng, 13, 49);
    return sum(`${first} × ${second}`, first * second, multiplyWorking(first, second));
  });
  // 7. 3-digit × 2-digit
  addItem(() => {
    const first = numberNotEndingInZero(rng, 124, 468);
    const second = numberNotEndingInZero(rng, 12, 29);
    return sum(`${first} × ${second}`, first * second, multiplyWorking(first, second));
  });
  // 8. 3-digit × 2-digit (bigger)
  addItem(() => {
    const first = numberNotEndingInZero(rng, 236, 798);
    const second = numberNotEndingInZero(rng, 31, 89);
    return sum(`${first} × ${second}`, first * second, multiplyWorking(first, second));
  });

  // ---------- P4.WN.3.2 — division by a 1-digit number ----------
  // 9. 3-digit ÷ 1-digit, exact
  addItem(() => {
    const divisor = swInt(rng, 3, 7);
    const quotient = numberNotEndingInZero(rng, 34, 189);
    return sum(`${divisor * quotient} ÷ ${divisor}`, quotient, divideWorking(divisor * quotient, divisor));
  });
  // 10. 4-digit ÷ 1-digit, exact (the first digit is smaller than the divisor)
  addItem(() => {
    const divisor = swInt(rng, 4, 9);
    let quotient = numberNotEndingInZero(rng, 213, 998);
    while (divisor * quotient < 1000) quotient = numberNotEndingInZero(rng, 213, 998);
    return sum(`${swFmt(divisor * quotient)} ÷ ${divisor}`, quotient, divideWorking(divisor * quotient, divisor));
  });
  // 11. 4-digit ÷ 1-digit, exact, a 4-digit answer
  addItem(() => {
    const divisor = swInt(rng, 2, 4);
    const quotient = numberNotEndingInZero(rng, 1024, 2488);
    return sum(`${swFmt(divisor * quotient)} ÷ ${divisor}`, quotient, divideWorking(divisor * quotient, divisor));
  });
  // 12. 3-digit ÷ 1-digit with a remainder
  addItem(() => {
    const divisor = swInt(rng, 3, 8);
    const quotient = swInt(rng, 41, 124);
    const remainder = swInt(rng, 1, divisor - 1);
    const dividend = divisor * quotient + remainder;
    return sum(`${dividend} ÷ ${divisor}`, quotientText(dividend, divisor), divideWorking(dividend, divisor));
  });
  // 13. 4-digit ÷ 1-digit with a remainder
  addItem(() => {
    const divisor = swInt(rng, 4, 9);
    let quotient = swInt(rng, 236, 1099);
    while (divisor * quotient < 1000) quotient = swInt(rng, 236, 1099);
    const remainder = swInt(rng, 1, divisor - 1);   // 9 × 1099 + 8 = 9899: still 4 digits
    const dividend = divisor * quotient + remainder;
    return sum(`${swFmt(dividend)} ÷ ${divisor}`, quotientText(dividend, divisor), divideWorking(dividend, divisor));
  });
  // 14. a zero in the quotient
  addItem(() => {
    const divisor = swInt(rng, 3, 7);
    const hundreds = swInt(rng, 1, 3), ones = swInt(rng, 1, 9);
    const quotient = hundreds * 100 + ones;                          // e.g. 207
    const remainder = swInt(rng, 0, 1) ? swInt(rng, 1, divisor - 1) : 0;
    const dividend = divisor * quotient + remainder;
    return sum(`${swFmt(dividend)} ÷ ${divisor}`, quotientText(dividend, divisor), divideWorking(dividend, divisor));
  });

  // ---------- missing numbers (× and ÷ undo each other) ----------
  // 15. ? ÷ d = q  (multiply to undo)   or   ? × d = product  (divide to undo)
  addItem(() => {
    const divisor = swInt(rng, 3, 9);
    const quotient = numberNotEndingInZero(rng, 126, 987);
    if (swInt(rng, 0, 1) === 0) return { q: `Find the missing number: ? ÷ ${divisor} = ${quotient}`, a: swFmt(divisor * quotient),
      w: `Multiply to undo ÷: ${quotient} × ${divisor} = ${swFmt(divisor * quotient)}` };
    return { q: `Find the missing number: ? × ${divisor} = ${swFmt(divisor * quotient)}`, a: swFmt(quotient),
      w: `Divide to undo ×: ${swFmt(divisor * quotient)} ÷ ${divisor} = ${swFmt(quotient)}` };
  });

  // ---------- P4.WN.3.3 — word problems in one line ----------
  // 16. one step: multiply
  addItem(() => {
    const [thing, container, containers] = swPick(rng, [["pencils", "box", "boxes"], ["marbles", "bag", "bags"], ["stamps", "album", "albums"], ["eggs", "tray", "trays"], ["buttons", "packet", "packets"]]);
    const each = swInt(rng, 12, 48);
    const count = swInt(rng, 104, 368);
    return { q: `There are ${each} ${thing} in each ${container}. How many ${thing} are there in ${count} ${containers}?`, a: `${swFmt(each * count)} ${thing}`,
      w: multiplyWorking(count, each) };
  });
  // 17. one step: divide with a remainder — what does it mean?
  addItem(() => {
    const perBox = swInt(rng, 4, 9);
    const fullBoxes = swInt(rng, 26, 140);
    const remainder = swInt(rng, 1, perBox - 1);
    const cakes = perBox * fullBoxes + remainder;
    if (swInt(rng, 0, 1) === 0) {
      return { q: `${swFmt(cakes)} cupcakes are packed in boxes of ${perBox}. How many boxes are needed to pack all of them?`, a: `${fullBoxes + 1} boxes`,
        w: `${swFmt(cakes)} ÷ ${perBox} = ${fullBoxes} R ${remainder}. The ${remainder} left need 1 more box: ${fullBoxes} + 1 = ${fullBoxes + 1}` };
    }
    return { q: `${swFmt(cakes)} cupcakes are packed in boxes of ${perBox}. How many boxes can be filled completely?`, a: `${fullBoxes} boxes`,
      w: `${swFmt(cakes)} ÷ ${perBox} = ${fullBoxes} R ${remainder}. Only full boxes count, so boxes = ${fullBoxes}` };
  });
  // 18. two steps: buy several things, find the change (whole dollars)
  addItem(() => {
    const [name, pronoun] = swPick(rng, PEOPLE);
    const price = swInt(rng, 13, 48);
    const howMany = swInt(rng, 3, 8);
    const note = price * howMany < 100 ? 100 : 500;
    return { q: `${name} buys ${howMany} books at ${swMoney(price)} each. ${pronoun} pays with ${swMoney(note)}. How much change does ${pronoun.toLowerCase()} get?`, a: swMoney(note - price * howMany),
      w: `Cost: ${swMoney(price)} × ${howMany} = ${swMoney(price * howMany)}. Change: ${swMoney(note)} − ${swMoney(price * howMany)} = ${swMoney(note - price * howMany)}` };
  });
  // 19. two steps: put together, then share equally
  addItem(() => {
    const [name] = swPick(rng, PEOPLE);
    const children = swInt(rng, 3, 8);
    const eachGets = swInt(rng, 112, 386);
    const total = children * eachGets;
    const first = swInt(rng, Math.floor(total * 0.35), Math.floor(total * 0.6));
    const second = total - first;
    return { q: `${name} has ${swFmt(first)} red beads and ${swFmt(second)} blue beads. ${name} shares all the beads equally among ${children} friends. How many beads does each friend get?`, a: `${swFmt(eachGets)} beads`,
      w: `Total: ${swFmt(first)} + ${swFmt(second)} = ${swFmt(total)}. Each: ${swFmt(total)} ÷ ${children} = ${swFmt(eachGets)}` };
  });
  // 20. three steps: rows of chairs, some taken away, the rest shared
  addItem(() => {
    const rows = swInt(rng, 12, 28);
    const chairsInRow = swInt(rng, 14, 36);
    const classrooms = swInt(rng, 4, 8);
    let taken = rows * chairsInRow % classrooms + classrooms * swInt(rng, 3, 9);
    if (taken >= rows * chairsInRow) taken = rows * chairsInRow % classrooms;
    const rest = rows * chairsInRow - taken;
    return {
      q: `A hall has ${rows} rows of ${chairsInRow} chairs. ${taken} chairs are broken and thrown away. The rest are shared equally among ${classrooms} classrooms. How many chairs does each classroom get?`,
      a: `${swFmt(rest / classrooms)} chairs`,
      w: `${rows} × ${chairsInRow} = ${swFmt(rows * chairsInRow)}, ${swFmt(rows * chairsInRow)} − ${taken} = ${swFmt(rest)}, ${swFmt(rest)} ÷ ${classrooms} = ${swFmt(rest / classrooms)}`,
    };
  });

  return items;
}

export default {
  id: "p4-03-whole-number-operations",
  appTitle: "Four Operations of Whole Numbers",

  notes: {
    big: "Big multiplications and divisions are just small ones done place by place: ones, tens, hundreds, thousands. A long word problem is just two or three short ones, done one step at a time.",
    learn: [
      "I can multiply a number with up to 4 digits by a 1-digit number, carrying where I need to.",
      "I can multiply a number with up to 3 digits by a 2-digit number, using a placeholder zero.",
      "I can divide a number with up to 4 digits by a 1-digit number, and say what the remainder is.",
      "I can solve word problems with up to 3 steps, drawing a model and checking my answer.",
    ],
    keyIdeas: [
      {
        title: "× a 1-digit number",
        text: "Multiply the ONES first, then the tens, hundreds and thousands. Carry any extra tens to the next place.\n2407 × 6: 7 × 6 = 42, write 2 carry 4 → 0 × 6 + 4 = 4 → 4 × 6 = 24, write 4 carry 2 → 2 × 6 + 2 = 14\n2407 × 6 = 14 442",
      },
      {
        title: "× a 2-digit number",
        text: "Split the 2-digit number into tens and ones.\n246 × 34 = 246 × 30 + 246 × 4\n= 7380 + 984 = 8364\nIn the column method, the row for × 30 starts with a placeholder 0 in the ones place.",
      },
      {
        title: "÷ a 1-digit number",
        text: "Divide the BIGGEST place first. Change what is left into the next place and bring the next digit down.\n4326 ÷ 6 = 721\n1250 ÷ 4 = 312 R 2\nCheck: quotient × divisor + remainder = the number you started with. 312 × 4 + 2 = 1250",
      },
      {
        title: "Word problems: one step at a time",
        text: "1. Read: what do I know, what must I find?\n2. Draw a model.\n3. Write one number sentence for each step.\n4. Check: is the answer sensible? What does a remainder mean here?",
      },
    ],
    example: {
      question: "A factory made 2148 toy cars. It packed them into boxes of 6. It kept 28 boxes and sold the rest at $14 a box. How much money did it collect?",
      steps: [
        "Step 1: number of boxes = 2148 ÷ 6 = 358",
        "Step 2: number of boxes sold = 358 − 28 = 330",
        "Step 3: money collected = 330 × $14 = $4620",
        "Check: 358 × 6 = 2148 ✓ and 330 × 14 = 3300 + 1320 = 4620 ✓",
      ],
      answer: "$4620",
    },
    vocab: [
      { term: "product", meaning: "the answer when you multiply (the product of 24 and 6 is 144)" },
      { term: "quotient", meaning: "the answer when you divide (the quotient of 4326 ÷ 6 is 721)" },
      { term: "remainder", meaning: "what is left over after dividing equally (1250 ÷ 4 = 312 R 2)" },
      { term: "regroup", meaning: "change 1 ten into 10 ones, 1 hundred into 10 tens, and so on" },
      { term: "placeholder zero", meaning: "the 0 you write in the ones place when you multiply by the tens digit" },
    ],
    watchOut: [
      "Do not forget the carried digit. In 2407 × 6, 0 × 6 = 0, but add the carried 4 to get 4 tens.",
      "Do not forget the placeholder 0 when you multiply by tens: 246 × 30 is 7380, not 738.",
      "Think about the remainder. 1250 cupcakes in boxes of 4 gives 312 R 2, so 313 boxes are needed to pack them all.",
    ],
  },

  drill: {
    title: "Quick drill: × and ÷ whole numbers",
    instructions: "No calculator. Work in columns on rough paper. Write a remainder as R, for example 312 R 2. Give units in the word problems.",
    make(seed) {
      return makeDrillItems(seed);
    },
  },

  problemSums: [
    {
      id: "sw27_p4_03_q1",
      title: "Stickers in albums",
      marks: 2,
      los: ["P4.WN.3.2", "P4.WN.3.3"],
      text: "Ali has 1368 stickers. He puts them equally into 8 albums. Then he takes 25 stickers out of one album. How many stickers are left in that album?",
      expected: "146 stickers",
      working: [
        "Stickers in each album = 1368 ÷ 8 = 171",
        "Stickers left in that album = 171 − 25 = 146",
        "Check: 171 × 8 = 1368 ✓",
      ],
    },
    {
      id: "sw27_p4_03_q2",
      title: "Tarts in boxes and bags",
      marks: 3,
      los: ["P4.WN.3.1", "P4.WN.3.2", "P4.WN.3.3"],
      text: "A bakery packed its tarts into 236 boxes with 18 tarts in each box. It also had 145 tarts that were not in boxes.\n(a) How many tarts did the bakery have altogether?\n(b) All the tarts were then repacked into bags of 9. How many bags were filled, and how many tarts were left over?",
      expected: "(a) 4393 tarts (b) 488 bags, 1 tart left over",
      working: [
        "(a) Tarts in the boxes = 236 × 18 = 236 × 10 + 236 × 8 = 2360 + 1888 = 4248",
        "Tarts altogether = 4248 + 145 = 4393",
        "(b) 4393 ÷ 9 = 488 R 1",
        "488 bags were filled and 1 tart was left over.",
        "Check: 488 × 9 + 1 = 4392 + 1 = 4393 ✓",
      ],
    },
    {
      id: "sw27_p4_03_q3",
      title: "Bicycles and helmets",
      marks: 4,
      los: ["P4.WN.3.1", "P4.WN.3.2", "P4.WN.3.3"],
      text: "A school paid $5360 for 4 identical bicycles and 1 helmet. The helmet cost $96.\n(a) How much did one bicycle cost?\n(b) The school then bought 12 more helmets of the same kind. How much did the school spend altogether on the bicycles and all the helmets?",
      expected: "(a) $1316 (b) $6512",
      working: [
        "(a) Cost of the 4 bicycles = $5360 − $96 = $5264",
        "Cost of 1 bicycle = $5264 ÷ 4 = $1316",
        "Check: 1316 × 4 = 5264 ✓",
        "(b) Cost of 12 more helmets = 12 × $96 = $1152",
        "Total spent = $5360 + $1152 = $6512",
      ],
    },
    {
      id: "sw27_p4_03_q4",
      title: "Beads: three times as many",
      marks: 5,
      los: ["P4.WN.3.1", "P4.WN.3.2", "P4.WN.3.3"],
      text: "Siti had 3 times as many beads as Mei. Siti used 1250 of her beads to make bracelets. Mei bought another 340 beads. In the end, they had the same number of beads.\n(a) How many beads did Mei have at first?\n(b) How many beads did Siti have at first?\n(c) In the end, they put all their beads together and packed them equally into 5 jars. How many beads were in each jar?",
      expected: "(a) 795 beads (b) 2385 beads (c) 454 beads",
      working: [
        "Draw Mei's beads at first as 1 unit. Siti's beads at first are 3 units.",
        "In the end, Siti has 3 units − 1250 and Mei has 1 unit + 340. These are equal.",
        "So 2 units = 1250 + 340 = 1590",
        "(a) 1 unit = 1590 ÷ 2 = 795, so Mei had 795 beads at first.",
        "(b) Siti at first = 3 × 795 = 2385 beads",
        "(c) Each girl had 795 + 340 = 1135 beads in the end (check: 2385 − 1250 = 1135 ✓).",
        "Beads altogether = 1135 × 2 = 2270",
        "Beads in each jar = 2270 ÷ 5 = 454",
      ],
    },
  ],
};
