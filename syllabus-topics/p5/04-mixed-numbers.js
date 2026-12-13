// =====================================================================
// P5 · Topic 4 · Adding and Subtracting Mixed Numbers  (Term 1, Weeks 8–10)
//
// MOE Primary Mathematics Syllabus (2021):
//   P5.FR.2.1  adding and subtracting mixed numbers (unlike denominators;
//              renaming / regrouping a whole when subtracting)
//   P5.FR.2.6  solving word problems involving addition, subtraction (and
//              multiplication) of fractions
//
// The worksheet content for the topic: the notes page, the 20-item drill
// generator (repeatable from its seed) and four built-in problem sums.
// The interactive app is concept-apps/p5/04-mixed-numbers.html.
//
// Notation is the bank's plain text: "3/4", "1 1/6", "−" for minus,
// a new line is "\n". Every answer is in simplest form.
// =====================================================================
import { swRng, swInt, swPick, swShuffle, swGcd, swLcm, swFrac } from "../../syllabus-kit.js";

// ---------------------------------------------------------------------
// Small helpers for the drill generator
// ---------------------------------------------------------------------

// Denominators where one is a multiple of the other (only one fraction changes).
const RELATED_DENOMINATOR_PAIRS = [
  [2, 4], [2, 6], [2, 8], [3, 6], [4, 8], [2, 10], [5, 10], [3, 9], [4, 12], [6, 12], [3, 12],
];
// Denominators where both fractions must change (lowest common multiple 24 or less).
const UNLIKE_DENOMINATOR_PAIRS = [
  [2, 3], [3, 4], [4, 6], [2, 5], [6, 8], [3, 5], [4, 10], [6, 9], [3, 8], [4, 5], [8, 12],
];
// Pairs whose lowest common multiple is NOT simply the product.
const SHARED_FACTOR_PAIRS = [[4, 6], [6, 8], [6, 9], [4, 10], [8, 12], [6, 10], [9, 12], [8, 10]];
// Pairs with no common factor: the lowest common multiple is the product.
const NO_COMMON_FACTOR_PAIRS = [[3, 4], [2, 5], [3, 5], [4, 5], [3, 8], [2, 7], [2, 9], [3, 10]];

const PIECE_NAMES = { 2: "halves", 3: "thirds", 4: "quarters", 5: "fifths", 6: "sixths", 8: "eighths", 10: "tenths", 12: "twelfths" };

// A numerator that makes a proper fraction in simplest form: 1/4 or 3/4, never 2/4.
function simplestNumerator(rng, denominator) {
  const choices = [];
  for (let numerator = 1; numerator < denominator; numerator++) {
    if (swGcd(numerator, denominator) === 1) choices.push(numerator);
  }
  return swPick(rng, choices);
}

// List multiples of the bigger number until one is also a multiple of the smaller.
function lcmWorking(a, b) {
  const big = Math.max(a, b), small = Math.min(a, b);
  const multiples = [];
  for (let m = big; ; m += big) { multiples.push(m); if (m % small === 0) break; }
  return `Multiples of ${big}: ${multiples.join(", ")}. The first that ${small} also divides = ${multiples[multiples.length - 1]}`;
}

// A mixed number exactly as given (not simplified): "2 3/4", "3/4" or "5".
function asWritten(whole, numerator, denominator) {
  if (numerator === 0) return String(whole);
  if (whole === 0) return `${numerator}/${denominator}`;
  return `${whole} ${numerator}/${denominator}`;
}

// Either order of a pair, chosen by the generator.
function eitherOrder(rng, pair) {
  return rng() < 0.5 ? [pair[0], pair[1]] : [pair[1], pair[0]];
}

// One line of working for a sum of two mixed numbers, in like fractions
// (parts counted in pieces of 1/common). Ends "= <answer>".
function mixedWorking(operation, firstWhole, firstLike, secondWhole, secondLike, common, answer) {
  const steps = [];
  let lead;
  if (operation === "+") {
    lead = "Make like fractions";
    steps.push(`${asWritten(firstWhole, firstLike, common)} + ${asWritten(secondWhole, secondLike, common)}`);
    steps.push(asWritten(firstWhole + secondWhole, firstLike + secondLike, common));
  } else if (firstLike >= secondLike) {
    lead = "Make like fractions";
    steps.push(`${asWritten(firstWhole, firstLike, common)} − ${asWritten(secondWhole, secondLike, common)}`);
    steps.push(asWritten(firstWhole - secondWhole, firstLike - secondLike, common));
  } else {
    lead = "Like fractions, rename 1 whole";
    steps.push(`${asWritten(firstWhole - 1, firstLike + common, common)} − ${asWritten(secondWhole, secondLike, common)}`);
    steps.push(asWritten(firstWhole - 1 - secondWhole, firstLike + common - secondLike, common));
  }
  if (steps[steps.length - 1] !== answer) steps.push(answer);
  return `${lead}: ${steps.join(" = ")}`;
}

