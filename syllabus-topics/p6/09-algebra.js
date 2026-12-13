// =====================================================================
// P6 · Topic 9 · ALGEBRA
// (Term 3 · Weeks 1–2)
//
// MOE Primary Mathematics Syllabus (2021), Primary 6, Algebra:
//   P6.ALG.1.1  using a letter to represent an unknown number
//   P6.ALG.1.2  notation, representations and interpretation of simple
//               algebraic expressions such as a ± 3, a × 3 or 3a,
//               a ÷ 3 or a/3
//   P6.ALG.1.3  simplifying simple linear expressions excluding brackets
//   P6.ALG.1.4  evaluating simple linear expressions by substitution
//   P6.ALG.1.5  solving simple linear equations involving whole number
//               coefficient only in simple context
//
// The syllabus keeps this topic small on purpose: one letter at a time,
// no brackets to expand, no squares, and every equation has a whole
// number in front of the letter (3x + 4 = 19, never x/3 = 5). The drill
// and the sums below stay inside those limits.
//
// Notation: plain text, a new line is "\n". "3a" means 3 × a and "a/4"
// means a ÷ 4. The minus sign is the real "−" character, the same one
// the other topics print.
//
// The worksheet's QR opens concept-apps/p6/09-algebra.html, which uses
// the same words as these notes: a letter is a bag that hides a number
// of marbles, "letter terms" and "number terms" are collected into
// trays, an equation is a balance, and an answer is always checked by
// substituting it back.
// =====================================================================

import { swRng, swInt, swPick, swFmt } from "../../syllabus-kit.js";

const MINUS = "−";

// ---------------------------------------------------------------------
// Small helpers for the drill generator
// ---------------------------------------------------------------------

// Letters that read clearly on a printed sheet. "l", "o", "i", "s", "e",
// "u", "v" and "z" are left out: they look like 1, 0, 5, 2 or each other
// in a child's handwriting.
const PLAIN_LETTERS = ["a", "b", "c", "d", "h", "k", "m", "n", "p", "q", "r", "t", "w", "x", "y"];

// Letters for a sentence such as "Siti has n stickers" ("a" would read
// as the word "a" there).
const STORY_LETTERS = ["b", "k", "n", "p", "q", "r", "t", "w", "x", "y"];

// Letters for a length in centimetres ("m cm" and "h cm" would be read
// as units).
const LENGTH_LETTERS = ["k", "p", "r", "w", "x", "y"];

// Letters for an amount in dollars ("$p" would be read as pence).
const MONEY_LETTERS = ["k", "n", "t", "w", "x", "y"];

const PUPIL_NAMES = ["Ali", "Siti", "Mei Ling", "Ravi", "Farah", "Jun Wei", "Devi", "Hafiz", "Xin Yi", "Kumar", "Aisha", "Daniel"];

// A letter term in the short way: 1 lot of a is "a", 3 lots of a is "3a".
function letterTerm(coefficient, letter) {
  return coefficient === 1 ? letter : `${coefficient}${letter}`;
}

// Two different names for one story.
function pickTwoNames(rng) {
  const first = swPick(rng, PUPIL_NAMES);
  let second = swPick(rng, PUPIL_NAMES);
  let guard = 0;
  while (second === first && guard < 30) { second = swPick(rng, PUPIL_NAMES); guard++; }
  if (second === first) second = first === "Ali" ? "Siti" : "Ali";
  return [first, second];
}

// "… more than …" stories. Every answer is  letter + number.
const MORE_THAN_CONTEXTS = [
  (first, second, letter, number) => `${first} has ${letter} stickers. ${second} has ${number} more stickers than ${first}. Write an expression for the number of stickers ${second} has.`,
  (first, second, letter, number) => `${first} is ${letter} years old. ${second} is ${number} years older than ${first}. Write an expression for ${second}'s age in years.`,
  (first, second, letter, number) => `${first} read ${letter} pages on Monday and ${number} more pages on Tuesday than on Monday. Write an expression for the number of pages ${first} read on Tuesday.`,
  (first, second, letter, number) => `There are ${letter} marbles in a bag. ${first} puts ${number} more marbles into the bag. Write an expression for the number of marbles in the bag now.`,
];

// "… equal groups of a letter" stories. Every answer is  number × letter.
const TIMES_CONTEXTS = [
  { sentence: (letter, number) => `A box holds ${letter} pencils. How many pencils are there in ${number} such boxes? Give your answer in terms of ${letter}.`, unit: "pencils" },
  { sentence: (letter, number) => `A bus has ${letter} seats. How many seats are there on ${number} such buses? Give your answer in terms of ${letter}.`, unit: "seats" },
  { sentence: (letter, number) => `Each packet holds ${letter} sweets. How many sweets are there in ${number} packets? Give your answer in terms of ${letter}.`, unit: "sweets" },
  { sentence: (letter, number) => `A tray holds ${letter} eggs. How many eggs are there on ${number} such trays? Give your answer in terms of ${letter}.`, unit: "eggs" },
];

