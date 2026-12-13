// =====================================================================
// P4 · Topic 12 · AREA AND PERIMETER  (Term 3, Weeks 8–10)
//
// MOE 2021 Primary Mathematics syllabus, P4 Measurement — Area and Volume:
//   P4.AV.1.1  finding one dimension of a rectangle given the other
//              dimension and its area/perimeter
//   P4.AV.1.2  finding the length of one side of a square given its
//              area/perimeter
//   P4.AV.1.3  finding the area and perimeter of composite figures made
//              up of rectangles and squares
//
// This module is the worksheet content for the topic: the notes page, the
// 20-item quick drill (seeded, so a sheet and its answer page always match)
// and the four built-in problem sums. The interactive concept app that the
// notes page links to is concept-apps/p4/12-area-and-perimeter.html.
//
// P4 skills only: a length found from an area is always found by dividing
// by a 1-digit number (P4 divides by 1-digit numbers), and a square's side
// from its area is a times-table fact up to 12 × 12. No diagram is printed
// with the built-in sums, so every figure is fully described in words.
// =====================================================================

import { swRng, swInt, swPick, swFmt } from "../../syllabus-kit.js";

// A rectangle with whole-number sides: length > breadth, never a square.
function freshRectangle(rng, lengthRange, breadthRange) {
  let length = swInt(rng, lengthRange[0], lengthRange[1]);
  let breadth = swInt(rng, breadthRange[0], breadthRange[1]);
  if (breadth >= length) { const kept = length; length = breadth + 1; breadth = Math.min(kept, length - 1); }
  if (breadth === length) length += 1;
  return { length, breadth };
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

  // ---------- Warm up: area and perimeter of a rectangle (P3 recap) ----------
  // 1. area of a rectangle
  addItem(() => {
    const { length, breadth } = freshRectangle(rng, [5, 12], [2, 9]);
    return { q: `A rectangle is ${length} cm long and ${breadth} cm wide. Area = ?`, a: `${length * breadth} cm²`, w: `Area = length × breadth = ${length} × ${breadth} = ${length * breadth} cm²` };
  });
  // 2. perimeter of a rectangle
  addItem(() => {
    const { length, breadth } = freshRectangle(rng, [8, 25], [3, 15]);
    return { q: `A rectangle is ${length} m long and ${breadth} m wide. Perimeter = ?`, a: `${2 * (length + breadth)} m`, w: `Perimeter = 2 × (${length} + ${breadth}) = 2 × ${length + breadth} = ${2 * (length + breadth)} m` };
  });

  // ---------- P4.AV.1.1 — a missing side of a rectangle ----------
  // 3. breadth from area (small numbers, cm)
  addItem(() => {
    const length = swInt(rng, 5, 9);
    const breadth = swInt(rng, 2, length - 1);
    return { q: `A rectangle has an area of ${length * breadth} cm². Its length is ${length} cm. Breadth = ?`, a: `${breadth} cm`, w: `Breadth = area ÷ length = ${length * breadth} ÷ ${length} = ${breadth} cm` };
  });
  // 4. length from area (given the breadth, m)
  addItem(() => {
    const breadth = swInt(rng, 3, 8);
    const length = swInt(rng, breadth + 2, 12);
    return { q: `A rectangle has an area of ${length * breadth} m². Its breadth is ${breadth} m. Length = ?`, a: `${length} m`, w: `Length = area ÷ breadth = ${length * breadth} ÷ ${breadth} = ${length} m` };
  });
  // 5. a longer side from a bigger area (2-digit answer, 1-digit divisor)
  addItem(() => {
    const breadth = swInt(rng, 4, 9);
    const length = swInt(rng, 13, 32);
    return { q: `A rectangular mat has an area of ${swFmt(length * breadth)} cm². Its breadth is ${breadth} cm. Find its length.`, a: `${length} cm`, w: `Length = area ÷ breadth = ${swFmt(length * breadth)} ÷ ${breadth} = ${length} cm` };
  });
  // 6. half the perimeter
  addItem(() => {
    const { length, breadth } = freshRectangle(rng, [7, 20], [3, 12]);
    return { q: `A rectangle has a perimeter of ${2 * (length + breadth)} cm. Length + breadth = ?`, a: `${length + breadth} cm`, w: `Length + breadth is half the perimeter: ${2 * (length + breadth)} ÷ 2 = ${length + breadth} cm` };
  });
  // 7. length from perimeter (cm)
  addItem(() => {
    const { length, breadth } = freshRectangle(rng, [8, 18], [3, 9]);
    return { q: `A rectangle has a perimeter of ${2 * (length + breadth)} cm. Its breadth is ${breadth} cm. Length = ?`, a: `${length} cm`,
      w: `${2 * (length + breadth)} ÷ 2 = ${length + breadth}, so length = ${length + breadth} − ${breadth} = ${length} cm` };
  });
  // 8. breadth from perimeter (bigger numbers, m)
  addItem(() => {
    const { length, breadth } = freshRectangle(rng, [21, 45], [9, 20]);
    return { q: `A rectangular field has a perimeter of ${2 * (length + breadth)} m. Its length is ${length} m. Breadth = ?`, a: `${breadth} m`, w: `${2 * (length + breadth)} ÷ 2 = ${length + breadth}, so breadth = ${length + breadth} − ${length} = ${breadth} m` };
  });

  // ---------- P4.AV.1.2 — the side of a square ----------
  const usedSquareSides = new Set();
  const freshSide = (lowest, highest) => {
    let side = swInt(rng, lowest, highest);
    for (let attempt = 0; attempt < 40 && usedSquareSides.has(side); attempt++) side = swInt(rng, lowest, highest);
    usedSquareSides.add(side);
    return side;
  };
  // 9. side from area (cm)
  addItem(() => {
    const side = freshSide(3, 9);
    return { q: `A square has an area of ${side * side} cm². Length of one side = ?`, a: `${side} cm`, w: `Which number times itself is ${side * side}? ${side} × ${side} = ${side * side}, so side = ${side} cm` };
  });
  // 10. side from area (m, up to 12 × 12)
  addItem(() => {
    const side = freshSide(6, 12);
    return { q: `A square garden has an area of ${side * side} m². Length of one side = ?`, a: `${side} m`, w: `Which number times itself is ${side * side}? ${side} × ${side} = ${side * side}, so side = ${side} m` };
  });
  // 11. side from perimeter (cm)
  addItem(() => {
    const side = freshSide(5, 15);
    return { q: `A square has a perimeter of ${4 * side} cm. Length of one side = ?`, a: `${side} cm`, w: `4 equal sides: ${4 * side} ÷ 4 = ${side} cm` };
  });
  // 12. side from perimeter (bigger, m)
  addItem(() => {
    const side = freshSide(16, 45);
    return { q: `A square field has a perimeter of ${4 * side} m. Length of one side = ?`, a: `${side} m`, w: `4 equal sides: ${4 * side} ÷ 4 = ${side} m` };
  });
  // 13. area of a square from its perimeter
  addItem(() => {
    const side = freshSide(3, 12);
    return { q: `A square has a perimeter of ${4 * side} cm. Area = ?`, a: `${side * side} cm²`, w: `Side = ${4 * side} ÷ 4 = ${side} cm. Area = ${side} × ${side} = ${side * side} cm²` };
  });
  // 14. perimeter of a square from its area
  addItem(() => {
    const side = freshSide(3, 12);
    return { q: `A square has an area of ${side * side} cm². Perimeter = ?`, a: `${4 * side} cm`, w: `${side} × ${side} = ${side * side}, so side = ${side} cm. Perimeter = 4 × ${side} = ${4 * side} cm` };
  });

  // ---------- Two steps: area ↔ perimeter of a rectangle ----------
  // 15. perimeter from area and one side
  addItem(() => {
    const breadth = swInt(rng, 3, 9);
    const length = swInt(rng, breadth + 2, 16);
    return { q: `A rectangle has an area of ${length * breadth} cm² and a breadth of ${breadth} cm. Perimeter = ?`, a: `${2 * (length + breadth)} cm`,
      w: `Length = ${length * breadth} ÷ ${breadth} = ${length} cm. Perimeter = 2 × (${length} + ${breadth}) = ${2 * (length + breadth)} cm` };
  });
  // 16. area from perimeter and one side
  addItem(() => {
    const { length, breadth } = freshRectangle(rng, [7, 15], [3, 9]);
    return { q: `A rectangle has a perimeter of ${2 * (length + breadth)} m and a length of ${length} m. Area = ?`, a: `${length * breadth} m²`,
      w: `Breadth = ${2 * (length + breadth)} ÷ 2 − ${length} = ${breadth} m. Area = ${length} × ${breadth} = ${length * breadth} m²` };
  });

  // ---------- P4.AV.1.3 — composite figures ----------
  // 17. two rectangles joined: add the areas
  addItem(() => {
    const first = freshRectangle(rng, [6, 12], [3, 6]);
    let second = freshRectangle(rng, [4, 9], [2, 5]);
    for (let attempt = 0; attempt < 20 && second.length === first.length && second.breadth === first.breadth; attempt++) {
      second = freshRectangle(rng, [4, 9], [2, 5]);
    }
    return {
      q: `A figure is made up of a ${first.length} cm by ${first.breadth} cm rectangle joined to a ${second.length} cm by ${second.breadth} cm rectangle. Total area = ?`,
      a: `${first.length * first.breadth + second.length * second.breadth} cm²`,
      w: `${first.length} × ${first.breadth} + ${second.length} × ${second.breadth} = ${first.length * first.breadth} + ${second.length * second.breadth} = ${first.length * first.breadth + second.length * second.breadth} cm²`,
    };
  });
  // 18. a square cut from a corner: subtract the area
  addItem(() => {
    const { length, breadth } = freshRectangle(rng, [10, 16], [7, 12]);
    const cutSide = swInt(rng, 2, Math.min(5, breadth - 2));
    return {
      q: `A square of side ${cutSide} cm is cut from one corner of a ${length} cm by ${breadth} cm rectangle. Area left = ?`,
      a: `${length * breadth - cutSide * cutSide} cm²`,
      w: `${length} × ${breadth} − ${cutSide} × ${cutSide} = ${length * breadth} − ${cutSide * cutSide} = ${length * breadth - cutSide * cutSide} cm²`,
    };
  });
  // 19. a rectangle cut from a corner: the perimeter does not change
  addItem(() => {
    const { length, breadth } = freshRectangle(rng, [10, 18], [7, 12]);
    const cutLength = swInt(rng, 2, length - 4);
    const cutBreadth = swInt(rng, 2, breadth - 3);
    return {
      q: `A ${cutLength} cm by ${cutBreadth} cm rectangle is cut from one corner of a ${length} cm by ${breadth} cm rectangle. Perimeter of the L-shaped figure left = ?`,
      a: `${2 * (length + breadth)} cm`,
      w: `The cut edges just move inwards, so the perimeter is unchanged: 2 × (${length} + ${breadth}) = ${2 * (length + breadth)} cm`,
    };
  });
  // 20. the hardest: squares joined together
  addItem(() => {
    if (rng() < 0.5) {
      // n equal squares in a row make a rectangle n·s by s; its perimeter is 2 × (n·s + s).
      const count = swPick(rng, [3, 4, 5]);
      const side = swInt(rng, 2, 9);
      const perimeter = 2 * (count * side + side);
      return {
        q: `${count} equal squares are joined in a row to make a rectangle with a perimeter of ${perimeter} cm. Length of one side of a square = ?`,
        a: `${side} cm`,
        w: `The rectangle is ${count} sides by 1 side; its perimeter is ${2 * count + 2} sides. ${perimeter} ÷ ${2 * count + 2} = ${side} cm`,
      };
    }
    // A big square and a small square side by side, bottoms in line:
    // perimeter = 4 × big + 4 × small − 2 × small (the shared part is inside).
    const big = swInt(rng, 7, 12);
    const small = swInt(rng, 3, big - 2);
    return {
      q: `A square of side ${small} cm is placed against one side of a square of side ${big} cm, with their bottom edges in a straight line. Perimeter of the new figure = ?`,
      a: `${4 * big + 2 * small} cm`,
      w: `4 × ${big} + 4 × ${small}, less the shared ${small} cm on both squares: ${4 * big} + ${4 * small} − ${2 * small} = ${4 * big + 2 * small} cm`,
    };
  });

  return items;
}

