// =====================================================================
// 🗺️ SYLLABUS WORKSHEETS — P4 topic 09: Rectangles and Squares
// (Term 2, Weeks 7–8 · MOE 2021 objectives P4.GEO.2.1 and P4.GEO.2.2)
//
//   P4.GEO.2.1  properties of rectangle and square, excluding diagonal
//               properties
//   P4.GEO.2.2  drawing rectangles and squares on square grid
//
// The worksheet content for one topic: the 📘 notes page (with the QR to
// concept-apps/p4/09-rectangles-and-squares.html), the seeded ⚡ drill
// generator and the four built-in 🧠 problem sums. Plain-text bank notation
// throughout (a new line is "\n", no "_" or "^"). No figure is printed with
// a built-in sum, so every figure is described fully in words, and the
// corner letters always go round the figure in order (in ABCD, AB is
// opposite DC and BC is opposite AD).
//
// Only P1–P4 skills are used: the properties themselves, counting squares
// on a grid, and the perimeter of a rectangle or square (taught in P3).
// No diagonal properties and no angle sum of a triangle (that is P5).
// =====================================================================
import { swRng, swInt, swPick, swShuffle } from "../../syllabus-kit.js";

// Corner names for the drill figures. The letters go round each figure in
// order, so in "ABCD" side AB is opposite side DC, and BC is opposite AD.
const DRILL_FIGURE_NAMES = ["ABCD", "PQRS", "WXYZ", "EFGH", "KLMN", "STUV"];

// A fifth point on a side, for a straight line drawn from a corner.
const DRILL_EXTRA_LETTER = { ABCD: "E", PQRS: "T", WXYZ: "V", EFGH: "J", KLMN: "P", STUV: "W" };

// Quick-recall facts for the first four drill items (four are chosen each time).
const DRILL_RECALL_FACTS = [
  { q: "How many right angles does a rectangle have?", a: "4", w: "A rectangle has 4 corners and every corner is a right angle." },
  { q: "How many equal sides does a square have?", a: "4", w: "A square has 4 sides and all of them are equal." },
  { q: "Each angle of a rectangle is ____°.", a: "90°", w: "Every angle of a rectangle is a right angle = 90°" },
  { q: "Each angle of a square is ____°.", a: "90°", w: "A square is a rectangle, so each angle is a right angle = 90°" },
  { q: "True or false: Every square is a rectangle.", a: "True", w: "A square has 4 right angles and equal opposite sides, so it is a rectangle." },
  { q: "True or false: Every rectangle is a square.", a: "False", w: "A rectangle 6 cm by 3 cm does not have 4 equal sides, so it is not a square." },
  { q: "True or false: Opposite sides of a rectangle are equal.", a: "True", w: "In rectangle ABCD, AB and DC are equal, and BC and AD are equal." },
  { q: "True or false: Opposite sides of a rectangle are parallel.", a: "True", w: "In rectangle ABCD, AB is parallel to DC and BC is parallel to AD." },
  { q: "A rectangle with all 4 sides equal is called a ____.", a: "square", w: "A square is a special rectangle: 4 right angles and 4 equal sides." },
  { q: "How many pairs of parallel sides does a square have?", a: "2", w: "In square ABCD, AB is parallel to DC, and BC is parallel to AD: 2 pairs." },
  { q: "True or false: Two sides of a rectangle that meet at a corner are perpendicular.", a: "True", w: "They meet at a right angle (90°), so they are perpendicular." },
  { q: "True or false: A square turned so that it stands on one corner is still a square.", a: "True", w: "Turning a shape does not change its sides or its angles." },
];

// "1 square", "3 squares" — the right word for a count of grid squares.
function squaresWord(count) {
  return count === 1 ? "1 square" : `${count} squares`;
}