// "… shared equally" stories. Every answer is  letter / number.
const SHARING_CONTEXTS = [
  { sentence: (letter, number) => `A ribbon ${letter} cm long is cut into ${number} equal pieces. Express the length of each piece in terms of ${letter}.`, unit: " cm", letters: LENGTH_LETTERS },
  { sentence: (letter, number) => `${number} children share ${letter} sweets equally. Express the number of sweets each child gets in terms of ${letter}.`, unit: "", letters: STORY_LETTERS },
  { sentence: (letter, number) => `A wire ${letter} cm long is bent to make a shape with ${number} equal sides. Express the length of each side in terms of ${letter}.`, unit: " cm", letters: LENGTH_LETTERS },
  { sentence: (letter, number) => `A pack of ${letter} cards is dealt equally to ${number} players. Express the number of cards each player gets in terms of ${letter}.`, unit: "", letters: STORY_LETTERS },
];

// Two-step expressions: some equal groups, then a few more or a few fewer.
const GROUPS_AND_EXTRA_CONTEXTS = [
  { more: (name, letter, groups, extra) => `Each box holds ${letter} buns. ${name} buys ${groups} boxes of buns and ${extra} loose buns. Express the total number of buns in terms of ${letter}.`,
    fewer: (name, letter, groups, extra) => `Each box holds ${letter} buns. ${name} buys ${groups} boxes of buns and then gives away ${extra} buns. Express the number of buns left in terms of ${letter}.` },
  { more: (name, letter, groups, extra) => `Each album holds ${letter} stamps. ${name} has ${groups} full albums and ${extra} loose stamps. Express the total number of stamps in terms of ${letter}.`,
    fewer: (name, letter, groups, extra) => `Each album holds ${letter} stamps. ${name} has ${groups} full albums and then sells ${extra} stamps. Express the number of stamps left in terms of ${letter}.` },
  { more: (name, letter, groups, extra) => `Each bag holds ${letter} marbles. ${name} has ${groups} bags of marbles and ${extra} loose marbles. Express the total number of marbles in terms of ${letter}.`,
    fewer: (name, letter, groups, extra) => `Each bag holds ${letter} marbles. ${name} has ${groups} bags of marbles and then loses ${extra} marbles. Express the number of marbles left in terms of ${letter}.` },
];

