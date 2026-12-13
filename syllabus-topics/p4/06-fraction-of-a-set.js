// =====================================================================
// P4 · Topic 06 · Fraction of a Set  (Term 2, Weeks 2–3)
//
// MOE Primary Mathematics Syllabus (2021) objective taught here:
//   P4.FR.2.1  fraction as part of a set of objects
//
// The worksheet content for the 🗺️ Syllabus Worksheets page: the notes
// page (with the QR to concept-apps/p4/06-fraction-of-a-set.html),
// a 20-item drill that is rebuilt identically from its seed, and four
// built-in problem sums. Plain-text notation only (see syllabus-kit.js).
//
// P4 methods only: a fraction of a number is found with the UNIT method
// (1 unit = total ÷ denominator, then × numerator) and bar models —
// never "fraction × whole number", which is P5 (P5.FR.2.2). Simplest
// form and equivalent fractions are P3, so they may be used freely.
// =====================================================================
import { swRng, swInt, swPick, swGcd, swImproper, swMoney } from "../../syllabus-kit.js";

// A proper fraction n/d in simplest form with d in [lowest, highest].
function properFraction(rng, lowest, highest) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const denominator = swInt(rng, lowest, highest);
    const numerator = swInt(rng, 1, denominator - 1);
    if (swGcd(numerator, denominator) === 1) return { numerator, denominator };
  }
  return { numerator: 3, denominator: 4 };
}

// A part out of a total that DOES simplify (so "simplest form" matters).
function reduciblePart(rng, totals) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const total = swPick(rng, totals);
    const part = swInt(rng, 2, total - 2);
    if (swGcd(part, total) > 1) return { part, total };
  }
  return { part: 12, total: 20 };
}

