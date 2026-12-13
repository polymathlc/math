// =====================================================================
// 🗺️ SYLLABUS WORKSHEETS — P5 topic 13: Parallelogram, Rhombus and Trapezium
// (Term 4, Weeks 1–2 · MOE 2021 objectives P5.GEO.3.1 and P5.GEO.3.2)
//
// The worksheet content for one topic: the 📘 notes page, the seeded ⚡ drill
// generator and the four built-in 🧠 problem sums. Plain-text bank notation
// throughout (a new line is "\n", no "_" or "^"). No figure is printed with
// a built-in sum, so every figure is described fully in words, and the corner
// letters always go round the figure in order.
// =====================================================================
import { swRng, swInt, swPick, swShuffle } from "../../syllabus-kit.js";

// Corner names for the drill figures. The letters go round each figure in order,
// so in "ABCD" the corner A is opposite C, and A is next to B and to D.
const DRILL_FIGURE_NAMES = ["ABCD", "PQRS", "WXYZ", "EFGH", "KLMN", "STUV"];

// A fifth point for a straight line drawn through two corners (side 1–2 extended).
const DRILL_EXTRA_LETTER = { ABCD: "E", PQRS: "T", WXYZ: "V", EFGH: "J", KLMN: "P", STUV: "W" };

// Quick-recall facts for the first four drill items (four are chosen each time).
const DRILL_RECALL_FACTS = [
  { q: "How many pairs of parallel sides does a parallelogram have?", a: "2", w: "Both pairs of opposite sides of a parallelogram are parallel." },
  { q: "How many pairs of parallel sides does a trapezium have?", a: "1", w: "A trapezium has exactly one pair of parallel sides." },
  { q: "How many pairs of parallel sides does a rhombus have?", a: "2", w: "A rhombus is a parallelogram, so both pairs of opposite sides are parallel." },
  { q: "A parallelogram with 4 equal sides is called a ____.", a: "rhombus", w: "A rhombus is a parallelogram whose 4 sides are all equal." },
  { q: "A 4-sided figure with exactly one pair of parallel sides is called a ____.", a: "trapezium", w: "Exactly one pair of parallel sides makes a trapezium." },
  { q: "A 4-sided figure with two pairs of parallel sides is called a ____.", a: "parallelogram", w: "Two pairs of parallel sides make a parallelogram." },
  { q: "True or false: Opposite angles of a parallelogram are equal.", a: "True", w: "In a parallelogram, opposite angles are always equal." },
  { q: "True or false: Opposite angles of a trapezium are always equal.", a: "False", w: "A trapezium has only one pair of parallel sides, so its opposite angles need not be equal." },
  { q: "True or false: Every rhombus is a parallelogram.", a: "True", w: "A rhombus has 2 pairs of parallel sides, so it is a parallelogram." },
  { q: "True or false: Every parallelogram is a rhombus.", a: "False", w: "A parallelogram need not have 4 equal sides, so it need not be a rhombus." },
  { q: "True or false: All 4 sides of a rhombus are equal.", a: "True", w: "A rhombus has 4 equal sides." },
  { q: "In a parallelogram, two angles next to each other add up to ____°.", a: "180°", w: "Angles between a pair of parallel sides add up to 180°." },
];

