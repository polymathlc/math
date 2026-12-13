// =====================================================================
// P5 · Topic 12 · Properties of Triangles  (Term 3, Weeks 8–10)
// MOE 2021: P5.GEO.2.1 properties of isosceles, equilateral and
// right-angled triangles · P5.GEO.2.2 angle sum of a triangle ·
// P5.GEO.2.3 finding unknown angles without additional construction.
//
// Notes, a seeded 20-item drill and four built-in problem sums. No figure
// is printed with a built-in sum, so every figure is described in words.
// =====================================================================
import { swRng, swInt, swPick, swShuffle } from "../../syllabus-kit.js";

// ---------- small helpers for the drill ----------

const DEGREE = "°";

function degrees(value) {
  return `${value}${DEGREE}`;
}

// A whole number in [lo, hi] that is a multiple of `step`.
function multipleBetween(rng, lo, hi, step) {
  return step * swInt(rng, Math.ceil(lo / step), Math.floor(hi / step));
}

// Names a triangle from its three angles (used for the "what type" items).
function triangleTypeFromAngles(angles) {
  const [a, b, c] = angles.slice().sort((x, y) => x - y);
  const hasRightAngle = c === 90;
  const equalPairs = (a === b ? 1 : 0) + (b === c ? 1 : 0);
  if (a === 60 && c === 60) return "equilateral triangle";
  if (hasRightAngle && equalPairs > 0) return "right-angled isosceles triangle";
  if (hasRightAngle) return "right-angled triangle";
  if (equalPairs > 0) return "isosceles triangle";
  return "scalene triangle";
}

// The one line of working shown for a "what type of triangle" item.
function triangleTypeWorking(angles) {
  const type = triangleTypeFromAngles(angles);
  const sorted = angles.slice().sort((x, y) => x - y);
  const equal = sorted[0] === sorted[1] ? sorted[0] : sorted[2];
  if (type === "equilateral triangle") return "All 3 angles are 60°, so all 3 sides are equal: it is equilateral.";
  if (type === "right-angled isosceles triangle") return `One angle is 90° and two angles are equal (${equal}°): it is right-angled and isosceles.`;
  if (type === "right-angled triangle") return "One angle is 90° and no two angles are equal: it is right-angled.";
  if (type === "isosceles triangle") return `Two angles are equal (${equal}°), so two sides are equal: it is isosceles.`;
  return "No two angles are equal, so no two sides are equal.";
}

// ---------- the drill ----------

function makeDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const seenQuestions = new Set();

  // Adds an item unless the same question is already on the sheet.
  function add(question, answer, working) {
    if (seenQuestions.has(question)) return false;
    seenQuestions.add(question);
    items.push({ q: question, a: answer, w: working });
    return true;
  }

  // Keeps calling `build` (which must call add) until one item is accepted.
  function addOne(build) {
    for (let attempt = 0; attempt < 60; attempt++) {
      if (build()) return;
    }
  }

  // --- A. Facts about the three special triangles (items 1–4) ---
  const equalSide = swInt(rng, 5, 12);
  const oddSide = equalSide + swPick(rng, [-3, -2, 2, 3]);
  const allSide = swInt(rng, 4, 15);
  const factPool = swShuffle(rng, [
    ["How many equal sides does an isosceles triangle have?", "2", "An isosceles triangle has 2 equal sides."],
    ["How many equal angles does an isosceles triangle have?", "2", "An isosceles triangle has 2 equal angles, opposite its 2 equal sides."],
    ["How many equal sides does an equilateral triangle have?", "3", "In an equilateral triangle all 3 sides are equal."],
    ["What is the size of each angle of an equilateral triangle?", degrees(60), "3 equal angles share 180°: 180° ÷ 3 = 60°"],
    ["What do the three angles of any triangle add up to?", degrees(180), "The angle sum of every triangle is 180°."],
    ["What is the size of the largest angle of a right-angled triangle?", degrees(90), "A right-angled triangle has a right angle, which is 90°."],
    ["In a right-angled triangle, what do the two smaller angles add up to?", degrees(90), "The 3 angles add up to 180°: 180° − 90° = 90°"],
    [`A triangle has sides of ${equalSide} cm, ${equalSide} cm and ${oddSide} cm. What type of triangle is it?`, "isosceles triangle", `Two sides are equal (${equalSide} cm), so it is isosceles.`],
    [`A triangle has sides of ${allSide} cm, ${allSide} cm and ${allSide} cm. What type of triangle is it?`, "equilateral triangle", `All 3 sides are ${allSide} cm, so it is equilateral.`],
  ]);
  for (let index = 0; index < 4; index++) add(factPool[index][0], factPool[index][1], factPool[index][2]);

  // --- B. The third angle of a triangle (items 5–8) ---
  for (let index = 0; index < 4; index++) {
    addOne(() => {
      const step = index < 2 ? 5 : 1;            // multiples of 5 first, then any whole number
      const first = multipleBetween(rng, 25, 95, step);
      const second = multipleBetween(rng, 25, 85, step);
      const third = 180 - first - second;
      if (third < 15 || first === second) return false;
      return add(`Two angles of a triangle are ${degrees(first)} and ${degrees(second)}. Find the third angle.`, degrees(third),
        `180° − ${first}° − ${second}° = ${third}°`);
    });
  }

  // --- C. Right-angled triangles (items 9–10) ---
  for (let index = 0; index < 2; index++) {
    addOne(() => {
      const known = swInt(rng, 12, 78);
      if (known === 45) return false;
      return add(`One angle of a right-angled triangle is ${degrees(known)}. Find the other angle that is not the right angle.`, degrees(90 - known),
        `The two smaller angles add up to 90°: 90° − ${known}° = ${90 - known}°`);
    });
  }

  // --- D. Isosceles triangles (items 11–13) ---
  addOne(() => {
    const apex = multipleBetween(rng, 20, 88, 2);
    if (apex === 60) return false;
    return add(`In an isosceles triangle, the angle between the two equal sides is ${degrees(apex)}. Find each of the other two angles.`, degrees((180 - apex) / 2),
      `180° − ${apex}° = ${180 - apex}° for the 2 equal angles; ${180 - apex}° ÷ 2 = ${(180 - apex) / 2}°`);
  });
  addOne(() => {
    const base = swInt(rng, 25, 84);
    if (base === 60 || base === 45) return false;
    return add(`Each of the two equal angles of an isosceles triangle is ${degrees(base)}. Find the third angle.`, degrees(180 - 2 * base),
      `180° − ${base}° − ${base}° = ${180 - 2 * base}°`);
  });
  addOne(() => {
    const obtuse = multipleBetween(rng, 96, 150, 2);
    return add(`An isosceles triangle has one angle of ${degrees(obtuse)}. Find each of the other two angles.`, degrees((180 - obtuse) / 2),
      `${obtuse}° is obtuse, so it is the odd angle: (180° − ${obtuse}°) ÷ 2 = ${(180 - obtuse) / 2}°`);
  });

  // --- E. Name the triangle, and "can these be the angles of a triangle?" (items 14–16) ---
  const isoBase = swPick(rng, [35, 40, 50, 55, 65, 70, 75, 80]);
  const acute = swPick(rng, [20, 25, 30, 35, 40, 55, 65, 70]);
  const namePool = swShuffle(rng, [
    [60, 60, 60],
    [90, 45, 45],
    swShuffle(rng, [isoBase, isoBase, 180 - 2 * isoBase]),
    swShuffle(rng, [90, acute, 90 - acute]),
  ]);
  for (let index = 0; index < 2; index++) {
    const angles = namePool[index];
    add(`A triangle has angles of ${degrees(angles[0])}, ${degrees(angles[1])} and ${degrees(angles[2])}. What type of triangle is it?`, triangleTypeFromAngles(angles), triangleTypeWorking(angles));
  }
  addOne(() => {
    const total = swPick(rng, [170, 175, 180, 180, 185, 190]);
    const first = multipleBetween(rng, 30, 80, 5);
    const second = multipleBetween(rng, 30, 80, 5);
    const third = total - first - second;
    if (third < 20 || third > 100) return false;
    const answer = total === 180 ? "Yes (they add up to 180°)" : `No (they add up to ${degrees(total)}, not 180°)`;
    return add(`Can ${degrees(first)}, ${degrees(second)} and ${degrees(third)} be the three angles of a triangle?`, answer,
      `${first}° + ${second}° + ${third}° = ${total}°, ${total === 180 ? "so Yes" : "not 180°, so No"}`);
  });

  // --- F. A triangle on a straight line (items 17–18) ---
  for (let index = 0; index < 2; index++) {
    addOne(() => {
      const angleA = swInt(rng, 35, 85);
      const angleB = swInt(rng, 30, 75);
      if (angleA + angleB > 150 || angleA === angleB) return false;
      return add(
        `In triangle ABC, ∠BAC = ${degrees(angleA)} and ∠ABC = ${degrees(angleB)}. BC is extended to D so that BCD is a straight line. Find ∠ACD.`,
        degrees(angleA + angleB),
        `∠ACB = 180° − ${angleA}° − ${angleB}° = ${180 - angleA - angleB}°; ∠ACD = 180° − ${180 - angleA - angleB}° = ${angleA + angleB}°`
      );
    });
  }

  // --- G. Two facts together: isosceles triangle + straight line (items 19–20) ---
  addOne(() => {
    const outside = swInt(rng, 102, 150);
    if (outside === 120 || outside === 135) return false;     // keep clear of 60° and 45° base angles
    const base = 180 - outside;
    return add(
      `In triangle PQR, PQ = PR. QR is extended to S so that QRS is a straight line. ∠PRS = ${degrees(outside)}. Find ∠QPR.`,
      degrees(180 - 2 * base),
      `∠PRQ = 180° − ${outside}° = ${base}° = ∠PQR (PQ = PR); ∠QPR = 180° − ${base}° − ${base}° = ${180 - 2 * base}°`
    );
  });
  addOne(() => {
    const apex = multipleBetween(rng, 24, 116, 2);
    if (apex === 60 || apex === 90) return false;
    const base = (180 - apex) / 2;
    return add(
      `In triangle XYZ, XY = XZ and ∠YXZ = ${degrees(apex)}. YZ is extended to W so that YZW is a straight line. Find ∠XZW.`,
      degrees(180 - base),
      `∠XZY = (180° − ${apex}°) ÷ 2 = ${base}° (XY = XZ); ∠XZW = 180° − ${base}° = ${180 - base}°`
    );
  });

  // --- Spare items (21–22), used only if a longer drill is ever printed ---
  const perimeterSide = swInt(rng, 6, 25);
  add(`An equilateral triangle has a perimeter of ${perimeterSide * 3} cm. Find the length of one side.`, `${perimeterSide} cm`,
    `3 equal sides: ${perimeterSide * 3} cm ÷ 3 = ${perimeterSide} cm`);
  add("ABC is an equilateral triangle. BC is extended to D so that BCD is a straight line. Find ∠ACD.", degrees(120),
    "Each angle of an equilateral triangle is 60°: ∠ACD = 180° − 60° = 120°");

  return items;
}

