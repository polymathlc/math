// =====================================================================
// P4 · Topic 10 · Decimals up to 3 Decimal Places  (Term 3, Weeks 1–2)
//
// MOE Primary Mathematics Syllabus (2021) objectives taught here:
//   P4.DEC.1.1  notation, representations and place values (tenths,
//               hundredths, thousandths)
//   P4.DEC.1.2  comparing and ordering decimals
//   P4.DEC.1.3  dividing a whole number by a whole number with quotient
//               as a decimal
//   P4.DEC.1.4  converting decimals to fractions
//   P4.DEC.1.5  converting fractions to decimals when the denominator is
//               a factor of 10 or 100
//   P4.DEC.1.6  rounding decimals to the nearest whole number, 1 decimal
//               place and 2 decimal places
//
// The worksheet content for the 🗺️ Syllabus Worksheets page: the notes
// page (with the QR to concept-apps/p4/10-decimals.html), a 20-item drill
// that is rebuilt identically from its seed, and four built-in problem
// sums. Plain-text notation only (see syllabus-kit.js).
//
// Every decimal in the drill is held as a WHOLE NUMBER OF THOUSANDTHS
// (2.45 is 2450), so no answer can ever pick up floating-point noise.
// =====================================================================
import { swRng, swInt, swPick, swShuffle, swFrac, swFmt } from "../../syllabus-kit.js";

const PLACE_NAMES = ["tenths", "hundredths", "thousandths"];
const PLACE_SIZES = [100, 10, 1];          // one tenth = 100 thousandths, and so on
const PLACE_VALUE_TEXT = ["0.", "0.0", "0.00"];

// 2450 → "2.45", 48 → "0.048", 3000 → "3"
function formatThousandths(thousandths) {
  const wholePart = Math.floor(thousandths / 1000);
  const fractionPart = thousandths % 1000;
  if (fractionPart === 0) return swFmt(wholePart);
  return swFmt(wholePart) + "." + String(fractionPart).padStart(3, "0").replace(/0+$/, "");
}

// The same number written with exactly `places` decimal places:
// formatFixed(4100, 2) → "4.10", formatFixed(8000, 1) → "8.0".
function formatFixed(thousandths, places) {
  const wholePart = Math.floor(thousandths / 1000);
  const fractionPart = thousandths % 1000;
  if (places === 0) return swFmt(wholePart);
  return swFmt(wholePart) + "." + String(fractionPart).padStart(3, "0").slice(0, places);
}

// Round half up to a number of decimal places (0, 1 or 2), in thousandths.
function roundThousandths(thousandths, places) {
  const unit = 10 ** (3 - places);
  return Math.floor((thousandths + unit / 2) / unit) * unit;
}

// "1 tenth", "3 tenths"
function countOf(count, unitName) {
  return `${count} ${unitName}${count === 1 ? "" : "s"}`;
}

// The words a pupil reads for each kind of rounding.
const ROUNDING_WORDS = ["the nearest whole number", "1 decimal place", "2 decimal places"];

// A decimal with exactly `places` decimal places whose digits after the
// point are all different and not zero, as thousandths (used where a pupil
// names a digit, so the answer can never be two places at once).
function decimalWithDistinctDigits(rng, wholeHighest) {
  const digits = swShuffle(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4);
  // the ones digit is a fourth, different digit, so "the digit 7" is never two digits
  const ones = wholeHighest === 0 ? 0 : digits[3];
  return { ones, digits: digits.slice(0, 3), thousandths: ones * 1000 + digits[0] * 100 + digits[1] * 10 + digits[2] };
}

// "Look at the tenths digit, 7: 5 or more, round up." — the start of a rounding line.
function lookAtDigit(placeName, digit) {
  return `Look at the ${placeName} digit, ${digit}: ${digit >= 5 ? "5 or more, round up" : "less than 5, round down"}`;
}