// "1 unit = 24 ÷ 4 = 6. 3 units = 3 × 6 = 18" — the units method for n/d of d × unit.
function unitsWorking(numerator, denominator, unit, show) {
  const first = `1 unit = ${show(denominator * unit)} ÷ ${denominator} = ${show(unit)}`;
  return numerator === 1 ? first : `${first}. ${numerator} units = ${numerator} × ${show(unit)} = ${show(numerator * unit)}`;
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

  // ---------- Fraction of a set: part out of the whole set ----------
  // 1. Count a set (already in simplest form).
  addItem(() => {
    const fraction = properFraction(rng, 5, 11);
    return {
      q: `There are ${fraction.denominator} marbles. ${fraction.numerator} of them ${fraction.numerator === 1 ? "is" : "are"} red. What fraction of the marbles are red?`,
      a: `${fraction.numerator}/${fraction.denominator}`,
      w: `Part over the whole set: ${fraction.numerator} red out of ${fraction.denominator} = ${fraction.numerator}/${fraction.denominator}`,
    };
  });
  // 2. "out of" wording.
  addItem(() => {
    const fraction = properFraction(rng, 7, 13);
    const thing = swPick(rng, [["pupils", "wear glasses"], ["cupcakes", "have pink icing"], ["books", "are storybooks"]]);
    return {
      q: `${fraction.numerator} out of ${fraction.denominator} ${thing[0]} ${thing[1]}. What fraction of the ${thing[0]} ${thing[1]}?`,
      a: `${fraction.numerator}/${fraction.denominator}`,
      w: `Part over the whole set: ${fraction.numerator} out of ${fraction.denominator} = ${fraction.numerator}/${fraction.denominator}`,
    };
  });
  // 3. Simplest form of "a out of b".
  addItem(() => {
    const { part, total } = reduciblePart(rng, [6, 8, 9, 10, 12]);
    return { q: `Write ${part} out of ${total} as a fraction in simplest form.`, a: swImproper(part, total), w: `Divide both by ${swGcd(part, total)}: ${part}/${total} = ${swImproper(part, total)}` };
  });
  // 4. A set that simplifies.
  addItem(() => {
    const { part, total } = reduciblePart(rng, [15, 16, 18, 20, 24]);
    return {
      q: `${part} of the ${total} counters in a bag are blue. What fraction of the counters are blue? Give your answer in simplest form.`,
      a: swImproper(part, total),
      w: `${part}/${total}: divide both by ${swGcd(part, total)} = ${swImproper(part, total)}`,
    };
  });
  // 5. The OTHER part of the set.
  addItem(() => {
    let total, boys;
    do { total = swPick(rng, [24, 28, 30, 32, 36, 40]); boys = swInt(rng, 8, total - 8); } while (swGcd(total - boys, total) === 1);
    return {
      q: `A class has ${total} pupils. ${boys} of them are boys. What fraction of the class are girls? Give your answer in simplest form.`,
      a: swImproper(total - boys, total),
      w: `Girls: ${total} − ${boys} = ${total - boys}. ${total - boys}/${total} in simplest form = ${swImproper(total - boys, total)}`,
    };
  });
  // 6. Three kinds in one set.
  addItem(() => {
    let apples, oranges, pears;
    do { apples = swInt(rng, 2, 9); oranges = swInt(rng, 2, 9); pears = swInt(rng, 2, 9); } while (swGcd(apples, apples + oranges + pears) === 1);
    return {
      q: `A basket has ${apples} apples, ${oranges} oranges and ${pears} pears. What fraction of the fruits are apples? Give your answer in simplest form.`,
      a: swImproper(apples, apples + oranges + pears),
      w: `Total: ${apples} + ${oranges} + ${pears} = ${apples + oranges + pears}. ${apples}/${apples + oranges + pears} in simplest form = ${swImproper(apples, apples + oranges + pears)}`,
    };
  });

  // ---------- Fraction of a number: 1 unit, then the units we want ----------
  const ofNumber = (numerator, denominator, unit) => ({ q: `${numerator}/${denominator} of ${denominator * unit} =`, a: String(numerator * unit), w: unitsWorking(numerator, denominator, unit, String) });
  // 7. a half
  addItem(() => ofNumber(1, 2, swInt(rng, 6, 25)));
  // 8. a unit fraction
  addItem(() => ofNumber(1, swInt(rng, 3, 9), swInt(rng, 3, 9)));
  // 9. two thirds
  addItem(() => ofNumber(2, 3, swInt(rng, 4, 12)));
  // 10. three quarters
  addItem(() => ofNumber(3, 4, swInt(rng, 4, 12)));
  // 11. fifths or sixths
  addItem(() => { const f = properFraction(rng, 5, 6); return ofNumber(f.numerator === 1 ? 2 + (f.denominator === 5 ? 1 : 0) : f.numerator, f.denominator, swInt(rng, 4, 11)); });
  // 12. sevenths to ninths (the harder tables)
  addItem(() => { const f = properFraction(rng, 7, 9); return ofNumber(Math.max(2, f.numerator), f.denominator, swInt(rng, 4, 9)); });
  // 13. money
  addItem(() => {
    const f = properFraction(rng, 4, 9);
    const unit = swInt(rng, 3, 12);
    return { q: `${f.numerator}/${f.denominator} of ${swMoney(f.denominator * unit)} =`, a: swMoney(f.numerator * unit), w: unitsWorking(f.numerator, f.denominator, unit, swMoney) };
  });

  // ---------- Word problems: what is left, the other part, how many more ----------
  // 14. How many are NOT …
  addItem(() => {
    const f = properFraction(rng, 4, 10);
    const unit = swInt(rng, 3, 9);
    return {
      q: `A box has ${f.denominator * unit} sweets. ${f.numerator}/${f.denominator} of them are red. How many sweets are not red?`,
      a: `${(f.denominator - f.numerator) * unit} sweets`,
      w: `1 unit = ${f.denominator * unit} ÷ ${f.denominator} = ${unit}. Not red: ${f.denominator - f.numerator} units = ${f.denominator - f.numerator} × ${unit} = ${(f.denominator - f.numerator) * unit}`,
    };
  });
  // 15. How many are left …
  addItem(() => {
    const f = properFraction(rng, 4, 10);
    const unit = swInt(rng, 3, 9);
    return {
      q: `Ravi had ${f.denominator * unit} stickers. He gave away ${f.numerator}/${f.denominator} of them. How many stickers did he have left?`,
      a: `${(f.denominator - f.numerator) * unit} stickers`,
      w: `1 unit = ${f.denominator * unit} ÷ ${f.denominator} = ${unit}. Left: ${f.denominator - f.numerator} units = ${f.denominator - f.numerator} × ${unit} = ${(f.denominator - f.numerator) * unit}`,
    };
  });
  // 16. How many more (two parts of the same set)
  addItem(() => {
    let f;
    do { f = properFraction(rng, 5, 10); } while (f.numerator * 2 >= f.denominator);
    const unit = swInt(rng, 3, 9);
    return {
      q: `There are ${f.denominator * unit} pupils in a hall. ${f.numerator}/${f.denominator} of them are boys and the rest are girls. How many more girls than boys are there?`,
      a: String((f.denominator - 2 * f.numerator) * unit),
      w: `1 unit = ${f.denominator * unit} ÷ ${f.denominator} = ${unit}. Girls ${f.denominator - f.numerator} units, boys ${f.numerator}: ${f.denominator - 2 * f.numerator} × ${unit} = ${(f.denominator - 2 * f.numerator) * unit}`,
    };
  });

  // ---------- Working backwards: from a part to the whole set ----------
  // 17. A unit fraction of a number is known.
  addItem(() => {
    const denominator = swInt(rng, 3, 9);
    const unit = swInt(rng, 4, 12);
    return { q: `1/${denominator} of a number is ${unit}. What is the number?`, a: String(denominator * unit), w: `1 unit = ${unit}, so ${denominator} units = ${denominator} × ${unit} = ${denominator * unit}` };
  });
  // 18. A non-unit fraction of a number is known.
  addItem(() => {
    let f;
    do { f = properFraction(rng, 3, 9); } while (f.numerator === 1);
    const unit = swInt(rng, 3, 9);
    return { q: `${f.numerator}/${f.denominator} of a number is ${f.numerator * unit}. What is the number?`, a: String(f.denominator * unit),
      w: `1 unit = ${f.numerator * unit} ÷ ${f.numerator} = ${unit}. ${f.denominator} units = ${f.denominator} × ${unit} = ${f.denominator * unit}` };
  });
  // 19. A part of a set is known.
  addItem(() => {
    let f;
    do { f = properFraction(rng, 4, 9); } while (f.numerator === 1);
    const unit = swInt(rng, 3, 9);
    return {
      q: `${f.numerator}/${f.denominator} of the beads in a jar are red. There are ${f.numerator * unit} red beads. How many beads are there in the jar?`,
      a: `${f.denominator * unit} beads`,
      w: `1 unit = ${f.numerator * unit} ÷ ${f.numerator} = ${unit}. ${f.denominator} units = ${f.denominator} × ${unit} = ${f.denominator * unit}`,
    };
  });
  // 20. What is LEFT is known.
  addItem(() => {
    const f = properFraction(rng, 4, 9);
    const unit = swInt(rng, 3, 9);
    return {
      q: `Mei gave away ${f.numerator}/${f.denominator} of her cards and had ${(f.denominator - f.numerator) * unit} cards left. How many cards did she have at first?`,
      a: `${f.denominator * unit} cards`,
      w: `Left = ${f.denominator - f.numerator} units = ${(f.denominator - f.numerator) * unit}, 1 unit = ${unit}. At first: ${f.denominator} × ${unit} = ${f.denominator * unit}`,
    };
  });

  // ---------- Two spares (used only if a sheet asks for more than 20) ----------
  // 21. Compare two fractions of numbers.
  addItem(() => {
    let first, second, firstUnit, secondUnit;
    do {   // two different amounts, so "which is more" always has one answer
      first = properFraction(rng, 3, 6);
      second = properFraction(rng, 3, 6);
      firstUnit = swInt(rng, 3, 9);
      secondUnit = swInt(rng, 3, 9);
    } while (first.numerator * firstUnit === second.numerator * secondUnit);
    const firstValue = first.numerator * firstUnit;
    const secondValue = second.numerator * secondUnit;
    const answer = firstValue === secondValue ? "They are equal" : (firstValue > secondValue
      ? `${first.numerator}/${first.denominator} of ${first.denominator * firstUnit}`
      : `${second.numerator}/${second.denominator} of ${second.denominator * secondUnit}`);
    return {
      q: `Which is more: ${first.numerator}/${first.denominator} of ${first.denominator * firstUnit} or ${second.numerator}/${second.denominator} of ${second.denominator * secondUnit}?`,
      a: `${answer} (${firstValue} and ${secondValue})`,
      w: `${first.numerator}/${first.denominator} of ${first.denominator * firstUnit} = ${firstValue}; ${second.numerator}/${second.denominator} of ${second.denominator * secondUnit} = ${secondValue}. More = ${answer}`,
    };
  });
  // 22. Two fractions of the same set.
  addItem(() => {
    const unit = swInt(rng, 3, 9);
    return {
      q: `A shop has ${8 * unit} balloons. 1/4 of them are red and 3/8 of them are yellow. The rest are green. How many green balloons are there?`,
      a: `${3 * unit} balloons`,
      w: `1/4 = 2/8, so green = 1 − 2/8 − 3/8 = 3/8. 3/8 of ${8 * unit} = 3 × ${unit} = ${3 * unit}`,
    };
  });

  return items;
}

