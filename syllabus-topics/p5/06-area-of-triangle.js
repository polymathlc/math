// =====================================================================
// P5 · Topic 6 · AREA OF TRIANGLE  (Term 2, Weeks 3–4)
//
// MOE 2021 Primary Mathematics syllabus, P5 Measurement — Area:
//   P5.AV.1.1  concepts of base and height of a triangle
//              (any side can be the base; the height is perpendicular to
//               the base and may lie outside the triangle)
//   P5.AV.1.2  area of triangle = 1/2 × base × height
//   P5.AV.1.3  area of composite figures made up of rectangles, squares
//              and triangles
//
// This module is the worksheet content for the topic: the notes page, the
// 20-item quick drill (seeded, so a sheet and its answer page always match)
// and the four built-in problem sums. The interactive concept app that the
// notes page links to is concept-apps/p5/06-area-of-triangle.html.
//
// No diagram is printed with the built-in sums, so every figure is fully
// described in words.
// =====================================================================

import { swRng, swInt, swPick, swShuffle, swDec } from "../../syllabus-kit.js";

// ---------------------------------------------------------------------
// Number banks for the drill. Every triangle below has whole-number sides
// AND a whole-number height, so the "extra numbers" are honest lengths.
// ---------------------------------------------------------------------

// Triangles built from two right-angled triangles standing back to back.
// { sides: the three sides in ascending order, base, height on that base }
const DRILL_EXTRA_NUMBER_TRIANGLES = [
  { sides: [13, 14, 15], base: 14, height: 12 },
  { sides: [10, 17, 21], base: 21, height: 8 },
  { sides: [10, 10, 12], base: 12, height: 8 },
  { sides: [16, 17, 17], base: 16, height: 15 },
  { sides: [17, 25, 28], base: 28, height: 15 },
  { sides: [15, 15, 18], base: 18, height: 12 },
  { sides: [10, 13, 13], base: 10, height: 12 },
  { sides: [5, 5, 6], base: 6, height: 4 },
];

// Right-angled triangles: [shorter side, other side, longest side].
const DRILL_RIGHT_ANGLED_TRIPLES = [
  [3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25],
  [5, 12, 13], [10, 24, 26], [8, 15, 17], [7, 24, 25],
];

// Obtuse-angled triangles whose height on the given base falls outside.
// { base, height }  (the other two sides are whole numbers too)
const DRILL_OBTUSE_TRIANGLES = [
  { base: 7, height: 12 },
  { base: 4, height: 12 },
  { base: 9, height: 8 },
  { base: 11, height: 12 },
  { base: 12, height: 15 },
];

// One triangle, two different bases: base × height is the same both ways.
// { firstBase, firstHeight, secondBase, secondHeight }
const DRILL_TWO_BASE_TRIANGLES = [
  { firstBase: 20, firstHeight: 15, secondBase: 25, secondHeight: 12 },
  { firstBase: 8, firstHeight: 6, secondBase: 10, secondHeight: 4.8 },
  { firstBase: 12, firstHeight: 8, secondBase: 10, secondHeight: 9.6 },
  { firstBase: 7, firstHeight: 12, secondBase: 20, secondHeight: 4.2 },
  { firstBase: 40, firstHeight: 30, secondBase: 50, secondHeight: 24 },
  { firstBase: 12, firstHeight: 9, secondBase: 15, secondHeight: 7.2 },
];

// Quick-recall items: the words and ideas of the topic.
const DRILL_RECALL_ITEMS = [
  { q: "Complete the formula: Area of triangle = 1/2 × ______ × ______", a: "base × height", w: "A triangle is half of a rectangle with the same base and height: 1/2 × base × height." },
  { q: "The height of a triangle is always ______ to its base.", a: "perpendicular", w: "The height meets the base (or the base extended) at a right angle, so it is perpendicular." },
  { q: "True or false? Any side of a triangle can be chosen as its base.", a: "True", w: "Every side can be the base; each base has its own height drawn to it." },
  { q: "True or false? The height of a triangle is always inside the triangle.", a: "False (it can lie outside)", w: "In an obtuse-angled triangle, the height can meet the base extended, outside the triangle." },
  { q: "A triangle is what fraction of the rectangle with the same base and height?", a: "1/2", w: "Two copies of the triangle fill the rectangle, so the triangle is half of it." },
  { q: "In a right-angled triangle, which two sides are a base and its height?", a: "The two sides that make the right angle", w: "Those two sides are perpendicular to each other, so one is the height of the other." },
  { q: "Two triangles have the same base and the same height. What can you say about their areas?", a: "They are equal", w: "Both areas are 1/2 × base × height with the same numbers, so they are equal." },
];

