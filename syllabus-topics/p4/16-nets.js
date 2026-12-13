// =====================================================================
// P4 · Topic 14 · NETS  (Term 4, Weeks 1–2)        id "p4-16-nets"
//
// MOE 2021 Primary Mathematics syllabus, P4 Geometry (Nets):
//   P4.GEO.4.1  identifying 2D representations of cube, cuboid, cone,
//               cylinder, prism and pyramid
//   P4.GEO.4.2  drawing 2D representations of cube and cuboid (on a
//               square grid or an isometric grid)
//   P4.GEO.4.3  identifying the nets of 3D solids (cube, cuboid, prism
//               and pyramid)
//   P4.GEO.4.4  identifying the solid which can be formed by a given net
//
// P4 level only: counting faces, edges and vertices, naming the shapes of
// faces, which figures fold into a cube, which faces are opposite, and
// the area / perimeter of a net's squares and rectangles with P4 skills
// (length × breadth, adding sides). No volume (P5), no "surface area"
// formula language, no π.
//
// No diagrams are printed with the drill or the built-in sums, so every
// net is described fully in words (rows of squares, "joined above",
// "joined below"), and every answer is a fact a pupil can reason out
// without a picture.
//
// Every drill item carries `w`: one short line of working or a hint the
// pupil's drill app shows after they answer.
//
// Notation: plain text, a new line is "\n", cm² written with the real
// character, thousands grouped with a space from five digits.
// =====================================================================

import { swRng, swInt, swPick, swShuffle, swFmt } from "../../syllabus-kit.js";

// ---------------------------------------------------------------------
// Facts about the solids of this topic
// ---------------------------------------------------------------------