// An angle that is clearly acute or clearly obtuse (never close to 90°).
function slantedAngle(rng, lowest, highest) {
  let angle = swInt(rng, lowest, highest);
  while (angle > 84 && angle < 96) angle = swInt(rng, lowest, highest);
  return angle;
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

  // 1–4. Quick recall of the properties.
  swShuffle(rng, DRILL_RECALL_FACTS).slice(0, 4).forEach((fact) => addItem(() => ({ q: fact.q, a: fact.a, w: fact.w })));

  // 5. Parallelogram: the opposite angle.
  addItem(() => {
    const name = figureName();
    const angle = slantedAngle(rng, 35, 145);
    return { q: `Parallelogram ${name}: ∠${name[0]} = ${angle}°. ∠${name[2]} = ?`, a: `${angle}°`, w: `Opposite angles of a parallelogram are equal: ∠${name[2]} = ∠${name[0]} = ${angle}°` };
  });

  // 6. Parallelogram: the angle next to an acute angle.
  addItem(() => {
    const name = figureName();
    const angle = slantedAngle(rng, 35, 84);
    return { q: `Parallelogram ${name}: ∠${name[0]} = ${angle}°. ∠${name[1]} = ?`, a: `${180 - angle}°`, w: `∠${name[0]} + ∠${name[1]} = 180° (parallel sides): 180° − ${angle}° = ${180 - angle}°` };
  });

  // 7. Parallelogram: the angle next to an obtuse angle.
  addItem(() => {
    const name = figureName();
    const angle = slantedAngle(rng, 96, 148);
    return { q: `Parallelogram ${name}: ∠${name[1]} = ${angle}°. ∠${name[2]} = ?`, a: `${180 - angle}°`, w: `∠${name[1]} + ∠${name[2]} = 180° (parallel sides): 180° − ${angle}° = ${180 - angle}°` };
  });

  // 8. Parallelogram: an opposite side.
  addItem(() => {
    const name = figureName();
    const longSide = swInt(rng, 9, 18);
    const shortSide = swInt(rng, 4, 8);
    return {
      q: `Parallelogram ${name}: ${name[0]}${name[1]} = ${longSide} cm, ${name[1]}${name[2]} = ${shortSide} cm. ${name[2]}${name[3]} = ?`,
      a: `${longSide} cm`,
      w: `Opposite sides of a parallelogram are equal: ${name[2]}${name[3]} = ${name[0]}${name[1]} = ${longSide} cm`,
    };
  });

  // 9. Parallelogram: perimeter.
  addItem(() => {
    const name = figureName();
    const longSide = swInt(rng, 9, 18);
    const shortSide = swInt(rng, 4, 8);
    return {
      q: `Parallelogram ${name}: ${name[0]}${name[1]} = ${longSide} cm, ${name[1]}${name[2]} = ${shortSide} cm. Perimeter = ?`,
      a: `${2 * (longSide + shortSide)} cm`,
      w: `Opposite sides are equal: 2 × (${longSide} + ${shortSide}) = 2 × ${longSide + shortSide} = ${2 * (longSide + shortSide)} cm`,
    };
  });

  // 10. Rhombus: perimeter from one side.
  addItem(() => {
    const name = figureName();
    const side = swInt(rng, 6, 19);
    return { q: `Rhombus ${name}: ${name[0]}${name[1]} = ${side} cm. Perimeter = ?`, a: `${4 * side} cm`, w: `A rhombus has 4 equal sides: 4 × ${side} cm = ${4 * side} cm` };
  });

  // 11. Rhombus: one side from the perimeter.
  addItem(() => {
    const name = figureName();
    const side = swInt(rng, 7, 24);
    return { q: `Rhombus ${name}: perimeter = ${4 * side} cm. ${name[1]}${name[2]} = ?`, a: `${side} cm`, w: `4 equal sides: ${4 * side} cm ÷ 4 = ${side} cm` };
  });

  // 12. Trapezium: the two angles at the ends of the left side.
  addItem(() => {
    const name = figureName();
    const angle = slantedAngle(rng, 40, 140);
    return {
      q: `Trapezium ${name}, ${name[0]}${name[1]} is parallel to ${name[3]}${name[2]}: ∠${name[0]} = ${angle}°. ∠${name[3]} = ?`,
      a: `${180 - angle}°`,
      w: `∠${name[0]} + ∠${name[3]} = 180° (between the parallel sides): 180° − ${angle}° = ${180 - angle}°`,
    };
  });

  // 13. Trapezium: the two angles at the ends of the right side.
  addItem(() => {
    const name = figureName();
    const angle = slantedAngle(rng, 40, 140);
    return {
      q: `Trapezium ${name}, ${name[0]}${name[1]} is parallel to ${name[3]}${name[2]}: ∠${name[2]} = ${angle}°. ∠${name[1]} = ?`,
      a: `${180 - angle}°`,
      w: `∠${name[1]} + ∠${name[2]} = 180° (between the parallel sides): 180° − ${angle}° = ${180 - angle}°`,
    };
  });

  // 14. Rhombus: the angle next to a given angle.
  addItem(() => {
    const name = figureName();
    const angle = slantedAngle(rng, 32, 148);
    return { q: `Rhombus ${name}: ∠${name[0]} = ${angle}°. ∠${name[3]} = ?`, a: `${180 - angle}°`, w: `∠${name[0]} + ∠${name[3]} = 180° (parallel sides): 180° − ${angle}° = ${180 - angle}°` };
  });

  // 15. Rhombus: a diagonal makes an isosceles triangle (corners 1, 2, 3 with the apex at corner 2).
  addItem(() => {
    const name = figureName();
    const apex = 2 * swInt(rng, 20, 70);
    return {
      q: `Rhombus ${name} with diagonal ${name[0]}${name[2]}: ∠${name[0]}${name[1]}${name[2]} = ${apex}°. ∠${name[1]}${name[0]}${name[2]} = ?`,
      a: `${(180 - apex) / 2}°`,
      w: `${name[0]}${name[1]} = ${name[1]}${name[2]}, so the triangle is isosceles: (180° − ${apex}°) ÷ 2 = ${(180 - apex) / 2}°`,
    };
  });

  // 16. Rhombus: the other diagonal (apex at corner 1).
  addItem(() => {
    const name = figureName();
    const apex = 2 * swInt(rng, 20, 70);
    return {
      q: `Rhombus ${name} with diagonal ${name[1]}${name[3]}: ∠${name[3]}${name[0]}${name[1]} = ${apex}°. ∠${name[0]}${name[1]}${name[3]} = ?`,
      a: `${(180 - apex) / 2}°`,
      w: `${name[0]}${name[1]} = ${name[0]}${name[3]}, so the triangle is isosceles: (180° − ${apex}°) ÷ 2 = ${(180 - apex) / 2}°`,
    };
  });

  // 17. Parallelogram with one side extended into a straight line.
  addItem(() => {
    const name = figureName();
    const extra = DRILL_EXTRA_LETTER[name];
    const outside = slantedAngle(rng, 38, 82);
    return {
      q: `Parallelogram ${name}, ${name[0]}${name[1]}${extra} is a straight line: ∠${name[2]}${name[1]}${extra} = ${outside}°. ∠${name[0]}${name[3]}${name[2]} = ?`,
      a: `${180 - outside}°`,
      w: `∠${name[0]}${name[3]}${name[2]} = ∠${name[0]}${name[1]}${name[2]} (opposite angles) = 180° − ${outside}° = ${180 - outside}°`,
    };
  });

  // 18. Parallelogram with a diagonal: opposite angle, then the angle sum of a triangle.
  addItem(() => {
    const name = figureName();
    const corner = swInt(rng, 58, 82);
    const atDiagonal = swInt(rng, 28, 46);
    return {
      q: `Parallelogram ${name} with diagonal ${name[1]}${name[3]}: ∠${name[1]}${name[2]}${name[3]} = ${corner}°, ∠${name[0]}${name[1]}${name[3]} = ${atDiagonal}°. ∠${name[0]}${name[3]}${name[1]} = ?`,
      a: `${180 - corner - atDiagonal}°`,
      w: `∠${name[3]}${name[0]}${name[1]} = ∠${name[1]}${name[2]}${name[3]} = ${corner}°; 180° − ${corner}° − ${atDiagonal}° = ${180 - corner - atDiagonal}°`,
    };
  });

  // 19. Units: one angle is a number of times the angle next to it.
  addItem(() => {
    const name = figureName();
    const times = swPick(rng, [2, 3, 4, 5, 8, 9]);
    const small = 180 / (times + 1);
    const wording = times === 2 ? "twice" : `${times} times`;
    return {
      q: `Parallelogram ${name}: ∠${name[1]} is ${wording} as large as ∠${name[0]}. ∠${name[0]} = ?`,
      a: `${small}°`,
      w: `∠${name[0]} + ∠${name[1]} = 180° = ${times + 1} units; 1 unit = 180° ÷ ${times + 1} = ${small}°`,
    };
  });

  // 20. More-than: one angle is a number of degrees more than the angle next to it.
  addItem(() => {
    const name = figureName();
    const difference = 2 * swInt(rng, 6, 44);
    return {
      q: `Parallelogram ${name}: ∠${name[0]} is ${difference}° more than ∠${name[1]}. ∠${name[0]} = ?`,
      a: `${(180 + difference) / 2}°`,
      w: `∠${name[0]} + ∠${name[1]} = 180°: ∠${name[1]} = (180° − ${difference}°) ÷ 2 = ${(180 - difference) / 2}°; ∠${name[0]} = ${(180 - difference) / 2}° + ${difference}° = ${(180 + difference) / 2}°`,
    };
  });

  // Two spare items, in case a sheet ever asks for more than twenty.
  addItem(() => {
    const name = figureName();
    const angle = slantedAngle(rng, 100, 140);
    return {
      q: `Trapezium ${name}, ${name[0]}${name[1]} is parallel to ${name[3]}${name[2]}: ∠${name[0]} = 90°, ∠${name[2]} = ${angle}°. ∠${name[1]} = ?`,
      a: `${180 - angle}°`,
      w: `∠${name[1]} + ∠${name[2]} = 180° (between the parallel sides): 180° − ${angle}° = ${180 - angle}°`,
    };
  });
  addItem(() => {
    const name = figureName();
    const angle = slantedAngle(rng, 35, 145);
    return { q: `Rhombus ${name}: ∠${name[1]} = ${angle}°. ∠${name[3]} = ?`, a: `${angle}°`, w: `Opposite angles of a rhombus are equal: ∠${name[3]} = ∠${name[1]} = ${angle}°` };
  });

  return items;
}

