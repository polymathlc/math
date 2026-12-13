// =====================================================================
// P4 · Topic 02 · Factors and Multiples  (Term 1, Weeks 3–5)
//
// MOE Primary Mathematics Syllabus (2021) objectives taught here:
//   P4.WN.2.1  factors, multiples and their relationship
//   P4.WN.2.2  determining if a 1-digit number is a factor of a given
//              number within 100
//   P4.WN.2.3  finding the common factors of two given numbers
//   P4.WN.2.4  determining if a number is a multiple of a given 1-digit
//              number
//   P4.WN.2.5  finding the common multiples of two given 1-digit numbers
//
// The worksheet content for the 🗺️ Syllabus Worksheets page: the notes
// page (with the QR to concept-apps/p4/02-factors-and-multiples.html),
// a 20-item drill that is rebuilt identically from its seed, and four
// built-in problem sums. Plain-text notation only (see syllabus-kit.js).
// P4 skills only: no HCF / LCM names, no ratio, no fractions.
// =====================================================================
import { swRng, swInt, swPick, swShuffle, swGcd, swLcm } from "../../syllabus-kit.js";

// Every factor of a whole number, smallest first.
function factorsOf(number) {
  const factors = [];
  for (let candidate = 1; candidate <= number; candidate++) {
    if (number % candidate === 0) factors.push(candidate);
  }
  return factors;
}

// The factors two numbers share, smallest first.
function commonFactorsOf(first, second) {
  return factorsOf(first).filter((factor) => second % factor === 0);
}

// "1, 2, 3, 6" — the way a list is written in the answer key.
function listText(numbers) {
  return numbers.join(", ");
}