// Solids with flat faces only. "faceShapes" is how the faces are described
// in a net (every face of the solid appears once in its net); "netHint"
// is the one-line reason shown in the drill app.
const FLAT_SOLIDS = {
  cube: {
    name: "cube", faces: 6, edges: 12, vertices: 8,
    faceShapes: "6 identical squares",
    netHint: "6 identical square faces make a cube.",
  },
  cuboid: {
    name: "cuboid", faces: 6, edges: 12, vertices: 8,
    faceShapes: "6 rectangles in 3 matching pairs",
    netHint: "6 rectangles in 3 matching pairs make a cuboid.",
  },
  triangularPrism: {
    name: "triangular prism", faces: 5, edges: 9, vertices: 6,
    faceShapes: "2 identical triangles and 3 rectangles",
    netHint: "2 identical triangle ends joined by 3 rectangles: a triangular prism.",
  },
  squarePyramid: {
    name: "square pyramid", faces: 5, edges: 8, vertices: 5,
    faceShapes: "1 square and 4 identical triangles",
    netHint: "1 square base and 4 triangles meeting at a point: a square pyramid.",
  },
  triangularPyramid: {
    name: "triangular pyramid", faces: 4, edges: 6, vertices: 4,
    faceShapes: "4 triangles and no other faces",
    netHint: "Only triangles, meeting at a point over a triangle base: a triangular pyramid.",
  },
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

// Why a solid has that many faces / edges / vertices, in one short line.
const COUNT_REASONS = {
  cube: {
    faces: "Top, bottom, front, back, left and right: 6 squares.",
    edges: "4 round the top + 4 round the bottom + 4 standing up = 12.",
    vertices: "4 corners on top + 4 corners at the bottom = 8.",
  },
  cuboid: {
    faces: "Top, bottom, front, back, left and right: 6 rectangles.",
    edges: "4 round the top + 4 round the bottom + 4 standing up = 12.",
    vertices: "4 corners on top + 4 corners at the bottom = 8.",
  },
  triangularPrism: {
    faces: "2 triangle ends + 3 rectangles = 5.",
    edges: "3 round each triangle + 3 joining them: 3 + 3 + 3 = 9.",
    vertices: "3 corners on each triangle end: 3 + 3 = 6.",
  },
  squarePyramid: {
    faces: "1 square base + 4 triangles = 5.",
    edges: "4 round the base + 4 going up to the apex = 8.",
    vertices: "4 corners on the base + 1 apex = 5.",
  },
  triangularPyramid: {
    faces: "1 triangle base + 3 triangles going up = 4.",
    edges: "3 round the base + 3 going up to the apex = 6.",
    vertices: "3 corners on the base + 1 apex = 4.",
  },
};

// Four different letters in alphabetical order, to name squares in a row
// ("P, Q, R and S"), with 2 more for the flaps. Never I or O, which look
// like 1 and 0.
const LETTER_RUNS = ["ABCDEF", "PQRSTU", "JKLMNP", "STUVWX", "DEFGHJ"];

// ---------------------------------------------------------------------
// The drill: 20 quick items, easy → harder, every objective covered.
//   1–5    faces, edges and vertices of the solids            (GEO.4.1)
//   6–8    round solids, shapes of faces, reading a drawing   (GEO.4.1)
//   9      drawing a cube or cuboid on a square / isometric grid (GEO.4.2)
//   10–13  which solid a described net folds into             (GEO.4.4)
//   14–16  what is in a net, what makes a net of a cube       (GEO.4.3)
//   17–18  opposite faces on a net of a cube                  (GEO.4.3/4.4)
//   19–20  the area and the perimeter of a net (P4 skills)    (GEO.4.3)
// ---------------------------------------------------------------------
function makeNetsDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const add = (question, answer, working) => items.push({ q: question, a: String(answer), w: working });

  // ---- 1. Faces of a cube or a cuboid ---------------------------------
  {
    const key = swPick(rng, ["cube", "cuboid"]);
    const solid = FLAT_SOLIDS[key];
    add(`How many faces does a ${solid.name} have?`, solid.faces, COUNT_REASONS[key].faces);
  }

  // ---- 2. Edges or vertices of a cube or a cuboid ----------------------
  {
    const key = swPick(rng, ["cube", "cuboid"]);
    const part = swPick(rng, ["edges", "vertices"]);
    add(`How many ${part} does a ${FLAT_SOLIDS[key].name} have?`, FLAT_SOLIDS[key][part], COUNT_REASONS[key][part]);
  }

  // ---- 3. Faces of a triangular prism or a square pyramid --------------
  const firstKey = swPick(rng, ["triangularPrism", "squarePyramid"]);
  const secondKey = firstKey === "triangularPrism" ? "squarePyramid" : "triangularPrism";
  add(`How many faces does a ${FLAT_SOLIDS[firstKey].name} have?`, FLAT_SOLIDS[firstKey].faces, COUNT_REASONS[firstKey].faces);

  // ---- 4. Vertices of the other one ------------------------------------
  add(`How many vertices does a ${FLAT_SOLIDS[secondKey].name} have?`, FLAT_SOLIDS[secondKey].vertices, COUNT_REASONS[secondKey].vertices);

  // ---- 5. Edges of one of the pointed solids ----------------------------
  {
    const key = swPick(rng, ["triangularPrism", "squarePyramid", "triangularPyramid"]);
    add(`How many edges does a ${FLAT_SOLIDS[key].name} have?`, FLAT_SOLIDS[key].edges, COUNT_REASONS[key].edges);
  }

  // ---- 6. The round solids -----------------------------------------------
  {
    const choice = swPick(rng, [
      { q: "Name the solid that has 2 identical flat circular faces and 1 curved surface.", a: "cylinder", w: "Like a can of drink: a circle at each end and a curved side." },
      { q: "Name the solid that has 1 flat circular face, 1 curved surface and 1 point at the top.", a: "cone", w: "Like a party hat: a circle at the bottom, curving up to a point." },
      { q: "How many flat faces does a cylinder have?", a: "2", w: "A circle at the top and a circle at the bottom. The side is curved." },
      { q: "How many flat faces does a cone have?", a: "1", w: "Only the circle at the bottom is flat. The rest is curved." },
    ]);
    add(choice.q, choice.a, choice.w);
  }

  // ---- 7. The shape of a face ---------------------------------------------
  {
    const choice = swPick(rng, [
      { q: "What shape is every face of a cube?", a: "square", w: "A cube has 6 identical square faces." },
      { q: "What shape are the 2 end faces of a triangular prism?", a: "triangle", w: "A prism is named after its ends: triangle ends, triangular prism." },
      { q: "What shape is the base of a square pyramid?", a: "square", w: "A pyramid is named after its base: square base, square pyramid." },
      { q: "What shape are the faces that meet at the top of a pyramid?", a: "triangle", w: "The sloping faces of every pyramid are triangles meeting at the apex." },
      { q: "What shape are the 3 side faces of a triangular prism?", a: "rectangle", w: "The faces joining the 2 triangle ends of a prism are rectangles." },
    ]);
    add(choice.q, choice.a, choice.w);
  }

  // ---- 8. Reading a 2D drawing of a solid ----------------------------------
  {
    const choice = swPick(rng, [
      { q: "A cube is drawn in the usual way, showing 3 of its faces. How many of its 12 edges are drawn as dotted lines?", a: "3", w: "The 3 edges meeting at the hidden back corner are dotted." },
      { q: "A cuboid is drawn in the usual way, showing 3 of its faces. How many of its edges are drawn as solid lines?", a: "9", w: "12 edges − 3 hidden (dotted) edges = 9 solid lines." },
      { q: "A cuboid is drawn in the usual way, showing 3 of its faces. How many of its faces are hidden?", a: "3", w: "6 faces − 3 faces you can see = 3 hidden faces." },
      { q: "A square pyramid is drawn with its hidden edges dotted. How many edges are dotted?", a: "3", w: "The 3 edges meeting at the hidden back corner of the base are dotted." },
    ]);
    add(choice.q, choice.a, choice.w);
  }

  // ---- 9. Drawing a cube or a cuboid on a grid (GEO.4.2) -------------------
  {
    const kind = swPick(rng, ["isoDots", "squareDots", "isoDirections", "isoHeight", "isoFaces"]);
    if (kind === "isoDots") {
      const dots = swInt(rng, 3, 6);
      add(`On isometric dot paper the dots are 1 cm apart. Each edge of a cube is drawn joining ${dots} dots in a straight line. How long is each edge of the cube?`,
        `${dots - 1} cm`, `${dots} dots have ${dots - 1} gaps between them, so each edge is ${dots - 1} cm.`);
    } else if (kind === "squareDots") {
      const edge = swInt(rng, 2, 5);
      add(`A cube with edges of ${edge} cm is drawn on 1 cm square dot paper. Its front face is drawn as a square. How many dots are on one side of that square, counting both corners?`,
        `${edge + 1}`, `${edge} gaps of 1 cm need ${edge} + 1 = ${edge + 1} dots.`);
    } else if (kind === "isoDirections") {
      add("A cuboid is drawn on an isometric grid. In how many different directions do its edges go?",
        "3", "Upright edges go straight up; the others slant left or slant right.");
    } else if (kind === "isoHeight") {
      const length = swInt(rng, 3, 6);
      const breadth = swInt(rng, 2, 3);
      const height = swInt(rng, 2, 4);
      add(`A cuboid ${length} cm long, ${breadth} cm wide and ${height} cm high is drawn on a 1 cm isometric grid. How many grid spaces long is each upright edge?`,
        `${height}`, `Upright edges show the height: ${height} cm is ${height} spaces of 1 cm.`);
    } else {
      add("A cube is drawn on an isometric grid, showing its top, front and side. How many of its faces can you see?",
        "3", "You see the top, the front and one side. The other 3 faces are hidden.");
    }
  }

  // ---- 10–13. Which solid does the net fold into? --------------------------
  // Four different solids, the cube first because it is the easiest.
  {
    const pool = [
      { name: FLAT_SOLIDS.cuboid.name, shapes: FLAT_SOLIDS.cuboid.faceShapes, hint: FLAT_SOLIDS.cuboid.netHint },
      { name: FLAT_SOLIDS.triangularPrism.name, shapes: FLAT_SOLIDS.triangularPrism.faceShapes, hint: FLAT_SOLIDS.triangularPrism.netHint },
      { name: FLAT_SOLIDS.squarePyramid.name, shapes: FLAT_SOLIDS.squarePyramid.faceShapes, hint: FLAT_SOLIDS.squarePyramid.netHint },
      { name: FLAT_SOLIDS.triangularPyramid.name, shapes: FLAT_SOLIDS.triangularPyramid.faceShapes, hint: FLAT_SOLIDS.triangularPyramid.netHint },
      // The syllabus asks for nets of cubes, cuboids, prisms and pyramids
      // only (P4.GEO.4.3), so no cylinder or cone net is described here.
      { name: "hexagonal prism", shapes: "2 identical hexagons and 6 rectangles", hint: "2 identical hexagon ends joined by 6 rectangles: a hexagonal prism." },
      { name: "pentagonal pyramid", shapes: "1 pentagon and 5 identical triangles", hint: "1 pentagon base and 5 triangles meeting at a point: a pentagonal pyramid." },
    ];
    const others = swShuffle(rng, pool).slice(0, 3);
    const openers = swShuffle(rng, [
      "A net is made of", "The parts of a net are", "Ravi cuts out a net made of", "A flat figure folds up with no gaps. It is made of",
    ]);
    const cube = { name: FLAT_SOLIDS.cube.name, shapes: FLAT_SOLIDS.cube.faceShapes, hint: FLAT_SOLIDS.cube.netHint };
    [cube].concat(others).forEach((solid, index) => {
      add(`${openers[index]} ${solid.shapes}. Name the solid it folds into.`, solid.name, solid.hint);
    });
  }

  // ---- 14. What is in a net? ----------------------------------------------
  {
    const kind = swPick(rng, ["fixed", "fixed", "pyramidBase", "prismBase"]);
    if (kind === "fixed") {
      const choice = swPick(rng, [
        { q: "How many squares are there in a net of a cube?", a: "6", w: "A net shows every face once, and a cube has 6 square faces." },
        { q: "How many rectangles are there in a net of a triangular prism?", a: "3", w: "A triangular prism has 2 triangles and 3 rectangles." },
        { q: "How many triangles are there in a net of a square pyramid?", a: "4", w: "1 triangle for each side of the square base: 4 triangles." },
        { q: "How many triangles are there in a net of a triangular prism?", a: "2", w: "The 2 ends of a triangular prism are triangles." },
        { q: "How many triangles are there in a net of a triangular pyramid?", a: "4", w: "A triangular pyramid has 4 faces, and every face is a triangle." },
        { q: "How many rectangles are there in a net of a cuboid?", a: "6", w: "A cuboid has 6 faces, and every face is a rectangle." },
      ]);
      add(choice.q, choice.a, choice.w);
    } else if (kind === "pyramidBase") {
      const sides = swPick(rng, [5, 6, 8]);
      add(`The base of a pyramid has ${sides} straight sides. How many triangles are there in its net?`,
        `${sides}`, `1 triangle stands on each side of the base: ${sides} sides, ${sides} triangles.`);
    } else {
      const sides = swPick(rng, [5, 6, 8]);
      add(`The 2 end faces of a prism each have ${sides} straight sides. How many rectangles are there in its net?`,
        `${sides}`, `1 rectangle joins each pair of matching sides: ${sides} rectangles.`);
    }
  }

  // ---- 15. True or false: what makes a net -----------------------------------
  {
    const choice = swPick(rng, [
      { statement: "Six squares joined in one straight row can be folded into a cube.", a: "False", w: "Only 4 faces go round a cube, so the 5th and 6th squares overlap." },
      { statement: "Any 6 squares joined edge to edge make a net of a cube.", a: "False", w: "Only 11 arrangements of 6 squares fold into a cube." },
      { statement: "A solid can have more than one net.", a: "True", w: "A solid can be cut open in different ways. A cube has 11 nets." },
      { statement: "When a net is folded into a solid, none of its faces overlap.", a: "True", w: "A net folds up with no gaps and no overlaps." },
      { statement: "A net of a cuboid can be made of 5 rectangles.", a: "False", w: "A cuboid has 6 faces, so its net has 6 rectangles." },
      { statement: "A net of a triangular prism has 3 triangles in it.", a: "False", w: "A triangular prism has only 2 triangle ends; its 3 side faces are rectangles." },
    ]);
    add(`True or false? ${choice.statement}`, choice.a, choice.w);
  }

  // ---- 16. A cube net described by rows: is it a net? -------------------------
  {
    const choice = swPick(rng, [
      { layout: "4 squares in a row, with 1 more square joined above the row and 1 more square joined below the row", a: "Yes", w: "The row of 4 wraps round; one flap is the top, the other the bottom." },
      { layout: "4 squares in a row, with 2 more squares both joined above the row", a: "No", w: "Both flaps fold onto the top, so the bottom is left open." },
      { layout: "5 squares in a row, with 1 more square joined above the row", a: "No", w: "Only 4 squares fit round a cube; the 5th overlaps the 1st." },
      { layout: "3 squares in a row, with 3 more squares joined directly below them to make a 2 by 3 rectangle", a: "No", w: "4 squares meeting at one point cannot be folded up." },
      { layout: "3 squares in a row, and 3 more squares in a row joined below it, moved 2 squares to the right so only one pair of squares touch", a: "Yes", w: "This is the 3-3 step net, one of the 11 nets of a cube." },
    ]);
    add(`A figure is made of ${choice.layout}. Is it a net of a cube?`, choice.a, choice.w);
  }

  // ---- 17. Opposite faces in a straight row ----------------------------------
  {
    const letters = swPick(rng, LETTER_RUNS).slice(0, 4).split("");
    const askIndex = swInt(rng, 0, 3);
    const oppositeIndex = (askIndex + 2) % 4;
    const middleLetter = letters[Math.min(askIndex, oppositeIndex) + 1];
    add(`In a net of a cube, squares ${letters[0]}, ${letters[1]}, ${letters[2]} and ${letters[3]} are joined in a straight row in that order. Which square is opposite ${letters[askIndex]} when the net is folded?`,
      letters[oppositeIndex], `${letters[askIndex]} and ${letters[oppositeIndex]} are in a line with 1 square (${middleLetter}) between them.`);
  }

  // ---- 18. Opposite faces: the two flaps, or a dice ---------------------------
  {
    if (rng() < 0.5) {
      const letters = swPick(rng, LETTER_RUNS).split("");
      const abovePosition = swInt(rng, 0, 3);
      const belowPosition = swInt(rng, 0, 3);
      const askAbove = rng() < 0.5;
      add(`In a net of a cube, squares ${letters[0]}, ${letters[1]}, ${letters[2]} and ${letters[3]} are joined in a straight row. Square ${letters[4]} is joined above ${letters[abovePosition]} and square ${letters[5]} is joined below ${letters[belowPosition]}. Which square is opposite ${askAbove ? letters[4] : letters[5]} when the net is folded?`,
        askAbove ? letters[5] : letters[4],
        `The row wraps round as the sides; ${letters[4]} is the top, ${letters[5]} the bottom.`);
    } else {
      const shown = swInt(rng, 1, 6);
      add(`The numbers on opposite faces of a dice add up to 7. A net of the dice is folded. Which number is on the face opposite ${shown}?`,
        `${7 - shown}`, `7 − ${shown} = ${7 - shown}`);
    }
  }

  // ---- 19. The area of a net (P4: area of squares and rectangles) -------------
  {
    const kind = swPick(rng, ["cubeArea", "cubeEdge", "cuboidArea"]);
    if (kind === "cubeArea") {
      const edge = swInt(rng, 2, 9);
      add(`A cube has edges of ${edge} cm. Find the total area of its net.`,
        `${swFmt(6 * edge * edge)} cm²`,
        `One square: ${edge} × ${edge} = ${edge * edge} cm². Six squares: 6 × ${edge * edge} = ${swFmt(6 * edge * edge)} cm².`);
    } else if (kind === "cubeEdge") {
      const edge = swInt(rng, 2, 10);
      add(`The net of a cube has a total area of ${swFmt(6 * edge * edge)} cm². Find the length of one edge of the cube.`,
        `${edge} cm`,
        `One square: ${swFmt(6 * edge * edge)} ÷ 6 = ${edge * edge} cm², and ${edge} × ${edge} = ${edge * edge}.`);
    } else {
      const length = swInt(rng, 5, 9);
      const breadth = swInt(rng, 3, 4);
      const height = swInt(rng, 1, 2);
      const pairOne = 2 * length * breadth;
      const pairTwo = 2 * length * height;
      const pairThree = 2 * breadth * height;
      add(`A cuboid is ${length} cm long, ${breadth} cm wide and ${height} cm high. Find the total area of its net.`,
        `${swFmt(pairOne + pairTwo + pairThree)} cm²`,
        `3 matching pairs: ${pairOne} + ${pairTwo} + ${pairThree} = ${swFmt(pairOne + pairTwo + pairThree)} cm².`);
    }
  }

  // ---- 20. The perimeter of a net of a cube ----------------------------------
  // Every net of a cube has 14 square sides round its outline:
  // 6 squares × 4 sides = 24 sides, and each of the 5 joins hides 2 of them.
  {
    const kind = swPick(rng, ["oneFourOne", "anyNet", "backwards"]);
    if (kind === "oneFourOne") {
      const side = swInt(rng, 2, 9);
      add(`A net of a cube has 4 squares in a row, 1 square joined above the row and 1 square joined below it. Each square has sides of ${side} cm. Find the perimeter of the net.`,
        `${14 * side} cm`, `The outline has 14 square sides: 14 × ${side} = ${14 * side} cm.`);
    } else if (kind === "anyNet") {
      const side = swInt(rng, 2, 9);
      add(`Every net of a cube has 14 square sides round its outline. A cube has edges of ${side} cm. Find the perimeter of its net.`,
        `${14 * side} cm`, `14 × ${side} = ${14 * side} cm`);
    } else {
      const side = swInt(rng, 2, 8);
      add(`The outline of a net of a cube is made of 14 equal sides. The perimeter of the net is ${14 * side} cm. Find the length of one edge of the cube.`,
        `${side} cm`, `${14 * side} ÷ 14 = ${side} cm`);
    }
  }

  return items;
}

