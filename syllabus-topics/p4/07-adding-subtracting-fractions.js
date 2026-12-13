// =====================================================================
// P4 · Topic 07 · Adding and Subtracting Fractions  (Term 2, Weeks 3–5)
//
// MOE Primary Mathematics Syllabus (2021) objectives taught here:
//   P4.FR.3.1  adding and subtracting fractions with denominators of given
//              fractions not exceeding 12 and not more than two different
//              denominators
//   P4.FR.3.2  solving up to 2-step word problems involving addition and
//              subtraction
//
// In Primary 4 the two denominators are RELATED: one is a multiple of the
// other (1/3 and 5/12, 3/4 and 1/8), so only ONE fraction has to be renamed.
// Fractions whose denominators are not related (1/3 + 1/4) are Primary 5
// work and never appear here.
//
// The worksheet content for the 🗺️ Syllabus Worksheets page: the notes
// page (with the QR to concept-apps/p4/07-adding-subtracting-fractions.html),
// a drill that is rebuilt identically from its seed, and four built-in
// problem sums. Plain-text notation only (see syllabus-kit.js).
// =====================================================================
import { swRng, swInt, swPick, swGcd, swFrac } from "../../syllabus-kit.js";

// Every pair of RELATED denominators a P4 pupil meets: the bigger one is a
// multiple of the smaller one, and neither is more than 12.
const RELATED_DENOMINATOR_PAIRS = [
  [2, 4], [2, 6], [2, 8], [2, 10], [2, 12],
  [3, 6], [3, 9], [3, 12],
  [4, 8], [4, 12],
  [5, 10],
  [6, 12],
];

// A fraction as text, exactly as the pupil sees it on the sheet ("3/8").
function fractionText(numerator, denominator) {
  return `${numerator}/${denominator}`;
}

// The answer in its simplest form, as a mixed number when it is more than 1.
function answerText(numerator, denominator) {
  return swFrac(numerator, denominator);
}

// A numerator for a proper fraction with this denominator that is already in
// its simplest form, so the question never starts with an unsimplified fraction.
function simplestNumerator(rng, denominator, lowest = 1, highest = denominator - 1) {
  let numerator = swInt(rng, lowest, highest);
  for (let attempt = 0; attempt < 40 && swGcd(numerator, denominator) !== 1; attempt++) {
    numerator = swInt(rng, lowest, highest);
  }
  return numerator;
}

// " = 2/3" when n/d simplifies, "" when it is already in simplest form.
function simplifyTail(numerator, denominator) {
  const simplest = answerText(numerator, denominator);
  return simplest === fractionText(numerator, denominator) ? "" : ` = ${simplest}`;
}