// "13 ÷ 4 = 3 R 1, and 1/4 = 0.25: 3 + 0.25 = 3.25" — a division that ends as a decimal.
function divisionWorking(dividend, divisor) {
  const quotient = Math.floor(dividend / divisor), remainder = dividend % divisor;
  const part = formatThousandths(remainder * 1000 / divisor);
  if (!quotient) return `${dividend} ÷ ${divisor} = ${dividend}/${divisor} = ${part}`;
  return `${dividend} ÷ ${divisor} = ${quotient} R ${remainder}, and ${remainder}/${divisor} = ${part}: ${quotient} + ${part} = ${formatThousandths(dividend * 1000 / divisor)}`;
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

  // ---------- P4.DEC.1.1 — notation, representations, place values ----------
  // 1. Name the digit in a place.
  addItem(() => {
    const number = decimalWithDistinctDigits(rng, 9);
    const place = swInt(rng, 0, 2);
    return { q: `In ${formatThousandths(number.thousandths)}, which digit is in the ${PLACE_NAMES[place]} place?`, a: String(number.digits[place]),
      w: `After the point: tenths ${number.digits[0]}, hundredths ${number.digits[1]}, thousandths ${number.digits[2]}. Answer = ${number.digits[place]}` };
  });
  // 2. The value of a digit.
  addItem(() => {
    const number = decimalWithDistinctDigits(rng, 9);
    const place = swInt(rng, 0, 2);
    const digit = number.digits[place];
    return { q: `What is the value of the digit ${digit} in ${formatThousandths(number.thousandths)}?`, a: PLACE_VALUE_TEXT[place] + digit,
      w: `The ${digit} is in the ${PLACE_NAMES[place]} place: ${countOf(digit, PLACE_NAMES[place].slice(0, -1))} = ${PLACE_VALUE_TEXT[place] + digit}` };
  });
  // 3. From place-value words to a decimal (a place left empty needs a 0).
  addItem(() => {
    const ones = swPick(rng, [0, swInt(rng, 2, 9)]);
    const tenths = swInt(rng, 1, 9);
    const thousandths = swInt(rng, 1, 9);
    const parts = [];
    if (ones) parts.push(countOf(ones, "one"));
    parts.push(countOf(tenths, "tenth"));
    const words = parts.join(", ") + " and " + countOf(thousandths, "thousandth");
    return { q: `Write ${words} as a decimal.`, a: formatThousandths(ones * 1000 + tenths * 100 + thousandths),
      w: `Ones ${ones}, tenths ${tenths}, hundredths 0 (empty), thousandths ${thousandths} = ${formatThousandths(ones * 1000 + tenths * 100 + thousandths)}` };
  });
  // 4. A fraction over 100 or 1000 as a decimal.
  addItem(() => {
    if (swInt(rng, 0, 1) === 0) {
      let numerator = swInt(rng, 1, 99);
      while (numerator % 10 === 0) numerator = swInt(rng, 1, 99);
      return { q: `Write ${numerator}/1000 as a decimal.`, a: formatThousandths(numerator), w: `${numerator}/1000 is ${countOf(numerator, "thousandth")} = ${formatThousandths(numerator)}` };
    }
    const numerator = swInt(rng, 1, 9);
    return { q: `Write ${numerator}/100 as a decimal.`, a: formatThousandths(numerator * 10), w: `${numerator}/100 is ${countOf(numerator, "hundredth")} = ${formatThousandths(numerator * 10)}` };
  });
  // 5. Expanded form back to a decimal.
  addItem(() => {
    const ones = swInt(rng, 2, 9);
    const tenths = swInt(rng, 1, 9);
    const thousandths = swInt(rng, 1, 9);
    if (swInt(rng, 0, 1) === 0) {
      return { q: `${ones} + 0.${tenths} + 0.00${thousandths} =`, a: formatThousandths(ones * 1000 + tenths * 100 + thousandths),
        w: `Ones ${ones}, tenths ${tenths}, hundredths 0, thousandths ${thousandths} = ${formatThousandths(ones * 1000 + tenths * 100 + thousandths)}` };
    }
    const hundredths = swInt(rng, 1, 9);
    return { q: `${ones} + 0.0${hundredths} + 0.00${thousandths} =`, a: formatThousandths(ones * 1000 + hundredths * 10 + thousandths),
      w: `Ones ${ones}, tenths 0, hundredths ${hundredths}, thousandths ${thousandths} = ${formatThousandths(ones * 1000 + hundredths * 10 + thousandths)}` };
  });
  // 6. Renaming: tenths as hundredths, hundredths as thousandths.
  addItem(() => {
    const kind = swInt(rng, 0, 2);
    if (kind === 0) {
      const tenths = swInt(rng, 2, 9);
      return { q: `0.${tenths} = ___ hundredths`, a: String(tenths * 10), w: `1 tenth = 10 hundredths: ${tenths} × 10 = ${tenths * 10}` };
    }
    if (kind === 1) {
      const hundredths = swInt(rng, 2, 9);
      return { q: `0.0${hundredths} = ___ thousandths`, a: String(hundredths * 10), w: `1 hundredth = 10 thousandths: ${hundredths} × 10 = ${hundredths * 10}` };
    }
    let hundredths = swInt(rng, 11, 99);
    while (hundredths % 10 === 0) hundredths = swInt(rng, 11, 99);
    return { q: `0.${String(hundredths).padStart(2, "0")} = ___ thousandths`, a: String(hundredths * 10),
      w: `It is ${hundredths} hundredths, and 1 hundredth = 10 thousandths: ${hundredths} × 10 = ${hundredths * 10}` };
  });

  // ---------- P4.DEC.1.2 — comparing and ordering ----------
  // 7. Which is greater? (The longer decimal is the SMALLER one — the trap.)
  addItem(() => {
    const ones = swInt(rng, 0, 6);
    const tenths = swInt(rng, 3, 9);
    const shorter = ones * 1000 + tenths * 100;
    const longer = ones * 1000 + swInt(rng, 0, tenths - 1) * 100 + swInt(rng, 1, 9) * 10 + swPick(rng, [0, swInt(rng, 1, 9)]);
    const [first, second] = swInt(rng, 0, 1) === 0 ? [shorter, longer] : [longer, shorter];
    return { q: `Which is greater: ${formatThousandths(first)} or ${formatThousandths(second)}?`, a: formatThousandths(shorter),
      w: `Same ones, so compare the tenths: ${Math.floor((first % 1000) / 100)} and ${Math.floor((second % 1000) / 100)}. Greater = ${formatThousandths(shorter)}` };
  });
  // 8. Fill in >, < or =.
  addItem(() => {
    const ones = swInt(rng, 1, 9);
    const digit = swInt(rng, 1, 9);
    const kind = swInt(rng, 0, 2);
    if (kind === 0) {
      // 4.07 ___ 4.7
      return { q: `Write >, < or =:  ${ones}.0${digit}  ___  ${ones}.${digit}`, a: "<", w: `Compare the tenths: ${ones}.0${digit} has 0 tenths, ${ones}.${digit} has ${digit}. Sign = <` };
    }
    if (kind === 1) {
      // 3.50 ___ 3.5  (a zero at the end changes nothing)
      return { q: `Write >, < or =:  ${ones}.${digit}0  ___  ${ones}.${digit}`, a: "=", w: `A 0 at the end changes nothing: both are ${ones} and ${digit} tenths. Sign = =` };
    }
    // 6.3 ___ 6.299
    const tenths = swInt(rng, 2, 9);
    return { q: `Write >, < or =:  ${ones}.${tenths}  ___  ${ones}.${tenths - 1}99`, a: ">", w: `Compare the tenths first: ${tenths} and ${tenths - 1}. Sign = >` };
  });
  // 9. Order three decimals from the smallest.
  addItem(() => {
    const ones = swInt(rng, 0, 5);
    const a = swInt(rng, 1, 4);
    const b = swInt(rng, 5, 9);
    // e.g. 0.405, 0.45, 0.054 — the same digits in different places
    const values = [ones * 1000 + a * 100 + b, ones * 1000 + a * 100 + b * 10, ones * 1000 + b * 10 + a];
    const shown = swShuffle(rng, values);
    const sorted = values.slice().sort((x, y) => x - y);
    return { q: `Arrange in order, beginning with the smallest:  ${shown.map(formatThousandths).join(",  ")}`, a: sorted.map(formatThousandths).join(", "),
      w: `Write each with 3 places: ${shown.map(value => formatFixed(value, 3)).join(", ")}. Order = ${sorted.map(formatThousandths).join(", ")}` };
  });
  // 10. The greatest (or smallest) of four.
  addItem(() => {
    const ones = swInt(rng, 1, 8);
    const digit = swInt(rng, 1, 8);
    const values = [
      ones * 1000 + digit * 100,                       // 3.9
      ones * 1000 + digit * 10,                        // 3.09
      ones * 1000 + digit * 10 + digit,                // 3.099
      ones * 1000 + digit,                             // 3.009
    ];
    const shown = swShuffle(rng, values);
    if (swInt(rng, 0, 1) === 0) {
      return { q: `Which is the greatest:  ${shown.map(formatThousandths).join(",  ")}?`, a: formatThousandths(Math.max(...values)),
        w: `Write each with 3 places: ${shown.map(value => formatFixed(value, 3)).join(", ")}. Greatest = ${formatThousandths(Math.max(...values))}` };
    }
    return { q: `Which is the smallest:  ${shown.map(formatThousandths).join(",  ")}?`, a: formatThousandths(Math.min(...values)),
      w: `Write each with 3 places: ${shown.map(value => formatFixed(value, 3)).join(", ")}. Smallest = ${formatThousandths(Math.min(...values))}` };
  });

  // ---------- P4.DEC.1.5 — fractions to decimals ----------
  // 11. Denominator 2, 5 or 10.
  addItem(() => {
    const denominator = swPick(rng, [2, 5, 5, 10]);
    let numerator = swInt(rng, 1, denominator - 1);
    while (denominator === 10 && numerator === 5) numerator = swInt(rng, 1, denominator - 1);
    return { q: `Write ${numerator}/${denominator} as a decimal.`, a: formatThousandths(numerator * 1000 / denominator),
      w: denominator === 10 ? `${numerator}/10 is ${countOf(numerator, "tenth")} = ${formatThousandths(numerator * 100)}` : `Make the denominator 10: ${numerator}/${denominator} = ${numerator * 10 / denominator}/10 = ${formatThousandths(numerator * 1000 / denominator)}` };
  });
  // 12. Denominator 4, 20, 25 or 50 (make it 100 first).
  addItem(() => {
    const denominator = swPick(rng, [4, 20, 25, 50]);
    let numerator = swInt(rng, 1, denominator - 1);
    while (swFrac(numerator, denominator) !== `${numerator}/${denominator}`) numerator = swInt(rng, 1, denominator - 1);
    return { q: `Write ${numerator}/${denominator} as a decimal.`, a: formatThousandths(numerator * 1000 / denominator),
      w: `Make the denominator 100: ${numerator}/${denominator} = ${numerator * 100 / denominator}/100 = ${formatThousandths(numerator * 1000 / denominator)}` };
  });
  // 13. A mixed number.
  addItem(() => {
    const denominator = swPick(rng, [2, 4, 5, 20, 25]);
    let numerator = swInt(rng, 1, denominator - 1);
    while (swFrac(numerator, denominator) !== `${numerator}/${denominator}`) numerator = swInt(rng, 1, denominator - 1);
    const whole = swInt(rng, 1, 9);
    return { q: `Write ${whole} ${numerator}/${denominator} as a decimal.`, a: formatThousandths(whole * 1000 + numerator * 1000 / denominator),
      w: `${numerator}/${denominator} = ${numerator * 100 / denominator}/100 = ${formatThousandths(numerator * 1000 / denominator)}, so ${whole} ${numerator}/${denominator} = ${formatThousandths(whole * 1000 + numerator * 1000 / denominator)}` };
  });

  // ---------- P4.DEC.1.4 — decimals to fractions ----------
  // 14. 1 or 2 decimal places, simplest form.
  addItem(() => {
    if (swInt(rng, 0, 1) === 0) {
      const tenths = swPick(rng, [2, 4, 5, 6, 8]);
      return { q: `Write 0.${tenths} as a fraction in its simplest form.`, a: swFrac(tenths, 10), w: `0.${tenths} = ${tenths}/10 = ${swFrac(tenths, 10)}` };
    }
    let hundredths = swInt(rng, 2, 98);
    while (hundredths % 10 === 0 || swFrac(hundredths, 100) === `${hundredths}/100`) hundredths = swInt(rng, 2, 98);
    return { q: `Write 0.${String(hundredths).padStart(2, "0")} as a fraction in its simplest form.`, a: swFrac(hundredths, 100), w: `0.${String(hundredths).padStart(2, "0")} = ${hundredths}/100 = ${swFrac(hundredths, 100)}` };
  });
  // 15. 3 decimal places, simplest form.
  addItem(() => {
    const thousandths = 5 * (2 * swInt(rng, 0, 99) + 1);           // 0.005, 0.015, … 0.995
    return { q: `Write ${formatThousandths(thousandths)} as a fraction in its simplest form.`, a: swFrac(thousandths, 1000), w: `${formatThousandths(thousandths)} = ${thousandths}/1000 = ${swFrac(thousandths, 1000)}` };
  });
  // 16. A decimal greater than 1 as a mixed number.
  addItem(() => {
    const whole = swInt(rng, 2, 9);
    const hundredths = swPick(rng, [25, 75, 4, 5, 6, 8, 2]);
    const fractionHundredths = hundredths < 10 ? hundredths * 10 : hundredths;   // 4 → 0.4 … 25 → 0.25
    const thousandths = whole * 1000 + fractionHundredths * 10;
    return { q: `Write ${formatThousandths(thousandths)} as a mixed number in its simplest form.`, a: swFrac(thousandths, 1000),
      w: `${formatThousandths(thousandths)} = ${whole} ${hundredths < 10 ? `${hundredths}/10` : `${hundredths}/100`} = ${swFrac(thousandths, 1000)}` };
  });

  // ---------- P4.DEC.1.3 — whole number ÷ whole number = a decimal ----------
  // 17. Divisor 2, 4 or 5.
  addItem(() => {
    const divisor = swPick(rng, [2, 4, 5]);
    let dividend = swInt(rng, 3, 39);
    while (dividend % divisor === 0) dividend = swInt(rng, 3, 39);
    return { q: `${dividend} ÷ ${divisor} =`, a: formatThousandths(dividend * 1000 / divisor), w: divisionWorking(dividend, divisor) };
  });
  // 18. Divisor 8 (up to 3 decimal places).
  addItem(() => {
    let dividend = swInt(rng, 1, 45);
    while (dividend % 2 === 0) dividend = swInt(rng, 1, 45);
    return { q: `${dividend} ÷ 8 =`, a: formatThousandths(dividend * 125), w: divisionWorking(dividend, 8) };
  });

  // ---------- P4.DEC.1.6 — rounding ----------
  // 19. To the nearest whole number or to 1 decimal place.
  addItem(() => {
    if (swInt(rng, 0, 1) === 0) {
      const value = swInt(rng, 2, 39) * 1000 + swInt(rng, 1, 9) * 100 + swPick(rng, [0, swInt(rng, 1, 9) * 10]);
      return { q: `Round ${formatThousandths(value)} to ${ROUNDING_WORDS[0]}.`, a: formatFixed(roundThousandths(value, 0), 0),
        w: `${lookAtDigit("tenths", Math.floor((value % 1000) / 100))}. Nearest whole number = ${formatFixed(roundThousandths(value, 0), 0)}` };
    }
    const value = swInt(rng, 1, 19) * 1000 + swInt(rng, 0, 9) * 100 + swInt(rng, 1, 9) * 10 + swPick(rng, [0, swInt(rng, 1, 9)]);
    return { q: `Round ${formatThousandths(value)} to ${ROUNDING_WORDS[1]}.`, a: formatFixed(roundThousandths(value, 1), 1),
      w: `${lookAtDigit("hundredths", Math.floor((value % 100) / 10))}. 1 decimal place = ${formatFixed(roundThousandths(value, 1), 1)}` };
  });
  // 20. To 2 decimal places — sometimes after a division that does not end.
  addItem(() => {
    if (swInt(rng, 0, 1) === 0) {
      const divisor = swPick(rng, [3, 6, 7, 9]);
      let dividend = swInt(rng, 2, 40);
      while (dividend % divisor === 0 || (dividend * 1000) % divisor === 0) dividend = swInt(rng, 2, 40);
      // round(dividend ÷ divisor × 100) half up, with whole numbers only
      const hundredths = Math.floor((2 * dividend * 100 + divisor) / (2 * divisor));
      return { q: `Divide ${dividend} by ${divisor}. Give your answer correct to 2 decimal places.`, a: formatFixed(hundredths * 10, 2),
        w: `${dividend} ÷ ${divisor} = ${formatFixed(Math.floor(dividend * 1000 / divisor), 3)}… ${lookAtDigit("thousandths", Math.floor(dividend * 1000 / divisor) % 10)}. 2 d.p. = ${formatFixed(hundredths * 10, 2)}` };
    }
    // a carry is the hard part: 4.096 → 4.10
    const whole = swInt(rng, 1, 9);
    const tenths = swInt(rng, 0, 8);
    const value = whole * 1000 + tenths * 100 + 90 + swInt(rng, 5, 9);
    return { q: `Round ${formatThousandths(value)} to ${ROUNDING_WORDS[2]}.`, a: formatFixed(roundThousandths(value, 2), 2),
      w: `${lookAtDigit("thousandths", value % 10)}. 2 decimal places = ${formatFixed(roundThousandths(value, 2), 2)}` };
  });

  return items;
}

