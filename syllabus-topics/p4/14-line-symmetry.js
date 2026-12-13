// =====================================================================
// 🗺️ SYLLABUS WORKSHEETS — P4 topic 14: Line Symmetry
// (Term 4, Weeks 2–4 · MOE 2021 objectives P4.GEO.3.1, P4.GEO.3.2, P4.GEO.3.3)
//
// The worksheet content for one topic: the 📘 notes page, the seeded ⚡ drill
// generator and the four built-in 🧠 problem sums. Plain-text bank notation
// throughout (a new line is "\n", no "_" or "^").
//
// NO PICTURE is printed with a drill item or a built-in sum, so every figure is
// described fully in words: capital letters, named shapes folded along a named
// line, and squares on a grid located by their COLUMN and ROW numbers
// (columns numbered from the left, rows numbered from the top). A grid line of
// symmetry is always named as "the grid line between columns 5 and 6", so the
// mirror square of column c is column (5 + 6) − c — the count-the-squares rule.
// =====================================================================
import { swRng, swInt, swPick, swShuffle } from "../../syllabus-kit.js";

// ---------------------------------------------------------------------
// Capital letters, printed in a plain block style (the way school
// worksheets draw them). Only letters whose answer does not depend on the
// typeface are used.
// ---------------------------------------------------------------------
const LETTERS_VERTICAL_ONLY = ["A", "M", "T", "U", "V", "W", "Y"];
const LETTERS_HORIZONTAL_ONLY = ["B", "C", "D", "E"];
const LETTERS_BOTH = ["H", "I", "O", "X"];
const LETTERS_NONE = ["F", "G", "J", "L", "N", "P", "Q", "R", "S", "Z"];

function letterLines(letter) {
  if (LETTERS_VERTICAL_ONLY.includes(letter)) return "vertical";
  if (LETTERS_HORIZONTAL_ONLY.includes(letter)) return "horizontal";
  if (LETTERS_BOTH.includes(letter)) return "both";
  return "none";
}

// ---------------------------------------------------------------------
// Quick-recall facts for the opening drill items (three are chosen).
// ---------------------------------------------------------------------
const DRILL_RECALL_FACTS = [
  { q: "A figure that can be folded along a line so that both halves match exactly is called a ____ figure.", a: "symmetric", w: "When the two halves match exactly after folding, the figure is symmetric." },
  { q: "The fold line that makes both halves of a figure match exactly is called a line of ____.", a: "symmetry", w: "The fold line that makes both halves match is the line of symmetry." },
  { q: "True or false: Every line through the centre of a circle is a line of symmetry.", a: "True", w: "Fold a circle along any line through its centre and the two halves match." },
  { q: "True or false: A square that has been folded along a diagonal gives two halves that match exactly.", a: "True", w: "The diagonal fold puts one corner exactly on the opposite corner, so the halves match." },
  { q: "True or false: A diagonal of a rectangle that is not a square is a line of symmetry.", a: "False", w: "Fold a long rectangle along a diagonal and the corners stick out: the halves do not match." },
  { q: "True or false: The two halves of a symmetric figure are always the same size and shape.", a: "True", w: "Each half is the mirror image of the other, so they match exactly." },
  { q: "True or false: To complete a symmetric figure, you slide the half across the line without flipping it.", a: "False", w: "You flip the half over the line to get its mirror image; a slide does not do that." },
  { q: "True or false: A square that lies ON the line of symmetry stays where it is when you complete the figure.", a: "True", w: "A square on the line is its own mirror image, so it does not move." },
];

// Named shapes folded along a described line: is the fold line a line of symmetry?
const DRILL_FOLD_FACTS = [
  { q: "A rectangle is folded along the line joining the midpoints of its two longer sides. Is the fold line a line of symmetry? (yes/no)", a: "yes", w: "The fold puts one short side exactly on the other, so the halves match." },
  { q: "A rectangle that is not a square is folded along one of its diagonals. Is the fold line a line of symmetry? (yes/no)", a: "no", w: "Along a diagonal the corners of a long rectangle stick out, so the halves do not match." },
  { q: "A square is folded along one of its diagonals. Is the fold line a line of symmetry? (yes/no)", a: "yes", w: "One corner lands exactly on the opposite corner, so the halves match." },
  { q: "A circle is folded along a line through its centre. Is the fold line a line of symmetry? (yes/no)", a: "yes", w: "A line through the centre cuts a circle into two equal halves that match." },
  { q: "A circle is folded along a line that does NOT pass through its centre. Is the fold line a line of symmetry? (yes/no)", a: "no", w: "The fold cuts the circle into a bigger part and a smaller part, so they cannot match." },
  { q: "An equilateral triangle is folded along the line from one corner to the middle of the opposite side. Is the fold line a line of symmetry? (yes/no)", a: "yes", w: "The two sides from that corner are equal, so the two halves match." },
  { q: "A triangle with sides 3 cm, 4 cm and 5 cm is folded so that one corner lands on another. Can the two halves match exactly? (yes/no)", a: "no", w: "All three sides are different, so no fold can make two matching halves." },
  { q: "A square is folded along a line that joins one corner to the middle of a side. Is the fold line a line of symmetry? (yes/no)", a: "no", w: "The two parts have different shapes, so they cannot match." },
];