// "3/4 = 9/12" — a fraction renamed with the bigger related denominator.
function renameText(numerator, small, big) {
  return `${fractionText(numerator, small)} = ${fractionText(numerator * (big / small), big)}`;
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

  // ---------- Warm up: like fractions (same denominator) ----------
  // 1–2. add two like fractions, the total less than 1
  for (let count = 0; count < 2; count++) {
    addItem(() => {
      let denominator, first, second;
      do {
        denominator = swPick(rng, [5, 7, 8, 9, 10, 11, 12]);
        first = simplestNumerator(rng, denominator, 1, denominator - 2);
        second = simplestNumerator(rng, denominator, 1, denominator - 1 - first);
      } while (swGcd(first, denominator) !== 1 || swGcd(second, denominator) !== 1);
      return { q: `${fractionText(first, denominator)} + ${fractionText(second, denominator)} =`, a: answerText(first + second, denominator),
        w: `Same denominator, add the numerators: ${fractionText(first, denominator)} + ${fractionText(second, denominator)} = ${fractionText(first + second, denominator)}${simplifyTail(first + second, denominator)}` };
    });
    // the same sum the other way round is not a new question
    const added = items[items.length - 1].q.match(/^(\S+) \+ (\S+) =$/);
    if (added) questionsUsed.add(`${added[2]} + ${added[1]} =`);
  }
  // 3. subtract like fractions, the answer simplifies
  addItem(() => {
    const denominator = swPick(rng, [6, 8, 9, 10, 12]);
    let first, second;
    do {
      first = swInt(rng, 3, denominator - 1);
      second = swInt(rng, 1, first - 1);
    } while (swGcd(first - second, denominator) === 1 || swGcd(first, denominator) !== 1 || swGcd(second, denominator) !== 1);
    return { q: `${fractionText(first, denominator)} − ${fractionText(second, denominator)} =`, a: answerText(first - second, denominator),
      w: `Subtract the numerators: ${fractionText(first, denominator)} − ${fractionText(second, denominator)} = ${fractionText(first - second, denominator)}${simplifyTail(first - second, denominator)}` };
  });

  // ---------- Equivalent fractions: the tool for related denominators ----------
  // 4. missing numerator
  addItem(() => {
    const [small, big] = swPick(rng, RELATED_DENOMINATOR_PAIRS);
    const numerator = simplestNumerator(rng, small);
    return { q: `${fractionText(numerator, small)} = ?/${big}   ? =`, a: String(numerator * (big / small)),
      w: `${small} × ${big / small} = ${big}, so multiply the numerator by ${big / small} too: ${numerator} × ${big / small} = ${numerator * (big / small)}` };
  });
  // 5. missing denominator
  addItem(() => {
    const [small, big] = swPick(rng, RELATED_DENOMINATOR_PAIRS);
    const numerator = simplestNumerator(rng, small);
    return { q: `${fractionText(numerator, small)} = ${numerator * (big / small)}/?   ? =`, a: String(big),
      w: `${numerator} × ${big / small} = ${numerator * (big / small)}, so multiply the denominator by ${big / small} too: ${small} × ${big / small} = ${big}` };
  });
  // 6. write in simplest form
  addItem(() => {
    const [small, big] = swPick(rng, RELATED_DENOMINATOR_PAIRS);
    const numerator = simplestNumerator(rng, small);
    const factor = big / small;
    return { q: `Write ${fractionText(numerator * factor, big)} in its simplest form.`, a: fractionText(numerator, small),
      w: `Divide both by ${factor}: ${fractionText(numerator * factor, big)} = ${fractionText(numerator, small)}` };
  });

  // ---------- P4.FR.3.1 — related denominators, answer less than 1 ----------
  // 7–8. add: the smaller denominator first or second
  for (let count = 0; count < 2; count++) {
    addItem(() => {
      let small, big, smallNumerator, bigNumerator, total;
      do {
        [small, big] = swPick(rng, RELATED_DENOMINATOR_PAIRS);
        smallNumerator = simplestNumerator(rng, small);
        bigNumerator = simplestNumerator(rng, big);
        total = smallNumerator * (big / small) + bigNumerator;
      } while (total >= big);
      const smallFirst = swInt(rng, 0, 1) === 0;
      const question = smallFirst
        ? `${fractionText(smallNumerator, small)} + ${fractionText(bigNumerator, big)} =`
        : `${fractionText(bigNumerator, big)} + ${fractionText(smallNumerator, small)} =`;
      return { q: question, a: answerText(total, big),
        w: `${renameText(smallNumerator, small, big)}. ${fractionText(smallNumerator * (big / small), big)} + ${fractionText(bigNumerator, big)} = ${fractionText(total, big)}${simplifyTail(total, big)}` };
    });
  }
  // 9–10. subtract: whichever fraction is bigger comes first
  for (let count = 0; count < 2; count++) {
    addItem(() => {
      let small, big, smallNumerator, bigNumerator, renamed;
      do {
        [small, big] = swPick(rng, RELATED_DENOMINATOR_PAIRS);
        smallNumerator = simplestNumerator(rng, small);
        bigNumerator = simplestNumerator(rng, big);
        renamed = smallNumerator * (big / small);
      } while (renamed === bigNumerator);
      const answer = renamed > bigNumerator
        ? { q: `${fractionText(smallNumerator, small)} − ${fractionText(bigNumerator, big)} =`, a: answerText(renamed - bigNumerator, big),
          w: `${renameText(smallNumerator, small, big)}. ${fractionText(renamed, big)} − ${fractionText(bigNumerator, big)} = ${fractionText(renamed - bigNumerator, big)}${simplifyTail(renamed - bigNumerator, big)}` }
        : { q: `${fractionText(bigNumerator, big)} − ${fractionText(smallNumerator, small)} =`, a: answerText(bigNumerator - renamed, big),
          w: `${renameText(smallNumerator, small, big)}. ${fractionText(bigNumerator, big)} − ${fractionText(renamed, big)} = ${fractionText(bigNumerator - renamed, big)}${simplifyTail(bigNumerator - renamed, big)}` };
      return answer;
    });
  }

  // ---------- Answers more than 1 → mixed numbers ----------
  // 11–12. add related fractions whose total is more than 1
  for (let count = 0; count < 2; count++) {
    addItem(() => {
      let small, big, smallNumerator, bigNumerator, total;
      do {
        [small, big] = swPick(rng, RELATED_DENOMINATOR_PAIRS);
        smallNumerator = simplestNumerator(rng, small);
        bigNumerator = simplestNumerator(rng, big);
        total = smallNumerator * (big / small) + bigNumerator;
      } while (total <= big);
      return { q: `${fractionText(smallNumerator, small)} + ${fractionText(bigNumerator, big)} =`, a: answerText(total, big),
        w: `${renameText(smallNumerator, small, big)}. ${fractionText(smallNumerator * (big / small), big)} + ${fractionText(bigNumerator, big)} = ${fractionText(total, big)}${simplifyTail(total, big)}` };
    });
  }
  // 13. take a fraction away from 1 whole
  addItem(() => {
    const denominator = swPick(rng, [4, 5, 6, 7, 8, 9, 10, 11, 12]);
    const numerator = simplestNumerator(rng, denominator);
    return { q: `1 − ${fractionText(numerator, denominator)} =`, a: answerText(denominator - numerator, denominator),
      w: `1 = ${fractionText(denominator, denominator)}: ${fractionText(denominator, denominator)} − ${fractionText(numerator, denominator)} = ${fractionText(denominator - numerator, denominator)}${simplifyTail(denominator - numerator, denominator)}` };
  });
  // 14. take a fraction away from 2 wholes
  addItem(() => {
    const denominator = swPick(rng, [3, 4, 5, 6, 8, 10]);
    const numerator = simplestNumerator(rng, denominator);
    return { q: `2 − ${fractionText(numerator, denominator)} =`, a: answerText(2 * denominator - numerator, denominator),
      w: `2 = ${fractionText(2 * denominator, denominator)}: ${fractionText(2 * denominator, denominator)} − ${fractionText(numerator, denominator)} = ${fractionText(2 * denominator - numerator, denominator)}${simplifyTail(2 * denominator - numerator, denominator)}` };
  });
  // 15. three fractions, two different denominators
  addItem(() => {
    let small, big, firstNumerator, smallNumerator, lastNumerator, total;
    do {
      [small, big] = swPick(rng, RELATED_DENOMINATOR_PAIRS);
      firstNumerator = simplestNumerator(rng, big);
      smallNumerator = simplestNumerator(rng, small);
      lastNumerator = simplestNumerator(rng, big);
      total = firstNumerator + smallNumerator * (big / small) + lastNumerator;
    } while (total >= 2 * big || total === big);
    return {
      q: `${fractionText(firstNumerator, big)} + ${fractionText(smallNumerator, small)} + ${fractionText(lastNumerator, big)} =`,
      a: answerText(total, big),
      w: `${renameText(smallNumerator, small, big)}. ${firstNumerator}/${big} + ${smallNumerator * (big / small)}/${big} + ${lastNumerator}/${big} = ${fractionText(total, big)}${simplifyTail(total, big)}`,
    };
  });
  // 16. 1 − a − b with related denominators
  addItem(() => {
    let small, big, smallNumerator, bigNumerator, used;
    do {
      [small, big] = swPick(rng, RELATED_DENOMINATOR_PAIRS);
      smallNumerator = simplestNumerator(rng, small);
      bigNumerator = simplestNumerator(rng, big);
      used = smallNumerator * (big / small) + bigNumerator;
    } while (used >= big);
    return { q: `1 − ${fractionText(smallNumerator, small)} − ${fractionText(bigNumerator, big)} =`, a: answerText(big - used, big),
      w: `${renameText(smallNumerator, small, big)}. ${fractionText(big, big)} − ${fractionText(smallNumerator * (big / small), big)} − ${fractionText(bigNumerator, big)} = ${fractionText(big - used, big)}${simplifyTail(big - used, big)}` };
  });
  // 17. missing part: a/D + ? = b/d
  addItem(() => {
    let small, big, givenNumerator, targetNumerator, renamedTarget;
    do {
      [small, big] = swPick(rng, RELATED_DENOMINATOR_PAIRS);
      targetNumerator = simplestNumerator(rng, small);
      renamedTarget = targetNumerator * (big / small);
      givenNumerator = simplestNumerator(rng, big);
    } while (givenNumerator >= renamedTarget);
    return {
      q: `${fractionText(givenNumerator, big)} + ? = ${fractionText(targetNumerator, small)}   ? =`,
      a: answerText(renamedTarget - givenNumerator, big),
      w: `${renameText(targetNumerator, small, big)}. ? = ${fractionText(renamedTarget, big)} − ${fractionText(givenNumerator, big)} = ${fractionText(renamedTarget - givenNumerator, big)}${simplifyTail(renamedTarget - givenNumerator, big)}`,
    };
  });

  // ---------- P4.FR.3.2 — short word problems ----------
  const people = ["Ali", "Mei Ling", "Ravi", "Siti", "Jun Hao", "Aisha", "Ben", "Priya"];
  const boys = new Set(["Ali", "Ravi", "Jun Hao", "Ben"]);
  const wholes = [
    { thing: "cake", eat: "ate" },
    { thing: "pizza", eat: "ate" },
    { thing: "pie", eat: "ate" },
    { thing: "watermelon", eat: "ate" },
  ];
  // 18. two people share one whole: altogether
  addItem(() => {
    let small, big, smallNumerator, bigNumerator, total;
    do {
      [small, big] = swPick(rng, RELATED_DENOMINATOR_PAIRS);
      smallNumerator = simplestNumerator(rng, small);
      bigNumerator = simplestNumerator(rng, big);
      total = smallNumerator * (big / small) + bigNumerator;
    } while (total >= big);
    const first = swPick(rng, people);
    let second = swPick(rng, people);
    while (second === first) second = swPick(rng, people);
    const whole = swPick(rng, wholes);
    return {
      q: `${first} ${whole.eat} ${fractionText(smallNumerator, small)} of a ${whole.thing}. ${second} ${whole.eat} ${fractionText(bigNumerator, big)} of it. What fraction of the ${whole.thing} did they eat altogether?`,
      a: answerText(total, big),
      w: `${renameText(smallNumerator, small, big)}. ${fractionText(smallNumerator * (big / small), big)} + ${fractionText(bigNumerator, big)} = ${fractionText(total, big)}${simplifyTail(total, big)}`,
    };
  });
  // 19. two steps: what is left of the whole
  addItem(() => {
    let small, big, smallNumerator, bigNumerator, used;
    do {
      [small, big] = swPick(rng, RELATED_DENOMINATOR_PAIRS);
      smallNumerator = simplestNumerator(rng, small);
      bigNumerator = simplestNumerator(rng, big);
      used = smallNumerator * (big / small) + bigNumerator;
    } while (used >= big);
    const person = swPick(rng, people);
    const pronoun = boys.has(person) ? "his" : "her";
    return {
      q: `${person} spent ${fractionText(smallNumerator, small)} of ${pronoun} pocket money on a book and ${fractionText(bigNumerator, big)} of it on a snack. What fraction of ${pronoun} pocket money was left?`,
      a: answerText(big - used, big),
      w: `${renameText(smallNumerator, small, big)}. Left: ${fractionText(big, big)} − ${fractionText(smallNumerator * (big / small), big)} − ${fractionText(bigNumerator, big)} = ${fractionText(big - used, big)}${simplifyTail(big - used, big)}`,
    };
  });
  // 20. how much longer (a difference in metres)
  addItem(() => {
    let small, big, smallNumerator, bigNumerator, renamed;
    do {
      [small, big] = swPick(rng, RELATED_DENOMINATOR_PAIRS);
      smallNumerator = simplestNumerator(rng, small);
      bigNumerator = simplestNumerator(rng, big);
      renamed = smallNumerator * (big / small);
    } while (renamed === bigNumerator);
    const longer = renamed > bigNumerator ? fractionText(smallNumerator, small) : fractionText(bigNumerator, big);
    const shorter = renamed > bigNumerator ? fractionText(bigNumerator, big) : fractionText(smallNumerator, small);
    return {
      q: `A red ribbon is ${longer} m long. A blue ribbon is ${shorter} m long. How much longer is the red ribbon?`,
      a: `${answerText(Math.abs(renamed - bigNumerator), big)} m`,
      w: `${renameText(smallNumerator, small, big)}. ${fractionText(Math.max(renamed, bigNumerator), big)} − ${fractionText(Math.min(renamed, bigNumerator), big)} = ${fractionText(Math.abs(renamed - bigNumerator), big)}${simplifyTail(Math.abs(renamed - bigNumerator), big)} m`,
    };
  });

  return items;
}