// Area of a triangle as text: 1/2 × base × height, e.g. "20" or "17.5".
function triangleAreaText(base, height) {
  return swDec(base * height / 2);
}

// One line of working: 1/2 × base × height = area <unit>².
function areaWork(base, height, unit) {
  return `Area = 1/2 × ${base} × ${height} = ${triangleAreaText(base, height)} ${unit}²`;
}

// A (base, height) pair that has not been used on this sheet yet.
// `wantEvenProduct` true gives a whole-number area, false gives a ".5" area.
function freshBaseAndHeight(rng, usedPairs, baseRange, heightRange, wantEvenProduct) {
  for (let attempt = 0; attempt < 200; attempt++) {
    const base = swInt(rng, baseRange[0], baseRange[1]);
    const height = swInt(rng, heightRange[0], heightRange[1]);
    const productIsEven = (base * height) % 2 === 0;
    const key = base + "x" + height;
    if (base === height || productIsEven !== wantEvenProduct || usedPairs.has(key)) continue;
    usedPairs.add(key);
    return { base, height };
  }
  // Practically unreachable; a safe pair of the right kind keeps the sheet valid.
  return wantEvenProduct ? { base: 10, height: 7 } : { base: 9, height: 7 };
}

function makeDrillItems(seed) {
  const rng = swRng(seed);
  const usedPairs = new Set();
  const items = [];

  // ---- 1–2: recall the big ideas (P5.AV.1.1, P5.AV.1.2) ----------------
  const recallItems = swShuffle(rng, DRILL_RECALL_ITEMS).slice(0, 2);
  recallItems.forEach(item => items.push({ q: item.q, a: item.a, w: item.w }));

  // ---- 3–5: area from base and height, small whole numbers --------------
  for (let count = 0; count < 3; count++) {
    const { base, height } = freshBaseAndHeight(rng, usedPairs, [4, 12], [3, 10], true);
    items.push({
      q: `Triangle: base ${base} cm, height ${height} cm. Area = ?`,
      a: `${triangleAreaText(base, height)} cm²`,
      w: areaWork(base, height, "cm"),
    });
  }

  // ---- 6: half of a rectangle -------------------------------------------
  {
    const length = swPick(rng, [8, 10, 12, 14, 16]);
    const breadth = swInt(rng, 5, 9);
    items.push({
      q: `A rectangle is ${length} cm by ${breadth} cm. A triangle has the same base and the same height as the rectangle. Find the area of the triangle.`,
      a: `${swDec(length * breadth / 2)} cm²`,
      w: `Half of the rectangle: 1/2 × ${length} × ${breadth} = ${swDec(length * breadth / 2)} cm²`,
    });
  }

  // ---- 7: an area that ends in .5 -----------------------------------------
  {
    const { base, height } = freshBaseAndHeight(rng, usedPairs, [5, 13], [3, 9], false);
    items.push({
      q: `Triangle: base ${base} cm, height ${height} cm. Area = ?`,
      a: `${triangleAreaText(base, height)} cm²`,
      w: areaWork(base, height, "cm"),
    });
  }

  // ---- 8–9: right-angled triangles (the longest side is not needed) ------
  const rightAngledTriples = swShuffle(rng, DRILL_RIGHT_ANGLED_TRIPLES).slice(0, 2);
  rightAngledTriples.forEach(([shorter, other, longest]) => {
    items.push({
      q: `A right-angled triangle has sides ${shorter} cm, ${other} cm and ${longest} cm. Area = ?`,
      a: `${triangleAreaText(shorter, other)} cm²`,
      w: `The sides at the right angle are the base and height: 1/2 × ${shorter} × ${other} = ${triangleAreaText(shorter, other)} cm²`,
    });
  });

  // ---- 10: extra numbers — choose the right base and height ---------------
  {
    const triangle = swPick(rng, DRILL_EXTRA_NUMBER_TRIANGLES);
    const [first, second, third] = triangle.sides;
    items.push({
      q: `A triangle has sides ${first} cm, ${second} cm and ${third} cm. The height to the ${triangle.base} cm side is ${triangle.height} cm. Area = ?`,
      a: `${triangleAreaText(triangle.base, triangle.height)} cm²`,
      w: `Use only the base and its own height: 1/2 × ${triangle.base} × ${triangle.height} = ${triangleAreaText(triangle.base, triangle.height)} cm²`,
    });
  }

  // ---- 11: the height lies outside the triangle --------------------------
  {
    const triangle = swPick(rng, DRILL_OBTUSE_TRIANGLES);
    items.push({
      q: `A triangle has a base of ${triangle.base} cm. Its height is ${triangle.height} cm and lies outside the triangle. Area = ?`,
      a: `${triangleAreaText(triangle.base, triangle.height)} cm²`,
      w: `The formula still works: 1/2 × ${triangle.base} × ${triangle.height} = ${triangleAreaText(triangle.base, triangle.height)} cm²`,
    });
  }

  // ---- 12–13: bigger numbers, in metres ---------------------------------
  for (let count = 0; count < 2; count++) {
    const { base, height } = freshBaseAndHeight(rng, usedPairs, [14, 30], [11, 20], true);
    items.push({
      q: `Triangle: base ${base} m, height ${height} m. Area = ?`,
      a: `${triangleAreaText(base, height)} m²`,
      w: areaWork(base, height, "m"),
    });
  }

  // ---- 14–15: working backwards — find the height -------------------------
  for (let count = 0; count < 2; count++) {
    const { base, height } = freshBaseAndHeight(rng, usedPairs, [6, 20], [4, 15], true);
    items.push({
      q: `A triangle has an area of ${triangleAreaText(base, height)} cm² and a base of ${base} cm. Height = ?`,
      a: `${height} cm`,
      w: `1/2 × ${base} × height = ${triangleAreaText(base, height)}, so height = 2 × ${triangleAreaText(base, height)} ÷ ${base} = ${height} cm`,
    });
  }

  // ---- 16: working backwards — find the base ------------------------------
  {
    const { base, height } = freshBaseAndHeight(rng, usedPairs, [6, 24], [4, 12], true);
    items.push({
      q: `A triangle has an area of ${triangleAreaText(base, height)} m² and a height of ${height} m. Base = ?`,
      a: `${base} m`,
      w: `1/2 × base × ${height} = ${triangleAreaText(base, height)}, so base = 2 × ${triangleAreaText(base, height)} ÷ ${height} = ${base} m`,
    });
  }

  // ---- 17: composite figure — rectangle + triangle (add) -----------------
  {
    const length = swPick(rng, [6, 8, 10, 12]);
    const breadth = swInt(rng, 3, 8);
    const triangleHeight = swInt(rng, 2, 6);
    const total = length * breadth + length * triangleHeight / 2;
    items.push({
      q: `A rectangle ${length} cm by ${breadth} cm is joined to a triangle with base ${length} cm and height ${triangleHeight} cm. Total area = ?`,
      a: `${swDec(total)} cm²`,
      w: `${length} × ${breadth} = ${length * breadth}; 1/2 × ${length} × ${triangleHeight} = ${swDec(length * triangleHeight / 2)}; ${length * breadth} + ${swDec(length * triangleHeight / 2)} = ${swDec(total)} cm²`,
    });
  }

  // ---- 18: composite figure — square + right-angled triangle (add) -------
  {
    const side = swPick(rng, [4, 6, 8, 10]);
    let otherSide = swInt(rng, 3, 9);
    if (otherSide === side) otherSide += 1;            // a triangle that is not just half the square
    const total = side * side + side * otherSide / 2;
    items.push({
      q: `A square of side ${side} cm is joined to a right-angled triangle. The two sides that make its right angle are ${side} cm and ${otherSide} cm. Total area = ?`,
      a: `${swDec(total)} cm²`,
      w: `${side} × ${side} = ${side * side}; 1/2 × ${side} × ${otherSide} = ${swDec(side * otherSide / 2)}; ${side * side} + ${swDec(side * otherSide / 2)} = ${swDec(total)} cm²`,
    });
  }

  // ---- 19: composite figure — triangle cut out of a square (subtract) ----
  {
    const side = swPick(rng, [8, 9, 10, 12]);
    const cutBase = swPick(rng, [4, 6]);
    const cutHeight = swInt(rng, 3, 7);
    const left = side * side - cutBase * cutHeight / 2;
    items.push({
      q: `A triangle with base ${cutBase} cm and height ${cutHeight} cm is cut out of a square of side ${side} cm. Area left = ?`,
      a: `${swDec(left)} cm²`,
      w: `${side} × ${side} = ${side * side}; 1/2 × ${cutBase} × ${cutHeight} = ${swDec(cutBase * cutHeight / 2)}; ${side * side} − ${swDec(cutBase * cutHeight / 2)} = ${swDec(left)} cm²`,
    });
  }

  // ---- 20: one triangle, two bases (hardest) ------------------------------
  {
    const triangle = swPick(rng, DRILL_TWO_BASE_TRIANGLES);
    items.push({
      q: `In a triangle, the height to ${[8, 11, 18].includes(triangle.firstBase) ? "an" : "a"} ${triangle.firstBase} cm side is ${triangle.firstHeight} cm. Another side is ${triangle.secondBase} cm long. Height to the ${triangle.secondBase} cm side = ?`,
      a: `${swDec(triangle.secondHeight)} cm`,
      w: `Area = 1/2 × ${triangle.firstBase} × ${triangle.firstHeight} = ${swDec(triangle.firstBase * triangle.firstHeight / 2)}; height = 2 × ${swDec(triangle.firstBase * triangle.firstHeight / 2)} ÷ ${triangle.secondBase} = ${swDec(triangle.secondHeight)} cm`,
    });
  }

  return items;
}

