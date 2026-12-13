// =====================================================================
// P4 · Topic 01 · Numbers to 100 000  (Term 1, Weeks 1–3)
//
// MOE Primary Mathematics Syllabus (2021) objectives taught here:
//   P4.WN.1.1  number notation, representations and place values
//              (ten thousands, thousands, hundreds, tens, ones)
//   P4.WN.1.2  reading and writing numbers in numerals and in words
//   P4.WN.1.3  comparing and ordering numbers
//   P4.WN.1.4  patterns in number sequences
//   P4.WN.1.5  rounding numbers to the nearest 10, 100 or 1000
//   P4.WN.1.6  use of ≈
//
// The worksheet content for the 🗺️ Syllabus Worksheets page: the notes
// page (with the QR to concept-apps/p4/01-numbers-to-100000.html), a
// 20-item drill rebuilt identically from its seed, and four built-in
// problem sums. Plain-text notation only (see syllabus-kit.js): a space
// between groups of three from five digits ("45 300"), "\n" for a new line.
// =====================================================================
import { swRng, swInt, swPick, swShuffle, swFmt, swWords } from "../../syllabus-kit.js";

// Place names from the LEFT of a 5-digit number.
const PLACE_NAMES_FROM_LEFT = ["ten thousands", "thousands", "hundreds", "tens", "ones"];
const PLACE_VALUES_FROM_LEFT = [10000, 1000, 100, 10, 1];

// The five digits of a 5-digit number, from the left.
function digitsOf(number) {
  return String(number).split("").map(Number);
}

// A 5-digit number whose five digits are all different and do not start
// with 0, so "the digit 7" in a question can only mean one digit.
function fiveDigitNumberWithDifferentDigits(rng, mustContainZero) {
  let digits;
  do {
    digits = swShuffle(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5);
  } while (digits[0] === 0 || (mustContainZero && !digits.includes(0)));
  return Number(digits.join(""));
}

// Round a whole number to the nearest multiple of `place` (a half rounds up).
function roundToNearest(number, place) {
  return Math.floor((number + place / 2) / place) * place;
}

// A 5-digit number whose digit just to the right of the rounding place is
// NOT 5 and is not 0 — a clear "round up" or "round down" (the 5 case is
// asked separately).
function numberToRound(rng, place) {
  let number;
  do {
    number = swInt(rng, 10001, 98999);
  } while (Math.floor(number / (place / 10)) % 10 === 5 || Math.floor(number / (place / 10)) % 10 === 0 || number % place === 0);
  return number;
}