// How many lines of symmetry does each shape have?
const DRILL_COUNT_FACTS = [
  { q: "How many lines of symmetry does a square have?", a: "4", w: "2 diagonals + 2 lines through the middles of opposite sides = 4" },
  { q: "How many lines of symmetry does a rectangle (not a square) have?", a: "2", w: "Only the lines through the middles of opposite sides work, not the diagonals = 2" },
  { q: "How many lines of symmetry does an equilateral triangle have?", a: "3", w: "One line from each corner to the middle of the opposite side: 3 corners = 3" },
  { q: "How many lines of symmetry does a triangle with exactly two equal sides have?", a: "1", w: "Only the line from the corner between the equal sides to the middle of the opposite side = 1" },
  { q: "How many lines of symmetry does a triangle with three different side lengths have?", a: "0", w: "No two sides are equal, so no fold makes the halves match = 0" },
  { q: "How many lines of symmetry does a semicircle have?", a: "1", w: "Only the line through the middle of the curve, at right angles to the straight edge = 1" },
];

function ordinalColumnPhrase(first, second, word) {
  return `the grid line between ${word} ${first} and ${second}`;
}

// "3 columns", "1 row"
function steps(count, word) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

// One line on which folds of a capital letter make the halves match.
function letterWorking(letter) {
  return {
    vertical: `Fold ${letter} down the middle and the left and right halves match; a fold across does not.`,
    horizontal: `Fold ${letter} across the middle and the top and bottom halves match; a fold down does not.`,
    both: `${letter} matches when folded down the middle and also when folded across the middle.`,
    none: `${letter} does not match when folded down the middle, across the middle or any other way.`,
  }[letterLines(letter)];
}

function makeDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const usedQuestions = new Set();

  // Add an item made by "build" (which may use the random generator), trying
  // again if the same wording has already been used on this sheet.
  const addItem = (build) => {
    for (let attempt = 0; attempt < 40; attempt++) {
      const item = build();
      if (!usedQuestions.has(item.q)) {
        usedQuestions.add(item.q);
        items.push(item);
        return;
      }
    }
    items.push(build());
  };

  // 1–3. Quick recall of the words and the big facts (P4.GEO.3.1).
  swShuffle(rng, DRILL_RECALL_FACTS).slice(0, 3).forEach((fact) => addItem(() => ({ q: fact.q, a: fact.a, w: fact.w })));

  // 4–5. Is this capital letter symmetric? (one symmetric, one not)
  addItem(() => {
    const letter = swPick(rng, LETTERS_VERTICAL_ONLY.concat(LETTERS_HORIZONTAL_ONLY, LETTERS_BOTH));
    return { q: `Is the capital letter ${letter} a symmetric figure? (yes/no)`, a: "yes", w: letterWorking(letter) };
  });
  addItem(() => {
    const letter = swPick(rng, LETTERS_NONE);
    return { q: `Is the capital letter ${letter} a symmetric figure? (yes/no)`, a: "no", w: letterWorking(letter) };
  });

  // 6–7. Which line of symmetry does the letter have?
  const letterKinds = swShuffle(rng, [LETTERS_VERTICAL_ONLY, LETTERS_HORIZONTAL_ONLY, LETTERS_BOTH, LETTERS_NONE]).slice(0, 2);
  letterKinds.forEach((group) => addItem(() => {
    const letter = swPick(rng, group);
    return {
      q: `Capital letter ${letter}: does it have a vertical line of symmetry, a horizontal one, both or none?`,
      a: letterLines(letter),
      w: letterWorking(letter),
    };
  }));

  // 8–9. Is the fold line a line of symmetry? (P4.GEO.3.2)
  swShuffle(rng, DRILL_FOLD_FACTS).slice(0, 2).forEach((fact) => addItem(() => ({ q: fact.q, a: fact.a, w: fact.w })));

  // 10. How many lines of symmetry?
  addItem(() => {
    const fact = swPick(rng, DRILL_COUNT_FACTS);
    return { q: fact.q, a: fact.a, w: fact.w };
  });

  // 11. Counting squares to the line (left/right).
  addItem(() => {
    const distance = swInt(rng, 2, 6);
    const side = swPick(rng, ["left", "right"]);
    const other = side === "left" ? "right" : "left";
    return {
      q: `A vertical line of symmetry is drawn on a square grid. A corner is ${distance} squares to the ${side} of the line. Where is its matching corner?`,
      a: `${distance} squares to the ${other} of the line`,
      w: `The matching corner is the same distance away, on the other side = ${distance} squares to the ${other}`,
    };
  });

  // 12. Counting squares to the line (above/below).
  addItem(() => {
    const distance = swInt(rng, 2, 6);
    const side = swPick(rng, ["above", "below"]);
    const other = side === "above" ? "below" : "above";
    return {
      q: `A horizontal line of symmetry is drawn on a square grid. A corner is ${distance} squares ${side} the line. Where is its matching corner?`,
      a: `${distance} squares ${other} the line`,
      w: `The matching corner is the same distance away, on the other side = ${distance} squares ${other}`,
    };
  });

  // 13–15. Mirror squares by column / row number (P4.GEO.3.3).
  addItem(() => {
    const left = swInt(rng, 4, 7);
    const column = swInt(rng, 1, left);
    return {
      q: `Columns are numbered from the left. The line of symmetry is ${ordinalColumnPhrase(left, left + 1, "columns")}. A shaded square is in column ${column}. Which column is its mirror square in?`,
      a: `column ${2 * left + 1 - column}`,
      w: `Column ${column} is ${steps(left + 1 - column, "column")} left of the line; go as far to the right: ${left} + ${left + 1 - column} = ${2 * left + 1 - column}`,
    };
  });
  addItem(() => {
    const top = swInt(rng, 3, 6);
    const row = swInt(rng, 1, top);
    return {
      q: `Rows are numbered from the top. The line of symmetry is ${ordinalColumnPhrase(top, top + 1, "rows")}. A shaded square is in row ${row}. Which row is its mirror square in?`,
      a: `row ${2 * top + 1 - row}`,
      w: `Row ${row} is ${steps(top + 1 - row, "row")} above the line; go as far below it: ${top} + ${top + 1 - row} = ${2 * top + 1 - row}`,
    };
  });
  addItem(() => {
    const left = swInt(rng, 5, 8);
    const column = swInt(rng, left + 1, left + 4);
    const row = swInt(rng, 1, 8);
    return {
      q: `Line of symmetry: ${ordinalColumnPhrase(left, left + 1, "columns")}. A shaded square is in column ${column}, row ${row}. Which square is its mirror square?`,
      a: `column ${2 * left + 1 - column}, row ${row}`,
      w: `Column ${column} is ${steps(column - left, "column")} right of the line; go as far left, same row: ${left + 1} − ${column - left} = ${2 * left + 1 - column}`,
    };
  });

  // 16–17. How many squares to shade / in the whole figure.
  addItem(() => {
    const half = swInt(rng, 5, 14);
    return {
      q: `Ravi shaded ${half} squares on one side of a line of symmetry, none touching the line. How many more squares must he shade to complete the symmetric figure?`,
      a: String(half),
      w: `Every shaded square needs its own mirror square on the other side = ${half}`,
    };
  });
  addItem(() => {
    const half = swInt(rng, 6, 15);
    return {
      q: `Half of a symmetric figure is made of ${half} squares. None of them is on the line of symmetry. How many squares make up the whole figure?`,
      a: String(2 * half),
      w: `Two matching halves: 2 × ${half} = ${2 * half}`,
    };
  });

  // 18. Whole figure → one half.
  addItem(() => {
    const half = swInt(rng, 7, 18);
    return {
      q: `A symmetric figure on a grid is made of ${2 * half} squares. None of them is on the line of symmetry. How many squares are on each side of the line?`,
      a: String(half),
      w: `The two sides match, so halve it: ${2 * half} ÷ 2 = ${half}`,
    };
  });

  // 19. Squares that the line passes through are counted once.
  addItem(() => {
    const onLine = swInt(rng, 2, 4);
    const leftSide = swInt(rng, 4, 9);
    return {
      q: `A vertical line of symmetry passes through the middle of ${onLine} shaded squares. There are ${leftSide} shaded squares to the left of the line. How many shaded squares are in the whole figure?`,
      a: String(onLine + 2 * leftSide),
      w: `Squares on the line count once: ${onLine} + 2 × ${leftSide} = ${onLine + 2 * leftSide}`,
    };
  });

  // 20. Area of the completed figure on 1-cm squares.
  addItem(() => {
    const half = swInt(rng, 6, 16);
    return {
      q: `On a grid of 1-cm squares, ${half} squares are shaded on one side of a line of symmetry, none touching the line. What is the area of the completed symmetric figure?`,
      a: `${2 * half} cm²`,
      w: `2 × ${half} squares, each 1 cm²: 2 × ${half} = ${2 * half} cm²`,
    };
  });

  // Spare items in case a seed ever repeats wording above.
  addItem(() => {
    const left = swInt(rng, 4, 7);
    const column = swInt(rng, left + 1, 2 * left);
    return {
      q: `Columns are numbered from the left. The line of symmetry is ${ordinalColumnPhrase(left, left + 1, "columns")}. A shaded square is in column ${column}. Which column is its mirror square in?`,
      a: `column ${2 * left + 1 - column}`,
      w: `Column ${column} is ${steps(column - left, "column")} right of the line; go as far left: ${left + 1} − ${column - left} = ${2 * left + 1 - column}`,
    };
  });
  addItem(() => {
    const fact = swPick(rng, DRILL_COUNT_FACTS);
    return { q: fact.q, a: fact.a, w: fact.w };
  });

  return items;
}