export default {
  id: "p5-06-area-of-triangle",
  appTitle: "Area of Triangle",

  notes: {
    big: "A triangle is exactly half of the rectangle that has the same base and the same height. So the area of a triangle is 1/2 × base × height.",
    learn: [
      "I can choose any side of a triangle as its base and find the height that goes with it.",
      "I can explain that the height is always perpendicular to the base, even when it lies outside the triangle.",
      "I can find the area of a triangle using 1/2 × base × height.",
      "I can find the area of a figure made up of rectangles, squares and triangles.",
    ],
    keyIdeas: [
      {
        title: "Base and height",
        text: "Any side of a triangle can be the base. The height is the perpendicular distance from the base to the opposite corner, so it always meets the base at a right angle.",
      },
      {
        title: "Where the height can be",
        text: "Inside the triangle, along a side (in a right-angled triangle, the two sides that make the right angle), or outside the triangle (extend the base with a dotted line).",
      },
      {
        title: "The formula",
        text: "Area of triangle = 1/2 × base × height\nThis is half of the rectangle with the same base and height. Write the answer in cm² or m².",
      },
      {
        title: "Same base, same height",
        text: "Triangles with the same base and the same height have the same area, even when they look different.",
      },
      {
        title: "Composite figures",
        text: "Split the figure into rectangles, squares and triangles and find each area.\nAdd the parts that are joined. Subtract a part that is cut out.",
      },
    ],
    example: {
      question: "A triangle has sides 13 cm, 14 cm and 15 cm. The height from the 14 cm side to the opposite corner is 12 cm. The triangle is cut out of a rectangular card 20 cm long and 15 cm wide.\n(a) Find the area of the triangle.\n(b) Find the area of the card that is left.",
      steps: [
        "(a) Choose the base and the height that goes with it: base = 14 cm, height = 12 cm. The sides 13 cm and 15 cm are slanted, so they are not used.",
        "Area of triangle = 1/2 × 14 × 12 = 7 × 12 = 84 cm²",
        "(b) Area of card = 20 × 15 = 300 cm²",
        "Area of card left = 300 − 84 = 216 cm²",
      ],
      answer: "(a) 84 cm²  (b) 216 cm²",
    },
    vocab: [
      { term: "base", meaning: "The side of the triangle you choose to measure from. Any side can be the base." },
      { term: "height", meaning: "The perpendicular distance from the base to the opposite corner." },
      { term: "perpendicular", meaning: "Meeting at a right angle (90°)." },
      { term: "area", meaning: "The amount of flat space a figure covers, measured in square units such as cm² and m²." },
      { term: "right-angled triangle", meaning: "A triangle with one right angle. The two sides that make the right angle are a base and its height." },
      { term: "composite figure", meaning: "A figure made by joining simple shapes, or by cutting one shape out of another." },
    ],
    watchOut: [
      "Forgetting the 1/2. Base × height is the area of the rectangle; the triangle is half of it.",
      "Using a slanted side as the height. The height must meet the base at a right angle.",
      "Finding a height from the area without doubling first. Base × height = 2 × area, so double the area, then divide by the base.",
    ],
  },

  drill: {
    title: "Quick drill: Area of triangle",
    instructions: "Work out each answer quickly. Area of triangle = 1/2 × base × height. Remember the units: cm or m for a length, cm² or m² for an area.",
    make(seed) {
      return makeDrillItems(seed);
    },
  },

  problemSums: [
    {
      id: "sw27_p5_06_q1",
      title: "The triangular flag",
      marks: 2,
      los: ["P5.AV.1.1", "P5.AV.1.2"],
      text: "A triangular flag has sides 39 cm, 42 cm and 45 cm. The height of the flag, measured at a right angle from the 42 cm side to the opposite corner, is 36 cm. Find the area of the flag.",
      expected: "756 cm²",
      working: [
        "Take the 42 cm side as the base. The height that goes with it is 36 cm.",
        "The sides 39 cm and 45 cm are slanted, so they are not used.",
        "Area of flag = 1/2 × 42 × 36",
        "= 21 × 36",
        "= 756 cm²",
      ],
    },
    {
      id: "sw27_p5_06_q2",
      title: "Two garden plots",
      marks: 3,
      los: ["P5.AV.1.2"],
      text: "The area of a triangular garden plot is 135 m². Its base is 18 m long.\n(a) Find the height of the plot.\n(b) A second triangular plot has the same base, but its height is 4 m longer. Find the area of the second plot.",
      expected: "(a) 15 m (b) 171 m²",
      working: [
        "(a) Base × height = 2 × area = 2 × 135 = 270",
        "Height = 270 ÷ 18 = 15 m",
        "(b) Height of second plot = 15 + 4 = 19 m",
        "Area of second plot = 1/2 × 18 × 19 = 9 × 19 = 171 m²",
      ],
    },
    {
      id: "sw27_p5_06_q3",
      title: "The board with a piece cut out",
      marks: 4,
      los: ["P5.AV.1.1", "P5.AV.1.2", "P5.AV.1.3"],
      text: "A rectangular wooden board is 40 cm long and 25 cm wide. A triangular piece is cut out of it. One side of the triangle is 28 cm long and lies along a 40 cm edge of the board. The opposite corner of the triangle is 15 cm away from that edge, measured at a right angle to the edge.\n(a) Find the area of the triangular piece.\n(b) Find the area of the board that is left.",
      expected: "(a) 210 cm² (b) 790 cm²",
      working: [
        "(a) The triangle has base 28 cm and height 15 cm.",
        "Area of triangular piece = 1/2 × 28 × 15 = 14 × 15 = 210 cm²",
        "(b) Area of whole board = 40 × 25 = 1000 cm²",
        "Area of board left = 1000 − 210 = 790 cm²",
      ],
    },
    {
      id: "sw27_p5_06_q4",
      title: "A square and a triangle",
      marks: 5,
      los: ["P5.AV.1.1", "P5.AV.1.2", "P5.AV.1.3"],
      text: "A figure is made up of a square and a triangle. Each side of the square is 12 cm long. One whole side of the square is also the base of the triangle, and the triangle lies outside the square. The total area of the figure is 234 cm².\n(a) Find the area of the triangle.\n(b) Find the height of the triangle.\n(c) One corner of the triangle does not touch the square. Find the perpendicular distance from this corner to the side of the square that is furthest from it.",
      expected: "(a) 90 cm² (b) 15 cm (c) 27 cm",
      working: [
        "(a) Area of square = 12 × 12 = 144 cm²",
        "Area of triangle = 234 − 144 = 90 cm²",
        "(b) The base of the triangle is a side of the square, 12 cm.",
        "Base × height = 2 × 90 = 180",
        "Height of triangle = 180 ÷ 12 = 15 cm",
        "(c) Distance = side of square + height of triangle = 12 + 15 = 27 cm",
      ],
    },
  ],
};