export default {
  id: "p4-12-area-and-perimeter",
  appTitle: "Area and Perimeter",

  notes: {
    big: "Area is the space a figure covers (cm², m²); perimeter is the distance all the way round it (cm, m). If you know the area or the perimeter, you can work backwards to find a missing side.",
    learn: [
      "I can find the length or breadth of a rectangle when I know its area or its perimeter.",
      "I can find the side of a square when I know its area or its perimeter.",
      "I can find the area and perimeter of a figure made up of rectangles and squares.",
    ],
    keyIdeas: [
      {
        title: "Rectangle: a missing side",
        text: "From the area: missing side = area ÷ the side you know.\nFrom the perimeter: length + breadth = perimeter ÷ 2, then subtract the side you know.",
      },
      {
        title: "Square: the side",
        text: "From the area: find the number that multiplies by itself to give the area (64 cm² → 8 × 8, so 8 cm).\nFrom the perimeter: side = perimeter ÷ 4.",
      },
      {
        title: "Composite figures: area",
        text: "Split the figure into rectangles and squares and ADD their areas, or take the big rectangle and SUBTRACT the part cut out.",
      },
      {
        title: "Composite figures: perimeter",
        text: "Find every missing side first, then add ALL the sides going round the outside. Lines inside the figure are not part of the perimeter.",
      },
    ],
    example: {
      question: "A figure is made up of a rectangle 10 cm long and 6 cm wide, and a square of side 4 cm. The square sits on top of the rectangle at its left end, so the left sides of the two shapes form one straight line.\n(a) Find the area of the figure.\n(b) Find the perimeter of the figure.",
      steps: [
        "(a) Area of rectangle = 10 × 6 = 60 cm²",
        "Area of square = 4 × 4 = 16 cm²",
        "Area of figure = 60 + 16 = 76 cm²",
        "(b) Going round: left side = 6 + 4 = 10 cm, top of square = 4 cm, right side of square = 4 cm, the uncovered top of the rectangle = 10 − 4 = 6 cm, right side = 6 cm, bottom = 10 cm.",
        "Perimeter = 10 + 4 + 4 + 6 + 6 + 10 = 40 cm",
      ],
      answer: "(a) 76 cm²  (b) 40 cm",
    },
    vocab: [
      { term: "area", meaning: "The amount of flat space a figure covers. It is measured in square units such as cm² and m²." },
      { term: "perimeter", meaning: "The total length of the boundary all the way round a figure, in cm or m." },
      { term: "length and breadth", meaning: "The two sides of a rectangle. Breadth is another word for width." },
      { term: "square", meaning: "A rectangle with all 4 sides equal. Area = side × side; perimeter = 4 × side." },
      { term: "composite figure", meaning: "A figure made up of simple shapes such as rectangles and squares." },
    ],
    watchOut: [
      "Mixing up the units: an area is in cm² or m², a perimeter or a side is in cm or m.",
      "Forgetting to halve the perimeter first: perimeter ÷ 2 = length + breadth, not the length.",
      "Dividing a square's area by 4. The side of a 36 cm² square is 6 cm (6 × 6 = 36), not 9 cm.",
    ],
  },

  drill: {
    title: "Quick drill: Area and perimeter",
    instructions: "Work out each answer quickly. Rectangle: area = length × breadth, perimeter = 2 × (length + breadth). Square: area = side × side, perimeter = 4 × side. Write the unit: cm or m for a length, cm² or m² for an area.",
    make(seed) {
      return makeDrillItems(seed);
    },
  },

  problemSums: [
    {
      id: "sw27_p4_12_q1",
      title: "The class poster",
      marks: 2,
      los: ["P4.AV.1.1"],
      text: "A rectangular poster has an area of 504 cm². Its breadth is 9 cm.\n(a) Find the length of the poster.\n(b) Find the perimeter of the poster.",
      expected: "(a) 56 cm (b) 130 cm",
      working: [
        "(a) Length = area ÷ breadth = 504 ÷ 9 = 56 cm",
        "(b) Perimeter = 2 × (56 + 9)",
        "= 2 × 65",
        "= 130 cm",
      ],
    },
    {
      id: "sw27_p4_12_q2",
      title: "Two gardens, one fence",
      marks: 3,
      los: ["P4.AV.1.1", "P4.AV.1.2"],
      text: "A square garden has a perimeter of 64 m.\n(a) Find the area of the square garden.\n(b) A rectangular garden has the same perimeter as the square garden. Its length is 20 m. Find the area of the rectangular garden.",
      expected: "(a) 256 m² (b) 240 m²",
      working: [
        "(a) Side of square garden = 64 ÷ 4 = 16 m",
        "Area of square garden = 16 × 16 = 256 m²",
        "(b) Length + breadth of rectangular garden = 64 ÷ 2 = 32 m",
        "Breadth = 32 − 20 = 12 m",
        "Area of rectangular garden = 20 × 12 = 240 m²",
      ],
    },
    {
      id: "sw27_p4_12_q3",
      title: "The L-shaped living room",
      marks: 4,
      los: ["P4.AV.1.3"],
      text: "Mrs Lim's living room floor is a rectangle 12 m long and 9 m wide with a square corner of side 4 m taken away, so the floor is L-shaped.\n(a) Find the area of the floor.\n(b) Find the perimeter of the floor.",
      expected: "(a) 92 m² (b) 42 m",
      working: [
        "(a) Area of the whole rectangle = 12 × 9 = 108 m²",
        "Area of the square corner = 4 × 4 = 16 m²",
        "Area of floor = 108 − 16 = 92 m²",
        "(b) The six sides of the L-shape are 12 m, 9 m, 12 − 4 = 8 m, 4 m, 4 m and 9 − 4 = 5 m.",
        "Perimeter = 12 + 9 + 8 + 4 + 4 + 5 = 42 m",
        "(Check: this is the same as the perimeter of the whole rectangle, 2 × (12 + 9) = 42 m.)",
      ],
    },
    {
      id: "sw27_p4_12_q4",
      title: "One wire, two shapes",
      marks: 5,
      los: ["P4.AV.1.1", "P4.AV.1.2"],
      text: "A piece of wire 96 cm long is bent to form a square, with no wire left over.\n(a) Find the area of the square.\nThe same wire is then straightened and bent to form a rectangle, again with no wire left over. The length of the rectangle is 3 times its breadth.\n(b) Find the breadth of the rectangle.\n(c) How much smaller is the area of the rectangle than the area of the square?",
      expected: "(a) 576 cm² (b) 12 cm (c) 144 cm²",
      working: [
        "(a) Side of square = 96 ÷ 4 = 24 cm",
        "Area of square = 24 × 24 = 576 cm²",
        "(b) Length + breadth of rectangle = 96 ÷ 2 = 48 cm",
        "Length is 3 units and breadth is 1 unit, so 4 units = 48 cm.",
        "1 unit = 48 ÷ 4 = 12 cm, so the breadth is 12 cm.",
        "(c) Length of rectangle = 3 × 12 = 36 cm",
        "Area of rectangle = 36 × 12 = 432 cm²",
        "Difference = 576 − 432 = 144 cm²",
      ],
    },
  ],
};