// ---------------------------------------------------------------------
// The drill: 20 quick items, easy → harder, every objective covered.
//   1–6    a letter for a number, and writing expressions   (P6.ALG.1.1, 1.2)
//   7–11   simplifying: collecting like terms               (P6.ALG.1.3)
//   12–15  finding the value by substitution                (P6.ALG.1.4)
//   16–20  solving equations                                (P6.ALG.1.5)
// ---------------------------------------------------------------------
function makeAlgebraDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const add = (question, answer, working) => items.push({ q: question, a: String(answer), w: working });

  // ---- 1. "more than": add ---------------------------------------------
  {
    const [first, second] = pickTwoNames(rng);
    const letter = swPick(rng, STORY_LETTERS);
    const number = swInt(rng, 3, 15);
    const context = swPick(rng, MORE_THAN_CONTEXTS);
    add(context(first, second, letter, number), `${letter} + ${number}`,
      `"${number} more than ${letter}" means add ${number} to ${letter}: ${letter} + ${number}`);
  }

  // ---- 2. "less than": subtract, and the ORDER matters ------------------
  {
    const letter = swPick(rng, PLAIN_LETTERS);
    const number = swInt(rng, 2, 12);
    const letterComesFirst = rng() < 0.6;
    if (letterComesFirst) {
      add(`Write an expression for "${number} less than ${letter}".`, `${letter} ${MINUS} ${number}`,
        `Start with ${letter} and take away ${number}: ${letter} ${MINUS} ${number}`);
    } else {
      const startNumber = swInt(rng, 20, 60);
      add(`Write an expression for "${letter} less than ${startNumber}".`, `${startNumber} ${MINUS} ${letter}`,
        `Start with ${startNumber} and take away ${letter}: ${startNumber} ${MINUS} ${letter}`);
    }
  }

  // ---- 3. equal groups: multiply, written the short way -----------------
  {
    const context = swPick(rng, TIMES_CONTEXTS);
    const letter = swPick(rng, STORY_LETTERS);
    const number = swInt(rng, 3, 9);
    add(context.sentence(letter, number), `${number}${letter} ${context.unit}`,
      `${number} groups of ${letter}: ${number} × ${letter} = ${number}${letter}`);
  }

  // ---- 4. shared equally: divide, written as a fraction -----------------
  {
    const context = swPick(rng, SHARING_CONTEXTS);
    const letter = swPick(rng, context.letters);
    const number = swInt(rng, 3, 8);
    add(context.sentence(letter, number), `${letter}/${number}${context.unit}`,
      `${letter} shared into ${number} equal parts: ${letter} ÷ ${number} = ${letter}/${number}`);
  }

  // ---- 5. the notation itself -------------------------------------------
  {
    const letter = swPick(rng, PLAIN_LETTERS);
    const number = swInt(rng, 2, 9);
    const kind = swPick(rng, ["short way", "fraction", "times sign", "division sign"]);
    if (kind === "short way") {
      add(`Write ${letter} × ${number} in the short way, without a × sign.`, `${number}${letter}`,
        `Write the number in front of the letter: ${letter} × ${number} = ${number}${letter}`);
    } else if (kind === "fraction") {
      add(`Write ${letter} ÷ ${number} as a fraction.`, `${letter}/${number}`,
        `The number being divided goes on top: ${letter} ÷ ${number} = ${letter}/${number}`);
    } else if (kind === "times sign") {
      add(`What does ${number}${letter} mean? Write it with a × sign.`, `${number} × ${letter}`,
        `A number in front of a letter means multiply: ${number}${letter} = ${number} × ${letter}`);
    } else {
      add(`What does ${letter}/${number} mean? Write it with a ÷ sign.`, `${letter} ÷ ${number}`,
        `A fraction line means divide: ${letter}/${number} = ${letter} ÷ ${number}`);
    }
  }

  // ---- 6. a two-step expression -----------------------------------------
  {
    const context = swPick(rng, GROUPS_AND_EXTRA_CONTEXTS);
    const name = swPick(rng, PUPIL_NAMES);
    const letter = swPick(rng, STORY_LETTERS);
    const groups = swInt(rng, 2, 6);
    const extra = swInt(rng, 2, 9);
    if (rng() < 0.5) {
      add(context.more(name, letter, groups, extra), `${groups}${letter} + ${extra}`,
        `${groups} lots of ${letter} is ${groups}${letter}, then add ${extra}: ${groups}${letter} + ${extra}`);
    } else {
      add(context.fewer(name, letter, groups, extra), `${groups}${letter} ${MINUS} ${extra}`,
        `${groups} lots of ${letter} is ${groups}${letter}, then take away ${extra}: ${groups}${letter} ${MINUS} ${extra}`);
    }
  }

  // ---- 7. simplify: add two like terms ----------------------------------
  {
    const letter = swPick(rng, PLAIN_LETTERS);
    const first = swInt(rng, 2, 9);
    const second = swInt(rng, 1, 8);
    add(`Simplify ${letterTerm(first, letter)} + ${letterTerm(second, letter)}.`, letterTerm(first + second, letter),
      `Add the like terms: (${first} + ${second})${letter} = ${letterTerm(first + second, letter)}`);
  }

  // ---- 8. simplify: subtract a like term --------------------------------
  {
    const letter = swPick(rng, PLAIN_LETTERS);
    const first = swInt(rng, 5, 12);
    const second = swInt(rng, 1, first - 2);
    add(`Simplify ${letterTerm(first, letter)} ${MINUS} ${letterTerm(second, letter)}.`, letterTerm(first - second, letter),
      `Subtract the like terms: (${first} ${MINUS} ${second})${letter} = ${letterTerm(first - second, letter)}`);
  }

  // ---- 9. simplify: three like terms ------------------------------------
  {
    const letter = swPick(rng, PLAIN_LETTERS);
    const first = swInt(rng, 3, 9);
    const second = swInt(rng, 2, 8);
    const third = swInt(rng, 2, first + second - 2);
    if (rng() < 0.5) {
      add(`Simplify ${letterTerm(first, letter)} + ${letterTerm(second, letter)} ${MINUS} ${letterTerm(third, letter)}.`,
        letterTerm(first + second - third, letter),
        `${first} + ${second} ${MINUS} ${third} = ${first + second - third}, so the answer = ${letterTerm(first + second - third, letter)}`);
    } else {
      // The subtraction comes in the middle: 7k − 4k + 2k. Keep it possible
      // to work from left to right without going below zero.
      // The two terms after the first are different, so they never cancel.
      let middle = swInt(rng, 1, first - 1);
      if (middle === second) middle = middle > 1 ? middle - 1 : middle + 1;
      add(`Simplify ${letterTerm(first, letter)} ${MINUS} ${letterTerm(middle, letter)} + ${letterTerm(second, letter)}.`,
        letterTerm(first - middle + second, letter),
        `${first} ${MINUS} ${middle} + ${second} = ${first - middle + second}, so the answer = ${letterTerm(first - middle + second, letter)}`);
    }
  }

  // ---- 10. simplify: letter terms and number terms, all added -----------
  {
    const letter = swPick(rng, PLAIN_LETTERS);
    const firstLetterTerm = swInt(rng, 2, 8);
    const secondLetterTerm = swInt(rng, 1, 7);
    const firstNumber = swInt(rng, 2, 9);
    const secondNumber = swInt(rng, 2, 9);
    add(`Simplify ${letterTerm(firstLetterTerm, letter)} + ${firstNumber} + ${letterTerm(secondLetterTerm, letter)} + ${secondNumber}.`,
      `${letterTerm(firstLetterTerm + secondLetterTerm, letter)} + ${firstNumber + secondNumber}`,
      `${letter}-terms: ${firstLetterTerm} + ${secondLetterTerm} = ${firstLetterTerm + secondLetterTerm}; numbers: ${firstNumber} + ${secondNumber} = ${firstNumber + secondNumber}`);
  }

  // ---- 11. simplify: the sign in front belongs to the term --------------
  {
    const letter = swPick(rng, PLAIN_LETTERS);
    const firstLetterTerm = swInt(rng, 5, 12);
    const secondLetterTerm = swInt(rng, 1, firstLetterTerm - 2);
    const firstNumber = swInt(rng, 7, 15);
    const secondNumber = swInt(rng, 1, firstNumber - 1);
    const answer = `${letterTerm(firstLetterTerm - secondLetterTerm, letter)} + ${firstNumber - secondNumber}`;
    const working = `${letter}-terms: ${firstLetterTerm} ${MINUS} ${secondLetterTerm} = ${firstLetterTerm - secondLetterTerm}; numbers: ${firstNumber} ${MINUS} ${secondNumber} = ${firstNumber - secondNumber}`;
    if (rng() < 0.5) {
      add(`Simplify ${letterTerm(firstLetterTerm, letter)} + ${firstNumber} ${MINUS} ${letterTerm(secondLetterTerm, letter)} ${MINUS} ${secondNumber}.`, answer, working);
    } else {
      add(`Simplify ${firstNumber} + ${letterTerm(firstLetterTerm, letter)} ${MINUS} ${secondNumber} ${MINUS} ${letterTerm(secondLetterTerm, letter)}.`, answer, working);
    }
  }

  // ---- 12. substitute into a one-step expression ------------------------
  {
    const letter = swPick(rng, PLAIN_LETTERS);
    const kind = swPick(rng, ["add", "subtract from", "times", "divide"]);
    if (kind === "add") {
      const value = swInt(rng, 4, 15);
      const number = swInt(rng, 6, 19);
      add(`Find the value of ${letter} + ${number} when ${letter} = ${value}.`, swFmt(value + number),
        `${letter} + ${number} = ${value} + ${number} = ${swFmt(value + number)}`);
    } else if (kind === "subtract from") {
      const value = swInt(rng, 4, 15);
      const startNumber = swInt(rng, 20, 40);
      add(`Find the value of ${startNumber} ${MINUS} ${letter} when ${letter} = ${value}.`, swFmt(startNumber - value),
        `${startNumber} ${MINUS} ${letter} = ${startNumber} ${MINUS} ${value} = ${swFmt(startNumber - value)}`);
    } else if (kind === "times") {
      const value = swInt(rng, 4, 12);
      const coefficient = swInt(rng, 3, 9);
      add(`Find the value of ${coefficient}${letter} when ${letter} = ${value}.`, swFmt(coefficient * value),
        `${coefficient}${letter} = ${coefficient} × ${value} = ${swFmt(coefficient * value)}`);
    } else {
      const divisor = swInt(rng, 3, 8);
      const quotient = swInt(rng, 3, 12);
      add(`Find the value of ${letter}/${divisor} when ${letter} = ${divisor * quotient}.`, swFmt(quotient),
        `${letter}/${divisor} = ${divisor * quotient} ÷ ${divisor} = ${swFmt(quotient)}`);
    }
  }

  // ---- 13. substitute into a two-step expression ------------------------
  {
    const letter = swPick(rng, PLAIN_LETTERS);
    const coefficient = swInt(rng, 2, 7);
    const value = swInt(rng, 4, 12);
    if (rng() < 0.5) {
      const number = swInt(rng, 2, 9);
      add(`Find the value of ${coefficient}${letter} + ${number} when ${letter} = ${value}.`, swFmt(coefficient * value + number),
        `${coefficient} × ${value} + ${number} = ${coefficient * value} + ${number} = ${swFmt(coefficient * value + number)}`);
    } else {
      const number = swInt(rng, 2, Math.min(9, coefficient * value - 1));
      add(`Find the value of ${coefficient}${letter} ${MINUS} ${number} when ${letter} = ${value}.`, swFmt(coefficient * value - number),
        `${coefficient} × ${value} ${MINUS} ${number} = ${coefficient * value} ${MINUS} ${number} = ${swFmt(coefficient * value - number)}`);
    }
  }

  // ---- 14. substitute where the letter is divided or subtracted ---------
  {
    const letter = swPick(rng, PLAIN_LETTERS);
    if (rng() < 0.5) {
      const divisor = swInt(rng, 2, 6);
      const quotient = swInt(rng, 3, 11);
      const number = swInt(rng, 3, 12);
      add(`Find the value of ${letter}/${divisor} + ${number} when ${letter} = ${divisor * quotient}.`, swFmt(quotient + number),
        `${divisor * quotient} ÷ ${divisor} + ${number} = ${quotient} + ${number} = ${swFmt(quotient + number)}`);
    } else {
      const coefficient = swInt(rng, 2, 5);
      const value = swInt(rng, 3, 9);
      const startNumber = coefficient * value + swInt(rng, 4, 25);
      add(`Find the value of ${startNumber} ${MINUS} ${coefficient}${letter} when ${letter} = ${value}.`, swFmt(startNumber - coefficient * value),
        `${startNumber} ${MINUS} ${coefficient} × ${value} = ${startNumber} ${MINUS} ${coefficient * value} = ${swFmt(startNumber - coefficient * value)}`);
    }
  }

  // ---- 15. simplify first, then substitute ------------------------------
  {
    const letter = swPick(rng, PLAIN_LETTERS);
    const firstLetterTerm = swInt(rng, 5, 9);
    const secondLetterTerm = swInt(rng, 2, firstLetterTerm - 2);
    const number = swInt(rng, 3, 12);
    const value = swInt(rng, 4, 11);
    const simplifiedCoefficient = firstLetterTerm - secondLetterTerm;
    add(`Simplify ${letterTerm(firstLetterTerm, letter)} + ${number} ${MINUS} ${letterTerm(secondLetterTerm, letter)}. Then find its value when ${letter} = ${value}.`,
      `${letterTerm(simplifiedCoefficient, letter)} + ${number}; ${swFmt(simplifiedCoefficient * value + number)}`,
      `${firstLetterTerm}${letter} ${MINUS} ${secondLetterTerm}${letter} = ${letterTerm(simplifiedCoefficient, letter)}; ${simplifiedCoefficient} × ${value} + ${number} = ${swFmt(simplifiedCoefficient * value + number)}`);
  }

  // ---- 16. solve a one-step equation: add or subtract -------------------
  {
    const letter = swPick(rng, PLAIN_LETTERS);
    const solution = swInt(rng, 6, 30);
    const number = swInt(rng, 4, 19);
    if (rng() < 0.5) {
      add(`Solve ${letter} + ${number} = ${solution + number}.`, `${letter} = ${solution}`,
        `Take ${number} from both sides: ${letter} = ${solution + number} ${MINUS} ${number} = ${solution}`);
    } else {
      add(`Solve ${letter} ${MINUS} ${number} = ${solution}.`, `${letter} = ${solution + number}`,
        `Add ${number} to both sides: ${letter} = ${solution} + ${number} = ${solution + number}`);
    }
  }

  // ---- 17. solve a one-step equation: divide both sides -----------------
  {
    const letter = swPick(rng, PLAIN_LETTERS);
    const coefficient = swInt(rng, 3, 9);
    const solution = swInt(rng, 4, 15);
    add(`Solve ${coefficient}${letter} = ${coefficient * solution}.`, `${letter} = ${solution}`,
      `Divide both sides by ${coefficient}: ${letter} = ${coefficient * solution} ÷ ${coefficient} = ${solution}`);
  }

  // ---- 18. solve a two-step equation with + -----------------------------
  {
    const letter = swPick(rng, PLAIN_LETTERS);
    const coefficient = swInt(rng, 2, 6);
    const solution = swInt(rng, 3, 12);
    const number = swInt(rng, 2, 15);
    add(`Solve ${coefficient}${letter} + ${number} = ${coefficient * solution + number}.`, `${letter} = ${solution}`,
      `${coefficient}${letter} = ${coefficient * solution + number} ${MINUS} ${number} = ${coefficient * solution}, so ${letter} = ${coefficient * solution} ÷ ${coefficient} = ${solution}`);
  }

  // ---- 19. solve a two-step equation with − -----------------------------
  {
    const letter = swPick(rng, PLAIN_LETTERS);
    const coefficient = swInt(rng, 3, 8);
    const solution = swInt(rng, 4, 12);
    const number = swInt(rng, 2, Math.min(15, coefficient * solution - 2));
    add(`Solve ${coefficient}${letter} ${MINUS} ${number} = ${coefficient * solution - number}.`, `${letter} = ${solution}`,
      `${coefficient}${letter} = ${coefficient * solution - number} + ${number} = ${coefficient * solution}, so ${letter} = ${coefficient * solution} ÷ ${coefficient} = ${solution}`);
  }

  // ---- 20. form an equation from a story, then solve it -----------------
  {
    const kind = swPick(rng, ["think of a number", "pens and a file", "ages", "rectangle"]);
    if (kind === "think of a number") {
      const name = swPick(rng, PUPIL_NAMES);
      const letter = swPick(rng, STORY_LETTERS);
      const coefficient = swInt(rng, 3, 6);
      const number = swInt(rng, 3, 12);
      const solution = swInt(rng, 5, 14);
      add(`${name} thinks of a number, ${letter}. ${name} multiplies it by ${coefficient} and then adds ${number}. The answer is ${coefficient * solution + number}. Find ${letter}.`,
        `${letter} = ${solution}`,
        `${coefficient}${letter} + ${number} = ${coefficient * solution + number}; ${coefficient}${letter} = ${coefficient * solution}, ${letter} = ${coefficient * solution} ÷ ${coefficient} = ${solution}`);
    } else if (kind === "pens and a file") {
      const name = swPick(rng, PUPIL_NAMES);
      const letter = swPick(rng, MONEY_LETTERS);
      const pens = swInt(rng, 3, 6);
      const fileCost = swInt(rng, 4, 9);
      const solution = swInt(rng, 2, 6);
      add(`A pen costs $${letter}. ${name} buys ${pens} pens and a file that costs $${fileCost}. ${name} pays $${pens * solution + fileCost} altogether. Find ${letter}.`,
        `${letter} = ${solution}`,
        `${pens}${letter} + ${fileCost} = ${pens * solution + fileCost}; ${pens}${letter} = ${pens * solution}, ${letter} = ${pens * solution} ÷ ${pens} = ${solution}`);
    } else if (kind === "ages") {
      const [child, cousin] = pickTwoNames(rng);
      const letter = swPick(rng, STORY_LETTERS);
      const times = swInt(rng, 2, 4);
      const solution = swInt(rng, 6, 12);
      add(`${child} is ${letter} years old. ${cousin} is ${times} times as old as ${child}. The total of their ages is ${(times + 1) * solution} years. Find ${letter}.`,
        `${letter} = ${solution}`,
        `${letter} + ${times}${letter} = ${times + 1}${letter} = ${(times + 1) * solution}, so ${letter} = ${(times + 1) * solution} ÷ ${times + 1} = ${solution}`);
    } else {
      const letter = swPick(rng, LENGTH_LETTERS);
      const times = swInt(rng, 2, 4);
      const solution = swInt(rng, 3, 9);
      const perimeter = 2 * (times + 1) * solution;
      add(`The breadth of a rectangle is ${letter} cm. Its length is ${times} times its breadth. The perimeter of the rectangle is ${perimeter} cm. Find ${letter}.`,
        `${letter} = ${solution}`,
        `Perimeter = 2 × (${times}${letter} + ${letter}) = ${2 * (times + 1)}${letter} = ${perimeter}, so ${letter} = ${perimeter} ÷ ${2 * (times + 1)} = ${solution}`);
    }
  }

  return items;
}