export default {
  id: "p4-10-decimals",
  appTitle: "Decimals up to 3 Decimal Places",

  notes: {
    big: "A decimal is another way of writing tenths, hundredths and thousandths. Each place after the decimal point is 10 times smaller than the place before it, so you can compare, convert and round decimals by looking at one place at a time.",
    learn: [
      "I can read and write decimals up to 3 decimal places and say the value of each digit (tenths, hundredths, thousandths).",
      "I can compare and order decimals by looking at the digits place by place.",
      "I can divide a whole number by a whole number and write the answer as a decimal.",
      "I can change a decimal to a fraction in its simplest form, and a fraction (denominator 2, 4, 5, 10, 20, 25, 50 or 100) to a decimal.",
      "I can round a decimal to the nearest whole number, 1 decimal place or 2 decimal places.",
    ],
    keyIdeas: [
      {
        title: "Place value",
        text: "In 2.345: 2 ones, 3 tenths (0.3), 4 hundredths (0.04), 5 thousandths (0.005).\n0.1 = 1/10   0.01 = 1/100   0.001 = 1/1000\n10 thousandths = 1 hundredth, 10 hundredths = 1 tenth.",
      },
      {
        title: "Compare place by place",
        text: "Line up the decimal points. Compare ones, then tenths, then hundredths, then thousandths. The first place that is different decides.\n0.5 > 0.45 because 5 tenths > 4 tenths. More digits does NOT mean bigger.",
      },
      {
        title: "Divide to get a decimal",
        text: "When there is a remainder, write a decimal point and 0s after the dividend and keep dividing. Put the point in the quotient right above the point in the dividend.\n7 ÷ 4 = 7.00 ÷ 4 = 1.75",
      },
      {
        title: "Decimals ↔ fractions",
        text: "Decimal → fraction: 0.35 = 35/100 = 7/20 (simplify).\nFraction → decimal: make the denominator 10 or 100.\n3/4 = 75/100 = 0.75   2/5 = 4/10 = 0.4",
      },
      {
        title: "Rounding",
        text: "Look at the digit just AFTER the place you round to. 5 or more: round up. 4 or less: keep the digit.\n6.47 ≈ 6 (nearest whole number)   6.47 ≈ 6.5 (1 d.p.)   4.096 ≈ 4.10 (2 d.p.)",
      },
    ],
    example: {
      question: "Arrange 0.7, 13/20, 0.675 and 3/4 in order, beginning with the smallest.",
      steps: [
        "Change the fractions to decimals: 13/20 = 65/100 = 0.65 and 3/4 = 75/100 = 0.75",
        "Write every number with 3 decimal places: 0.700, 0.650, 0.675, 0.750",
        "Compare the tenths: 0.650 and 0.675 have 6 tenths; 0.700 and 0.750 have 7 tenths.",
        "Compare the hundredths: 0.650 < 0.675 and 0.700 < 0.750",
        "Order: 0.65, 0.675, 0.7, 0.75",
      ],
      answer: "13/20, 0.675, 0.7, 3/4",
    },
    vocab: [
      { term: "decimal point", meaning: "the dot that separates the whole number part from the tenths, hundredths and thousandths" },
      { term: "decimal place", meaning: "a place after the decimal point (2.345 has 3 decimal places)" },
      { term: "thousandth", meaning: "1 out of 1000 equal parts of a whole: 1/1000 = 0.001" },
      { term: "simplest form", meaning: "a fraction whose numerator and denominator have no common factor except 1 (7/20, not 35/100)" },
      { term: "≈", meaning: "is approximately equal to; used after rounding (6.47 ≈ 6.5)" },
    ],
    watchOut: [
      "More digits is not bigger: 0.5 > 0.45 > 0.405. Compare place by place from the left.",
      "Keep the 0 that holds a place: three hundredths is 0.03, not 0.3; 4 ones and 7 thousandths is 4.007.",
      "Rounding to 2 decimal places must show 2 decimal places: 4.096 ≈ 4.10, not 4.1.",
    ],
  },

  drill: {
    title: "Quick drill: decimals up to 3 decimal places",
    instructions: "No calculator. Give fractions in their simplest form. When you round, show the number of decimal places asked for (4.10 for 2 decimal places).",
    make(seed) {
      return makeDrillItems(seed);
    },
  },

  problemSums: [
    {
      id: "sw27_p4_10_q1",
      title: "Who is the tallest?",
      marks: 2,
      los: ["P4.DEC.1.1", "P4.DEC.1.2"],
      text: "Four children measured their heights.\nAli: 1.345 m   Bala: 1.4 m   Chen: 1.354 m   Dina: 1.35 m\n(a) Who is the tallest?\n(b) Arrange the children in order of height, beginning with the shortest.",
      expected: "(a) Bala (b) Ali, Dina, Chen, Bala",
      working: [
        "Write every height with 3 decimal places: Ali 1.345, Bala 1.400, Chen 1.354, Dina 1.350",
        "The ones are all 1. Compare the tenths: Bala has 4 tenths, the others have 3 tenths.",
        "(a) Bala (1.4 m) is the tallest.",
        "For the other three, compare the hundredths: 1.345 has 4; 1.354 and 1.350 have 5. Then the thousandths: 4 > 0, so 1.350 < 1.354.",
        "(b) 1.345 m < 1.35 m < 1.354 m < 1.4 m, so the order is Ali, Dina, Chen, Bala.",
      ],
    },
    {
      id: "sw27_p4_10_q2",
      title: "Sharing flour",
      marks: 3,
      los: ["P4.DEC.1.3", "P4.DEC.1.4", "P4.DEC.1.6"],
      text: "Mrs Goh shared 3 kg of flour equally into 8 containers.\n(a) What is the mass of flour in each container? Give your answer as a decimal.\n(b) Round your answer in (a) to 2 decimal places.\n(c) Write your answer in (a) as a fraction in its simplest form.",
      expected: "(a) 0.375 kg (b) 0.38 kg (c) 3/8 kg",
      working: [
        "(a) Mass in each container = 3 ÷ 8. 3 ones ÷ 8 = 0 ones, remainder 3. Write 3 as 3.000.",
        "30 tenths ÷ 8 = 3 tenths, remainder 6 tenths; 60 hundredths ÷ 8 = 7 hundredths, remainder 4 hundredths; 40 thousandths ÷ 8 = 5 thousandths.",
        "3 ÷ 8 = 0.375, so each container has 0.375 kg of flour.",
        "(b) The digit after the hundredths place is 5, so round up: 0.375 ≈ 0.38 kg",
        "(c) 0.375 = 375/1000 = 75/200 = 15/40 = 3/8 kg (divide by 5, then 5, then 5)",
      ],
    },
    {
      id: "sw27_p4_10_q3",
      title: "Reading the same storybook",
      marks: 4,
      los: ["P4.DEC.1.5", "P4.DEC.1.4", "P4.DEC.1.2", "P4.FR.2.1"],
      text: "Jun, Mei and Siti are reading the same storybook. The book has 200 pages.\nJun has read 3/4 of the book. Mei has read 0.7 of the book. Siti has read 18/25 of the book.\n(a) Write 3/4 and 18/25 as decimals.\n(b) Who has read the most of the book? Who has read the least?\n(c) How many more pages has Jun read than Mei?",
      expected: "(a) 0.75 and 0.72 (b) Jun has read the most; Mei has read the least. (c) 10 pages",
      working: [
        "(a) 3/4 = 75/100 = 0.75 and 18/25 = 72/100 = 0.72",
        "(b) Compare 0.75, 0.7 (= 0.70) and 0.72: all have 7 tenths; compare the hundredths: 5 > 2 > 0.",
        "0.75 > 0.72 > 0.7, so Jun has read the most and Mei has read the least.",
        "(c) Jun has read 3/4 of 200 = 200 ÷ 4 × 3 = 150 pages.",
        "0.7 = 7/10, so Mei has read 7/10 of 200 = 200 ÷ 10 × 7 = 140 pages.",
        "Jun has read 150 − 140 = 10 more pages than Mei.",
      ],
    },
    {
      id: "sw27_p4_10_q4",
      title: "Number cards and a decimal point",
      marks: 5,
      los: ["P4.DEC.1.1", "P4.DEC.1.2", "P4.DEC.1.6"],
      text: "Mei has four number cards: 3, 6, 9 and 4, and a decimal point card. She uses all the cards to make a number with 1 digit before the decimal point and 3 digits after it, for example 3.694.\n(a) What is the greatest number she can make?\n(b) What is the smallest number she can make?\n(c) Mei makes a number that begins with 6. When it is rounded to 1 decimal place, the answer is 6.4. Write down all the numbers she could have made.\n(d) Round your answer in (a) to the nearest whole number.",
      expected: "(a) 9.643 (b) 3.469 (c) 6.394 and 6.439 (d) 10",
      working: [
        "(a) Put the biggest digit in the biggest place: ones 9, tenths 6, hundredths 4, thousandths 3 → 9.643",
        "(b) Put the smallest digit in the biggest place: ones 3, tenths 4, hundredths 6, thousandths 9 → 3.469",
        "(c) The numbers that begin with 6 use 3, 9 and 4 after the point: 6.349, 6.394, 6.439, 6.493, 6.934, 6.943",
        "Rounded to 1 decimal place: 6.349 ≈ 6.3, 6.394 ≈ 6.4, 6.439 ≈ 6.4, 6.493 ≈ 6.5, 6.934 ≈ 6.9, 6.943 ≈ 6.9",
        "So she could have made 6.394 or 6.439.",
        "(d) 9.643: the digit after the ones place is 6 (5 or more), so round up: 9.643 ≈ 10",
      ],
    },
  ],
};