// One line of working for a rounding item: the digit to look at, then the answer.
function roundingWorking(number, place) {
  const digit = Math.floor(number / (place / 10)) % 10;
  const look = { 10: "ones", 100: "tens", 1000: "hundreds" }[place];
  return `Look at the ${look} digit, ${digit}: ${digit >= 5 ? "5 or more, round up" : "less than 5, round down"}. Nearest ${place} = ${swFmt(roundToNearest(number, place))}`;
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
    items.push({ q: item.q, a: String(item.a), w: item.w });
  }

  // ---------- P4.WN.1.1 — place value, notation, representations ----------
  // 1. the value of a digit in the ten thousands or thousands place
  addItem(() => {
    const number = fiveDigitNumberWithDifferentDigits(rng, false);
    const digits = digitsOf(number);
    const index = swPick(rng, [0, 1]);
    return { q: `What is the value of the digit ${digits[index]} in ${swFmt(number)}?`, a: swFmt(digits[index] * PLACE_VALUES_FROM_LEFT[index]),
      w: `The ${digits[index]} is in the ${PLACE_NAMES_FROM_LEFT[index]} place: ${digits[index]} × ${swFmt(PLACE_VALUES_FROM_LEFT[index])} = ${swFmt(digits[index] * PLACE_VALUES_FROM_LEFT[index])}` };
  });
  // 2. which digit is in a given place (hundreds or tens)
  addItem(() => {
    const number = fiveDigitNumberWithDifferentDigits(rng, false);
    const digits = digitsOf(number);
    const index = swPick(rng, [1, 2, 3]);
    return { q: `In ${swFmt(number)}, which digit is in the ${PLACE_NAMES_FROM_LEFT[index]} place?`, a: digits[index],
      w: `Places from the left: ten thousands ${digits[0]}, thousands ${digits[1]}, hundreds ${digits[2]}, tens ${digits[3]}, ones ${digits[4]}. Answer = ${digits[index]}` };
  });
  // 3. expanded form → numeral (one place is 0)
  addItem(() => {
    const digits = [swInt(rng, 1, 9), swInt(rng, 1, 9), swInt(rng, 1, 9), swInt(rng, 1, 9), swInt(rng, 1, 9)];
    digits[swPick(rng, [1, 2, 3])] = 0;
    const parts = digits.map((digit, index) => digit * PLACE_VALUES_FROM_LEFT[index]).filter(value => value > 0);
    const number = Number(digits.join(""));
    return { q: `${parts.map(swFmt).join(" + ")} =`, a: swFmt(number),
      w: `Digits from ten thousands to ones: ${digits.join(", ")} (0 holds the empty place), so the number = ${swFmt(number)}` };
  });
  // 4. place-value "units" → numeral (ten thousands, thousands, … given in words)
  addItem(() => {
    const tenThousands = swInt(rng, 1, 9);
    const thousands = swInt(rng, 0, 9);
    const hundreds = swInt(rng, 1, 9);
    const ones = swInt(rng, 1, 9);
    const number = tenThousands * 10000 + thousands * 1000 + hundreds * 100 + ones;
    const named = (count, singular, plural) => `${count} ${count === 1 ? singular : plural}`;
    return {
      q: `What number has ${named(tenThousands, "ten thousand", "ten thousands")}, ${named(thousands, "thousand", "thousands")}, ${named(hundreds, "hundred", "hundreds")}, 0 tens and ${named(ones, "one", "ones")}?`,
      a: swFmt(number),
      w: `Digits from ten thousands to ones: ${tenThousands}, ${thousands}, ${hundreds}, 0, ${ones}, so the number = ${swFmt(number)}`,
    };
  });
  // 5. missing part of the expanded form
  addItem(() => {
    const number = fiveDigitNumberWithDifferentDigits(rng, false);
    const digits = digitsOf(number);
    const hiddenIndex = swPick(rng, [0, 1, 2].filter(index => digits[index] !== 0));
    const shown = digits.map((digit, index) => (index === hiddenIndex ? "____" : swFmt(digit * PLACE_VALUES_FROM_LEFT[index])))
      .filter((text, index) => index === hiddenIndex || digits[index] !== 0);
    return { q: `${swFmt(number)} = ${shown.join(" + ")}`, a: swFmt(digits[hiddenIndex] * PLACE_VALUES_FROM_LEFT[hiddenIndex]),
      w: `The ${PLACE_NAMES_FROM_LEFT[hiddenIndex]} digit is ${digits[hiddenIndex]}: ${digits[hiddenIndex]} × ${swFmt(PLACE_VALUES_FROM_LEFT[hiddenIndex])} = ${swFmt(digits[hiddenIndex] * PLACE_VALUES_FROM_LEFT[hiddenIndex])}` };
  });

  // ---------- P4.WN.1.2 — numerals and words ----------
  // 6. words → numerals (no zeros)
  addItem(() => {
    const number = swInt(rng, 11, 99) * 1000 + swInt(rng, 1, 9) * 100 + swInt(rng, 21, 99);
    return { q: `Write in numerals: ${swWords(number)}`, a: swFmt(number), w: `Thousands part, then the rest: ${swFmt(Math.floor(number / 1000) * 1000)} + ${number % 1000} = ${swFmt(number)}` };
  });
  // 7. words → numerals (zeros hold the places)
  addItem(() => {
    const number = swInt(rng, 2, 9) * 10000 + swPick(rng, [swInt(rng, 1, 9) * 10, swInt(rng, 1, 9), swInt(rng, 1, 9) * 100 + swInt(rng, 1, 9)]);
    return { q: `Write in numerals: ${swWords(number)}`, a: swFmt(number), w: `Zeros hold the empty places: ${swFmt(Math.floor(number / 1000) * 1000)} + ${number % 1000} = ${swFmt(number)}` };
  });
  // 8. numerals → words
  addItem(() => {
    const number = swInt(rng, 11, 99) * 1000 + swPick(rng, [swInt(rng, 1, 9) * 100 + swInt(rng, 11, 99), swInt(rng, 1, 9) * 100 + swInt(rng, 1, 9), swInt(rng, 1, 9) * 10]);
    return { q: `Write in words: ${swFmt(number)}`, a: swWords(number), w: `Read the thousands first (${swWords(Math.floor(number / 1000) * 1000)}), then ${swWords(number % 1000)}.` };
  });
  // 9. 10 000 / 1000 / 100 more or less
  addItem(() => {
    const step = swPick(rng, [10000, 1000, 100]);
    const isMore = swInt(rng, 0, 1) === 0;
    const number = isMore ? swInt(rng, 12000, 88999) : swInt(rng, 21000, 98999);
    return { q: `What is ${swFmt(step)} ${isMore ? "more" : "less"} than ${swFmt(number)}?`, a: swFmt(isMore ? number + step : number - step),
      w: `Only the ${{ 10000: "ten thousands", 1000: "thousands", 100: "hundreds" }[step]} digit changes by 1: ${swFmt(number)} ${isMore ? "+" : "−"} ${swFmt(step)} = ${swFmt(isMore ? number + step : number - step)}` };
  });

  // ---------- P4.WN.1.3 — comparing and ordering ----------
  // 10. > or < between two numbers that differ in the hundreds or tens place
  addItem(() => {
    const first = swInt(rng, 10000, 99999);
    const swapPlace = swPick(rng, [100, 10]);
    let second = first;
    while (second === first || second < 10000 || second > 99999) {
      second = first + swPick(rng, [-1, 1]) * swInt(rng, 1, 5) * swapPlace;
    }
    const fa = String(first), fb = String(second);
    const k = fa.split("").findIndex((c, i) => c !== fb[i]);
    return { q: `Write > or < : ${swFmt(first)} ___ ${swFmt(second)}`, a: first > second ? ">" : "<",
      w: `The first place that differs from the left is the ${PLACE_NAMES_FROM_LEFT[k]}: ${fa[k]} and ${fb[k]}. Sign = ${first > second ? ">" : "<"}` };
  });
  // 11. the greatest (or smallest) of four numbers made from the same digits
  addItem(() => {
    const base = fiveDigitNumberWithDifferentDigits(rng, false);
    const digits = digitsOf(base);
    const choices = new Set([base]);
    while (choices.size < 4) {
      const swapped = digits.slice();
      const i = swInt(rng, 1, 4);
      const j = swInt(rng, 1, 4);
      [swapped[i], swapped[j]] = [swapped[j], swapped[i]];
      choices.add(Number(swapped.join("")));
    }
    const list = swShuffle(rng, Array.from(choices));
    const wantGreatest = swInt(rng, 0, 1) === 0;
    const answer = wantGreatest ? Math.max(...list) : Math.min(...list);
    return { q: `Which is the ${wantGreatest ? "greatest" : "smallest"}: ${list.map(swFmt).join(", ")}?`, a: swFmt(answer),
      w: `All start with ${digits[0]}. Compare the next digits from the left: the ${wantGreatest ? "greatest" : "smallest"} = ${swFmt(answer)}` };
  });
  // 12. order three numbers from the smallest
  addItem(() => {
    const thousandsPart = swInt(rng, 20, 89);
    const list = new Set();
    while (list.size < 3) {
      list.add(swPick(rng, [thousandsPart, thousandsPart, thousandsPart + 1, thousandsPart - 1]) * 1000 + swInt(rng, 100, 999));
    }
    const numbers = Array.from(list);
    const sorted = numbers.slice().sort((a, b) => a - b);
    return { q: `Order from the smallest: ${numbers.map(swFmt).join(", ")}`, a: sorted.map(swFmt).join(", "),
      w: `Compare the thousands first, then the hundreds. Order = ${sorted.map(swFmt).join(", ")}` };
  });
  // 13. the greatest / smallest 5-digit number from digit cards (no repeats)
  addItem(() => {
    const cards = swShuffle(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 5);
    if (!cards.includes(0)) cards[swInt(rng, 0, 4)] = 0;
    const wantGreatest = swInt(rng, 0, 1) === 0;
    let answerDigits;
    if (wantGreatest) {
      answerDigits = cards.slice().sort((a, b) => b - a);
    } else {
      const ascending = cards.slice().sort((a, b) => a - b);
      const firstNonZero = ascending.findIndex(digit => digit !== 0);
      const lead = ascending.splice(firstNonZero, 1)[0];
      answerDigits = [lead].concat(ascending);
    }
    return { q: `Use each of the digits ${cards.join(", ")} once. Make the ${wantGreatest ? "greatest" : "smallest"} 5-digit number.`, a: swFmt(Number(answerDigits.join(""))),
      w: wantGreatest ? `Put the digits from the greatest to the smallest: greatest = ${swFmt(Number(answerDigits.join("")))}` : `0 cannot go first, so start with ${answerDigits[0]}, then the rest from the smallest = ${swFmt(Number(answerDigits.join("")))}` };
  });

  // ---------- P4.WN.1.4 — number patterns ----------
  // 14. the next number in a pattern (+ 1000 or + 10 000 or − 100)
  addItem(() => {
    const step = swPick(rng, [1000, 10000, -100, 100]);
    const start = step === 10000 ? swInt(rng, 10, 49) * 1000 + swInt(rng, 101, 999) : swInt(rng, 20, 80) * 1000 + swInt(rng, 401, 899);
    const terms = [0, 1, 2, 3].map(k => start + k * step);
    return { q: `What comes next? ${terms.map(swFmt).join(", ")}, ___`, a: swFmt(start + 4 * step),
      w: `The rule is ${step > 0 ? "+" : "−"} ${swFmt(Math.abs(step))}: ${swFmt(terms[3])} ${step > 0 ? "+" : "−"} ${swFmt(Math.abs(step))} = ${swFmt(start + 4 * step)}` };
  });
  // 15. a missing number in the middle (step 500, 200, 2000 or 250)
  addItem(() => {
    const step = swPick(rng, [500, 200, 2000, 250]) * swPick(rng, [1, -1]);
    const start = swInt(rng, 30, 70) * 1000 + swPick(rng, [0, 50, 100, 300, 600]);
    const terms = [0, 1, 2, 3, 4].map(k => start + k * step);
    const hidden = swPick(rng, [1, 2, 3]);
    const shown = terms.map((term, index) => (index === hidden ? "___" : swFmt(term)));
    return { q: `Fill in the missing number: ${shown.join(", ")}`, a: swFmt(terms[hidden]),
      w: `The rule is ${step > 0 ? "+" : "−"} ${swFmt(Math.abs(step))}: ${swFmt(terms[hidden - 1])} ${step > 0 ? "+" : "−"} ${swFmt(Math.abs(step))} = ${swFmt(terms[hidden])}` };
  });

  // ---------- P4.WN.1.5 / P4.WN.1.6 — rounding and ≈ ----------
  // 16. to the nearest 10
  addItem(() => {
    const number = numberToRound(rng, 10);
    return { q: `Round ${swFmt(number)} to the nearest 10.`, a: swFmt(roundToNearest(number, 10)), w: roundingWorking(number, 10) };
  });
  // 17. to the nearest 100 (the digit to look at is sometimes 5)
  addItem(() => {
    let number = numberToRound(rng, 100);
    if (swInt(rng, 0, 2) === 0) number = Math.floor(number / 100) * 100 + 50 + swInt(rng, 0, 9);
    return { q: `Round ${swFmt(number)} to the nearest 100.`, a: swFmt(roundToNearest(number, 100)), w: roundingWorking(number, 100) };
  });
  // 18. to the nearest 1000, written with ≈
  addItem(() => {
    const number = numberToRound(rng, 1000);
    return { q: `${swFmt(number)} ≈ ____ (to the nearest 1000)`, a: swFmt(roundToNearest(number, 1000)), w: roundingWorking(number, 1000) };
  });
  // 19. rounding that regroups: …9 9xx to the nearest 100 or …99x to the nearest 10
  addItem(() => {
    if (swInt(rng, 0, 1) === 0) {
      const number = swInt(rng, 1, 8) * 10000 + 9000 + 900 + swInt(rng, 50, 99);
      return { q: `Round ${swFmt(number)} to the nearest 100.`, a: swFmt(roundToNearest(number, 100)), w: roundingWorking(number, 100) };
    }
    const number = swInt(rng, 10, 98) * 1000 + 990 + swInt(rng, 5, 9);
    return { q: `Round ${swFmt(number)} to the nearest 10.`, a: swFmt(roundToNearest(number, 10)), w: roundingWorking(number, 10) };
  });
  // 20. working backwards: the smallest / greatest whole number that rounds to a given value
  addItem(() => {
    const place = swPick(rng, [10, 100, 1000]);
    const rounded = place === 1000 ? swInt(rng, 12, 98) * 1000 : (swInt(rng, 120, 980) * 100 + (place === 10 ? swInt(rng, 1, 9) * 10 : 0));
    const wantSmallest = swInt(rng, 0, 1) === 0;
    const answer = wantSmallest ? rounded - place / 2 : rounded + place / 2 - 1;
    return {
      q: `A whole number rounded to the nearest ${swFmt(place)} is ${swFmt(rounded)}. What is the ${wantSmallest ? "smallest" : "greatest"} the number can be?`,
      a: swFmt(answer),
      w: wantSmallest
        ? `Numbers from ${swFmt(place / 2)} below round up to it: ${swFmt(rounded)} − ${swFmt(place / 2)} = ${swFmt(answer)}`
        : `${swFmt(rounded + place / 2)} would round up, so take 1 less: ${swFmt(rounded)} + ${swFmt(place / 2)} − 1 = ${swFmt(answer)}`,
    };
  });

  return items;
}