// ---------------------------------------------------------------------
// The topic
// ---------------------------------------------------------------------
export default {
  id: "p6-09-algebra",
  appTitle: "Algebra",

  notes: {
    big: "In algebra a letter stands for a number we do not know yet. We can write with the letter, tidy up what we wrote, put a number in its place, and work out what the letter must be.",

    learn: [
      "I can use a letter to stand for an unknown number.",
      "I can write and read expressions such as a + 3, a − 3, 3a and a/3, and say what each one means.",
      "I can simplify an expression by collecting like terms.",
      "I can find the value of an expression by substituting a number for the letter.",
      "I can solve an equation such as 3x + 4 = 19 and check my answer.",
    ],

    keyIdeas: [
      {
        title: "A letter stands for a number",
        text: "Think of a bag that hides some marbles. We do not know how many, so we say the bag holds a marbles. Put 4 more marbles beside it and there are a + 4 marbles. In one question, the same letter always stands for the same number.",
      },
      {
        title: "Writing expressions",
        text: "3 more than a is a + 3. 3 less than a is a − 3.\n3 times a is 3 × a, written 3a (the number goes in front, with no × sign).\na shared equally among 3 is a ÷ 3, written a/3.",
      },
      {
        title: "Simplify: collect like terms",
        text: "Letter terms join with letter terms. Number terms join with number terms. The sign in front of a term belongs to that term.\n3a + 5 − a + 2 = 3a − a + 5 + 2 = 2a + 7\n2a and 7 are not like terms, so 2a + 7 is the simplest form.",
      },
      {
        title: "Substitute: put the number in",
        text: "Replace the letter with its value, then calculate. Multiply and divide before you add and subtract.\nWhen a = 6, 4a − 3 = 4 × 6 − 3 = 24 − 3 = 21.",
      },
      {
        title: "Solve an equation: keep the balance",
        text: "An equation is a balance. Do the same thing to both sides until the letter is by itself.\n3x + 4 = 19\n3x = 19 − 4 = 15\nx = 15 ÷ 3 = 5\nCheck: 3 × 5 + 4 = 19.",
      },
    ],

    example: {
      question: "A pen costs $k. A file costs $3 more than a pen. Mei Ling buys 4 pens and 1 file.\n(a) Express the total cost in terms of k. Give your answer in the simplest form.\n(b) Mei Ling pays $28 altogether. Find the cost of a pen.",
      steps: [
        "(a) Cost of 4 pens = 4 × $k = $4k",
        "Cost of 1 file = $(k + 3)",
        "Total cost = 4k + k + 3. Collect the like terms: 4k + k = 5k.",
        "Total cost = $(5k + 3)",
        "(b) The total cost is $28, so 5k + 3 = 28.",
        "Take 3 from both sides: 5k = 28 − 3 = 25",
        "Divide both sides by 5: k = 25 ÷ 5 = 5",
        "Check: 4 pens cost $20 and the file costs $8. $20 + $8 = $28.",
      ],
      answer: "(a) $(5k + 3) (b) $5",
    },

    vocab: [
      { term: "expression", meaning: "Numbers and letters joined by +, −, × or ÷, with no equals sign. Examples: 3a + 5 and y/4." },
      { term: "term", meaning: "One part of an expression. In 2a + 7, the letter term is 2a and the number term is 7." },
      { term: "like terms", meaning: "Terms of the same kind that can be joined: 3a and a are like terms, and so are 5 and 2. 2a and 7 are not." },
      { term: "simplify", meaning: "Collect the like terms so that the expression is as short as it can be. This is its simplest form." },
      { term: "substitute", meaning: "Put a number in place of the letter, then work out the value of the expression." },
      { term: "equation", meaning: "A statement with an equals sign that says two things are equal, such as 3x + 4 = 19. Solving it means finding the number the letter stands for." },
    ],

    watchOut: [
      "Joining unlike terms. 2a + 7 is not 9a. A letter term and a number term cannot be joined, so leave the answer as 2a + 7.",
      "Getting the order wrong. \"5 less than y\" is y − 5, not 5 − y. Test with a number: if y = 20, then 5 less than 20 is 15.",
      "Sticking digits together. When a = 6, 4a means 4 × 6 = 24, not 46.",
    ],
  },

  drill: {
    title: "Quick drill: expressions, like terms, substitution and equations",
    instructions: "Write every expression in the simplest form, with the number in front of the letter (3a, not a3). For an equation, write your answer as x = … and check it by substituting. No calculator.",
    make: makeAlgebraDrill,
  },

  problemSums: [
    {
      id: "sw27_p6_09_q1",
      title: "Boxes of beads",
      marks: 2,
      los: ["P6.ALG.1.1", "P6.ALG.1.2", "P6.ALG.1.4"],
      text: "Mei Ling has 3 boxes of beads and 14 loose beads. Each box holds n beads.\n(a) Express the total number of beads Mei Ling has in terms of n.\n(b) If n = 25, how many beads does Mei Ling have?",
      expected: "(a) 3n + 14 (b) 89 beads",
      working: [
        "(a) Beads in 3 boxes = 3 × n = 3n",
        "Total number of beads = 3n + 14",
        "(3n and 14 are not like terms, so this is the simplest form.)",
        "(b) Substitute n = 25 into 3n + 14.",
        "3 × 25 + 14 = 75 + 14 = 89",
        "Mei Ling has 89 beads.",
      ],
    },
    {
      id: "sw27_p6_09_q2",
      title: "Perimeter of a rectangle",
      marks: 3,
      los: ["P6.ALG.1.2", "P6.ALG.1.3", "P6.ALG.1.4"],
      text: "The breadth of a rectangle is p cm. Its length is 4 cm more than twice its breadth.\n(a) Express the length of the rectangle in terms of p.\n(b) Express the perimeter of the rectangle in terms of p. Give your answer in the simplest form.\n(c) Find the perimeter of the rectangle when p = 7.",
      expected: "(a) (2p + 4) cm (b) (6p + 8) cm (c) 50 cm",
      working: [
        "(a) Twice the breadth = 2 × p = 2p cm",
        "Length = (2p + 4) cm",
        "(b) Perimeter = length + breadth + length + breadth",
        "= 2p + 4 + p + 2p + 4 + p",
        "Collect the letter terms: 2p + p + 2p + p = 6p. Collect the number terms: 4 + 4 = 8.",
        "Perimeter = (6p + 8) cm",
        "(c) Substitute p = 7 into 6p + 8.",
        "6 × 7 + 8 = 42 + 8 = 50",
        "The perimeter is 50 cm.",
        "Check: breadth 7 cm, length 2 × 7 + 4 = 18 cm, perimeter 18 + 7 + 18 + 7 = 50 cm.",
      ],
    },
    {
      id: "sw27_p6_09_q3",
      title: "Three children's money",
      marks: 4,
      los: ["P6.ALG.1.1", "P6.ALG.1.3", "P6.ALG.1.5"],
      text: "Devi has $y. Farah has 3 times as much money as Devi. Hafiz has $18 less than Farah.\n(a) Express the total amount of money the three children have in terms of y. Give your answer in the simplest form.\n(b) The three children have $171 altogether. Find the value of y.\n(c) How much money does Hafiz have?",
      expected: "(a) $(7y − 18) (b) y = 27 (c) $63",
      working: [
        "(a) Devi has $y.",
        "Farah has 3 × $y = $3y.",
        "Hafiz has $(3y − 18).",
        "Total = y + 3y + 3y − 18",
        "Collect the letter terms: y + 3y + 3y = 7y.",
        "Total = $(7y − 18)",
        "(b) The total is $171, so 7y − 18 = 171.",
        "Add 18 to both sides: 7y = 171 + 18 = 189",
        "Divide both sides by 7: y = 189 ÷ 7 = 27",
        "(c) Hafiz has 3y − 18 = 3 × 27 − 18 = 81 − 18 = 63",
        "Hafiz has $63.",
        "Check: Devi $27, Farah $81, Hafiz $63. $27 + $81 + $63 = $171.",
      ],
    },
    {
      id: "sw27_p6_09_q4",
      title: "Buns, pies and a cake",
      marks: 5,
      los: ["P6.ALG.1.1", "P6.ALG.1.2", "P6.ALG.1.3", "P6.ALG.1.4", "P6.ALG.1.5"],
      text: "At a bakery, a bun costs $n. A pie costs 3 times as much as a bun. A cake costs $4 more than a pie.\n(a) Mrs Tan buys 5 buns, 2 pies and 1 cake. Express the total amount she pays in terms of n. Give your answer in the simplest form.\n(b) Mrs Tan pays with a $50 note and receives $11 in change. Find the value of n.\n(c) Mr Lee has $60. He buys 1 cake and then buys as many buns as he can with the rest of his money. How many buns does he buy, and how much money does he have left?",
      expected: "(a) $(14n + 4) (b) n = 2.5, so a bun costs $2.50 (c) 19 buns, $1 left",
      working: [
        "(a) A pie costs 3 × $n = $3n.",
        "A cake costs $(3n + 4).",
        "5 buns cost 5 × $n = $5n.",
        "2 pies cost 2 × $3n = $6n.",
        "Total = 5n + 6n + 3n + 4",
        "Collect the letter terms: 5n + 6n + 3n = 14n.",
        "Total = $(14n + 4)",
        "(b) Amount Mrs Tan pays = $50 − $11 = $39",
        "14n + 4 = 39",
        "Take 4 from both sides: 14n = 39 − 4 = 35",
        "Divide both sides by 14: n = 35 ÷ 14 = 2.5",
        "A bun costs $2.50.",
        "Check: 5 buns $12.50, 2 pies $15, 1 cake $11.50. $12.50 + $15 + $11.50 = $39.",
        "(c) Substitute n = 2.5: a cake costs 3 × $2.50 + $4 = $11.50.",
        "Money left for buns = $60 − $11.50 = $48.50",
        "$48.50 ÷ $2.50 = 19.4, so Mr Lee can buy 19 buns.",
        "19 buns cost 19 × $2.50 = $47.50.",
        "Money left = $48.50 − $47.50 = $1",
      ],
    },
  ],
};