// Two mixed numbers to add or subtract.
//   kind "plain"   — no regrouping (the fractions add to less than 1; or the
//                     first fraction is the bigger one when subtracting)
//   kind "regroup" — adding makes more than 1 whole; subtracting needs a whole renamed
// Returns { firstText, secondText, answer } with the answer in simplest form.
function makeMixedPair(rng, operation, pairs, kind) {
  for (let attempt = 0; attempt < 400; attempt++) {
    const [firstDenominator, secondDenominator] = eitherOrder(rng, swPick(rng, pairs));
    const firstNumerator = simplestNumerator(rng, firstDenominator);
    const secondNumerator = simplestNumerator(rng, secondDenominator);
    const common = swLcm(firstDenominator, secondDenominator);
    const firstLike = firstNumerator * (common / firstDenominator);
    const secondLike = secondNumerator * (common / secondDenominator);

    let fits;
    if (operation === "+") fits = kind === "plain" ? firstLike + secondLike < common : firstLike + secondLike > common;
    else fits = kind === "plain" ? firstLike > secondLike : firstLike < secondLike;
    if (!fits) continue;

    const secondWhole = swInt(rng, 1, 3);
    const firstWhole = operation === "+" ? swInt(rng, 1, 4) : secondWhole + swInt(rng, 1, 3);
    const firstValue = firstWhole * common + firstLike;      // counted in pieces of 1/common
    const secondValue = secondWhole * common + secondLike;
    const answerValue = operation === "+" ? firstValue + secondValue : firstValue - secondValue;
    const answer = swFrac(answerValue, common);
    return {
      firstText: asWritten(firstWhole, firstNumerator, firstDenominator),
      secondText: asWritten(secondWhole, secondNumerator, secondDenominator),
      answer,
      working: mixedWorking(operation, firstWhole, firstLike, secondWhole, secondLike, common, answer),
    };
  }
  // Never reached in practice; a safe, correct fallback.
  return operation === "+"
    ? { firstText: "2 3/4", secondText: "1 2/3", answer: "4 5/12", working: "Make like fractions: 2 9/12 + 1 8/12 = 3 17/12 = 4 5/12" }
    : { firstText: "3 1/4", secondText: "1 2/3", answer: "1 7/12", working: "Like fractions, rename 1 whole: 2 15/12 − 1 8/12 = 1 7/12" };
}

function sumItem(rng, operation, pairs, kind) {
  const made = makeMixedPair(rng, operation, pairs, kind);
  return { q: `${made.firstText} ${operation === "+" ? "+" : "−"} ${made.secondText} =`, a: made.answer, w: made.working };
}