// The answer for a "longer side first" item: e.g. "9 cm by 6 cm".
function longerSideFirst(firstSide, secondSide) {
  const longer = Math.max(firstSide, secondSide);
  const shorter = Math.min(firstSide, secondSide);
  return `${longer} cm by ${shorter} cm`;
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
    // After many tries, keep the item anyway so that the sheet still has 20.
    items.push(build());
  };

  const figureName = () => swPick(rng, DRILL_FIGURE_NAMES);

  // A length and a breadth that are clearly different (a rectangle, not a square).
  const rectangleSides = (lowest, highest) => {
    const length = swInt(rng, lowest + 3, highest);
    let breadth = swInt(rng, lowest, length - 2);
    if (breadth < 2) breadth = 2;
    return { length, breadth };
  };

  // 1–4. Quick recall of the properties.
  swShuffle(rng, DRILL_RECALL_FACTS).slice(0, 4).forEach((fact) => addItem(() => ({ q: fact.q, a: fact.a, w: fact.w })));

  // 5. Rectangle: the side opposite a given side.
  addItem(() => {
    const name = figureName();
    const { length, breadth } = rectangleSides(3, 19);
    return {
      q: `Rectangle ${name}: ${name[0]}${name[1]} = ${length} cm, ${name[1]}${name[2]} = ${breadth} cm. ${name[2]}${name[3]} = ?`,
      a: `${length} cm`,
      w: `Opposite sides are equal: ${name[2]}${name[3]} = ${name[0]}${name[1]} = ${length} cm`,
    };
  });

  // 6. Rectangle: the other opposite pair.
  addItem(() => {
    const name = figureName();
    const { length, breadth } = rectangleSides(3, 19);
    return {
      q: `Rectangle ${name}: ${name[0]}${name[1]} = ${length} cm, ${name[1]}${name[2]} = ${breadth} cm. ${name[3]}${name[0]} = ?`,
      a: `${breadth} cm`,
      w: `Opposite sides are equal: ${name[3]}${name[0]} = ${name[1]}${name[2]} = ${breadth} cm`,
    };
  });

  // 7. Square: any other side.
  addItem(() => {
    const name = figureName();
    const side = swInt(rng, 4, 25);
    return { q: `Square ${name}: ${name[0]}${name[1]} = ${side} cm. ${name[2]}${name[3]} = ?`, a: `${side} cm`, w: `All 4 sides of a square are equal: ${name[2]}${name[3]} = ${name[0]}${name[1]} = ${side} cm` };
  });

  // 8. Square: perimeter from one side.
  addItem(() => {
    const name = figureName();
    const side = swInt(rng, 5, 24);
    return { q: `Square ${name} has sides of ${side} cm. Perimeter = ?`, a: `${4 * side} cm`, w: `4 equal sides: 4 × ${side} = ${4 * side} cm` };
  });

  // 9. Rectangle: perimeter from the length and the breadth.
  addItem(() => {
    const { length, breadth } = rectangleSides(3, 21);
    return { q: `A rectangle is ${length} cm long and ${breadth} cm wide. Perimeter = ?`, a: `${2 * (length + breadth)} cm`, w: `2 × (${length} + ${breadth}) = 2 × ${length + breadth} = ${2 * (length + breadth)} cm` };
  });

  // 10. Rectangle: a line from corner 1 to a point on the opposite-ish side splits the right angle.
  addItem(() => {
    const name = figureName();
    const extra = DRILL_EXTRA_LETTER[name];
    const given = swInt(rng, 14, 76);
    return {
      q: `Rectangle ${name}, ${extra} is on ${name[3]}${name[2]}: ∠${name[3]}${name[0]}${extra} = ${given}°. ∠${extra}${name[0]}${name[1]} = ?`,
      a: `${90 - given}°`,
      w: `∠${name[3]}${name[0]}${name[1]} is a right angle: 90° − ${given}° = ${90 - given}°`,
    };
  });

  // 11. Square: the same idea at corner 2.
  addItem(() => {
    const name = figureName();
    const extra = DRILL_EXTRA_LETTER[name];
    let given = swInt(rng, 12, 78);
    if (given === 45) given = 44;
    // From corner 2 of a square, a line to side 4-1 makes less than 45° with
    // side 2-1, and a line to side 3-4 makes more than 45°: name the side
    // the point can really be on.
    const side = given < 45 ? `${name[3]}${name[0]}` : `${name[2]}${name[3]}`;
    return {
      q: `Square ${name}, ${extra} is on ${side}: ∠${name[0]}${name[1]}${extra} = ${given}°. ∠${extra}${name[1]}${name[2]} = ?`,
      a: `${90 - given}°`,
      w: `∠${name[0]}${name[1]}${name[2]} is a right angle: 90° − ${given}° = ${90 - given}°`,
    };
  });

  // 12. Three angles at one corner of a rectangle.
  addItem(() => {
    const name = figureName();
    const first = swInt(rng, 15, 40);
    const second = swInt(rng, 15, 40);
    return {
      q: `Two straight lines from corner ${name[1]} split ∠${name[0]}${name[1]}${name[2]} of rectangle ${name} into 3 angles. Two of them are ${first}° and ${second}°. The third angle = ?`,
      a: `${90 - first - second}°`,
      w: `The corner is a right angle: 90° − ${first}° − ${second}° = ${90 - first - second}°`,
    };
  });

  // 13. Grid: how many squares a rectangle covers.
  addItem(() => {
    const { length, breadth } = rectangleSides(2, 11);
    return {
      q: `On 1 cm square grid paper, a rectangle is drawn ${length} squares long and ${breadth} squares wide. How many grid squares are inside it?`,
      a: `${length * breadth}`,
      w: `${breadth} rows of ${length} squares: ${length} × ${breadth} = ${length * breadth}`,
    };
  });

  // 14. Grid: the next side of a square.
  addItem(() => {
    const side = swInt(rng, 3, 9);
    const direction = swPick(rng, ["right", "left"]);
    return {
      q: `On a square grid, side AB of square ABCD is drawn ${side} squares to the ${direction}. Side BC goes straight up. How many squares long is BC?`,
      a: `${side} squares`,
      w: `All sides of a square are equal: BC = AB = ${side} squares`,
    };
  });

  // 15. Grid: the side opposite AB of a rectangle, as a move.
  addItem(() => {
    const { length, breadth } = rectangleSides(2, 10);
    return {
      q: `On a square grid, side AB of rectangle ABCD goes ${length} squares right and side BC goes ${breadth} squares up. To draw side CD, from C you go ____.`,
      a: `${length} squares left`,
      w: `CD is opposite AB: the same length, the other way = ${length} squares left`,
    };
  });

  // 16. Grid: the fourth corner from the first corner.
  addItem(() => {
    const { length, breadth } = rectangleSides(2, 10);
    return {
      q: `On a square grid, side AB of rectangle ABCD goes ${length} squares right and side BC goes ${breadth} squares up. To find corner D, from A you go ____.`,
      a: `${breadth} squares up`,
      w: `AD is opposite BC: the same length, the same way = ${breadth} squares up`,
    };
  });

  // 17. Grid: a tilted square — the next side swaps the two numbers.
  addItem(() => {
    const across = swInt(rng, 2, 6);
    let up = swInt(rng, 1, 5);
    while (up === across) up = swInt(rng, 1, 5);
    return {
      q: `On a square grid, side AB of square ABCD goes ${squaresWord(across)} right and ${squaresWord(up)} up. Side BC goes ${squaresWord(up)} left and ____ squares up.`,
      a: `${across}`,
      w: `Turning AB through a right angle swaps the two moves: ${up} left and ${across} up, so ____ = ${across}`,
    };
  });

  // 18. Grid: a tilted square — the side opposite AB goes back the other way.
  addItem(() => {
    const across = swInt(rng, 2, 6);
    let up = swInt(rng, 1, 5);
    while (up === across) up = swInt(rng, 1, 5);
    return {
      q: `On a square grid, side AB of square ABCD goes ${squaresWord(across)} right and ${squaresWord(up)} up. To draw side CD, from C you go ____.`,
      a: `${squaresWord(across)} left and ${squaresWord(up)} down`,
      w: `CD is opposite AB: the same moves the other way = ${squaresWord(across)} left and ${squaresWord(up)} down`,
    };
  });

  // 19. Cut the biggest square from a rectangle: the piece that is left.
  addItem(() => {
    const breadth = swInt(rng, 5, 14);
    let leftOver = swInt(rng, 2, 16);
    while (leftOver === breadth) leftOver = swInt(rng, 2, 16);
    const length = breadth + leftOver;
    return {
      q: `The biggest square possible is cut from a rectangle ${length} cm by ${breadth} cm. The piece left is a rectangle ____ cm by ____ cm (longer side first).`,
      a: longerSideFirst(breadth, leftOver),
      w: `The square is ${breadth} cm by ${breadth} cm. ${length} − ${breadth} = ${leftOver}, so the piece = ${longerSideFirst(breadth, leftOver)}`,
    };
  });

  // 20. Two squares joined side by side make a rectangle: its perimeter.
  addItem(() => {
    const side = swInt(rng, 3, 15);
    return {
      q: `Two squares, each with sides of ${side} cm, are joined side by side to make a rectangle. Perimeter of the rectangle = ?`,
      a: `${6 * side} cm`,
      w: `The rectangle is ${2 * side} cm by ${side} cm: 2 × (${2 * side} + ${side}) = ${6 * side} cm`,
    };
  });

  // Two spare items, in case a sheet ever asks for more than twenty.
  addItem(() => {
    const side = swInt(rng, 5, 14);
    const extraLength = swInt(rng, 2, 9);
    return {
      q: `A square of side ${side} cm and a rectangle ${side} cm by ${extraLength} cm are joined along a side of ${side} cm to make one big rectangle. Length of the big rectangle = ?`,
      a: `${side + extraLength} cm`,
      w: `Put the lengths together: ${side} + ${extraLength} = ${side + extraLength} cm`,
    };
  });
  addItem(() => {
    const name = figureName();
    const { length, breadth } = rectangleSides(4, 20);
    return {
      q: `Rectangle ${name}: ${name[0]}${name[1]} = ${length} cm and ${name[1]}${name[2]} is ${length - breadth} cm shorter than ${name[0]}${name[1]}. ${name[3]}${name[0]} = ?`,
      a: `${breadth} cm`,
      w: `${name[3]}${name[0]} = ${name[1]}${name[2]} = ${length} − ${length - breadth} = ${breadth} cm`,
    };
  });

  return items;
}

