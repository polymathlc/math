// =====================================================================
// P5 · Topic 01 · Numbers to 10 Million  (Term 1, Week 1)
// MOE 2021 objective: P5.WN.1.1 — reading and writing numbers in numerals
// and in words (numbers up to 10 million). The notes and the drill also
// revisit what supports it: place value from millions down to ones, the
// value of a digit, comparing and ordering, and rounding big numbers to
// the nearest thousand / ten thousand / hundred thousand / million.
//
// Notation is the bank's plain text: "\n" for a new line, a space between
// groups of three from five digits ("45 300", "4 096 250"), money "$4.50".
// =====================================================================
import { swRng, swInt, swPick, swShuffle, swFmt, swWords } from "../../syllabus-kit.js";

const PLACE_NAMES = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands", "millions"];
const PLACE_VALUES = [1, 10, 100, 1000, 10000, 100000, 1000000];

// The digits of a whole number, from the left (millions first for a 7-digit number).
function digitsOf(number) {
  return String(number).split("").map(Number);
}

// A 7-digit number whose seven digits are all different (so "the digit 7" is never ambiguous).
function sevenDigitNumberWithDifferentDigits(rng) {
  let digits = swShuffle(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 7);
  if (digits[0] === 0) {
    const swapWith = 1 + digits.slice(1).findIndex(digit => digit !== 0);
    [digits[0], digits[swapWith]] = [digits[swapWith], digits[0]];
  }
  return Number(digits.join(""));
}

// Round a whole number to the nearest multiple of `place` (halves round up).
function roundToNearest(number, place) {
  return Math.floor((number + place / 2) / place) * place;
}

// One line of rounding working: look at the digit on the right of the rounding place.
function roundWork(number, place, nextPlaceName) {
  const nextDigit = Math.floor(number / (place / 10)) % 10;
  const rounded = roundToNearest(number, place);
  return `The ${nextPlaceName} digit is ${nextDigit}, so round ${nextDigit >= 5 ? "up" : "down"}. Rounded number = ${swFmt(rounded)}`;
}

// A number built from its three periods: millions | thousands | ones.
function fromPeriods(millions, thousands, ones) {
  return millions * 1000000 + thousands * 1000 + ones;
}

function makeDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const add = (question, answer, working) => items.push({ q: question, a: String(answer), w: working });
  // Groups of three digits, read as "millions | thousands | ones".
  const groups = n => swFmt(n).split(" ").join(" | ");

  // ---- 1–3: words → numerals (6 digits, 7 digits, 7 digits with zero place holders) ----
  const sixDigitNumber = fromPeriods(0, swInt(rng, 101, 989), swInt(rng, 11, 989));
  add(`Write in numerals: ${swWords(sixDigitNumber)}`, swFmt(sixDigitNumber), `Write the thousands group, then the ones group, 3 digits each = ${swFmt(sixDigitNumber)}`);

  const sevenDigitNumber = fromPeriods(swInt(rng, 1, 9), swInt(rng, 110, 989), swInt(rng, 110, 989));
  add(`Write in numerals: ${swWords(sevenDigitNumber)}`, swFmt(sevenDigitNumber), `Write the millions, then the thousands and ones groups, 3 digits each = ${swFmt(sevenDigitNumber)}`);

  const smallThousands = swPick(rng, [swInt(rng, 1, 9), swInt(rng, 10, 99)]);
  const smallOnes = swPick(rng, [swInt(rng, 1, 9), swInt(rng, 10, 99), swInt(rng, 1, 9) * 100]);
  const numberWithZeros = fromPeriods(swInt(rng, 1, 9), smallThousands, smallOnes);
  add(`Write in numerals: ${swWords(numberWithZeros)}`, swFmt(numberWithZeros), `Every group after the millions has 3 digits, so fill the gaps with 0s = ${swFmt(numberWithZeros)}`);

  // ---- 4–5: numerals → words ----
  const roundNumber = fromPeriods(swInt(rng, 1, 9), swInt(rng, 1, 9) * 100 + swInt(rng, 1, 9) * 10, 0);
  add(`Write in words: ${swFmt(roundNumber)}`, swWords(roundNumber), `Read each group with its name: ${groups(roundNumber)}.`);

  const wordsNumberWithZeros = fromPeriods(swInt(rng, 1, 9), swInt(rng, 1, 99), swInt(rng, 1, 9) * 100 + swInt(rng, 1, 9) * 10);
  add(`Write in words: ${swFmt(wordsNumberWithZeros)}`, swWords(wordsNumberWithZeros), `Read each group with its name: ${groups(wordsNumberWithZeros)}.`);

  // ---- 6–7: place of a digit, value of a digit ----
  const placeNumber = sevenDigitNumberWithDifferentDigits(rng);
  const placeDigits = digitsOf(placeNumber);
  let placeIndex = swInt(rng, 0, 5);                      // counted from the left, never the ones place
  if (placeDigits[placeIndex] === 0) placeIndex = 0;       // ask about a digit that is not 0
  add(`In ${swFmt(placeNumber)}, which place is the digit ${placeDigits[placeIndex]} in?`, PLACE_NAMES[6 - placeIndex],
    `Count from the right: ones, tens, hundreds, … The ${placeDigits[placeIndex]} is digit ${7 - placeIndex} from the right = ${PLACE_NAMES[6 - placeIndex]}`);

  const valueNumber = sevenDigitNumberWithDifferentDigits(rng);
  const valueDigits = digitsOf(valueNumber);
  let valueIndex = swInt(rng, 0, 3);                      // millions … thousands, so the value is a big one
  if (valueDigits[valueIndex] === 0) valueIndex = 0;
  add(`What is the value of the digit ${valueDigits[valueIndex]} in ${swFmt(valueNumber)}?`, swFmt(valueDigits[valueIndex] * PLACE_VALUES[6 - valueIndex]),
    `It is in the ${PLACE_NAMES[6 - valueIndex]} place: ${valueDigits[valueIndex]} × ${swFmt(PLACE_VALUES[6 - valueIndex])} = ${swFmt(valueDigits[valueIndex] * PLACE_VALUES[6 - valueIndex])}`);

  // ---- 8: expanded form with one part missing ----
  const expandedPlaces = [6].concat(swShuffle(rng, [0, 1, 2, 3, 4, 5]).slice(0, 3)).sort((a, b) => b - a);
  const expandedParts = expandedPlaces.map(place => swInt(rng, 1, 9) * PLACE_VALUES[place]);
  const expandedTotal = expandedParts.reduce((sum, part) => sum + part, 0);
  const hiddenPart = swInt(rng, 1, 3);
  const expandedText = expandedParts.map((part, index) => index === hiddenPart ? "?" : swFmt(part)).join(" + ");
  add(`Find the missing number: ${swFmt(expandedTotal)} = ${expandedText}`, swFmt(expandedParts[hiddenPart]),
    `Take away the parts you know: ${swFmt(expandedTotal)} − ${swFmt(expandedTotal - expandedParts[hiddenPart])} = ${swFmt(expandedParts[hiddenPart])}`);

  // ---- 9: how the places are linked ----
  const linkFact = swPick(rng, [
    ["How many hundred thousands make 1 million?", "10", "1 000 000 ÷ 100 000 = 10"],
    ["How many ten thousands make 1 million?", "100", "1 000 000 ÷ 10 000 = 100"],
    ["How many thousands make 1 million?", "1000", "1 000 000 ÷ 1000 = 1000"],
    ["How many hundreds make 1 million?", swFmt(10000), "1 000 000 ÷ 100 = 10 000"],
    ["How many millions make 10 million?", "10", "10 000 000 ÷ 1 000 000 = 10"],
    ["How many hundred thousands make 10 million?", "100", "10 000 000 ÷ 100 000 = 100"],
  ]);
  add(linkFact[0], linkFact[1], linkFact[2]);

  // ---- 10–11: counting on and back across a million ----
  const countOnStart = fromPeriods(swInt(rng, 1, 8), 900 + swInt(rng, 1, 9) * 10 + swInt(rng, 0, 9), 0);
  add(`What is 100 000 more than ${swFmt(countOnStart)}?`, swFmt(countOnStart + 100000), `Add 1 to the hundred thousands: ${swFmt(countOnStart)} + 100 000 = ${swFmt(countOnStart + 100000)}`);

  const countBackStart = fromPeriods(swInt(rng, 2, 9), swInt(rng, 1, 9), swInt(rng, 0, 9) * 100);
  add(`What is 10 000 less than ${swFmt(countBackStart)}?`, swFmt(countBackStart - 10000), `Take 1 from the ten thousands: ${swFmt(countBackStart)} − 10 000 = ${swFmt(countBackStart - 10000)}`);

  // ---- 12: compare two numbers that start the same way ----
  const compareMillions = swInt(rng, 1, 9);
  const compareHundredThousands = swInt(rng, 0, 9);
  const compareTenThousands = swShuffle(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2);
  const compareFirst = compareMillions * 1000000 + compareHundredThousands * 100000 + compareTenThousands[0] * 10000 + swInt(rng, 0, 9999);
  const compareSecond = compareMillions * 1000000 + compareHundredThousands * 100000 + compareTenThousands[1] * 10000 + swInt(rng, 0, 9999);
  add(`Which is greater: ${swFmt(compareFirst)} or ${swFmt(compareSecond)}?`, swFmt(Math.max(compareFirst, compareSecond)),
    `Same millions and hundred thousands; compare the ten thousands: ${Math.max(compareTenThousands[0], compareTenThousands[1])} > ${Math.min(compareTenThousands[0], compareTenThousands[1])}.`);

  // ---- 13: order three numbers ----
  const orderMillions = swInt(rng, 1, 9);
  const orderHundredThousands = swShuffle(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2);
  const orderTenThousands = swShuffle(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 2);
  const orderNumbers = [
    orderMillions * 1000000 + orderHundredThousands[0] * 100000 + orderTenThousands[0] * 10000 + swInt(rng, 100, 9999),
    orderMillions * 1000000 + orderHundredThousands[0] * 100000 + orderTenThousands[1] * 10000 + swInt(rng, 100, 9999),
    orderMillions * 1000000 + orderHundredThousands[1] * 100000 + orderTenThousands[0] * 10000 + swInt(rng, 100, 9999),
  ];
  const orderShown = swShuffle(rng, orderNumbers);
  const orderSorted = orderNumbers.slice().sort((a, b) => a - b);
  add(`Arrange from the smallest to the greatest: ${orderShown.map(swFmt).join(", ")}`, orderSorted.map(swFmt).join(", "),
    "Compare place by place from the left: first the hundred thousands, then the ten thousands.");

  // ---- 14: a number pattern ----
  const patternStep = swPick(rng, [10000, 50000, 100000, 200000, 500000, 1000000]);
  const patternStart = fromPeriods(swInt(rng, 1, 5), 900 + swInt(rng, 0, 9) * 10, 0) - (patternStep >= 100000 ? 200000 : 0);
  const patternTerms = [0, 1, 2, 3].map(index => patternStart + index * patternStep);
  add(`Complete the pattern: ${patternTerms.slice(0, 3).map(swFmt).join(", ")}, ?`, swFmt(patternTerms[3]),
    `Each number is ${swFmt(patternStep)} more: ${swFmt(patternTerms[2])} + ${swFmt(patternStep)} = ${swFmt(patternTerms[3])}`);

  // ---- 15–18: rounding ----
  let roundThousand = fromPeriods(0, swInt(rng, 120, 989), swInt(rng, 101, 989));
  if (roundThousand % 1000 === 500) roundThousand += 37;
  add(`Round ${swFmt(roundThousand)} to the nearest thousand.`, swFmt(roundToNearest(roundThousand, 1000)), roundWork(roundThousand, 1000, "hundreds"));

  const roundTenThousand = fromPeriods(swInt(rng, 1, 9), swInt(rng, 101, 989), swInt(rng, 1, 999));
  add(`Round ${swFmt(roundTenThousand)} to the nearest ten thousand.`, swFmt(roundToNearest(roundTenThousand, 10000)), roundWork(roundTenThousand, 10000, "thousands"));

  // the hundred thousands digit is 9 and the ten thousands digit is 5 or more, so the millions digit changes too
  const roundHundredThousand = fromPeriods(swInt(rng, 1, 8), 900 + swInt(rng, 5, 9) * 10 + swInt(rng, 0, 9), swInt(rng, 0, 9) * 100);
  add(`Round ${swFmt(roundHundredThousand)} to the nearest hundred thousand.`, swFmt(roundToNearest(roundHundredThousand, 100000)), roundWork(roundHundredThousand, 100000, "ten thousands"));

  const roundMillion = fromPeriods(swInt(rng, 1, 8), swInt(rng, 0, 9) * 100 + swInt(rng, 1, 99), swInt(rng, 0, 999));
  add(`Round ${swFmt(roundMillion)} to the nearest million.`, swFmt(roundToNearest(roundMillion, 1000000)), roundWork(roundMillion, 1000000, "hundred thousands"));

  // ---- 19: greatest / smallest number from digit cards ----
  const cardDigits = [0].concat(swShuffle(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 6));
  const cardsShown = swShuffle(rng, cardDigits);
  const descending = cardDigits.slice().sort((a, b) => b - a);
  const ascending = cardDigits.slice().sort((a, b) => a - b);          // 0 comes first …
  const smallestDigits = [ascending[1], 0].concat(ascending.slice(2));  // … so swap it into the second place
  const wantGreatest = rng() < 0.5;
  add(
    `Use the digits ${cardsShown.join(", ")} once each. What is the ${wantGreatest ? "greatest" : "smallest"} 7-digit number you can make?`,
    swFmt(Number((wantGreatest ? descending : smallestDigits).join(""))),
    wantGreatest
      ? `Put the biggest digits in the biggest places, going down: ${descending.join(", ")} = ${swFmt(Number(descending.join("")))}`
      : `It cannot start with 0: smallest non-zero digit first, then 0, then the rest going up = ${swFmt(Number(smallestDigits.join("")))}`
  );

  // ---- 20: rounding backwards ----
  const backwardsPlace = swPick(rng, [1000, 10000]);
  const backwardsTarget = backwardsPlace === 1000
    ? fromPeriods(0, swInt(rng, 21, 989), 0)
    : fromPeriods(swInt(rng, 1, 9), swInt(rng, 11, 98) * 10, 0);
  const wantGreatestPossible = rng() < 0.5;
  add(
    `A whole number is ${swFmt(backwardsTarget)} when rounded to the nearest ${backwardsPlace === 1000 ? "thousand" : "ten thousand"}. What is the ${wantGreatestPossible ? "greatest" : "smallest"} possible number?`,
    swFmt(wantGreatestPossible ? backwardsTarget + backwardsPlace / 2 - 1 : backwardsTarget - backwardsPlace / 2),
    wantGreatestPossible
      ? `${swFmt(backwardsTarget + backwardsPlace / 2)} rounds up, so take 1 less: ${swFmt(backwardsTarget + backwardsPlace / 2)} − 1 = ${swFmt(backwardsTarget + backwardsPlace / 2 - 1)}`
      : `Halfway rounds up, so the smallest is ${swFmt(backwardsTarget)} − ${swFmt(backwardsPlace / 2)} = ${swFmt(backwardsTarget - backwardsPlace / 2)}`
  );

  return items;
}

