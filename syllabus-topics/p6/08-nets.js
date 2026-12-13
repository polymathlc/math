// =====================================================================
// P6 · Topic 8 · NETS  (Term 3, Week 1)
//
// MOE 2021 Primary Mathematics syllabus, P6 Geometry (3D shapes):
//   P6.GEO.2.1  identifying and drawing 2D representations of cube,
//               cuboid, cone, cylinder, prism and pyramid
//   P6.GEO.2.2  identifying the nets of 3D solids (cube, cuboid, prism
//               and pyramid)
//   P6.GEO.2.3  identifying the solid which can be formed by a given net
//
// No diagrams are printed with the drill or the built-in sums, so every
// net is described fully in words (rows of squares, "joined above",
// "joined below"), and every answer is a fact a pupil can reason out
// without a picture.
//
// Notation: plain text, a new line is "\n", cm² and cm³ are written with
// the real characters.
// =====================================================================

import { swRng, swInt, swPick, swShuffle, swFmt } from "../../syllabus-kit.js";

// ---------------------------------------------------------------------
// Facts about the solids of this topic
// ---------------------------------------------------------------------

// Solids with flat faces only. "faceShapes" is how the faces are described
// in a net: every face of the solid appears once in its net.
const FLAT_SOLIDS = {
  cube: { name: "cube", faces: 6, edges: 12, vertices: 8, faceShapes: "6 identical squares" },
  cuboid: { name: "cuboid", faces: 6, edges: 12, vertices: 8, faceShapes: "6 rectangles in 3 matching pairs" },
  triangularPrism: { name: "triangular prism", faces: 5, edges: 9, vertices: 6, faceShapes: "2 identical triangles and 3 rectangles" },
  squarePyramid: { name: "square pyramid", faces: 5, edges: 8, vertices: 5, faceShapes: "1 square and 4 identical triangles" },
  triangularPyramid: { name: "triangular pyramid", faces: 4, edges: 6, vertices: 4, faceShapes: "4 triangles and no other faces" },
  rectangularPyramid: { name: "rectangular pyramid", faces: 5, edges: 8, vertices: 5, faceShapes: "1 rectangle (not a square) and 4 triangles" },
};

// Names for a base with 3 to 8 sides.
const BASE_NAMES = {
  3: { shape: "triangle", adjective: "triangular" },
  4: { shape: "rectangle", adjective: "rectangular" },
  5: { shape: "pentagon", adjective: "pentagonal" },
  6: { shape: "hexagon", adjective: "hexagonal" },
  8: { shape: "octagon", adjective: "octagonal" },
};

// A prism whose base has n sides: 2 bases + n side faces, 3 edges for
// every side of the base, 2 vertices for every corner of the base.
function prismFacts(baseSides) {
  return { faces: baseSides + 2, edges: baseSides * 3, vertices: baseSides * 2 };
}

// A pyramid whose base has n sides: 1 base + n triangles, 2 edges for
// every side of the base, n corners on the base + 1 apex.
function pyramidFacts(baseSides) {
  return { faces: baseSides + 1, edges: baseSides * 2, vertices: baseSides + 1 };
}

// "1 face", "6 faces".
function countText(count, singular, plural) {
  return `${swFmt(count)} ${count === 1 ? singular : plural}`;
}

const PART_WORDS = {
  faces: { singular: "face", plural: "faces" },
  edges: { singular: "edge", plural: "edges" },
  vertices: { singular: "vertex", plural: "vertices" },
};

function partCountText(count, part) {
  return countText(count, PART_WORDS[part].singular, PART_WORDS[part].plural);
}

// Four different letters in alphabetical order, to name squares in a row
// ("P, Q, R and S"). Never I or O, which look like 1 and 0.
const LETTER_RUNS = ["ABCDEF", "PQRSTU", "JKLMNP", "STUVWX", "DEFGHJ"];