export default {
  id: "p4-09-rectangles-and-squares",
  appTitle: "Rectangles and Squares",

  notes: {
    big: "A rectangle has 4 right angles, and its opposite sides are equal and parallel. A square is a special rectangle with all 4 sides equal. On a square grid, you can draw both by counting squares and following the grid lines.",
    learn: [
      "I can state the properties of a rectangle: 4 right angles, and opposite sides that are equal and parallel.",
      "I can state the properties of a square and explain why every square is a rectangle, but not every rectangle is a square.",
      "I can use these properties to find unknown sides and unknown angles.",
      "I can draw a rectangle or a square of a given size on a square grid, and complete one when some of its sides are drawn.",
    ],
    keyIdeas: [
      {
        title: "Rectangle",
        text: "4 sides and 4 right angles (each 90°).\nOpposite sides are equal and parallel. The longer side is the length and the shorter side is the breadth.",
      },
      {
        title: "Square",
        text: "4 equal sides and 4 right angles. A square is a special rectangle.\nEvery square is a rectangle, but a rectangle is a square only when all 4 sides are equal.",
      },
      {
        title: "Finding unknown sides and angles",
        text: "Each corner is a right angle, so if a line splits a corner, the parts add up to 90°: 90° − 35° = 55°.\nUse equal sides to find unknown lengths: a square's sides are all the same, a rectangle's opposite sides are the same.",
      },
      {
        title: "Drawing on a square grid",
        text: "Count the squares for each side and follow the grid lines: they always meet at right angles.\nFor a tilted square, if AB goes 3 right and 1 up, then BC goes 1 left and 3 up (swap the numbers and turn).",
      },
    ],
    example: {
      question: "ABCD is a rectangle. AB = 18 cm and BC = 7 cm. E is a point on side DC, and a straight line is drawn from A to E. ∠DAE = 38°.\n(a) Find the length of CD.\n(b) Find ∠EAB.\n(c) Find the perimeter of ABCD.",
      steps: [
        "(a) CD is opposite AB. Opposite sides of a rectangle are equal, so CD = AB = 18 cm.",
        "(b) ∠DAB is a corner of the rectangle, so ∠DAB = 90°. The line AE splits it into ∠DAE and ∠EAB.",
        "∠EAB = 90° − 38° = 52°",
        "(c) AD = BC = 7 cm (opposite sides are equal).",
        "Perimeter = 18 + 7 + 18 + 7 = 50 cm",
      ],
      answer: "(a) 18 cm (b) 52° (c) 50 cm",
    },
    vocab: [
      { term: "Right angle", meaning: "An angle of 90°, like the corner of a page. It is marked with a small square." },
      { term: "Rectangle", meaning: "A 4-sided figure with 4 right angles. Its opposite sides are equal and parallel." },
      { term: "Square", meaning: "A rectangle with all 4 sides equal." },
      { term: "Length and breadth", meaning: "The longer side of a rectangle is its length; the shorter side is its breadth." },
      { term: "Perpendicular", meaning: "Two lines that meet at a right angle." },
      { term: "Square grid", meaning: "Paper ruled into equal squares. Its lines are parallel or perpendicular to one another." },
    ],
    watchOut: [
      "A square is a rectangle, but a rectangle is NOT always a square. Check whether all 4 sides are equal.",
      "Figures are often not drawn to scale. Trust the right-angle marks and the lengths written on them, not how they look.",
      "A square or rectangle turned on its corner is still the same figure. On a grid, a tilted side is not counted along one grid line: count the squares across AND up.",
    ],
  },

  drill: {
    title: "Quick drill: rectangles and squares",
    instructions: "The letters go round each figure in order, so in ABCD, side AB is opposite side DC and side BC is opposite side AD. Write each answer with its unit (cm, ° or squares) where it has one.",
    make: makeDrill,
  },

  problemSums: [
    {
      id: "sw27_p4_09_q1",
      title: "A rectangle on grid paper",
      marks: 2,
      los: ["P4.GEO.2.2", "P4.GEO.2.1"],
      text: "Mei Ling draws rectangle ABCD on 1 cm square grid paper. Side AB is 8 squares long. Side BC is 3 squares shorter than side AB.\n(a) How many squares long is side CD?\n(b) Find the perimeter of rectangle ABCD.",
      expected: "(a) 8 squares (b) 26 cm",
      working: [
        "(a) CD is opposite AB, and opposite sides of a rectangle are equal.",
        "CD = AB = 8 squares",
        "(b) BC = 8 − 3 = 5 squares, and AD = BC = 5 squares (opposite sides are equal).",
        "Each square on the grid is 1 cm long, so AB = CD = 8 cm and BC = AD = 5 cm.",
        "Perimeter = 8 + 5 + 8 + 5 = 26 cm",
      ],
    },
    {
      id: "sw27_p4_09_q2",
      title: "Two lines from a corner of a square",
      marks: 3,
      los: ["P4.GEO.2.1"],
      text: "PQRS is a square. T is a point on side QR and U is a point on side RS. Straight lines PT and PU are drawn from corner P. ∠QPT = 25° and ∠SPU = 31°.\n(a) Find ∠TPS.\n(b) Find ∠TPU.",
      expected: "(a) 65° (b) 34°",
      working: [
        "(a) ∠QPS is a corner of the square, so ∠QPS = 90° (every angle of a square is a right angle).",
        "The line PT splits ∠QPS into ∠QPT and ∠TPS.",
        "∠TPS = 90° − 25° = 65°",
        "(b) The line PU splits ∠TPS into ∠TPU and ∠SPU.",
        "∠TPU = 65° − 31° = 34°",
      ],
    },
    {
      id: "sw27_p4_09_q3",
      title: "Cutting out squares",
      marks: 4,
      los: ["P4.GEO.2.1"],
      text: "Jun Wei has a rectangular piece of paper 30 cm long and 11 cm wide. He cuts out the biggest square he can from it. From the piece that is left, he again cuts out the biggest square he can. He does this one more time, so he cuts out 3 squares in all.\n(a) What is the length of each side of the third square?\n(b) The piece of paper left at the end is a rectangle. What are its length and breadth?\n(c) Find the perimeter of the piece of paper left at the end.",
      expected: "(a) 8 cm (b) length 8 cm, breadth 3 cm (c) 22 cm",
      working: [
        "The biggest square that fits has sides as long as the SHORTER side of the paper.",
        "1st square: sides of 11 cm. The piece left is (30 − 11) cm = 19 cm long and 11 cm wide.",
        "2nd square: sides of 11 cm. The piece left is (19 − 11) cm = 8 cm by 11 cm, so it is 11 cm long and 8 cm wide.",
        "(a) 3rd square: the shorter side is now 8 cm, so the third square has sides of 8 cm.",
        "(b) The piece left is (11 − 8) cm = 3 cm by 8 cm, so its length is 8 cm and its breadth is 3 cm.",
        "(c) Perimeter = 8 + 3 + 8 + 3 = 22 cm",
      ],
    },
    {
      id: "sw27_p4_09_q4",
      title: "Two squares inside a rectangle",
      marks: 5,
      los: ["P4.GEO.2.1"],
      text: "Rectangle ABCD is made up of a big square, a small square and a rectangle R, with no gaps and no overlaps. AB is the bottom side of ABCD. The big square stands on AB at the left end, and its left side is AD. The small square stands on AB at the right end, next to the big square. Rectangle R sits on top of the small square and fills the rest of ABCD. The big square has sides of 12 cm and the small square has sides of 7 cm.\n(a) Find the length of AB.\n(b) Find the length and breadth of rectangle R.\n(c) Find the perimeter of rectangle R.\n(d) Find the perimeter of rectangle ABCD.",
      expected: "(a) 19 cm (b) 7 cm by 5 cm (c) 24 cm (d) 62 cm",
      working: [
        "(a) AB is made up of the bottom side of the big square and the bottom side of the small square.",
        "AB = 12 + 7 = 19 cm",
        "(b) AD is a side of the big square, so AD = 12 cm. BC is opposite AD, so BC = 12 cm.",
        "BC is made up of the right side of the small square (7 cm) and the right side of R.",
        "Right side of R = 12 − 7 = 5 cm",
        "R sits on top of the small square, so its bottom side is 7 cm. R is 7 cm by 5 cm.",
        "(c) Perimeter of R = 7 + 5 + 7 + 5 = 24 cm",
        "(d) Perimeter of ABCD = 19 + 12 + 19 + 12 = 62 cm",
      ],
    },
  ],
};