// ---------- the topic ----------

export default {
  id: "p5-12-triangles",
  appTitle: "Properties of Triangles",

  notes: {
    big: "The three angles of every triangle add up to 180°. Isosceles, equilateral and right-angled triangles have special sides and angles, and these facts let us work out unknown angles without measuring.",
    learn: [
      "I can tell isosceles, equilateral and right-angled triangles apart and state their properties.",
      "I can use the angle sum of a triangle (180°) to find the third angle.",
      "I can find unknown angles in isosceles, equilateral and right-angled triangles.",
      "I can find unknown angles step by step when a triangle sits on a straight line, giving a reason for each step.",
    ],
    keyIdeas: [
      {
        title: "Angle sum of a triangle",
        text: "The 3 angles of any triangle add up to 180°.\nThird angle = 180° − first angle − second angle.",
      },
      {
        title: "Isosceles triangle",
        text: "2 equal sides and 2 equal angles (the base angles). The equal angles are opposite the equal sides.\nBase angle = (180° − angle between the equal sides) ÷ 2.",
      },
      {
        title: "Equilateral triangle",
        text: "3 equal sides and 3 equal angles. Each angle is 180° ÷ 3 = 60°.",
      },
      {
        title: "Right-angled triangle",
        text: "One angle is a right angle (90°), so the other two angles add up to 90°.",
      },
      {
        title: "Triangle on a straight line",
        text: "Angles on a straight line add up to 180°. When a side is extended, the angle inside the triangle and the angle outside it add up to 180°.\nFind one angle at a time and give a reason for each step.",
      },
    ],
    example: {
      question: "In triangle ABC, AB = AC. The side BC is extended in a straight line to a point D. ∠ACD = 126°. Find ∠BAC.",
      steps: [
        "∠ACB = 180° − 126° = 54° (angles on a straight line)",
        "AB = AC, so ∠ABC = ∠ACB = 54° (isosceles triangle)",
        "∠BAC = 180° − 54° − 54° = 72° (angle sum of a triangle)",
      ],
      answer: "∠BAC = 72°",
    },
    vocab: [
      { term: "isosceles triangle", meaning: "a triangle with 2 equal sides and 2 equal angles" },
      { term: "equilateral triangle", meaning: "a triangle with 3 equal sides; every angle is 60°" },
      { term: "right-angled triangle", meaning: "a triangle with one angle of 90°" },
      { term: "base angles", meaning: "the two equal angles of an isosceles triangle; they are opposite the equal sides" },
      { term: "angle sum of a triangle", meaning: "the total of the three angles of a triangle, which is always 180°" },
      { term: "angles on a straight line", meaning: "angles side by side on a straight line; they add up to 180°" },
    ],
    watchOut: [
      "The equal angles of an isosceles triangle are opposite the equal sides. The angle between the equal sides is the odd one out.",
      "For a base angle, subtract first and then halve: (180° − 40°) ÷ 2 = 70°. Do not work out 180° − 40° ÷ 2.",
      "Figures are often not drawn to scale. Never measure or guess an angle: calculate it and give the reason.",
    ],
  },

  drill: {
    title: "Quick drill: angles in triangles",
    instructions: "Work out each answer in your head or with a quick jotting. Do not draw or measure. Write the degree sign (°) for angles.",
    make: makeDrill,
  },

  problemSums: [
    {
      id: "sw27_p5_12_q1",
      title: "The third angle and the equal sides",
      marks: 2,
      los: ["P5.GEO.2.2", "P5.GEO.2.1"],
      text: "In triangle ABC, ∠ABC = 64° and ∠ACB = 52°.\n(a) Find ∠BAC.\n(b) Which two sides of triangle ABC are equal in length?",
      expected: "(a) 64° (b) AC and BC",
      working: [
        "(a) ∠BAC = 180° − 64° − 52° = 64° (angle sum of a triangle)",
        "(b) ∠BAC = ∠ABC = 64°, so triangle ABC is an isosceles triangle.",
        "The equal sides are opposite the equal angles: BC is opposite ∠BAC and AC is opposite ∠ABC.",
        "So AC = BC.",
      ],
    },
    {
      id: "sw27_p5_12_q2",
      title: "Isosceles triangle on a straight line",
      marks: 3,
      los: ["P5.GEO.2.1", "P5.GEO.2.2", "P5.GEO.2.3"],
      text: "Triangle PQR is an isosceles triangle with PQ = PR. The side QR is extended in a straight line to a point S, so that QRS is a straight line. ∠PRS = 112°.\n(a) Find ∠PRQ.\n(b) Find ∠QPR.",
      expected: "(a) 68° (b) 44°",
      working: [
        "(a) ∠PRQ = 180° − 112° = 68° (angles on a straight line)",
        "(b) PQ = PR, so ∠PQR = ∠PRQ = 68° (isosceles triangle)",
        "∠QPR = 180° − 68° − 68° = 44° (angle sum of a triangle)",
      ],
    },
    {
      id: "sw27_p5_12_q3",
      title: "A triangle cut into two triangles",
      marks: 4,
      los: ["P5.GEO.2.1", "P5.GEO.2.2", "P5.GEO.2.3"],
      text: "In triangle ABC, D is a point on the side BC, so that BDC is a straight line. A straight line joins A to D, and AD = DC. ∠ABC = 58° and ∠BAD = 46°.\n(a) Find ∠ADB.\n(b) Find ∠ACD.",
      expected: "(a) 76° (b) 38°",
      working: [
        "(a) In triangle ABD, ∠ADB = 180° − 58° − 46° = 76° (angle sum of a triangle)",
        "(b) ∠ADC = 180° − 76° = 104° (angles on a straight line)",
        "AD = DC, so triangle ADC is isosceles and ∠DAC = ∠ACD (isosceles triangle)",
        "∠ACD = (180° − 104°) ÷ 2 = 38° (angle sum of a triangle)",
        "Check: ∠BAC = 46° + 38° = 84°, and 84° + 58° + 38° = 180°.",
      ],
    },
    {
      id: "sw27_p5_12_q4",
      title: "Equilateral and isosceles triangles together",
      marks: 5,
      los: ["P5.GEO.2.1", "P5.GEO.2.2", "P5.GEO.2.3"],
      text: "ABC is an equilateral triangle. The side BC is extended in a straight line to a point D so that CD = AC. A straight line joins A to D.\n(a) Find ∠ACD.\n(b) Find ∠CAD.\n(c) What type of triangle is ABD? Show your working.",
      expected: "(a) 120° (b) 30° (c) ∠BAD = 90°, so ABD is a right-angled triangle",
      working: [
        "(a) ∠ACB = 60° (equilateral triangle)",
        "∠ACD = 180° − 60° = 120° (angles on a straight line)",
        "(b) CD = AC, so triangle ACD is isosceles and ∠CAD = ∠CDA (isosceles triangle)",
        "∠CAD = (180° − 120°) ÷ 2 = 30° (angle sum of a triangle)",
        "(c) ∠BAD = ∠BAC + ∠CAD = 60° + 30° = 90°",
        "One angle of triangle ABD is a right angle, so ABD is a right-angled triangle. (Its angles are 90°, 60° and 30°.)",
      ],
    },
  ],
};