// "1 × 12, 2 × 6, 3 × 4" — the factor pairs of a number.
function pairsText(number) {
  return factorsOf(number).filter((factor) => factor * factor <= number).map((factor) => `${factor} × ${number / factor}`).join(", ");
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

  // ---------- P4.WN.2.1 — factors, multiples and their relationship ----------
  // 1. a times-table fact → "multiple"
  addItem(() => {
    const first = swInt(rng, 3, 9);
    const second = swInt(rng, 3, 9);
    return { q: `${first} × ${second} = ${first * second}. So ${first * second} is a ________ of ${second}.`, a: "multiple",
      w: `${first} × ${second} gives ${first * second}, so ${first * second} is in the ${second} times table: a multiple of ${second}.` };
  });
  // 2. a times-table fact → "factor"
  addItem(() => {
    const first = swInt(rng, 3, 9);
    const second = swInt(rng, 4, 9);
    return { q: `${first} × ${second} = ${first * second}. So ${first} is a ________ of ${first * second}.`, a: "factor",
      w: `${first} divides ${first * second} exactly (${first * second} ÷ ${first} gives ${second}), so ${first} is a factor of ${first * second}.` };
  });
  // 3. the first five multiples of a 1-digit number
  addItem(() => {
    const number = swInt(rng, 3, 9);
    return { q: `Write the first five multiples of ${number}.`, a: listText([1, 2, 3, 4, 5].map((k) => k * number)),
      w: `Count on in ${number}s: ${number} × 1, × 2, × 3, × 4, × 5 = ${listText([1, 2, 3, 4, 5].map((k) => k * number))}` };
  });
  // 4. a missing factor
  addItem(() => {
    const first = swInt(rng, 3, 9);
    const second = swInt(rng, 6, 12);
    return { q: `Fill in the missing factor: ${first} × ___ = ${first * second}`, a: String(second), w: `Divide: ${first * second} ÷ ${first} = ${second}` };
  });
  // 5. all the factors of a small number
  addItem(() => {
    const number = swPick(rng, [12, 15, 16, 18, 20, 21, 22, 26, 27, 28]);
    return { q: `List all the factors of ${number}.`, a: listText(factorsOf(number)), w: `Factor pairs: ${pairsText(number)}. Factors = ${listText(factorsOf(number))}` };
  });

  // ---------- P4.WN.2.2 — is a 1-digit number a factor? ----------
  // 6. yes: the division is exact
  addItem(() => {
    const divisor = swInt(rng, 3, 9);
    const quotient = swInt(rng, 6, Math.floor(100 / divisor));
    const number = divisor * quotient;
    return { q: `Is ${divisor} a factor of ${number}? Write Yes or No.`, a: `Yes (${number} ÷ ${divisor} = ${quotient})`,
      w: `${number} ÷ ${divisor} = ${quotient} with no remainder, so ${divisor} is a factor: Yes` };
  });
  // 7. no: there is a remainder
  addItem(() => {
    const divisor = swInt(rng, 3, 9);
    const quotient = swInt(rng, 5, Math.floor(99 / divisor) - 1);
    const remainder = swInt(rng, 1, divisor - 1);
    const number = divisor * quotient + remainder;
    return { q: `Is ${divisor} a factor of ${number}? Write Yes or No.`, a: `No (${number} ÷ ${divisor} = ${quotient} R ${remainder})`,
      w: `${number} ÷ ${divisor} = ${quotient} R ${remainder}. There is a remainder, so No` };
  });
  // 8. the odd one out: which is NOT a factor?
  addItem(() => {
    const number = swPick(rng, [24, 36, 40, 48, 60, 72, 84, 90]);
    const factors = [];
    const notFactors = [];
    for (let candidate = 2; candidate <= 12; candidate++) (number % candidate === 0 ? factors : notFactors).push(candidate);
    const chosen = swShuffle(rng, factors).slice(0, 3);
    const odd = swPick(rng, notFactors);
    const options = chosen.concat([odd]).sort((x, y) => x - y);
    return { q: `Which of these is NOT a factor of ${number}?  ${options.join(",  ")}`, a: String(odd),
      w: `${chosen.slice().sort((x, y) => x - y).join(", ")} divide ${number} exactly, but ${number} ÷ ${odd} = ${Math.floor(number / odd)} R ${number % odd}. Answer = ${odd}` };
  });
  // 9. every 1-digit factor of a number
  addItem(() => {
    const number = swPick(rng, [30, 42, 45, 56, 60, 63, 70, 72, 84, 90]);
    const digits = [2, 3, 4, 5, 6, 7, 8, 9].filter((digit) => number % digit === 0);
    return { q: `Which of the numbers 2, 3, 4, 5, 6, 7, 8, 9 are factors of ${number}?`, a: listText(digits),
      w: `They divide exactly: ${number} = ${digits.map((digit) => `${digit} × ${number / digit}`).join(" = ")}` };
  });
  // 10. how many factors?
  addItem(() => {
    const number = swPick(rng, [16, 18, 20, 24, 30, 32, 36, 40, 45, 48]);
    return { q: `How many factors does ${number} have?`, a: `${factorsOf(number).length} (${listText(factorsOf(number))})`,
      w: `Factor pairs: ${pairsText(number)}. Number of factors = ${factorsOf(number).length}` };
  });

  // ---------- P4.WN.2.4 — is it a multiple of a 1-digit number? ----------
  // 11. yes or no
  addItem(() => {
    const divisor = swInt(rng, 3, 9);
    const quotient = swInt(rng, 5, Math.floor(98 / divisor));
    if (rng() < 0.5) {
      const number = divisor * quotient;
      return { q: `Is ${number} a multiple of ${divisor}? Write Yes or No.`, a: `Yes (${divisor} × ${quotient} = ${number})`,
      w: `${number} is in the ${divisor} times table: ${divisor} × ${quotient} = ${number}` };
    }
    const remainder = swInt(rng, 1, divisor - 1);
    const number = divisor * quotient + remainder;
    return { q: `Is ${number} a multiple of ${divisor}? Write Yes or No.`, a: `No (${number} ÷ ${divisor} = ${quotient} R ${remainder})`,
      w: `${number} ÷ ${divisor} = ${quotient} R ${remainder}. There is a remainder, so No` };
  });
  // 12. pick the multiples out of four numbers
  addItem(() => {
    const divisor = swInt(rng, 4, 9);
    const top = Math.floor((100 - divisor) / divisor);
    const picks = swShuffle(rng, Array.from({ length: top - 3 }, (_, i) => i + 4)).slice(0, 4);
    const multiples = [picks[0] * divisor, picks[1] * divisor];
    const others = [picks[2] * divisor + swInt(rng, 1, divisor - 1), picks[3] * divisor + swInt(rng, 1, divisor - 1)];
    const options = swShuffle(rng, multiples.concat(others));
    return {
      q: `Which of these numbers are multiples of ${divisor}?  ${options.join(",  ")}`,
      a: listText(multiples.slice().sort((x, y) => x - y)),
      w: `${multiples[0]} = ${divisor} × ${picks[0]} and ${multiples[1]} = ${divisor} × ${picks[1]}; the other two leave a remainder.`,
    };
  });
  // 13. the smallest multiple greater than a number
  addItem(() => {
    const divisor = swInt(rng, 6, 9);
    let limit = swInt(rng, 40, 90);
    if (limit % divisor === 0) limit += 1;
    return { q: `What is the smallest multiple of ${divisor} that is greater than ${limit}?`, a: String((Math.floor(limit / divisor) + 1) * divisor),
      w: `${limit} ÷ ${divisor} = ${Math.floor(limit / divisor)} R ${limit % divisor}, so the next multiple is ${divisor} × ${Math.floor(limit / divisor) + 1} = ${(Math.floor(limit / divisor) + 1) * divisor}` };
  });

  // ---------- P4.WN.2.3 — common factors ----------
  const factorPairs = [[12, 18], [16, 24], [20, 30], [15, 25], [18, 27], [14, 21], [24, 32], [30, 45], [28, 42], [36, 48], [24, 30], [20, 28]];
  // 14 and 15. list the common factors
  for (let k = 0; k < 2; k++) {
    addItem(() => {
      const [first, second] = swPick(rng, factorPairs);
      return { q: `List all the common factors of ${first} and ${second}.`, a: listText(commonFactorsOf(first, second)),
      w: `The greatest common factor is ${swGcd(first, second)}, so the common factors are the factors of ${swGcd(first, second)} = ${listText(commonFactorsOf(first, second))}` };
    });
  }
  // 16. the greatest common factor
  addItem(() => {
    const [first, second] = swPick(rng, [[24, 36], [30, 42], [32, 48], [27, 45], [40, 56], [36, 54], [42, 70], [45, 60], [48, 72], [56, 84]]);
    return { q: `What is the greatest common factor of ${first} and ${second}?`, a: String(swGcd(first, second)),
      w: `${first} = ${swGcd(first, second)} × ${first / swGcd(first, second)}, ${second} = ${swGcd(first, second)} × ${second / swGcd(first, second)}, and ${first / swGcd(first, second)}, ${second / swGcd(first, second)} share only 1. Answer = ${swGcd(first, second)}` };
  });

  // ---------- P4.WN.2.5 — common multiples of two 1-digit numbers ----------
  // 17. the first three common multiples
  addItem(() => {
    const [first, second] = swPick(rng, [[2, 3], [2, 5], [3, 4], [4, 6], [3, 5], [2, 7], [4, 5], [6, 8], [6, 9], [3, 8]]);
    const common = swLcm(first, second);
    return { q: `Write the first three common multiples of ${first} and ${second}.`, a: listText([common, 2 * common, 3 * common]),
      w: `The first number in both times tables is ${common}; then keep adding ${common} = ${listText([common, 2 * common, 3 * common])}` };
  });
  // 18. the smallest common multiple
  addItem(() => {
    const [first, second] = swPick(rng, [[4, 6], [6, 8], [6, 9], [4, 9], [5, 6], [3, 7], [7, 8], [5, 8], [4, 7], [8, 9]]);
    return { q: `What is the smallest common multiple of ${first} and ${second}?`, a: String(swLcm(first, second)),
      w: `Count in ${second}s: ${Array.from({ length: swLcm(first, second) / second }, (_, i) => (i + 1) * second).join(", ")}. First one in the ${first} times table = ${swLcm(first, second)}` };
  });
  // 19. the common multiple inside a short range (exactly one fits)
  addItem(() => {
    const [first, second] = swPick(rng, [[3, 4], [4, 6], [2, 7], [3, 5], [6, 8], [6, 9], [4, 5], [3, 8], [2, 9], [4, 7]]);
    const common = swLcm(first, second);
    const choices = [];
    for (let k = 2; k * common <= 96; k++) if (k * common >= 30) choices.push(k * common);
    const target = choices.length ? swPick(rng, choices) : common;
    const low = target - swInt(rng, 1, 5);
    const high = target + swInt(rng, 1, 5);
    return { q: `A number is a multiple of ${first} and also a multiple of ${second}. It is between ${low} and ${high}. What is the number?`, a: String(target),
      w: `Common multiples of ${first} and ${second} are multiples of ${common}. The one between ${low} and ${high} = ${target}` };
  });
  // 20. factors and multiples together
  addItem(() => {
    const number = swPick(rng, [36, 48, 60, 72, 84, 90, 96]);
    const options = [3, 4, 6].filter((digit) => number % digit === 0);
    const divisor = swPick(rng, options);
    const fits = factorsOf(number).filter((factor) => factor >= 10 && factor % divisor === 0);
    return { q: `List all the 2-digit numbers that are factors of ${number} and also multiples of ${divisor}.`, a: listText(fits),
      w: `2-digit factors of ${number}: ${listText(factorsOf(number).filter((factor) => factor >= 10))}. In the ${divisor} times table = ${listText(fits)}` };
  });

  return items;
}