export default {
  id: "p5-13-quadrilaterals",
  appTitle: "Parallelogram, Rhombus and Trapezium",

  notes: {
    big: "A parallelogram, a rhombus and a trapezium are 4-sided figures with parallel sides. Once you know their properties, you can work out unknown angles by reasoning, without measuring and without drawing any extra lines.",
    learn: [
      "I can state the properties of a parallelogram: opposite sides are parallel and equal, and opposite angles are equal.",
      "I can explain that a rhombus is a parallelogram with 4 equal sides.",
      "I can recognise a trapezium as a 4-sided figure with exactly one pair of parallel sides.",
      "I can use the fact that two angles between a pair of parallel sides add up to 180°.",
      "I can find unknown angles in these figures and give a reason for each step.",
    ],
    keyIdeas: [
      {
        title: "Parallelogram",
        text: "2 pairs of parallel sides. Opposite sides are equal and opposite angles are equal.\nAngles next to each other lie between two parallel sides, so they add up to 180°.",
      },
      {
        title: "Rhombus",
        text: "A parallelogram with 4 equal sides, so it has every parallelogram property too.\nA diagonal cuts a rhombus into 2 isosceles triangles.",
      },
      {
        title: "Trapezium",
        text: "Exactly 1 pair of parallel sides.\nThe two angles at the ends of each slanted side lie between the parallel sides, so they add up to 180°. Opposite angles are usually NOT equal.",
      },
      {
        title: "Finding unknown angles",
        text: "Name the figure, pick the property that links the angle you know to the angle you want, and write the reason, e.g. ∠ABC = 180° − 68° = 112° (angles between parallel sides).\nYou may also need: angles on a straight line, the angle sum of a triangle, and base angles of an isosceles triangle.",
      },
    ],
    example: {
      question: "ABCD is a rhombus. A straight line is drawn from A to C. ∠ABC = 118°.\n(a) Find ∠ADC.\n(b) Find ∠BAD.\n(c) Find ∠BAC.",
      steps: [
        "(a) ∠ADC is opposite ∠ABC. ∠ADC = 118° (opposite angles of a rhombus are equal).",
        "(b) ∠BAD is next to ∠ABC, between the parallel sides AD and BC. ∠BAD = 180° − 118° = 62° (angles between parallel sides add up to 180°).",
        "(c) In triangle ABC, BA = BC because all sides of a rhombus are equal. So triangle ABC is isosceles and ∠BAC = ∠BCA.",
        "∠BAC = (180° − 118°) ÷ 2 = 62° ÷ 2 = 31° (angle sum of a triangle).",
      ],
      answer: "(a) 118° (b) 62° (c) 31°",
    },
    vocab: [
      { term: "Parallel sides", meaning: "Sides that are always the same distance apart and never meet. On a figure they are marked with matching arrows." },
      { term: "Parallelogram", meaning: "A 4-sided figure with two pairs of parallel sides." },
      { term: "Rhombus", meaning: "A parallelogram whose 4 sides are all equal." },
      { term: "Trapezium", meaning: "A 4-sided figure with exactly one pair of parallel sides." },
      { term: "Opposite angles", meaning: "Two angles of a 4-sided figure that face each other, such as ∠A and ∠C in ABCD." },
      { term: "Diagonal", meaning: "A straight line joining two opposite corners of a figure." },
    ],
    watchOut: [
      "Opposite angles are equal in a parallelogram and a rhombus, but NOT in a trapezium.",
      "In a trapezium, add the two angles at the ends of the SAME slanted side to get 180°. The two angles along the same parallel side do not add up to 180°.",
      "Do not treat a figure as a parallelogram just because it looks like one. Check the words in the question or the arrows on the figure.",
    ],
  },

  drill: {
    title: "Quick drill: parallelograms, rhombuses and trapeziums",
    instructions: "The letters go round each figure in order, so in ABCD, corner A is opposite C and next to B and D. Do not draw extra lines. Write each answer with its unit (° or cm).",
    make: makeDrill,
  },

  problemSums: [
    {
      id: "sw27_p5_13_q1",
      title: "Parallelogram tile",
      marks: 2,
      los: ["P5.GEO.3.1", "P5.GEO.3.2"],
      text: "A floor tile is in the shape of a parallelogram PQRS. PQ = 14 cm and QR = 9 cm. ∠SPQ = 64°.\n(a) Find ∠PQR.\n(b) Find the perimeter of the tile.",
      expected: "(a) 116° (b) 46 cm",
      working: [
        "(a) ∠PQR is next to ∠SPQ, between the parallel sides PS and QR.",
        "∠PQR = 180° − 64° = 116° (angles between two parallel sides add up to 180°)",
        "(b) Opposite sides of a parallelogram are equal, so SR = PQ = 14 cm and PS = QR = 9 cm.",
        "Perimeter = 14 + 9 + 14 + 9 = 46 cm",
      ],
    },
    {
      id: "sw27_p5_13_q2",
      title: "Trapezium signboard",
      marks: 3,
      los: ["P5.GEO.3.1", "P5.GEO.3.2"],
      text: "A signboard is in the shape of a trapezium ABCD in which AB is parallel to DC. ∠DAB = 78°. ∠BCD is 57° greater than ∠DAB.\n(a) Find ∠ADC.\n(b) Find ∠ABC.",
      expected: "(a) 102° (b) 45°",
      working: [
        "(a) ∠ADC and ∠DAB are at the two ends of side AD, between the parallel sides AB and DC.",
        "∠ADC = 180° − 78° = 102° (angles between two parallel sides add up to 180°)",
        "(b) ∠BCD = 78° + 57° = 135°",
        "∠ABC and ∠BCD are at the two ends of side BC, between the parallel sides AB and DC.",
        "∠ABC = 180° − 135° = 45° (angles between two parallel sides add up to 180°)",
      ],
    },
    {
      id: "sw27_p5_13_q3",
      title: "Rhombus and a straight line",
      marks: 4,
      los: ["P5.GEO.3.1", "P5.GEO.3.2", "P5.GEO.1.1", "P5.GEO.2.1"],
      text: "WXYZ is a rhombus. The side WX is extended to the point V so that WXV is a straight line. ∠YXV = 56°. A straight line is drawn from W to Y.\n(a) Find ∠WXY.\n(b) Find ∠WZY.\n(c) Find ∠XWY.",
      expected: "(a) 124° (b) 124° (c) 28°",
      working: [
        "(a) ∠WXY and ∠YXV are on the straight line WXV.",
        "∠WXY = 180° − 56° = 124° (angles on a straight line add up to 180°)",
        "(b) ∠WZY is opposite ∠WXY.",
        "∠WZY = 124° (opposite angles of a rhombus are equal)",
        "(c) In triangle WXY, XW = XY because all sides of a rhombus are equal. So triangle WXY is isosceles and ∠XWY = ∠XYW.",
        "∠XWY = (180° − 124°) ÷ 2 = 56° ÷ 2 = 28° (angle sum of a triangle)",
      ],
    },
    {
      id: "sw27_p5_13_q4",
      title: "Parallelogram with an isosceles triangle",
      marks: 5,
      los: ["P5.GEO.3.1", "P5.GEO.3.2", "P5.GEO.2.1", "P5.GEO.2.2"],
      text: "ABCD is a parallelogram. ∠BAD is 36° greater than ∠ABC. E is a point on the side DC such that AE = AD.\n(a) Find ∠ABC.\n(b) Find ∠DAE.\n(c) Find ∠EAB.",
      expected: "(a) 72° (b) 36° (c) 72°",
      working: [
        "(a) ∠BAD and ∠ABC lie between the parallel sides AD and BC, so ∠BAD + ∠ABC = 180°.",
        "180° − 36° = 144°",
        "∠ABC = 144° ÷ 2 = 72°",
        "(b) ∠BAD = 72° + 36° = 108°",
        "∠ADC = ∠ABC = 72° (opposite angles of a parallelogram are equal)",
        "AE = AD, so triangle ADE is isosceles and ∠AED = ∠ADE = 72°.",
        "∠DAE = 180° − 72° − 72° = 36° (angle sum of a triangle)",
        "(c) ∠EAB = ∠BAD − ∠DAE = 108° − 36° = 72°",
      ],
    },
  ],
};