// ---------------------------------------------------------------------
// The drill: 20 quick items, easy → harder, every objective covered.
//   1–5    faces, edges and vertices of the six solids      (GEO.2.1)
//   6–8    naming a solid from its faces, reading a drawing (GEO.2.1)
//   9–12   which solid a described net folds into           (GEO.2.3)
//   13–15  what makes a net, nets of a cube                 (GEO.2.2)
//   16–17  opposite faces on a cube net                     (GEO.2.2)
//   18–20  prisms and pyramids in general, areas of nets    (GEO.2.2/2.3)
// ---------------------------------------------------------------------
function makeNetsDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const add = (question, answer) => items.push({ q: question, a: String(answer) });

  // ---- 1. Faces of a cube or a cuboid ---------------------------------
  {
    const solid = swPick(rng, [FLAT_SOLIDS.cube, FLAT_SOLIDS.cuboid]);
    add(`How many faces does a ${solid.name} have?`, partCountText(solid.faces, "faces"));
  }

  // ---- 2. Edges or vertices of a cube or a cuboid ----------------------
  {
    const solid = swPick(rng, [FLAT_SOLIDS.cube, FLAT_SOLIDS.cuboid]);
    const part = swPick(rng, ["edges", "vertices"]);
    add(`How many ${part} does a ${solid.name} have?`, partCountText(solid[part], part));
  }

  // ---- 3. Faces of a triangular prism or a square pyramid --------------
  const firstPointedSolid = swPick(rng, [FLAT_SOLIDS.triangularPrism, FLAT_SOLIDS.squarePyramid]);
  const secondPointedSolid = firstPointedSolid === FLAT_SOLIDS.triangularPrism ? FLAT_SOLIDS.squarePyramid : FLAT_SOLIDS.triangularPrism;
  add(`How many faces does a ${firstPointedSolid.name} have?`, partCountText(firstPointedSolid.faces, "faces"));

  // ---- 4. Vertices of the other one ------------------------------------
  add(`How many vertices does a ${secondPointedSolid.name} have?`, partCountText(secondPointedSolid.vertices, "vertices"));

  // ---- 5. Edges of one of them -----------------------------------------
  {
    const solid = swPick(rng, [FLAT_SOLIDS.triangularPrism, FLAT_SOLIDS.squarePyramid, FLAT_SOLIDS.triangularPyramid]);
    add(`How many edges does a ${solid.name} have?`, partCountText(solid.edges, "edges"));
  }

  // ---- 6. Name the round solid -----------------------------------------
  {
    const roundSolid = swPick(rng, [
      { clue: "2 identical flat circular faces and 1 curved surface", name: "cylinder" },
      { clue: "1 flat circular face, 1 curved surface and 1 point at the top", name: "cone" },
    ]);
    add(`Name the solid that has ${roundSolid.clue}.`, roundSolid.name);
  }

  // ---- 7. The shapes of the faces --------------------------------------
  {
    const choice = swPick(rng, [
      { question: "What shape is every face of a cube?", answer: "square" },
      { question: "What shape is every face of a cuboid?", answer: "rectangle (some may be squares)" },
      { question: "A triangular prism has 2 faces of one shape and 3 faces of another shape. Name the two shapes.", answer: "triangle (2 faces) and rectangle (3 faces)" },
      { question: "A square pyramid has 1 face of one shape and 4 faces of another shape. Name the two shapes.", answer: "square (1 face) and triangle (4 faces)" },
    ]);
    add(choice.question, choice.answer);
  }

  // ---- 8. Reading a 2D drawing of a solid -------------------------------
  {
    const choice = swPick(rng, [
      { question: "In a drawing of a solid, what do the dotted lines show?", answer: "the hidden edges (edges at the back that cannot be seen)" },
      { question: "A cube is drawn in the usual way, showing 3 of its faces. How many of its 12 edges are drawn as dotted lines?", answer: "3 edges" },
      { question: "A cuboid is drawn in the usual way, showing 3 of its faces. How many of its edges are drawn as solid lines?", answer: "9 edges" },
      { question: "A cuboid is drawn in the usual way, showing 3 of its faces. How many of its faces are hidden?", answer: "3 faces" },
    ]);
    add(choice.question, choice.answer);
  }

  // ---- 9–12. Which solid does the net fold into? ------------------------
  // Four different solids, the cube first because it is the easiest.
  {
    const otherSolids = swShuffle(rng, [
      FLAT_SOLIDS.cuboid, FLAT_SOLIDS.triangularPrism, FLAT_SOLIDS.squarePyramid,
      FLAT_SOLIDS.triangularPyramid, FLAT_SOLIDS.rectangularPyramid,
    ]).slice(0, 3);
    const openers = swShuffle(rng, [
      "A net is made of", "The faces in a net are", "Ravi folds a net made of", "A flat figure folds up with no gaps. It is made of",
    ]);
    [FLAT_SOLIDS.cube].concat(otherSolids).forEach((solid, index) => {
      add(`${openers[index]} ${solid.faceShapes}. Name the solid it folds into.`, solid.name);
    });
  }

  // ---- 13. How many faces are in the net? -------------------------------
  {
    const choice = swPick(rng, [
      { question: "How many squares are there in a net of a cube?", answer: "6 squares" },
      { question: "How many rectangles are there in a net of a triangular prism?", answer: "3 rectangles" },
      { question: "How many triangles are there in a net of a square pyramid?", answer: "4 triangles" },
      { question: "How many triangles are there in a net of a triangular prism?", answer: "2 triangles" },
      { question: "How many faces are there in a net of a triangular pyramid?", answer: "4 faces (all triangles)" },
    ]);
    add(choice.question, choice.answer);
  }

  // ---- 14. True or false: what makes a net ------------------------------
  {
    const choice = swPick(rng, [
      { statement: "Six squares joined in one straight row can be folded into a cube.", answer: "False (a cube has only 4 faces going round, so the squares overlap)" },
      { statement: "Any 6 squares joined edge to edge make a net of a cube.", answer: "False (only 11 arrangements fold into a cube)" },
      { statement: "A net of a cube can have 4 of its squares joined to make a bigger 2 by 2 square.", answer: "False (4 squares meeting at one point cannot be folded up)" },
      { statement: "A solid can have more than one net.", answer: "True (a cube has 11 different nets)" },
      { statement: "When a net is folded into a solid, none of its faces overlap.", answer: "True" },
      { statement: "A net of a cuboid can be made of 5 rectangles.", answer: "False (a cuboid has 6 faces, so its net has 6 rectangles)" },
    ]);
    add(`True or false? ${choice.statement}`, choice.answer);
  }

  // ---- 15. A cube net described by rows: is it a net? -------------------
  {
    const choice = swPick(rng, [
      { layout: "4 squares in a row, with 1 more square joined above the row and 1 more square joined below the row", answer: "Yes" },
      { layout: "4 squares in a row, with 2 more squares both joined above the row", answer: "No (both extra squares fold onto the same face)" },
      { layout: "5 squares in a row, with 1 more square joined above the row", answer: "No (5 squares in a row overlap when folded)" },
      { layout: "3 squares in a row, with 3 more squares joined directly below them to make a 2 by 3 rectangle", answer: "No (4 squares meeting at one point cannot be folded up)" },
    ]);
    add(`A figure is made of ${choice.layout}. Is it a net of a cube?`, choice.answer);
  }

  // ---- 16. Opposite faces in a straight row -----------------------------
  {
    const letters = swPick(rng, LETTER_RUNS).slice(0, 4).split("");
    const askIndex = swInt(rng, 0, 3);
    const oppositeIndex = (askIndex + 2) % 4;
    add(`In a net of a cube, squares ${letters[0]}, ${letters[1]}, ${letters[2]} and ${letters[3]} are joined in a straight row in that order. Which square is opposite ${letters[askIndex]} when the net is folded?`,
      letters[oppositeIndex]);
  }

  // ---- 17. Opposite faces: the two flaps, or a dice ----------------------
  {
    if (rng() < 0.5) {
      const letters = swPick(rng, LETTER_RUNS).split("");
      const abovePosition = swInt(rng, 0, 3);
      const belowPosition = swInt(rng, 0, 3);
      const askAbove = rng() < 0.5;
      add(`In a net of a cube, squares ${letters[0]}, ${letters[1]}, ${letters[2]} and ${letters[3]} are joined in a straight row. Square ${letters[4]} is joined above ${letters[abovePosition]} and square ${letters[5]} is joined below ${letters[belowPosition]}. Which square is opposite ${askAbove ? letters[4] : letters[5]} when the net is folded?`,
        askAbove ? letters[5] : letters[4]);
    } else {
      const shown = swInt(rng, 1, 6);
      add(`The numbers on opposite faces of a dice add up to 7. A net of the dice is folded. Which number is on the face opposite ${shown}?`, 7 - shown);
    }
  }

  // ---- 18. Prisms and pyramids in general --------------------------------
  {
    const baseSides = swPick(rng, [5, 6, 8]);
    const isPrism = rng() < 0.5;
    const part = swPick(rng, ["faces", "edges", "vertices"]);
    const facts = isPrism ? prismFacts(baseSides) : pyramidFacts(baseSides);
    const baseShape = BASE_NAMES[baseSides].shape;
    add(`The base of a ${isPrism ? "prism" : "pyramid"} is ${/^[aeiou]/.test(baseShape) ? "an" : "a"} ${baseShape} (${baseSides} sides). How many ${part} does the ${isPrism ? "prism" : "pyramid"} have?`,
      partCountText(facts[part], part));
  }

  // ---- 19. Working backwards to the base ---------------------------------
  {
    const baseSides = swPick(rng, [3, 4, 5, 6, 8]);
    const isPrism = rng() < 0.5;
    const part = swPick(rng, ["faces", "edges", "vertices"]);
    const facts = isPrism ? prismFacts(baseSides) : pyramidFacts(baseSides);
    add(`A ${isPrism ? "prism" : "pyramid"} has ${partCountText(facts[part], part)}. How many sides does its base have?`,
      countText(baseSides, "side", "sides"));
  }

  // ---- 20. The area of a net ----------------------------------------------
  {
    const kind = swPick(rng, ["cubeArea", "cubeEdge", "cuboidArea"]);
    if (kind === "cubeArea") {
      const edge = swInt(rng, 2, 9);
      add(`A cube has edges of ${edge} cm. Find the total area of its net.`, `${swFmt(6 * edge * edge)} cm²`);
    } else if (kind === "cubeEdge") {
      const edge = swInt(rng, 2, 10);
      add(`The net of a cube has a total area of ${swFmt(6 * edge * edge)} cm². Find the length of one edge of the cube.`, `${edge} cm`);
    } else {
      const length = swInt(rng, 5, 9);
      const breadth = swInt(rng, 3, 4);
      const height = swInt(rng, 1, 2);
      const totalArea = 2 * (length * breadth + length * height + breadth * height);
      add(`A cuboid is ${length} cm long, ${breadth} cm wide and ${height} cm high. Find the total area of its net.`, `${swFmt(totalArea)} cm²`);
    }
  }

  return items;
}