export default {
  id: "p4-02-factors-and-multiples",
  appTitle: "Factors and Multiples",

  notes: {
    big: "3 × 4 = 12 tells you two things at once: 3 and 4 are FACTORS of 12, and 12 is a MULTIPLE of 3 and of 4. A factor divides a number exactly, with nothing left over. Multiples are what you get when you multiply a number by 1, 2, 3, 4, …",
    learn: [
      "I can explain how factors and multiples are linked, using a multiplication fact.",
      "I can tell whether a 1-digit number is a factor of a number up to 100 by dividing and looking at the remainder.",
      "I can list all the factors of a number in pairs, and find the common factors of two numbers.",
      "I can tell whether a number is a multiple of a 1-digit number.",
      "I can find the common multiples of two 1-digit numbers, including the smallest one.",
    ],
    keyIdeas: [
      {
        title: "One fact, two words",
        text: "6 × 4 = 24\n6 and 4 are factors of 24.\n24 is a multiple of 6 and a multiple of 4.\nEvery number has 1 and itself as factors.",
      },
      {
        title: "All the factors: find them in pairs",
        text: "Factors of 18: 1 × 18, 2 × 9, 3 × 6.\nStop when the pairs start to repeat.\nFactors of 18: 1, 2, 3, 6, 9, 18",
      },
      {
        title: "Is it a factor? Divide.",
        text: "Remainder 0 → it IS a factor. 84 ÷ 7 = 12, so 7 is a factor of 84.\nA remainder → it is NOT. 50 ÷ 6 = 8 R 2.\nQuick checks: 2 (even number), 5 (ends in 0 or 5), 3 (digits add to a multiple of 3).",
      },
      {
        title: "Common factors",
        text: "List the factors of both numbers and circle the ones in BOTH lists.\n12: 1, 2, 3, 4, 6, 12\n18: 1, 2, 3, 6, 9, 18\nCommon factors: 1, 2, 3, 6 (greatest: 6)",
      },
      {
        title: "Common multiples",
        text: "List the multiples of each number and look for ones in BOTH lists.\n4: 4, 8, 12, 16, 20, 24, …\n6: 6, 12, 18, 24, …\nCommon multiples: 12, 24, 36, … (smallest: 12)",
      },
    ],
    example: {
      question: "Ravi has 24 red marbles and 40 blue marbles. He puts all of them into bags. Every bag has the same number of red marbles and the same number of blue marbles, with none left over. What is the greatest number of bags he can use?",
      steps: [
        "The number of bags must divide 24 exactly AND divide 40 exactly, so it is a common factor of 24 and 40.",
        "Factors of 24: 1, 2, 3, 4, 6, 8, 12, 24",
        "Factors of 40: 1, 2, 4, 5, 8, 10, 20, 40",
        "Common factors: 1, 2, 4, 8. The greatest is 8.",
        "Check: 24 ÷ 8 = 3 red marbles and 40 ÷ 8 = 5 blue marbles in each bag ✓",
      ],
      answer: "8 bags",
    },
    vocab: [
      { term: "factor", meaning: "a number that divides another number exactly (4 is a factor of 12)" },
      { term: "multiple", meaning: "the answer when a number is multiplied by 1, 2, 3, … (12 is a multiple of 4)" },
      { term: "factor pair", meaning: "two numbers that multiply to give the number (2 and 6 for 12)" },
      { term: "common factor", meaning: "a factor of both numbers (3 is a common factor of 12 and 18)" },
      { term: "common multiple", meaning: "a multiple of both numbers (12 is a common multiple of 4 and 6)" },
      { term: "remainder", meaning: "what is left over after dividing (50 ÷ 6 = 8 R 2)" },
    ],
    watchOut: [
      "Do not forget 1 and the number itself. The factors of 12 are 1, 2, 3, 4, 6 and 12.",
      "Do not mix up the two words. A factor is SMALLER than (or equal to) the number; a multiple is BIGGER than (or equal to) it. 3 is a factor of 12, not a multiple.",
      "The smallest common multiple is not always the two numbers multiplied. For 4 and 6 it is 12, not 24.",
    ],
  },

  drill: {
    title: "Quick drill: factors and multiples",
    instructions: "Divide to test a factor: no remainder means yes. List factors in pairs. List multiples by skip-counting.",
    make(seed) {
      return makeDrillItems(seed);
    },
  },

  problemSums: [
    {
      id: "sw27_p4_02_q1",
      title: "Sorting the numbers",
      marks: 2,
      los: ["P4.WN.2.1", "P4.WN.2.2", "P4.WN.2.4"],
      text: "Look at these numbers.\n4    9    12    18    27    36    45\n(a) Which of the numbers are factors of 36?\n(b) Which of the numbers are multiples of 9?",
      expected: "(a) 4, 9, 12, 18, 36 (b) 9, 18, 27, 36, 45",
      working: [
        "(a) Factors of 36: 1, 2, 3, 4, 6, 9, 12, 18, 36. From the list: 4, 9, 12, 18 and 36.",
        "27 and 45 are not factors: 36 ÷ 27 = 1 R 9, and 45 is greater than 36.",
        "(b) Multiples of 9: 9, 18, 27, 36, 45, … From the list: 9, 18, 27, 36 and 45. (4 and 12 are not: 12 ÷ 9 = 1 R 3.)",
      ],
    },
    {
      id: "sw27_p4_02_q2",
      title: "Gift bags of pencils and erasers",
      marks: 3,
      los: ["P4.WN.2.3", "P4.WN.2.1"],
      text: "Mrs Tan has 42 pencils and 56 erasers. She packs all of them into gift bags. Every gift bag has the same number of pencils and the same number of erasers, with none left over.\n(a) List the common factors of 42 and 56.\n(b) What is the greatest number of gift bags she can pack?\n(c) How many pencils and how many erasers are there in each of these gift bags?",
      expected: "(a) 1, 2, 7, 14 (b) 14 gift bags (c) 3 pencils and 4 erasers",
      working: [
        "(a) Factors of 42: 1, 2, 3, 6, 7, 14, 21, 42. Factors of 56: 1, 2, 4, 7, 8, 14, 28, 56",
        "Common factors of 42 and 56: 1, 2, 7, 14",
        "(b) The number of bags must be a common factor. The greatest is 14, so 14 gift bags.",
        "(c) Pencils in each bag = 42 ÷ 14 = 3, erasers in each bag = 56 ÷ 14 = 4 (14 × 3 = 42 ✓, 14 × 4 = 56 ✓)",
      ],
    },
    {
      id: "sw27_p4_02_q3",
      title: "Buses at the interchange",
      marks: 4,
      los: ["P4.WN.2.5", "P4.WN.2.4"],
      text: "Bus 12 leaves an interchange every 6 minutes. Bus 20 leaves the same interchange every 9 minutes. Both buses leave together at 7.00 a.m.\n(a) At what time do both buses next leave together?\n(b) How many times do both buses leave together from 7.00 a.m. to 8.00 a.m.? Count 7.00 a.m. too.\n(c) Bus 33 leaves the same interchange every 4 minutes. It also leaves at 7.00 a.m. After 7.00 a.m., at what time do all three buses first leave together?",
      expected: "(a) 7.18 a.m. (b) 4 times (c) 7.36 a.m.",
      working: [
        "(a) Multiples of 6: 6, 12, 18, 24, 30, 36, … Multiples of 9: 9, 18, 27, 36, …",
        "The smallest common multiple of 6 and 9 is 18, so they next leave together 18 minutes after 7.00 a.m., at 7.18 a.m.",
        "(b) Common multiples of 6 and 9 up to 60: 18, 36, 54. The next one, 72, is more than 60 minutes.",
        "Times together: 7.00 a.m., 7.18 a.m., 7.36 a.m., 7.54 a.m. → 4 times",
        "(c) The times for Buses 12 and 20 together are 18, 36, 54, … minutes after 7.00 a.m.",
        "18 ÷ 4 = 4 R 2 (not a multiple of 4); 36 ÷ 4 = 9 (a multiple of 4).",
        "So all three first leave together 36 minutes after 7.00 a.m., at 7.36 a.m.",
      ],
    },
    {
      id: "sw27_p4_02_q4",
      title: "Mrs Lim's cookies",
      marks: 5,
      los: ["P4.WN.2.1", "P4.WN.2.4", "P4.WN.2.5"],
      text: "Mrs Lim baked fewer than 100 cookies. If she packs them in boxes of 6, there are none left over. If she packs them in boxes of 8, there are also none left over.\n(a) List all the possible numbers of cookies she baked.\n(b) If she packs them in boxes of 9, there are also none left over. How many cookies did she bake?\n(c) She shares all the cookies equally among a group of more than 10 but fewer than 20 children, with none left over. How many children could there be in the group? Give all the possible answers.",
      expected: "(a) 24, 48, 72, 96 (b) 72 cookies (c) 12 or 18 children",
      working: [
        "(a) The number is a common multiple of 6 and 8. Multiples of 8: 8, 16, 24, 32, 40, 48, 56, 64, 72, 80, 88, 96",
        "Of these, the multiples of 6 are 24, 48, 72 and 96 (all fewer than 100).",
        "(b) 24 ÷ 9 = 2 R 6, 48 ÷ 9 = 5 R 3, 72 ÷ 9 = 8, 96 ÷ 9 = 10 R 6. Only 72 works: 72 cookies.",
        "(c) The number of children is a factor of 72: 1, 2, 3, 4, 6, 8, 9, 12, 18, 24, 36, 72",
        "The factors more than 10 but fewer than 20 are 12 and 18.",
        "There could be 12 children (6 cookies each) or 18 children (4 cookies each).",
      ],
    },
  ],
};