// ---------------------------------------------------------------------
// The drill: 20 items, easy → harder, covering both objectives.
//   1–3   lowest common multiple and like fractions
//   4–6   renaming a whole and regrouping
//   7–12  adding (related denominators, unlike denominators, with regrouping)
//   13–18 subtracting (plain, with renaming, from a whole number, a fraction)
//   19–20 one-line word problems
// ---------------------------------------------------------------------
function makeDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const seen = new Set();

  // Adds the first item from the maker that has not been asked already.
  function add(maker) {
    let item = maker();
    for (let attempt = 0; attempt < 60 && seen.has(item.q); attempt++) item = maker();
    seen.add(item.q);
    items.push(item);
  }

  // 1–2. Lowest common multiple
  add(() => {
    const [a, b] = swPick(rng, SHARED_FACTOR_PAIRS);
    return { q: `What is the lowest common multiple of ${a} and ${b}?`, a: String(swLcm(a, b)), w: lcmWorking(a, b) };
  });
  add(() => {
    const [a, b] = swPick(rng, NO_COMMON_FACTOR_PAIRS);
    return { q: `What is the lowest common multiple of ${a} and ${b}?`, a: String(swLcm(a, b)), w: lcmWorking(a, b) };
  });

  // 3. Changing a fraction to a like fraction
  add(() => {
    const [denominator, other] = eitherOrder(rng, swPick(rng, [[2, 3], [3, 4], [4, 6], [2, 5], [3, 6], [2, 4], [5, 10], [4, 12], [2, 6], [6, 12]]));
    const common = swLcm(denominator, other);
    const numerator = simplestNumerator(rng, denominator);
    if (common === denominator) {
      // nothing would change — use the other fraction of the pair instead
      const otherNumerator = simplestNumerator(rng, other);
      return { q: `How many ${PIECE_NAMES[common]} are equal to ${otherNumerator}/${other}?`, a: String(otherNumerator * (common / other)),
        w: `${common} ÷ ${other} = ${common / other}, so multiply top and bottom by ${common / other}: ${otherNumerator} × ${common / other} = ${otherNumerator * (common / other)}` };
    }
    return { q: `How many ${PIECE_NAMES[common]} are equal to ${numerator}/${denominator}?`, a: String(numerator * (common / denominator)),
      w: `${common} ÷ ${denominator} = ${common / denominator}, so multiply top and bottom by ${common / denominator}: ${numerator} × ${common / denominator} = ${numerator * (common / denominator)}` };
  });

  // 4. Renaming 1 whole of a mixed number
  add(() => {
    const denominator = swPick(rng, [3, 4, 5, 6, 8, 10]);
    const numerator = simplestNumerator(rng, denominator);
    const whole = swInt(rng, 2, 6);
    return {
      q: `Rename 1 whole: ${whole} ${numerator}/${denominator} = ${whole - 1} wholes and how many ${PIECE_NAMES[denominator]}?`,
      a: String(numerator + denominator),
      w: `1 whole = ${denominator}/${denominator}, so ${numerator}/${denominator} + ${denominator}/${denominator} gives ${numerator} + ${denominator} = ${numerator + denominator}`,
    };
  });

  // 5. Renaming 1 whole of a whole number
  add(() => {
    const denominator = swPick(rng, [3, 4, 5, 6, 8, 10, 12]);
    const whole = swInt(rng, 3, 9);
    return {
      q: `Rename 1 whole: ${whole} = ${whole - 1} wholes and how many ${PIECE_NAMES[denominator]}?`,
      a: String(denominator),
      w: `1 whole is cut into ${denominator} equal pieces: 1 = ${denominator}/${denominator}, so the answer = ${denominator}`,
    };
  });

  // 6. Regrouping a fraction part that is more than 1 whole
  add(() => {
    const denominator = swPick(rng, [4, 5, 6, 8, 10, 12]);
    const extra = simplestNumerator(rng, denominator);
    const whole = swInt(rng, 1, 5);
    return {
      q: `Regroup so that the fraction part is less than 1: ${whole} ${denominator + extra}/${denominator} =`,
      a: swFrac((whole + 1) * denominator + extra, denominator),
      w: `${denominator + extra}/${denominator} = 1 ${extra}/${denominator}, so ${whole} + 1 ${extra}/${denominator} = ${swFrac((whole + 1) * denominator + extra, denominator)}`,
    };
  });

  // 7–8. Adding, one denominator a multiple of the other, no regrouping
  add(() => sumItem(rng, "+", RELATED_DENOMINATOR_PAIRS, "plain"));
  add(() => sumItem(rng, "+", RELATED_DENOMINATOR_PAIRS, "plain"));
  // 9–10. Adding, unlike denominators, no regrouping
  add(() => sumItem(rng, "+", UNLIKE_DENOMINATOR_PAIRS, "plain"));
  add(() => sumItem(rng, "+", UNLIKE_DENOMINATOR_PAIRS, "plain"));
  // 11–12. Adding with regrouping
  add(() => sumItem(rng, "+", RELATED_DENOMINATOR_PAIRS, "regroup"));
  add(() => sumItem(rng, "+", UNLIKE_DENOMINATOR_PAIRS, "regroup"));

  // 13–14. Subtracting, no renaming
  add(() => sumItem(rng, "−", RELATED_DENOMINATOR_PAIRS, "plain"));
  add(() => sumItem(rng, "−", UNLIKE_DENOMINATOR_PAIRS, "plain"));
  // 15–16. Subtracting, renaming 1 whole
  add(() => sumItem(rng, "−", RELATED_DENOMINATOR_PAIRS, "regroup"));
  add(() => sumItem(rng, "−", UNLIKE_DENOMINATOR_PAIRS, "regroup"));

  // 17. A whole number minus a mixed number
  add(() => {
    const denominator = swPick(rng, [3, 4, 5, 6, 8, 10, 12]);
    const numerator = simplestNumerator(rng, denominator);
    const secondWhole = swInt(rng, 1, 4);
    const firstWhole = secondWhole + swInt(rng, 2, 4);
    return {
      q: `${firstWhole} − ${secondWhole} ${numerator}/${denominator} =`,
      a: swFrac(firstWhole * denominator - (secondWhole * denominator + numerator), denominator),
      w: `Rename 1 whole: ${firstWhole} = ${firstWhole - 1} ${denominator}/${denominator}; ${firstWhole - 1} ${denominator}/${denominator} − ${secondWhole} ${numerator}/${denominator} = ${swFrac(firstWhole * denominator - (secondWhole * denominator + numerator), denominator)}`,
    };
  });

  // 18. A mixed number minus a fraction, renaming 1 whole
  add(() => {
    for (let attempt = 0; attempt < 200; attempt++) {
      const [firstDenominator, secondDenominator] = eitherOrder(rng, swPick(rng, UNLIKE_DENOMINATOR_PAIRS.concat(RELATED_DENOMINATOR_PAIRS)));
      const firstNumerator = simplestNumerator(rng, firstDenominator);
      const secondNumerator = simplestNumerator(rng, secondDenominator);
      const common = swLcm(firstDenominator, secondDenominator);
      const firstLike = firstNumerator * (common / firstDenominator);
      const secondLike = secondNumerator * (common / secondDenominator);
      if (firstLike >= secondLike) continue;
      const whole = swInt(rng, 1, 4);
      return {
        q: `${whole} ${firstNumerator}/${firstDenominator} − ${secondNumerator}/${secondDenominator} =`,
        a: swFrac(whole * common + firstLike - secondLike, common),
        w: mixedWorking("−", whole, firstLike, 0, secondLike, common, swFrac(whole * common + firstLike - secondLike, common)),
      };
    }
    return { q: "2 1/3 − 5/6 =", a: "1 1/2", w: "Like fractions, rename 1 whole: 1 8/6 − 5/6 = 1 3/6 = 1 1/2" };
  });

  // 19. A one-step "altogether" word problem
  add(() => {
    const made = makeMixedPair(rng, "+", UNLIKE_DENOMINATOR_PAIRS.slice(0, 5).concat(RELATED_DENOMINATOR_PAIRS), swPick(rng, ["plain", "regroup"]));
    const stories = swShuffle(rng, [
      { text: `Ali jogged ${made.firstText} km on Saturday and ${made.secondText} km on Sunday. How far did he jog altogether?`, unit: "km" },
      { text: `A baker used ${made.firstText} kg of flour for bread and ${made.secondText} kg for cakes. How much flour did he use altogether?`, unit: "kg" },
      { text: `Siti poured ${made.firstText} ℓ of water and ${made.secondText} ℓ of syrup into a pot. How much liquid was in the pot?`, unit: "ℓ" },
    ]);
    return { q: stories[0].text, a: `${made.answer} ${stories[0].unit}`, w: `${made.firstText} + ${made.secondText}. ${made.working} ${stories[0].unit}` };
  });

  // 20. A one-step "how much left / how much more" word problem
  add(() => {
    const made = makeMixedPair(rng, "−", UNLIKE_DENOMINATOR_PAIRS.slice(0, 5).concat(RELATED_DENOMINATOR_PAIRS), "regroup");
    const stories = swShuffle(rng, [
      { text: `A ribbon is ${made.firstText} m long. ${made.secondText} m of it is cut off. How long is the ribbon that is left?`, unit: "m" },
      { text: `Devi read for ${made.firstText} h. Kai read for ${made.secondText} h. How much longer did Devi read than Kai?`, unit: "h" },
      { text: `A bag held ${made.firstText} kg of rice. ${made.secondText} kg of the rice was used. How much rice was left?`, unit: "kg" },
    ]);
    return { q: stories[0].text, a: `${made.answer} ${stories[0].unit}`, w: `${made.firstText} − ${made.secondText}. ${made.working} ${stories[0].unit}` };
  });

  return items;
}