export default {
  id: "p4-07-adding-subtracting-fractions",
  appTitle: "Adding and Subtracting Fractions",
  notes: {
    big: "We can only add or take away pieces that are the same size. When the denominators are different, rename one fraction so that both fractions have the same denominator, then add or subtract the numerators.",
    learn: [
      "I can add and subtract like fractions and give the answer in its simplest form.",
      "I can rename a fraction so that two related fractions have the same denominator, for example 1/3 = 4/12.",
      "I can add and subtract fractions with related denominators, and change an answer greater than 1 into a mixed number.",
      "I can solve 1-step and 2-step word problems on adding and subtracting fractions, using a bar model.",
    ],
    keyIdeas: [
      {
        title: "Like fractions: add the numerators",
        text: "When the denominators are the same, the pieces are the same size. Add or subtract the numerators and keep the denominator.\n2/9 + 5/9 = 7/9",
      },
      {
        title: "Related denominators: rename one fraction",
        text: "In 1/3 + 5/12, 12 is a multiple of 3. Multiply the numerator and the denominator of 1/3 by 4: 1/3 = 4/12. Now 4/12 + 5/12 = 9/12.",
      },
      {
        title: "Always simplify",
        text: "Divide the numerator and the denominator by a common factor until you cannot any more.\n9/12 = 3/4. An answer greater than 1 becomes a mixed number: 11/8 = 1 3/8.",
      },
      {
        title: "1 whole is a fraction too",
        text: "1 = 2/2 = 8/8 = 12/12. To work out 1 − 3/8, rename 1 as 8/8: 8/8 − 3/8 = 5/8.",
      },
      {
        title: "Word problems: draw the whole",
        text: "Draw 1 bar for the whole. Mark each part on it. Altogether means add; left, more or shorter means subtract.",
      },
    ],
    example: {
      question: "Siti spent 2/9 of her money on a book and 1/3 of her money on a bag. What fraction of her money was left?",
      steps: [
        "9 is a multiple of 3, so rename 1/3 as ninths: 1/3 = 3/9.",
        "Fraction spent = 2/9 + 3/9 = 5/9",
        "The whole is 1 = 9/9.",
        "Fraction left = 9/9 − 5/9 = 4/9",
      ],
      answer: "4/9 of her money was left.",
    },
    vocab: [
      { term: "numerator", meaning: "the top number of a fraction; how many pieces we have" },
      { term: "denominator", meaning: "the bottom number of a fraction; how many equal pieces make 1 whole" },
      { term: "like fractions", meaning: "fractions with the same denominator, such as 3/8 and 5/8" },
      { term: "related fractions", meaning: "fractions where one denominator is a multiple of the other, such as 1/4 and 3/8" },
      { term: "equivalent fractions", meaning: "fractions that show the same amount, such as 1/2 = 3/6" },
      { term: "simplest form", meaning: "the numerator and the denominator have no common factor except 1" },
    ],
    watchOut: [
      "Never add the denominators: 1/4 + 1/8 is NOT 2/12. Rename first: 2/8 + 1/8 = 3/8.",
      "When you rename a fraction, multiply BOTH the numerator and the denominator by the same number.",
      "Give the answer in its simplest form, and change an improper fraction into a mixed number.",
    ],
  },
  drill: {
    title: "Quick drill: adding and subtracting fractions",
    instructions: "Work out each one. Give every fraction answer in its simplest form, and write an answer greater than 1 as a mixed number.",
    make(seed) {
      return makeDrillItems(seed);
    },
  },
  problemSums: [
    {
      id: "sw27_p4_07_q1",
      title: "Sharing a pizza",
      marks: 2,
      los: ["P4.FR.3.1", "P4.FR.3.2"],
      text: "Ali ate 1/4 of a pizza. His sister ate 3/8 of the same pizza. What fraction of the pizza did they eat altogether?",
      expected: "5/8",
      working: [
        "8 is a multiple of 4, so rename 1/4 as eighths: 1/4 = 2/8.",
        "Fraction eaten altogether = 2/8 + 3/8 = 5/8",
        "They ate 5/8 of the pizza altogether.",
      ],
    },
    {
      id: "sw27_p4_07_q2",
      title: "A jug of orange juice",
      marks: 3,
      los: ["P4.FR.3.1", "P4.FR.3.2"],
      text: "Mei had 1 ℓ of orange juice in a jug. She poured 3/10 ℓ of it into a glass and 2/5 ℓ of it into a bottle. How much orange juice was left in the jug?",
      expected: "3/10 ℓ",
      working: [
        "10 is a multiple of 5, so rename 2/5 as tenths: 2/5 = 4/10.",
        "Juice poured out = 3/10 + 4/10 = 7/10 ℓ",
        "1 ℓ = 10/10 ℓ",
        "Juice left = 10/10 − 7/10 = 3/10 ℓ",
        "3/10 ℓ of orange juice was left in the jug.",
      ],
    },
    {
      id: "sw27_p4_07_q3",
      title: "Two ribbons",
      marks: 4,
      los: ["P4.FR.3.1", "P4.FR.3.2"],
      text: "Ribbon A is 7/8 m long. Ribbon B is 1/4 m shorter than Ribbon A.\n(a) How long is Ribbon B?\n(b) What is the total length of the two ribbons? Give your answer as a mixed number in its simplest form.",
      expected: "(a) 5/8 m (b) 1 1/2 m",
      working: [
        "(a) 8 is a multiple of 4, so rename 1/4 as eighths: 1/4 = 2/8.",
        "Length of Ribbon B = 7/8 − 2/8 = 5/8 m",
        "(b) Total length = 7/8 + 5/8 = 12/8 m",
        "12/8 = 1 4/8 = 1 1/2",
        "The total length of the two ribbons is 1 1/2 m.",
      ],
    },
    {
      id: "sw27_p4_07_q4",
      title: "Mr Raju's land",
      marks: 5,
      los: ["P4.FR.3.1", "P4.FR.3.2"],
      text: "Mr Raju used 3/10 of his land to grow vegetables and 1/5 of his land to grow flowers. He used another 3/10 of his land for a fish pond. The rest of the land was covered with grass.\n(a) What fraction of the land was used to grow vegetables and flowers?\n(b) What fraction of the land was covered with grass?\n(c) How much more of the land was used to grow vegetables than to grow flowers?",
      expected: "(a) 1/2 (b) 1/5 (c) 1/10",
      working: [
        "10 is a multiple of 5, so rename 1/5 as tenths: 1/5 = 2/10.",
        "(a) Vegetables and flowers = 3/10 + 2/10 = 5/10 = 1/2",
        "(b) Land used = 5/10 + 3/10 = 8/10",
        "The whole piece of land is 1 = 10/10.",
        "Grass = 10/10 − 8/10 = 2/10 = 1/5",
        "(c) Vegetables − flowers = 3/10 − 2/10 = 1/10",
        "1/10 more of the land was used to grow vegetables than flowers.",
      ],
    },
  ],
};