// ---------------------------------------------------------------------
// The topic
// ---------------------------------------------------------------------
export default {
  id: "p6-08-nets",
  appTitle: "Nets",

  notes: {
    big: "A net is a flat figure that folds along its lines, with no gaps and no overlaps, to make a solid. To tell which solid a net makes, count its faces and look at their shapes.",

    learn: [
      "I can name a cube, cuboid, cone, cylinder, prism and pyramid, and read a drawing of each one (dotted lines are hidden edges).",
      "I can tell whether a flat figure is a net of a cube, cuboid, prism or pyramid.",
      "I can name the solid that a given net folds into.",
      "I can find the faces that are opposite each other when a net of a cube is folded.",
    ],

    keyIdeas: [
      {
        title: "Faces, edges and vertices",
        text: "A face is a flat surface. An edge is where 2 faces meet. A vertex is a corner.\nCube and cuboid: 6 faces, 12 edges, 8 vertices. Triangular prism: 5, 9, 6. Square pyramid: 5, 8, 5.",
      },
      {
        title: "Prism or pyramid?",
        text: "A prism has 2 identical end faces joined by rectangles. A pyramid has 1 base and triangles that meet at a point. Both are named after the base: triangular prism, square pyramid.",
      },
      {
        title: "What is a net?",
        text: "A net shows every face of the solid exactly once, joined edge to edge. It folds up with no gaps and no overlaps. One solid can have many nets: a cube has 11.",
      },
      {
        title: "Which solid does it make?",
        text: "6 squares → cube.\n6 rectangles in 3 matching pairs → cuboid.\n2 triangles + 3 rectangles → triangular prism.\n1 square + 4 triangles → square pyramid.",
      },
      {
        title: "Opposite faces of a cube",
        text: "In a net of a cube, two squares in a straight line with exactly 1 square between them are opposite faces. Squares that share an edge are never opposite.",
      },
    ],

    example: {
      question: "A net is made of 6 identical squares. Squares B, C, D and E are joined in a row from left to right. Square A is joined above C and square F is joined below C.\n(a) Name the solid the net folds into.\n(b) Which face is opposite B?\n(c) Which face is opposite A?",
      steps: [
        "(a) The net has 6 identical square faces, so it folds into a cube.",
        "(b) B, C and D are in a straight line. B and D have exactly 1 square (C) between them, so B is opposite D.",
        "In the same way, C is opposite E (D is between them).",
        "(c) A, C and F are in a straight line going down. A and F have exactly 1 square (C) between them, so A is opposite F.",
        "Check: the 3 pairs B–D, C–E and A–F use all 6 faces once.",
      ],
      answer: "(a) cube (b) D (c) F",
    },

    vocab: [
      { term: "face", meaning: "a flat surface of a solid" },
      { term: "edge", meaning: "a line where two faces meet" },
      { term: "vertex", meaning: "a corner, where edges meet (more than one: vertices)" },
      { term: "net", meaning: "a flat figure that folds into a solid with no gaps and no overlaps" },
      { term: "prism", meaning: "a solid with 2 identical end faces joined by rectangles" },
      { term: "pyramid", meaning: "a solid with 1 base and triangular faces that meet at a point" },
    ],

    watchOut: [
      "Six squares joined together are not always a net of a cube. 6 in a row, 5 in a row, or 4 squares making a 2 by 2 block will never fold into a cube.",
      "Count every face. A triangular prism has 5 faces (2 triangles + 3 rectangles), not 3.",
      "Squares that touch along an edge in a net of a cube are next to each other on the cube. They are never opposite faces.",
    ],
  },

  drill: {
    title: "Quick drill: solids and their nets",
    instructions: "No pictures here: see the solid or the net in your mind. Write the number or the name. You have 8 minutes.",
    make: makeNetsDrill,
  },

  problemSums: [
    {
      id: "sw27_p6_08_q1",
      title: "Siti's cardboard net",
      marks: 2,
      los: ["P6.GEO.2.3"],
      text: "Siti cuts a net out of cardboard. The net is made of exactly 5 faces: 2 identical triangles and 3 rectangles. She folds the net into a solid with no gaps and no overlaps.\n(a) Name the solid.\n(b) How many edges does the solid have?",
      expected: "(a) triangular prism (b) 9 edges",
      working: [
        "(a) 2 identical triangles are the two end faces and the 3 rectangles join them, so the solid is a triangular prism.",
        "(b) Each triangle has 3 edges: 3 + 3 = 6 edges.",
        "3 more edges join the matching corners of the two triangles.",
        "6 + 3 = 9 edges",
      ],
    },
    {
      id: "sw27_p6_08_q2",
      title: "Numbered net of a cube",
      marks: 3,
      los: ["P6.GEO.2.2", "P6.GEO.2.3"],
      text: "A net of a cube is made of 6 squares numbered 1 to 6. Squares 1, 2, 3 and 4 are joined in a row from left to right. Square 5 is joined to the top edge of square 2. Square 6 is joined to the bottom edge of square 3. The net is folded into a cube.\n(a) Which number is on the face opposite 1?\n(b) Which number is on the face opposite 5?\n(c) The two numbers on each pair of opposite faces are added. What is the greatest sum?",
      expected: "(a) 3 (b) 6 (c) 11",
      working: [
        "(a) 1, 2 and 3 are in a straight row. 1 and 3 have exactly one square (2) between them, so 1 is opposite 3.",
        "In the same way, 2 is opposite 4 (3 is between them).",
        "(b) Squares 1 to 4 fold round to make the 4 side faces. 5 folds over to be the top and 6 folds under to be the bottom, so 5 is opposite 6.",
        "(c) The sums are 1 + 3 = 4, 2 + 4 = 6 and 5 + 6 = 11.",
        "The greatest sum is 11.",
      ],
    },
    {
      id: "sw27_p6_08_q3",
      title: "Net of a gift box",
      marks: 4,
      los: ["P6.GEO.2.2", "P6.GEO.2.3"],
      text: "The net of a closed gift box is made of 6 rectangles. Two of the rectangles measure 8 cm by 5 cm, two measure 8 cm by 3 cm and two measure 5 cm by 3 cm. The net is folded to make the box.\n(a) Name the shape of the box.\n(b) Find the total area of the net.\n(c) Find the volume of the box.",
      expected: "(a) cuboid (b) 158 cm² (c) 120 cm³",
      working: [
        "(a) 6 rectangles in 3 matching pairs fold into a cuboid.",
        "(b) Area of the two 8 cm by 5 cm faces = 2 × 8 × 5 = 80 cm²",
        "Area of the two 8 cm by 3 cm faces = 2 × 8 × 3 = 48 cm²",
        "Area of the two 5 cm by 3 cm faces = 2 × 5 × 3 = 30 cm²",
        "Total area of the net = 80 + 48 + 30 = 158 cm²",
        "(c) The cuboid is 8 cm long, 5 cm wide and 3 cm high.",
        "Volume = 8 × 5 × 3 = 120 cm³",
      ],
    },
    {
      id: "sw27_p6_08_q4",
      title: "The biggest cube from one sheet",
      marks: 5,
      los: ["P6.GEO.2.2", "P6.GEO.2.3"],
      text: "Jun Wei has a rectangular sheet of cardboard 45 cm long and 28 cm wide. He draws a net of a cube on it. The net has 4 squares in a row along the length of the sheet, 1 square joined above the second square of the row and 1 square joined below the second square of the row. The sides of the squares are parallel to the edges of the sheet, and each side is a whole number of centimetres.\n(a) Find the longest possible edge of the cube.\n(b) He cuts out this largest net. Find the area of the cardboard that is left over.\n(c) Find the volume of the cube.",
      expected: "(a) 9 cm (b) 774 cm² (c) 729 cm³",
      working: [
        "(a) The net is 4 squares long and 3 squares wide (1 above the row, the row, 1 below the row).",
        "Along the length: 45 ÷ 4 = 11 remainder 1, so a side can be at most 11 cm.",
        "Along the width: 28 ÷ 3 = 9 remainder 1, so a side can be at most 9 cm.",
        "Both must fit, so the longest possible edge is 9 cm.",
        "(b) Area of the sheet = 45 × 28 = 1260 cm²",
        "Area of the net = 6 × 9 × 9 = 486 cm²",
        "Area left over = 1260 − 486 = 774 cm²",
        "(c) Volume of the cube = 9 × 9 × 9 = 729 cm³",
      ],
    },
  ],
};