// ---------------------------------------------------------------------
// The topic
// ---------------------------------------------------------------------
export default {
  id: "p5-04-mixed-numbers",
  appTitle: "Adding and Subtracting Mixed Numbers",

  notes: {
    big: "A mixed number is a whole number and a fraction together, like 2 3/4. To add or subtract mixed numbers, first make the fraction pieces the same size (like fractions). Then work with the wholes and the fractions.",

    learn: [
      "I can change unlike fractions into like fractions using the lowest common multiple of the denominators.",
      "I can add mixed numbers, and regroup when the fraction part is 1 whole or more.",
      "I can subtract mixed numbers, renaming 1 whole when there are not enough fraction pieces.",
      "I can solve word problems that add and subtract fractions and mixed numbers, using a bar model.",
    ],

    keyIdeas: [
      {
        title: "Make like fractions first",
        text: "We can only add or subtract fractions with the same denominator. Use the lowest common multiple of the denominators.\nFor 1/4 and 2/3 it is 12: 1/4 = 3/12 and 2/3 = 8/12.",
      },
      {
        title: "Adding: wholes with wholes, fractions with fractions",
        text: "2 3/4 + 1 2/3 = 2 9/12 + 1 8/12 = 3 17/12\n17/12 is more than 1 whole, so regroup: 3 17/12 = 4 5/12",
      },
      {
        title: "Subtracting: rename 1 whole when you need to",
        text: "3 1/4 − 1 2/3 = 3 3/12 − 1 8/12. We cannot take 8/12 from 3/12, so rename 1 whole as 12/12.\n3 3/12 = 2 15/12, and 2 15/12 − 1 8/12 = 1 7/12",
      },
      {
        title: "Another way: improper fractions",
        text: "Change each mixed number to an improper fraction, add or subtract, then change back.\n3 1/4 − 1 2/3 = 13/4 − 5/3 = 39/12 − 20/12 = 19/12 = 1 7/12",
      },
      {
        title: "Word problems: draw a bar model",
        text: "\"Altogether\" means join the parts: add. \"Left\", \"how much more\" and \"how much longer\" mean find the difference: subtract.\nGive the answer in its simplest form, with the unit.",
      },
    ],

    example: {
      question: "Mrs Lim had 5 1/4 m of cloth. She used 1 2/3 m to sew a skirt and 1 5/6 m to sew a blouse. How many metres of cloth had she left?",
      steps: [
        "Draw one bar for all the cloth (5 1/4 m). Mark the two parts that were used and the part that is left.",
        "Cloth used = 1 2/3 + 1 5/6 = 1 4/6 + 1 5/6 = 2 9/6 = 3 3/6 = 3 1/2 m",
        "Cloth left = 5 1/4 − 3 1/2 = 5 1/4 − 3 2/4",
        "We cannot take 2/4 from 1/4, so rename 1 whole: 5 1/4 = 4 5/4",
        "4 5/4 − 3 2/4 = 1 3/4 m",
      ],
      answer: "1 3/4 m",
    },

    vocab: [
      { term: "mixed number", meaning: "A whole number and a proper fraction together, such as 2 3/4." },
      { term: "improper fraction", meaning: "A fraction whose numerator is equal to or greater than its denominator, such as 11/4." },
      { term: "like fractions", meaning: "Fractions with the same denominator, such as 3/12 and 8/12." },
      { term: "lowest common multiple", meaning: "The smallest number that is a multiple of both numbers. For 4 and 6 it is 12." },
      { term: "rename (regroup)", meaning: "Write the same amount in another way by breaking 1 whole into pieces: 3 1/4 = 2 5/4." },
      { term: "simplest form", meaning: "No number bigger than 1 divides both the numerator and the denominator: 6/8 = 3/4." },
    ],

    watchOut: [
      "Do not add or subtract the denominators: 1/4 + 2/3 is not 3/7. Make like fractions first: 3/12 + 8/12 = 11/12.",
      "When there are not enough pieces, do not swap the fractions round. Rename 1 whole: 3 3/12 − 1 8/12 = 2 15/12 − 1 8/12 = 1 7/12, not 2 5/12.",
      "Finish the answer: regroup 3 17/12 as 4 5/12, and simplify 2 6/8 to 2 3/4.",
    ],
  },

  drill: {
    title: "Quick drill: adding and subtracting mixed numbers",
    instructions: "No calculator. Give every fraction in its simplest form, and write an answer greater than 1 as a mixed number.",
    make(seed) {
      return makeDrill(seed);
    },
  },

  problemSums: [
    {
      id: "sw27_p5_04_q1",
      title: "Ribbon for a present",
      marks: 2,
      los: ["P5.FR.2.1", "P5.FR.2.6"],
      text: "Mei Ling had a ribbon 4 1/4 m long. She used 1 2/3 m of it to wrap a present. How many metres of ribbon had she left? Give your answer as a mixed number in its simplest form.",
      expected: "2 7/12 m",
      working: [
        "Ribbon left = 4 1/4 − 1 2/3",
        "The lowest common multiple of 4 and 3 is 12: 4 1/4 − 1 2/3 = 4 3/12 − 1 8/12",
        "3/12 is less than 8/12, so rename 1 whole: 4 3/12 = 3 15/12",
        "3 15/12 − 1 8/12 = 2 7/12",
        "She had 2 7/12 m of ribbon left.",
      ],
    },
    {
      id: "sw27_p5_04_q2",
      title: "Two kinds of flour",
      marks: 3,
      los: ["P5.FR.2.1", "P5.FR.2.6"],
      text: "Mrs Tan bought 2 3/4 kg of plain flour and 1 5/6 kg of wholemeal flour.\n(a) How many kilograms of flour did she buy altogether?\n(b) How many more kilograms of plain flour than wholemeal flour did she buy?",
      expected: "(a) 4 7/12 kg (b) 11/12 kg",
      working: [
        "The lowest common multiple of 4 and 6 is 12: 2 3/4 = 2 9/12 and 1 5/6 = 1 10/12",
        "(a) Altogether = 2 9/12 + 1 10/12 = 3 19/12",
        "19/12 = 1 7/12, so 3 19/12 = 4 7/12 kg",
        "(b) Difference = 2 9/12 − 1 10/12",
        "9/12 is less than 10/12, so rename 1 whole: 2 9/12 = 1 21/12",
        "1 21/12 − 1 10/12 = 11/12 kg",
      ],
    },
    {
      id: "sw27_p5_04_q3",
      title: "Project time on two days",
      marks: 4,
      los: ["P5.FR.2.1", "P5.FR.2.6"],
      text: "Ravi spent 3 1/2 h on his project on Saturday. On Sunday, he spent 1 2/3 h less on his project than on Saturday. How many hours did he spend on his project on the two days altogether?",
      expected: "5 1/3 h",
      working: [
        "Time on Sunday = 3 1/2 − 1 2/3 = 3 3/6 − 1 4/6",
        "3/6 is less than 4/6, so rename 1 whole: 3 3/6 = 2 9/6",
        "2 9/6 − 1 4/6 = 1 5/6 h",
        "Time on both days = 3 1/2 + 1 5/6 = 3 3/6 + 1 5/6 = 4 8/6",
        "8/6 = 1 2/6, so 4 8/6 = 5 2/6 = 5 1/3",
        "He spent 5 1/3 h on his project altogether.",
      ],
    },
    {
      id: "sw27_p5_04_q4",
      title: "Sharing out the fruit punch",
      marks: 5,
      los: ["P5.FR.2.1", "P5.FR.2.6"],
      text: "A container held 6 ℓ of fruit punch. Aini poured 1 3/4 ℓ of the punch into a jug. She poured 2/3 ℓ more punch into a bowl than into the jug. The rest of the punch stayed in the container.\n(a) How many litres of punch did she pour into the bowl?\n(b) How many litres of punch stayed in the container?",
      expected: "(a) 2 5/12 ℓ (b) 1 5/6 ℓ",
      working: [
        "(a) Punch in the bowl = 1 3/4 + 2/3 = 1 9/12 + 8/12 = 1 17/12",
        "17/12 = 1 5/12, so 1 17/12 = 2 5/12 ℓ",
        "(b) Punch poured out = 1 3/4 + 2 5/12 = 1 9/12 + 2 5/12 = 3 14/12",
        "14/12 = 1 2/12, so 3 14/12 = 4 2/12 = 4 1/6 ℓ",
        "Punch that stayed in the container = 6 − 4 1/6 = 5 6/6 − 4 1/6",
        "5 6/6 − 4 1/6 = 1 5/6 ℓ",
      ],
    },
  ],
};