export default {
  id: "p4-14-line-symmetry",
  appTitle: "Line Symmetry",
  notes: {
    big: "A figure is symmetric if you can fold it along a straight line so that the two halves match exactly. That fold line is called a line of symmetry, and each half is the mirror image of the other.",
    learn: [
      "I can tell whether a figure is symmetric by imagining folding it so that the two halves match exactly.",
      "I can decide whether a straight line drawn on a figure is a line of symmetry.",
      "I can complete a symmetric figure on a square grid by counting squares from the line of symmetry.",
    ],
    keyIdeas: [
      {
        title: "Symmetric figures",
        text: "Fold the figure along a line. If the two halves cover each other exactly, the figure is symmetric.\nThe capital letters A, H and T are symmetric; F, L and S are not.",
      },
      {
        title: "Is it a line of symmetry?",
        text: "The line must cut the figure into two halves that are mirror images.\nTwo halves of the same size are not enough: a diagonal of a rectangle makes two equal triangles, but they do not land on each other when folded, so it is NOT a line of symmetry.",
      },
      {
        title: "Lines of symmetry of shapes",
        text: "Square: 4 lines. Rectangle: 2 lines (not the diagonals). Equilateral triangle: 3 lines.\nCircle: every line through the centre.",
      },
      {
        title: "Completing a figure on a grid",
        text: "Work one corner (or one square) at a time. Count how many squares it is from the line, then count the same number of squares on the other side, straight across the line.\nA square on the line stays where it is.",
      },
    ],
    example: {
      question: "On a square grid, the columns are numbered 1 to 8 from the left. The line of symmetry is the grid line between columns 4 and 5. Three squares are shaded: column 2 row 1, column 3 row 1 and column 4 row 2. Shade 3 more squares to complete the symmetric figure.",
      steps: [
        "Column 4 is 1 square to the left of the line, so its mirror square is 1 square to the right: column 5, row 2.",
        "Column 3 is 2 squares to the left of the line, so its mirror square is 2 squares to the right: column 6, row 1.",
        "Column 2 is 3 squares to the left of the line, so its mirror square is 3 squares to the right: column 7, row 1.",
        "The rows do not change, because a vertical line of symmetry only flips left and right.",
      ],
      answer: "Shade column 5 row 2, column 6 row 1 and column 7 row 1.",
    },
    vocab: [
      { term: "symmetric figure", meaning: "a figure that can be folded so that its two halves match exactly" },
      { term: "line of symmetry", meaning: "the fold line that splits a symmetric figure into two matching halves" },
      { term: "mirror image", meaning: "a half that is flipped over the line, like a reflection in a mirror" },
      { term: "square grid", meaning: "a grid of equal squares used to draw and complete figures" },
    ],
    watchOut: [
      "Two equal halves are not always mirror images: the diagonals of a rectangle are NOT lines of symmetry.",
      "Count the squares from the LINE of symmetry, not from the edge of the grid.",
      "Flip the half over the line; do not just slide a copy of it across.",
    ],
  },
  drill: {
    title: "Quick drill: line symmetry",
    instructions: "Answer each question. Imagine folding the figure. For grid questions, count the squares from the line of symmetry.",
    make(seed) {
      return makeDrill(seed);
    },
  },
  problemSums: [
    {
      id: "sw27_p4_14_q1",
      title: "Letters in a word",
      marks: 2,
      los: ["P4.GEO.3.1"],
      text: "The word SYMBOL is printed in capital letters: S, Y, M, B, O, L.\n(a) Which of these letters have a vertical line of symmetry?\n(b) Which of these letters are NOT symmetric figures?",
      expected: "(a) Y, M and O (b) S and L",
      working: [
        "(a) Fold each letter down the middle: Y, M and O fold so the left half lands exactly on the right half.",
        "B does not: its bumps all face right. (B has a horizontal line of symmetry instead.)",
        "(b) S and L cannot be folded along any straight line so that the two halves match exactly, so they are not symmetric figures.",
      ],
    },
    {
      id: "sw27_p4_14_q2",
      title: "Folding paper shapes",
      marks: 3,
      los: ["P4.GEO.3.2"],
      text: "Mei folds paper shapes along a straight line. For each fold, state whether the fold line is a line of symmetry of the shape. Write Yes or No.\n(a) A rectangle 10 cm long and 6 cm wide is folded along the line joining the midpoints of its two longer sides.\n(b) The same rectangle is folded along one of its diagonals.\n(c) A square of side 8 cm is folded along one of its diagonals.",
      expected: "(a) Yes (b) No (c) Yes",
      working: [
        "(a) The fold cuts the rectangle into two rectangles, each 5 cm by 6 cm. One half lands exactly on the other. Yes.",
        "(b) The diagonal makes two equal triangles, but folded, the 10 cm side sticks out past the 6 cm side. No.",
        "(c) All 4 sides of the square are 8 cm, so the diagonal fold puts one side exactly on the next. Yes.",
      ],
    },
    {
      id: "sw27_p4_14_q3",
      title: "Completing a figure on a grid",
      marks: 3,
      los: ["P4.GEO.3.3"],
      text: "On a square grid, the columns are numbered 1 to 10 from left to right and the rows are numbered 1 to 8 from top to bottom. The line of symmetry is the vertical grid line between columns 5 and 6.\nZara has shaded 6 squares on the left of the line:\ncolumn 2 row 3, column 3 row 3, column 4 row 2, column 4 row 3, column 4 row 4 and column 5 row 3.\n(a) She completes the symmetric figure. List the squares she shades on the right of the line.\n(b) How many squares are shaded in the completed figure?",
      expected: "(a) column 6 row 3, column 7 row 2, column 7 row 3, column 7 row 4, column 8 row 3 and column 9 row 3 (b) 12",
      working: [
        "Count from the line: column 5 is 1 square left of it, column 4 is 2, column 3 is 3, column 2 is 4.",
        "Count the same to the right: 1 square → column 6, 2 → column 7, 3 → column 8, 4 → column 9. The rows stay the same (the line is vertical).",
        "(a) column 5 row 3 → column 6 row 3; column 4 rows 2, 3 and 4 → column 7 rows 2, 3 and 4; column 3 row 3 → column 8 row 3; column 2 row 3 → column 9 row 3.",
        "(b) 6 squares on the left + 6 squares on the right = 12 squares.",
      ],
    },
    {
      id: "sw27_p4_14_q4",
      title: "A symmetric badge",
      marks: 5,
      los: ["P4.GEO.3.3", "P4.GEO.3.2", "P4.AV.1.3"],
      text: "Raju draws on a grid of 1-cm squares. A horizontal grid line is the line of symmetry.\nJust above the line he shades a rectangle 6 squares long and 2 squares tall, with its 6-square side lying along the line. On top of this rectangle he shades 2 more squares, above the 2 middle squares of the top row.\nHe then completes the symmetric figure below the line.\n(a) How many squares are shaded in the completed figure?\n(b) What is the perimeter of the completed figure?\n(c) Raju says that the completed figure has a second line of symmetry. Describe where it is.",
      expected: "(a) 28 squares (b) 24 cm (c) a vertical line down the middle of the figure, between the 3rd and 4th columns of the 6-square rows",
      working: [
        "Above the line: 6 × 2 = 12 squares, + 2 on top = 14 squares. Below the line is the mirror image: also 14 squares.",
        "(a) 14 + 14 = 28 squares.",
        "The figure is a 6 cm by 4 cm rectangle with a 2 cm by 1 cm bump on the top and on the bottom.",
        "Perimeter of the 6 cm by 4 cm rectangle = 6 + 4 + 6 + 4 = 20 cm. Each bump covers 2 cm of edge and adds 1 + 2 + 1 = 4 cm instead: + 2 cm each.",
        "(b) 20 + 2 + 2 = 24 cm.",
        "(c) Each row is centred (the 2-square rows sit over the 2 middle squares), so folding along the vertical line between the 3rd and 4th columns makes the halves match.",
      ],
    },
  ],
};
