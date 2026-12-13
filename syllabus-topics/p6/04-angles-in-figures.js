// =====================================================================
// P6 · Topic 4 · Angles in Geometrical Figures  (Term 1, Weeks 9–10)
//
// MOE Primary Mathematics Syllabus (2021) objective:
//   P6.GEO.1.1  finding unknown angles, without additional construction of
//               lines, in composite geometric figures involving squares,
//               rectangles, triangles, parallelograms, rhombuses and
//               trapeziums
//
// No diagram is printed with any of this content, so every figure is
// described fully in words: the vertices are named in order round each
// shape, every point is placed ("E is a point on the side DC"), and every
// extra line is named ("the line AE is drawn"). Each item can be sketched
// from its wording alone and then answered by chaining angle facts.
//
// The reasons use the short forms pupils write in their working:
//   ∠s on a str. line · ∠s at a pt. · vert. opp. ∠s · ∠ sum of △ ·
//   isos. △ · equil. △ · opp. ∠s of parallelogram / rhombus ·
//   ∠s between parallel sides
// =====================================================================

import { swRng, swInt, swPick, swShuffle } from "../../syllabus-kit.js";

// "48°"
function degrees(value) {
  return `${value}°`;
}

// A whole number of degrees in [lo, hi] that is not in the `avoid` list.
// Keeps the items on one sheet different from each other, and keeps special
// angles (60°, 90°) out of items where they would change the type of figure.
function angleAvoiding(rng, lo, hi, avoid) {
  let value = swInt(rng, lo, hi);
  let guard = 0;
  while (avoid.includes(value) && guard < 200) {
    value = swInt(rng, lo, hi);
    guard += 1;
  }
  return value;
}

// An EVEN whole number of degrees in [lo, hi] (both even) that is not in `avoid`.
// Used wherever the answer is half of something, so every answer is a whole number.
function evenAvoiding(rng, lo, hi, avoid) {
  let value = 2 * swInt(rng, lo / 2, hi / 2);
  let guard = 0;
  while (avoid.includes(value) && guard < 200) {
    value = 2 * swInt(rng, lo / 2, hi / 2);
    guard += 1;
  }
  return value;
}

function makeDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const add = (q, a, w) => items.push({ q, a, w });

  // ---------- 1–2. Recall: the properties themselves ----------
  const recallPool = swShuffle(rng, [
    ["What do the three angles of a triangle add up to?", "180°", "The angles of any triangle fill a straight line: they add up to 180°."],
    ["What is the size of each angle of an equilateral triangle?", "60°", "The 3 angles are equal: 180° ÷ 3 = 60°"],
    ["What is the size of each angle of a square or a rectangle?", "90°", "Every corner is a right angle, and a right angle = 90°"],
    ["In a parallelogram, what is true about the opposite angles?", "They are equal", "Opposite angles of a parallelogram are equal, e.g. ∠A = ∠C and ∠B = ∠D."],
    ["Two angles lie between a pair of parallel sides of a trapezium, at the two ends of a slanted side. What do they add up to?", "180°", "Angles between a pair of parallel lines on the same side add up to 180°."],
    ["How many equal sides does a rhombus have?", "4", "A rhombus is a parallelogram with ALL its sides equal: 4 equal sides."],
    ["A diagonal is drawn in a rhombus. What type of triangles does it make?", "Isosceles triangles", "Each triangle has two sides of the rhombus, which are equal, so it is isosceles."],
    ["How many pairs of parallel sides does a trapezium have?", "1", "A trapezium has exactly one pair of parallel sides."],
  ]);
  add(recallPool[0][0], recallPool[0][1], recallPool[0][2]);
  add(recallPool[1][0], recallPool[1][1], recallPool[1][2]);

  // ---------- 3. Angle sum of a triangle ----------
  const triangleFirst = angleAvoiding(rng, 38, 74, [60]);
  const triangleSecond = angleAvoiding(rng, 41, 79, [60, triangleFirst, 90 - triangleFirst]);
  add(
    `In triangle ABC, ∠ABC = ${degrees(triangleFirst)} and ∠ACB = ${degrees(triangleSecond)}. Find ∠BAC.`,
    degrees(180 - triangleFirst - triangleSecond),
    `Angles of a triangle add up to 180°: 180° − ${degrees(triangleFirst)} − ${degrees(triangleSecond)} = ${degrees(180 - triangleFirst - triangleSecond)}`
  );

  // ---------- 4. Isosceles triangle: the angle between the equal sides is given ----------
  const isoscelesApex = evenAvoiding(rng, 24, 136, [60, 90]);
  add(
    `In triangle PQR, PQ = PR and ∠QPR = ${degrees(isoscelesApex)}. Find ∠PQR.`,
    degrees((180 - isoscelesApex) / 2),
    `∠PQR = ∠PRQ (isosceles): (180° − ${degrees(isoscelesApex)}) ÷ 2 = ${degrees((180 - isoscelesApex) / 2)}`
  );

  // ---------- 5. Isosceles triangle: one of the equal angles is given ----------
  const isoscelesBase = angleAvoiding(rng, 28, 77, [45, 60, (180 - isoscelesApex) / 2]);
  add(
    `In triangle XYZ, XY = XZ and ∠XYZ = ${degrees(isoscelesBase)}. Find ∠YXZ.`,
    degrees(180 - 2 * isoscelesBase),
    `∠XZY = ∠XYZ = ${degrees(isoscelesBase)} (isosceles): 180° − 2 × ${degrees(isoscelesBase)} = ${degrees(180 - 2 * isoscelesBase)}`
  );

  // ---------- 6. Parallelogram: the opposite angle ----------
  const parallelogramOpposite = angleAvoiding(rng, 52, 128, [90]);
  add(
    `ABCD is a parallelogram. ∠ABC = ${degrees(parallelogramOpposite)}. Find ∠ADC.`,
    degrees(parallelogramOpposite),
    `Opposite angles of a parallelogram are equal: ∠ADC = ∠ABC = ${degrees(parallelogramOpposite)}`
  );

  // ---------- 7. Parallelogram: the angle next to it ----------
  const parallelogramNext = angleAvoiding(rng, 47, 133, [90, parallelogramOpposite, 180 - parallelogramOpposite]);
  add(
    `PQRS is a parallelogram. ∠PQR = ${degrees(parallelogramNext)}. Find ∠QRS.`,
    degrees(180 - parallelogramNext),
    `Angles between parallel sides PQ and SR add up to 180°: 180° − ${degrees(parallelogramNext)} = ${degrees(180 - parallelogramNext)}`
  );

  // ---------- 8. Rhombus: the angle next to it ----------
  const rhombusAngle = angleAvoiding(rng, 44, 136, [90, parallelogramNext, 180 - parallelogramNext]);
  add(
    `WXYZ is a rhombus. ∠XWZ = ${degrees(rhombusAngle)}. Find ∠WXY.`,
    degrees(180 - rhombusAngle),
    `WZ is parallel to XY, so ∠XWZ + ∠WXY = 180°: 180° − ${degrees(rhombusAngle)} = ${degrees(180 - rhombusAngle)}`
  );

  // ---------- 9. Trapezium: the two angles on one slanted side ----------
  const trapeziumAngle = angleAvoiding(rng, 96, 138, [parallelogramNext, parallelogramOpposite]);
  add(
    `ABCD is a trapezium in which AB is parallel to DC. ∠DAB = ${degrees(trapeziumAngle)}. Find ∠ADC.`,
    degrees(180 - trapeziumAngle),
    `AB is parallel to DC, so ∠DAB + ∠ADC = 180°: 180° − ${degrees(trapeziumAngle)} = ${degrees(180 - trapeziumAngle)}`
  );

  // ---------- 10. Rectangle cut by a diagonal ----------
  const rectanglePart = angleAvoiding(rng, 24, 66, [45]);
  add(
    `ABCD is a rectangle and AC is a diagonal. ∠BAC = ${degrees(rectanglePart)}. Find ∠CAD.`,
    degrees(90 - rectanglePart),
    `∠BAD = 90° in a rectangle: 90° − ${degrees(rectanglePart)} = ${degrees(90 - rectanglePart)}`
  );

  // ---------- 11. Triangle with one side extended ----------
  const outsideFirst = angleAvoiding(rng, 42, 71, [60]);
  const outsideSecond = angleAvoiding(rng, 46, 68, [60, outsideFirst, 90 - outsideFirst]);
  add(
    `In triangle ABC, ∠BAC = ${degrees(outsideFirst)} and ∠ABC = ${degrees(outsideSecond)}. BC is extended to D so that BCD is a straight line. Find ∠ACD.`,
    degrees(outsideFirst + outsideSecond),
    `∠ACB = 180° − ${degrees(outsideFirst)} − ${degrees(outsideSecond)} = ${degrees(180 - outsideFirst - outsideSecond)}; ∠ACD = 180° − ${degrees(180 - outsideFirst - outsideSecond)} = ${degrees(outsideFirst + outsideSecond)}`
  );

  // ---------- 12. Rhombus and its diagonal (isosceles triangle hidden inside) ----------
  const rhombusCorner = evenAvoiding(rng, 44, 136, [60, 90, 120]);
  add(
    `ABCD is a rhombus and AC is a diagonal. ∠ABC = ${degrees(rhombusCorner)}. Find ∠BAC.`,
    degrees((180 - rhombusCorner) / 2),
    `AB = BC, so ∠BAC = ∠BCA: (180° − ${degrees(rhombusCorner)}) ÷ 2 = ${degrees((180 - rhombusCorner) / 2)}`
  );

  // ---------- 13. Square and equilateral triangle sharing a side ----------
  const squareTriangle = swPick(rng, [
    ["ABCD is a square. BCE is an equilateral triangle drawn outside the square on side BC. Find ∠ABE.", "150°", "∠ABC = 90° and ∠CBE = 60°: 90° + 60° = 150°"],
    ["ABCD is a square. E is a point inside the square such that BCE is an equilateral triangle. Find ∠ABE.", "30°", "∠ABC = 90° and ∠CBE = 60°: 90° − 60° = 30°"],
    ["ABCD is a square. BCE is an equilateral triangle drawn outside the square on side BC. Find ∠DCE.", "150°", "∠DCB = 90° and ∠BCE = 60°: 90° + 60° = 150°"],
    ["ABCD is a square. E is a point inside the square such that BCE is an equilateral triangle. Find ∠DCE.", "30°", "∠DCB = 90° and ∠BCE = 60°: 90° − 60° = 30°"],
  ]);
  add(squareTriangle[0], squareTriangle[1], squareTriangle[2]);

  // ---------- 14. Isosceles triangle with the base extended ----------
  const baseExtended = angleAvoiding(rng, 34, 76, [45, 60, isoscelesBase]);
  add(
    `In triangle ABC, AB = AC and ∠ABC = ${degrees(baseExtended)}. BC is extended to D so that BCD is a straight line. Find ∠ACD.`,
    degrees(180 - baseExtended),
    `∠ACB = ∠ABC = ${degrees(baseExtended)} (isosceles); angles on a straight line: 180° − ${degrees(baseExtended)} = ${degrees(180 - baseExtended)}`
  );

  // ---------- 15. Angles at a point where shapes meet ----------
  const meetingGiven = angleAvoiding(rng, 62, 138, [90, 105, 120]);
  add(
    `Four angles meet at a point and fill all the way round it: a corner of a rectangle, an angle of an equilateral triangle, an angle of ${degrees(meetingGiven)} and one more angle. Find the fourth angle.`,
    degrees(360 - 90 - 60 - meetingGiven),
    `Angles at a point add up to 360°: 360° − 90° − 60° − ${degrees(meetingGiven)} = ${degrees(360 - 90 - 60 - meetingGiven)}`
  );

  // ---------- 16. Parallelogram cut by a diagonal: two steps ----------
  const cutCorner = angleAvoiding(rng, 102, 128, [parallelogramNext, parallelogramOpposite, trapeziumAngle]);
  const cutPart = angleAvoiding(rng, 18, 180 - cutCorner - 14, [(180 - cutCorner) / 2]);
  add(
    `ABCD is a parallelogram and BD is a diagonal. ∠BAD = ${degrees(cutCorner)} and ∠ABD = ${degrees(cutPart)}. Find ∠DBC.`,
    degrees(180 - cutCorner - cutPart),
    `∠DBC = ∠ADB (AD ∥ BC). In triangle ABD: 180° − ${degrees(cutCorner)} − ${degrees(cutPart)} = ${degrees(180 - cutCorner - cutPart)}`
  );

  // ---------- 17. Parallelogram with units ----------
  const timesWords = { 2: "twice", 3: "3 times", 4: "4 times", 5: "5 times", 8: "8 times", 9: "9 times" };
  const timesFactor = swPick(rng, [2, 3, 4, 5, 8, 9]);
  const askSmaller = swPick(rng, [true, false]);
  add(
    `In a parallelogram, one angle is ${timesWords[timesFactor]} as large as another angle. Find the ${askSmaller ? "smaller" : "larger"} angle.`,
    degrees(askSmaller ? 180 / (timesFactor + 1) : 180 - 180 / (timesFactor + 1)),
    `Angles next to each other add up to 180°: ${timesFactor + 1} units = 180°, 1 unit = ${degrees(180 / (timesFactor + 1))}` +
      (askSmaller ? "" : `, ${timesFactor} units = ${degrees(180 - 180 / (timesFactor + 1))}`)
  );

  // ---------- 18. Rhombus and its diagonal, working backwards ----------
  const rhombusHalf = angleAvoiding(rng, 23, 67, [30, 45, 60, (180 - rhombusCorner) / 2]);
  add(
    `PQRS is a rhombus and QS is a diagonal. ∠PQS = ${degrees(rhombusHalf)}. Find ∠QPS.`,
    degrees(180 - 2 * rhombusHalf),
    `PQ = PS, so ∠PSQ = ∠PQS = ${degrees(rhombusHalf)}: 180° − 2 × ${degrees(rhombusHalf)} = ${degrees(180 - 2 * rhombusHalf)}`
  );

  // ---------- 19. Parallelogram with an isosceles triangle cut off ----------
  const cutOffAngle = angleAvoiding(rng, 52, 78, [60, baseExtended, isoscelesBase]);
  add(
    `ABCD is a parallelogram. E is a point on the side DC such that BE = BC. ∠BAD = ${degrees(cutOffAngle)}. Find ∠CBE.`,
    degrees(180 - 2 * cutOffAngle),
    `∠BCE = ∠BAD = ${degrees(cutOffAngle)} and ∠BEC = ∠BCE (BE = BC): 180° − 2 × ${degrees(cutOffAngle)} = ${degrees(180 - 2 * cutOffAngle)}`
  );

  // ---------- 20. Square with an isosceles triangle on one side ----------
  const swingAngle = evenAvoiding(rng, 22, 78, [60]);
  add(
    `ABCD is a square. Triangle BCE is drawn outside the square on side BC, with BE = BC and ∠CBE = ${degrees(swingAngle)}. The line AE is drawn. Find ∠AEB.`,
    degrees((90 - swingAngle) / 2),
    `BE = BC = BA and ∠ABE = 90° + ${degrees(swingAngle)} = ${degrees(90 + swingAngle)}: (180° − ${degrees(90 + swingAngle)}) ÷ 2 = ${degrees((90 - swingAngle) / 2)}`
  );

  return items;
}