export default {
  id: "p5-01-numbers-to-10-million",
  appTitle: "Numbers to 10 Million",
  notes: {
    big: "Big numbers are read in groups of three digits: millions, thousands, ones. If you can read a number up to 999, you can read and write any number up to 10 million: read each group, then say its family name.",
    learn: [
      "I can read and write numbers up to 10 million in numerals and in words.",
      "I can name the place and the value of every digit in a 7-digit number.",
      "I can compare and order numbers up to 10 million.",
      "I can round a big number to the nearest thousand, ten thousand, hundred thousand or million.",
    ],
    keyIdeas: [
      {
        title: "Seven places, three groups",
        text: "Millions | Hundred thousands, Ten thousands, Thousands | Hundreds, Tens, Ones.\nEach place is 10 times the place on its right: 10 hundred thousands = 1 million, and 10 millions = 10 000 000 (ten million).",
      },
      {
        title: "Read one group at a time",
        text: "Split the number into groups of three from the right: 4 | 305 | 026.\nRead each group and say its name: four million, three hundred and five thousand and twenty-six.",
      },
      {
        title: "Zeros hold the places",
        text: "After the millions, every group needs exactly 3 digits.\nTwo million, six thousand and forty = 2 006 040, not 2 6 40.",
      },
      {
        title: "Digit, place and value",
        text: "In 3 725 000 the digit 7 is in the hundred thousands place, so its value is 700 000.\nTo compare two numbers, start from the left: the first place where the digits differ decides.",
      },
      {
        title: "Rounding",
        text: "Look at the digit just to the right of the place you are rounding to. 0, 1, 2, 3, 4: round down. 5, 6, 7, 8, 9: round up. Then change every digit after that place to 0.\n4 386 200 ≈ 4 390 000 (nearest ten thousand).",
      },
    ],
    example: {
      question: "5 648 372 people live in a country.\n(a) Write 5 648 372 in words.\n(b) What is the value of the digit 6?\n(c) Round 5 648 372 to the nearest hundred thousand.",
      steps: [
        "Split into groups of three from the right: 5 | 648 | 372.",
        "Read each group with its name: five million, six hundred and forty-eight thousand, three hundred and seventy-two.",
        "The digit 6 is in the hundred thousands place, so its value is 6 × 100 000 = 600 000.",
        "To round to the nearest hundred thousand, look at the ten thousands digit: 4. It is less than 5, so round down.",
        "5 648 372 lies between 5 600 000 and 5 700 000 and is nearer to 5 600 000.",
      ],
      answer: "(a) five million, six hundred and forty-eight thousand, three hundred and seventy-two\n(b) 600 000\n(c) 5 600 000",
    },
    vocab: [
      { term: "million", meaning: "1 000 000 — one thousand thousands, a 1 followed by 6 zeros." },
      { term: "numeral", meaning: "A number written with digits, such as 2 006 040." },
      { term: "digit", meaning: "One of the ten symbols 0 to 9 used to write numerals." },
      { term: "place value", meaning: "What a place is worth. The value of a digit = digit × place value." },
      { term: "period", meaning: "A group of three places: the ones period, the thousands period, the millions period." },
      { term: "round (≈)", meaning: "Replace a number with a nearby number that is easier to use. ≈ means \"is approximately equal to\"." },
    ],
    watchOut: [
      "Leaving out zeros: three million and fifty is 3 000 050, not 3 050 or 350.",
      "Mixing up digit and value: in 6 240 000 the digit in the ten thousands place is 4, but its value is 40 000.",
      "Rounding without zeros: 2 968 400 to the nearest hundred thousand is 3 000 000, not 2 900 000 or 30.",
    ],
  },
  drill: {
    title: "Quick drill: numbers to 10 million",
    instructions: "Write each answer on the line. Leave a small space between groups of three digits, like 4 096 250. No calculators.",
    make: makeDrill,
  },
  problemSums: [
    {
      id: "sw27_p5_01_q1",
      title: "Wildlife park visitors",
      marks: 2,
      los: ["P5.WN.1.1"],
      text: "Last year, 4 096 250 people visited a wildlife park.\n(a) Write 4 096 250 in words.\n(b) Round 4 096 250 to the nearest hundred thousand.",
      expected: "(a) four million, ninety-six thousand, two hundred and fifty (b) 4 100 000",
      working: [
        "(a) Split into groups of three from the right: 4 | 096 | 250.",
        "Read each group with its name: 4 → four million, 096 → ninety-six thousand, 250 → two hundred and fifty.",
        "4 096 250 = four million, ninety-six thousand, two hundred and fifty",
        "(b) Rounding to the nearest hundred thousand, look at the ten thousands digit: 9.",
        "9 is 5 or more, so round up. 4 096 250 lies between 4 000 000 and 4 100 000 and is nearer to 4 100 000.",
        "4 096 250 ≈ 4 100 000",
      ],
    },
    {
      id: "sw27_p5_01_q2",
      title: "Seven digit cards",
      marks: 3,
      los: ["P5.WN.1.1"],
      text: "Siti has seven digit cards: 0, 2, 3, 5, 6, 8 and 9. She uses every card once to form a 7-digit number.\n(a) What is the greatest number she can form?\n(b) What is the smallest number she can form?\n(c) Find the difference between the greatest number and the smallest number.",
      expected: "(a) 9 865 320 (b) 2 035 689 (c) 7 829 631",
      working: [
        "(a) For the greatest number, put the biggest digits in the biggest places: 9, 8, 6, 5, 3, 2, 0.",
        "Greatest number = 9 865 320",
        "(b) For the smallest number, put the smallest digits in the biggest places. A 7-digit number cannot start with 0, so start with 2 and put 0 next: 2, 0, 3, 5, 6, 8, 9.",
        "Smallest number = 2 035 689",
        "(c) 9 865 320 − 2 035 689 = 7 829 631",
      ],
    },
    {
      id: "sw27_p5_01_q3",
      title: "The price of a flat",
      marks: 4,
      los: ["P5.WN.1.1"],
      text: "Mr Lim bought a flat. The price of the flat was a whole number of dollars. When rounded to the nearest ten thousand dollars, the price was $640 000.\n(a) What was the lowest possible price of Mr Lim's flat?\n(b) What was the highest possible price of Mr Lim's flat?\n(c) Mrs Goh's flat cost $385 000 more than the highest possible price of Mr Lim's flat. Write the price of Mrs Goh's flat in words.",
      expected: "(a) $635 000 (b) $644 999 (c) one million, twenty-nine thousand, nine hundred and ninety-nine dollars",
      working: [
        "The ten thousands next to $640 000 are $630 000 and $650 000.",
        "(a) Halfway between $630 000 and $640 000 is $635 000. A halfway number rounds up, so $635 000 rounds to $640 000. Lowest possible price = $635 000",
        "(b) Halfway between $640 000 and $650 000 is $645 000, which rounds up to $650 000. The highest price that still rounds to $640 000 is $1 less: $645 000 − $1 = $644 999",
        "(c) $644 999 + $385 000 = $1 029 999",
        "Split into groups of three: 1 | 029 | 999 → one million, twenty-nine thousand, nine hundred and ninety-nine dollars",
      ],
    },
    {
      id: "sw27_p5_01_q4",
      title: "Three towns",
      marks: 5,
      los: ["P5.WN.1.1"],
      text: "Three towns, A, B and C, have a total of 2 615 000 people. Town A has 180 000 more people than Town B. Town C has 3 times as many people as Town B.\n(a) How many people live in Town B?\n(b) Write the number of people in Town C in words.\n(c) Round the number of people in Town C to the nearest hundred thousand.",
      expected: "(a) 487 000 (b) one million, four hundred and sixty-one thousand (c) 1 500 000",
      working: [
        "Draw a model. Town B → 1 unit. Town A → 1 unit + 180 000. Town C → 3 units.",
        "Total → 5 units + 180 000 = 2 615 000",
        "5 units = 2 615 000 − 180 000 = 2 435 000",
        "(a) 1 unit = 2 435 000 ÷ 5 = 487 000. Town B has 487 000 people.",
        "(b) Town C → 3 units = 3 × 487 000 = 1 461 000 = one million, four hundred and sixty-one thousand",
        "(c) Look at the ten thousands digit of 1 461 000: 6. It is 5 or more, so round up. 1 461 000 ≈ 1 500 000",
        "Check: 487 000 + (487 000 + 180 000) + 1 461 000 = 487 000 + 667 000 + 1 461 000 = 2 615 000 ✓",
      ],
    },
  ],
};