export default {
  id: "p4-06-fraction-of-a-set",
  appTitle: "Fraction of a Set",
  notes: {
    big: "A fraction can be part of a whole SET of things, like a bag of marbles or a class of pupils. The denominator counts everything in the set and the numerator counts the part we want. To find a fraction of a number, divide by the denominator to get 1 unit, then multiply by the numerator.",
    learn: [
      "I can say what fraction of a set has something, e.g. 3 out of 8 marbles are red, so 3/8 of the marbles are red.",
      "I can write a fraction of a set in simplest form by putting the set into equal groups.",
      "I can find a fraction of a number, e.g. 3/4 of 24, by finding 1 unit first.",
      "I can draw a bar model to find a part, what is left or how many more.",
      "I can work backwards from a part to find the whole set.",
    ],
    keyIdeas: [
      { title: "Part out of the whole set", text: "Fraction of a set = number in the part / number in the whole set.\n3 red marbles out of 8 marbles: 3/8 of the marbles are red." },
      { title: "Count everything for the denominator", text: "3 apples, 5 oranges and 4 pears make 12 fruits.\nPears = 4/12 = 1/3 of the fruits (not 4/8)." },
      { title: "Simplest form: equal groups", text: "12 out of 20 marbles are red. Put them in groups of 4: 3 red groups out of 5 groups.\n12/20 = 3/5." },
      { title: "The unit method", text: "3/4 of 24: 1 unit = 24 ÷ 4 = 6\n3 units = 3 × 6 = 18\nDivide by the denominator first, then multiply by the numerator." },
      { title: "Working backwards", text: "2/5 of the beads are 14 beads.\n2 units = 14, 1 unit = 14 ÷ 2 = 7, 5 units = 5 × 7 = 35 beads." },
    ],
    example: {
      question: "There are 40 pupils in a hall. 3/8 of them are girls. How many boys are there?",
      steps: [
        "Draw a bar for the 40 pupils and cut it into 8 equal units. Girls are 3 units.",
        "Boys = 8 − 3 = 5 units.",
        "8 units = 40, so 1 unit = 40 ÷ 8 = 5.",
        "5 units = 5 × 5 = 25.",
        "Check: girls = 3 × 5 = 15, and 15 + 25 = 40.",
      ],
      answer: "There are 25 boys.",
    },
    vocab: [
      { term: "set", meaning: "a group of things taken as one whole, e.g. all the marbles in a bag" },
      { term: "numerator", meaning: "the top number: how many are in the part we want" },
      { term: "denominator", meaning: "the bottom number: how many equal parts make the whole set" },
      { term: "simplest form", meaning: "no number except 1 divides both the numerator and the denominator, e.g. 3/5" },
      { term: "unit", meaning: "one equal part of the bar model; 1 unit = total ÷ denominator" },
    ],
    watchOut: [
      "The denominator is the WHOLE set: 3 red and 5 blue marbles means 3/8 are red, not 3/5.",
      "1 unit is not the answer: 3/4 of 20 is 3 × 5 = 15, not 5.",
      "Read what is asked: the part that is left is (denominator − numerator) units.",
    ],
  },
  drill: {
    title: "Quick drill: fraction of a set",
    instructions: "Work out each answer. Give every fraction in its simplest form. For a fraction of a number, find 1 unit first.",
    make(seed) {
      return makeDrillItems(seed);
    },
  },
  problemSums: [
    {
      id: "sw27_p4_06_q1",
      title: "Red and blue beads",
      marks: 2,
      los: ["P4.FR.2.1"],
      text: "There are 48 beads in a box. 3/8 of them are red and the rest are blue.\n(a) What fraction of the beads are blue?\n(b) How many blue beads are there?",
      expected: "(a) 5/8 (b) 30 blue beads",
      working: [
        "(a) The whole box is 8/8. Blue = 8/8 − 3/8 = 5/8.",
        "(b) 8 units = 48, so 1 unit = 48 ÷ 8 = 6.",
        "Blue beads = 5 units = 5 × 6 = 30.",
      ],
    },
    {
      id: "sw27_p4_06_q2",
      title: "Boys and girls in a class",
      marks: 3,
      los: ["P4.FR.2.1"],
      text: "A class has 36 pupils. 4/9 of them are boys and the rest are girls.\n(a) How many girls are there?\n(b) How many more girls than boys are there?",
      expected: "(a) 20 girls (b) 4 more girls",
      working: [
        "9 units = 36, so 1 unit = 36 ÷ 9 = 4.",
        "Boys = 4 units = 4 × 4 = 16.",
        "(a) Girls = 9 − 4 = 5 units = 5 × 4 = 20. (Check: 36 − 16 = 20.)",
        "(b) Difference = 5 units − 4 units = 1 unit = 4.",
        "There are 4 more girls than boys.",
      ],
    },
    {
      id: "sw27_p4_06_q3",
      title: "Mrs Lim's shopping",
      marks: 4,
      los: ["P4.FR.2.1"],
      text: "Mrs Lim had $96. She spent 1/4 of her money on a dress and 3/8 of her money on a pair of shoes.\n(a) How much money did she spend altogether?\n(b) What fraction of her money did she have left? Give your answer in simplest form.",
      expected: "(a) $60 (b) 3/8",
      working: [
        "Dress: 1/4 of $96. 1 unit = $96 ÷ 4 = $24, so the dress cost $24.",
        "Shoes: 3/8 of $96. 1 unit = $96 ÷ 8 = $12, so the shoes cost 3 × $12 = $36.",
        "(a) Money spent = $24 + $36 = $60.",
        "Money left = $96 − $60 = $36.",
        "(b) Fraction left = 36/96 = (36 ÷ 12)/(96 ÷ 12) = 3/8.",
      ],
    },
    {
      id: "sw27_p4_06_q4",
      title: "Jun Wei's stickers",
      marks: 5,
      los: ["P4.FR.2.1"],
      text: "Jun Wei had some stickers. He gave 2/5 of his stickers to his brother and 15 stickers to his friend. He had 21 stickers left.\n(a) How many stickers did Jun Wei have at first?\n(b) What fraction of his stickers did he give to his friend? Give your answer in simplest form.",
      expected: "(a) 60 stickers (b) 1/4",
      working: [
        "Draw a bar of 5 units for all his stickers. The brother got 2 units.",
        "The other 5 − 2 = 3 units are the stickers for his friend and the stickers left.",
        "3 units = 15 + 21 = 36.",
        "1 unit = 36 ÷ 3 = 12.",
        "(a) At first: 5 units = 5 × 12 = 60 stickers.",
        "(b) Friend's fraction = 15/60 = (15 ÷ 15)/(60 ÷ 15) = 1/4.",
      ],
    },
  ],
};