export default {
  id: "p6-04-angles-in-figures",
  appTitle: "Angles in Geometrical Figures",

  notes: {
    big: "In Primary 6 the figures are made of two or more shapes joined together. No single fact gives the answer: you find the unknown angle by chaining the angle facts you already know, one step at a time, with a reason for every step, and without drawing any extra lines.",

    learn: [
      "I can recall the angle properties of squares, rectangles, triangles, parallelograms, rhombuses and trapeziums.",
      "I can spot the shapes hidden inside a composite figure and mark the equal sides, parallel sides and right angles.",
      "I can find an unknown angle by chaining two or more angle facts, without drawing extra lines.",
      "I can write the reason for every step of my working.",
    ],

    keyIdeas: [
      {
        title: "Line and triangle facts",
        text: "Angles on a straight line add up to 180°. Angles at a point add up to 360°. Vertically opposite angles are equal.\nThe angles of a triangle add up to 180°. An isosceles triangle has 2 equal angles, opposite its 2 equal sides. Each angle of an equilateral triangle is 60°.",
      },
      {
        title: "4-sided figure facts",
        text: "Square and rectangle: every corner is 90°.\nParallelogram and rhombus: opposite angles are equal.\nParallelogram, rhombus and trapezium: two angles between a pair of parallel sides add up to 180°.",
      },
      {
        title: "Equal sides hide isosceles triangles",
        text: "A rhombus and a square have 4 equal sides, so a diagonal cuts them into 2 isosceles triangles.\nWhen a square and an equilateral triangle share a side, all their sides are equal. Join two corners and you get a new isosceles triangle.",
      },
      {
        title: "Chain the facts",
        text: "1. Mark what you know on the figure: given angles, right angles, equal sides, parallel sides.\n2. Start from an angle you know and move one fact at a time towards the angle you want.\n3. Write a number sentence and a reason for every step, e.g. ∠ABE = 180° − 68° = 112° (∠s on a str. line).",
      },
    ],

    example: {
      question: "ABCD is a square. BCE is an equilateral triangle drawn outside the square on side BC. The line AE is drawn.\n(a) Find ∠ABE.\n(b) Find ∠AEB.",
      steps: [
        "(a) ∠ABC = 90° (right angle of a square) and ∠CBE = 60° (equil. △)",
        "∠ABE = 90° + 60° = 150°",
        "(b) AB = BC (sides of a square) and BC = BE (sides of an equilateral triangle), so AB = BE.",
        "Triangle ABE is isosceles, so ∠BAE = ∠AEB (isos. △)",
        "∠AEB = (180° − 150°) ÷ 2 = 15° (∠ sum of △)",
      ],
      answer: "(a) 150° (b) 15°",
    },

    vocab: [
      { term: "Composite figure", meaning: "A figure made of two or more simple shapes joined together, such as a square with a triangle on one side." },
      { term: "Diagonal", meaning: "A straight line joining two opposite corners of a 4-sided figure." },
      { term: "Isosceles triangle", meaning: "A triangle with 2 equal sides. The 2 angles opposite the equal sides are equal." },
      { term: "Parallelogram", meaning: "A 4-sided figure with 2 pairs of parallel sides. Its opposite angles are equal." },
      { term: "Rhombus", meaning: "A parallelogram with 4 equal sides." },
      { term: "Trapezium", meaning: "A 4-sided figure with exactly 1 pair of parallel sides." },
    ],

    watchOut: [
      "A diagonal cuts the corner angles in half only in a rhombus or a square. In a rectangle or any other parallelogram the two parts are usually different.",
      "In a trapezium, opposite angles are usually NOT equal. Use the two angles at the ends of a slanted side: they add up to 180°.",
      "Never trust how a figure looks. A triangle is isosceles only when you can show two of its sides are equal, and a line is straight only when the question says so.",
    ],
  },

  drill: {
    title: "Quick drill: angles in figures",
    instructions: "No diagram is given. Sketch the figure if it helps, use the angle properties, and write each answer in degrees.",
    make(seed) {
      return makeDrill(seed);
    },
  },

  problemSums: [
    {
      id: "sw27_p6_04_q1",
      title: "Rectangle with an isosceles triangle",
      marks: 2,
      los: ["P6.GEO.1.1"],
      text: "ABCD is a rectangle. E is a point on the side DC such that DE = DA. The line AE is drawn.\n(a) Find ∠DEA.\n(b) Find ∠AEC.",
      expected: "(a) ∠DEA = 45° (b) ∠AEC = 135°",
      working: [
        "(a) ∠ADE = 90° (right angle of a rectangle)",
        "DE = DA, so triangle ADE is isosceles and ∠DEA = ∠DAE (isos. △)",
        "∠DEA = (180° − 90°) ÷ 2 = 45° (∠ sum of △)",
        "(b) DEC is a straight line, so ∠AEC = 180° − 45° = 135° (∠s on a str. line)",
      ],
    },
    {
      id: "sw27_p6_04_q2",
      title: "Parallelogram with an isosceles triangle",
      marks: 3,
      los: ["P6.GEO.1.1"],
      text: "ABCD is a parallelogram with ∠BAD = 64°. E is a point on the side DC such that BE = BC. The line BE is drawn.\nFind ∠CBE.",
      expected: "∠CBE = 52°",
      working: [
        "∠BCD = ∠BAD = 64° (opposite angles of a parallelogram)",
        "BE = BC, so triangle BEC is isosceles and ∠BEC = ∠BCE = 64° (isos. △)",
        "∠CBE = 180° − 64° − 64° = 52° (∠ sum of △)",
      ],
    },
    {
      id: "sw27_p6_04_q3",
      title: "Equilateral triangle inside a square",
      marks: 4,
      los: ["P6.GEO.1.1"],
      text: "ABCD is a square. E is a point inside the square such that ABE is an equilateral triangle. The lines DE and CE are drawn.\n(a) Find ∠DAE.\n(b) Find ∠AED.\n(c) Find ∠DEC.",
      expected: "(a) ∠DAE = 30° (b) ∠AED = 75° (c) ∠DEC = 150°",
      working: [
        "(a) ∠DAB = 90° (right angle of a square) and ∠EAB = 60° (equil. △)",
        "∠DAE = 90° − 60° = 30°",
        "(b) AD = AB (sides of a square) and AB = AE (sides of an equilateral triangle), so AD = AE.",
        "Triangle ADE is isosceles, so ∠AED = ∠ADE = (180° − 30°) ÷ 2 = 75° (isos. △, ∠ sum of △)",
        "(c) In the same way, in triangle BCE, ∠CBE = 30° and BC = BE, so ∠BEC = 75°.",
        "∠AEB = 60° (equil. △), so ∠DEC = 360° − 75° − 60° − 75° = 150° (∠s at a pt.)",
      ],
    },
    {
      id: "sw27_p6_04_q4",
      title: "Trapezium made of a rhombus and a triangle",
      marks: 5,
      los: ["P6.GEO.1.1"],
      text: "ABCD is a trapezium in which AB is parallel to DC. E is a point on the side DC such that ABED is a rhombus. The lines BE and BD are drawn. ∠DAB = 102°. In triangle BEC, ∠EBC is twice as large as ∠BCE.\n(a) Find ∠ADE.\n(b) Find ∠ABD.\n(c) Find ∠BCE.\n(d) Find ∠DBC.",
      expected: "(a) ∠ADE = 78° (b) ∠ABD = 39° (c) ∠BCE = 34° (d) ∠DBC = 107°",
      working: [
        "(a) AB is parallel to DE, so ∠ADE = 180° − 102° = 78° (∠s between parallel sides)",
        "(b) AB = AD (sides of a rhombus), so triangle ABD is isosceles.",
        "∠ABD = (180° − 102°) ÷ 2 = 39° (isos. △, ∠ sum of △)",
        "(c) ∠BED = ∠DAB = 102° (opposite angles of a rhombus)",
        "∠BEC = 180° − 102° = 78° (∠s on a str. line)",
        "∠EBC + ∠BCE = 180° − 78° = 102° (∠ sum of △)",
        "∠BCE is 1 unit and ∠EBC is 2 units, so 3 units = 102° and 1 unit = 34°. ∠BCE = 34°",
        "(d) ∠EBC = 2 × 34° = 68°",
        "∠ABE = ∠ADE = 78° (opposite angles of a rhombus), so ∠DBE = 78° − 39° = 39°",
        "∠DBC = ∠DBE + ∠EBC = 39° + 68° = 107°",
        "Check: ∠ABC + ∠BCD = (78° + 68°) + 34° = 180° (∠s between parallel sides AB and DC)",
      ],
    },
  ],
};