// ---------------------------------------------------------------------
// The topic
// ---------------------------------------------------------------------
export default {
  id: "p4-16-nets",
  appTitle: "Nets",

  notes: {
    big: "A net is a flat figure that folds along its lines, with no gaps and no overlaps, to make a solid. To tell which solid a net makes, count its faces and look at their shapes.",

    learn: [
      "I can name a cube, cuboid, cone, cylinder, prism and pyramid from a drawing, and I know that dotted lines are hidden edges.",
      "I can draw a cube and a cuboid on a square grid or an isometric grid.",
      "I can tell whether a flat figure is a net of a cube, cuboid, prism or pyramid.",
      "I can name the solid a net folds into, and find the opposite faces of a cube from its net.",
    ],

    keyIdeas: [
      {
        title: "Faces, edges and vertices",
        text: "A face is a flat surface. An edge is where 2 faces meet. A vertex is a corner.\nCube and cuboid: 6 faces, 12 edges, 8 vertices. Triangular prism: 5, 9, 6. Square pyramid: 5, 8, 5.",
      },
      {
        title: "Drawing a solid",
        text: "Draw the faces you can see with solid lines and the hidden edges with dotted lines.\nSquare grid: front face, the same face moved up and to the right, then join the corners.\nIsometric grid: upright edges go straight up, the others slant along the dots.",
      },
      {
        title: "What is a net?",
        text: "A net shows every face of the solid exactly once, joined edge to edge. It folds up with no gaps and no overlaps. One solid can have many nets: a cube has 11.",
      },
      {
        title: "Which solid does it make?",
        text: "6 squares → cube. 6 rectangles in 3 matching pairs → cuboid.\n2 triangles + 3 rectangles → triangular prism. 1 square + 4 triangles → square pyramid.\n4 triangles → triangular pyramid.",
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
      "Count every face, the hidden ones too. A triangular prism has 5 faces (2 triangles + 3 rectangles), not 3.",
      "Squares that touch along an edge in a net of a cube are next to each other on the cube. They are never opposite faces.",
    ],
  },

  drill: {
    title: "Quick drill: solids and their nets",
    instructions: "No pictures here: see the solid or the net in your mind. Write a number, a name, a letter, Yes / No or True / False. Use the space to sketch if it helps. You have 10 minutes.",
    make: makeNetsDrill,
  },

  problemSums: [
    {
      id: "sw27_p4_16_q1",
      title: "Siti's cardboard net",
      marks: 2,
      los: ["P4.GEO.4.4", "P4.GEO.4.1"],
      text: "Siti cuts a net out of cardboard. The net is made of exactly 5 faces: 2 identical triangles and 3 rectangles. She folds the net into a solid with no gaps and no overlaps.\n(a) Name the solid.\n(b) How many edges does the solid have?",
      expected: "(a) triangular prism (b) 9 edges",
      working: [
        "(a) The 2 identical triangles are the two end faces and the 3 rectangles join them, so the solid is a triangular prism.",
        "(b) Each triangle has 3 edges: 3 + 3 = 6 edges.",
        "3 more edges join the matching corners of the two triangles.",
        "6 + 3 = 9 edges",
      ],
    },
    {
      id: "sw27_p4_16_q2",
      title: "Numbered net of a cube",
      marks: 3,
      los: ["P4.GEO.4.3", "P4.GEO.4.4"],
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
      id: "sw27_p4_16_q3",
      title: "Net of a gift box",
      marks: 4,
      los: ["P4.GEO.4.3", "P4.GEO.4.4", "P4.GEO.4.1"],
      text: "The net of a closed gift box is made of 6 rectangles. Two of the rectangles measure 8 cm by 5 cm, two measure 8 cm by 3 cm and two measure 5 cm by 3 cm. The net is folded to make the box.\n(a) Name the shape of the box.\n(b) Find the total area of the net.\n(c) Mei Ling sticks ribbon along every edge of the box. The ribbon does not overlap. How much ribbon does she use?",
      expected: "(a) cuboid (b) 158 cm² (c) 64 cm",
      working: [
        "(a) 6 rectangles in 3 matching pairs fold into a cuboid.",
        "(b) Area of the two 8 cm by 5 cm faces = 2 × 8 × 5 = 80 cm²",
        "Area of the two 8 cm by 3 cm faces = 2 × 8 × 3 = 48 cm²",
        "Area of the two 5 cm by 3 cm faces = 2 × 5 × 3 = 30 cm²",
        "Total area of the net = 80 + 48 + 30 = 158 cm²",
        "(c) The box is 8 cm long, 5 cm wide and 3 cm high. A cuboid has 12 edges: 4 of each length.",
        "4 × 8 = 32 cm, 4 × 5 = 20 cm, 4 × 3 = 12 cm",
        "Ribbon used = 32 + 20 + 12 = 64 cm",
      ],
    },
    {
      id: "sw27_p4_16_q4",
      title: "The biggest cube from one sheet",
      marks: 5,
      los: ["P4.GEO.4.3", "P4.GEO.4.4"],
      text: "Jun Wei has a rectangular sheet of cardboard 45 cm long and 28 cm wide. He draws a net of a cube on it. The net has 4 squares in a row along the length of the sheet, 1 square joined above the second square of the row and 1 square joined below the second square of the row. The sides of the squares are parallel to the edges of the sheet, and each side is a whole number of centimetres.\n(a) Find the longest possible edge of the cube.\n(b) He cuts out this largest net. Find the area of the cardboard that is left over.\n(c) Find the perimeter of the net he cuts out.",
      expected: "(a) 9 cm (b) 774 cm² (c) 126 cm",
      working: [
        "(a) The net is 4 squares long and 3 squares wide (1 above the row, the row, 1 below the row).",
        "Along the length: 45 ÷ 4 = 11 remainder 1, so a side can be at most 11 cm.",
        "Along the width: 28 ÷ 3 = 9 remainder 1, so a side can be at most 9 cm.",
        "Both must fit, so the longest possible edge is 9 cm.",
        "(b) Area of the sheet = 45 × 28 = 1260 cm²",
        "Area of one square = 9 × 9 = 81 cm². Area of the net = 6 × 81 = 486 cm²",
        "Area left over = 1260 − 486 = 774 cm²",
        "(c) The row of 4 squares has 4 + 4 + 1 + 1 = 10 square sides round it.",
        "Each extra square covers 1 side and adds 3 sides: 10 − 1 + 3 − 1 + 3 = 14 square sides.",
        "Perimeter of the net = 14 × 9 = 126 cm",
      ],
    },
  ],
};