export default {
  id: "p4-01-numbers-to-100000",
  appTitle: "Numbers to 100 000",

  notes: {
    big: "A 5-digit number has five places: ten thousands, thousands, hundreds, tens and ones. The place a digit is in tells you what it is worth, and that is how we read, write, compare, continue and round numbers up to 100 000.",
    learn: [
      "I can show a number up to 100 000 in a place-value chart and say the value of each digit.",
      "I can read and write numbers up to 100 000 in numerals and in words.",
      "I can compare and order numbers by looking at the digits from the left.",
      "I can find the rule of a number pattern and continue it.",
      "I can round numbers to the nearest 10, 100 or 1000 and use ≈ to show the answer is about that much.",
    ],
    keyIdeas: [
      {
        title: "Place value",
        text: "10 ones = 1 ten, 10 tens = 1 hundred, 10 hundreds = 1 thousand, 10 thousands = 1 ten thousand, 10 ten thousands = 100 000.\nIn 46 709: 4 ten thousands, 6 thousands, 7 hundreds, 0 tens, 9 ones.\n46 709 = 40 000 + 6000 + 700 + 9",
      },
      {
        title: "Numerals and words",
        text: "Read the thousands part first, then the rest.\n52 318 → fifty-two thousand, three hundred and eighteen\nseventy thousand and four → 70 004 (zeros hold the empty places)",
      },
      {
        title: "Compare from the left",
        text: "Line the numbers up by place. Start at the left and find the first place where the digits are different. The bigger digit gives the bigger number.\n38 406 < 38 460 (the tens: 0 < 6)",
      },
      {
        title: "Number patterns",
        text: "Find the rule by checking how much the numbers go up or down each time. Then use the rule to find the missing or next number.\n24 500, 25 000, 25 500, … (+ 500) → 26 000",
      },
      {
        title: "Rounding and ≈",
        text: "Look at the digit just to the right of the rounding place. 0 to 4: round down. 5 to 9: round up. Then fill the places after it with zeros.\n46 709 ≈ 46 710 (nearest 10), 46 700 (nearest 100), 47 000 (nearest 1000)",
      },
    ],
    example: {
      question: "Sheena thinks of a 5-digit number. The digit in the ten thousands place is 4. The digit 7 stands for 700.\nThe thousands digit is 2 more than the ten thousands digit. The tens digit is 0 and the ones digit is the greatest odd digit.\n(a) What is Sheena's number?\n(b) Round her number to the nearest 1000. Use ≈ in your answer.",
      steps: [
        "Ten thousands digit = 4. 7 stands for 700, so the hundreds digit is 7.",
        "Thousands digit = 4 + 2 = 6. Tens digit = 0. The greatest odd digit is 9, so the ones digit is 9.",
        "(a) The number is 46 709.",
        "(b) Nearest 1000: look at the hundreds digit, 7. 7 is 5 or more, so round up.",
        "46 709 is between 46 000 and 47 000 and nearer to 47 000: 46 709 ≈ 47 000",
      ],
      answer: "(a) 46 709 (b) 46 709 ≈ 47 000",
    },
    vocab: [
      { term: "digit", meaning: "one of the ten symbols 0, 1, 2, 3, 4, 5, 6, 7, 8, 9 we use to write numbers" },
      { term: "place value", meaning: "what a place is worth: ten thousands, thousands, hundreds, tens or ones" },
      { term: "value of a digit", meaning: "digit × its place value (in 46 709 the 6 has the value 6000)" },
      { term: "expanded form", meaning: "a number written as the sum of the values of its digits: 40 000 + 6000 + 700 + 9" },
      { term: "rounding", meaning: "finding the nearest 10, 100 or 1000 to a number" },
      { term: "≈", meaning: "is approximately equal to: 46 709 ≈ 47 000 means 46 709 is about 47 000" },
    ],
    watchOut: [
      "Do not forget the zeros. Thirty thousand and fifty is 30 050, not 3050 or 30 50.",
      "The digit and its value are not the same. In 46 709 the digit 6 has the value 6000.",
      "When you round, look only at the ONE digit just to the right of the rounding place: 24 449 to the nearest 100 is 24 400, not 24 500.",
    ],
  },

  drill: {
    title: "Quick drill: numbers to 100 000",
    instructions: "No calculator. Say the place of each digit in your head. Write zeros to hold empty places. To round, look at the digit just to the right of the rounding place.",
    make(seed) {
      return makeDrillItems(seed);
    },
  },

  problemSums: [
    {
      id: "sw27_p4_01_q1",
      title: "Seats in a stadium",
      marks: 2,
      los: ["P4.WN.1.1", "P4.WN.1.2"],
      text: "A stadium has 45 080 seats.\n(a) Write 45 080 in words.\n(b) What is the value of the digit 5 in 45 080?",
      expected: "(a) forty-five thousand and eighty (b) 5000",
      working: [
        "(a) 45 080 = 45 thousands and 80 ones: forty-five thousand and eighty.",
        "(b) The digit 5 is in the thousands place. Value = 5 × 1000 = 5000",
      ],
    },
    {
      id: "sw27_p4_01_q2",
      title: "Visitors to a museum",
      marks: 3,
      los: ["P4.WN.1.3", "P4.WN.1.5", "P4.WN.1.6"],
      text: "The numbers of visitors to a museum in four months are shown below.\nMarch: 38 406\nApril: 38 640\nMay: 36 840\nJune: 38 460\n(a) Arrange the four numbers in order, beginning with the smallest.\n(b) Round the number of visitors in April to the nearest hundred. Use ≈ in your answer.",
      expected: "(a) 36 840, 38 406, 38 460, 38 640 (b) 38 640 ≈ 38 600",
      working: [
        "(a) Compare from the left. All four have 3 ten thousands.",
        "Thousands: May has 6 thousands, the others have 8 thousands, so 36 840 is the smallest.",
        "Compare the hundreds of 38 406, 38 640 and 38 460: 4, 6 and 4. 38 640 has the most hundreds, so it is the greatest.",
        "38 406 and 38 460: the tens digits are 0 and 6, so 38 406 < 38 460.",
        "Order: 36 840, 38 406, 38 460, 38 640",
        "(b) To round to the nearest hundred, look at the tens digit of 38 640: 4. 4 is less than 5, so round down.",
        "38 640 ≈ 38 600",
      ],
    },
    {
      id: "sw27_p4_01_q3",
      title: "Toys made each month",
      marks: 4,
      los: ["P4.WN.1.4", "P4.WN.1.3"],
      text: "A factory made 12 500 toys in January. Each month after that, it made 1500 more toys than in the month before.\n(a) How many toys did the factory make in April?\n(b) In which month did the factory first make more than 20 000 toys?",
      expected: "(a) 17 000 toys (b) July",
      working: [
        "The rule is + 1500 each month. January: 12 500, February: 14 000, March: 15 500",
        "(a) April: 15 500 + 1500 = 17 000 toys",
        "May: 18 500, June: 20 000 (equal to 20 000, not more), July: 20 000 + 1500 = 21 500",
        "(b) The factory first made more than 20 000 toys in July.",
      ],
    },
    {
      id: "sw27_p4_01_q4",
      title: "Five digit cards",
      marks: 5,
      los: ["P4.WN.1.1", "P4.WN.1.3", "P4.WN.1.5"],
      text: "Raju has five digit cards: 4, 0, 7, 2 and 9. He uses all five cards to make 5-digit numbers.\n(a) What is the greatest number he can make?\n(b) What is the smallest odd number he can make?\n(c) Raju makes the greatest even number that becomes 90 000 when it is rounded to the nearest 1000. What is this number?",
      expected: "(a) 97 420 (b) 20 479 (c) 90 472",
      working: [
        "(a) Put the digits from the greatest to the smallest: 9, 7, 4, 2, 0. Greatest number = 97 420",
        "(b) An odd number ends in an odd digit, so the ones digit is 7 or 9.",
        "The ten thousands digit cannot be 0, so the smallest choice for it is 2. Then use 0, then 4.",
        "With 7 and 9 left, put 7 in the tens place and 9 in the ones place: 20 479 (20 497 is greater).",
        "Smallest odd number = 20 479",
        "(c) A number that rounds to 90 000 (nearest 1000) is from 89 500 to 90 499.",
        "There is no 8 card, so the number must start with 9 0, and the hundreds digit must be less than 5: 4 or 2.",
        "The possible numbers are 90 472, 90 427, 90 274 and 90 247.",
        "The even ones end in 2 or 4: 90 472 and 90 274. The greater one is 90 472.",
      ],
    },
  ],
};
