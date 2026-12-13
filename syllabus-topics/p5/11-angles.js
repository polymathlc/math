// =====================================================================
// P5 · Topic 11 · Angles  (Term 3, Weeks 5–7)
//
// MOE Primary Mathematics Syllabus (2021) objectives:
//   P5.GEO.1.1  angles on a straight line (sum to 180°)
//   P5.GEO.1.2  angles at a point (sum to 360°)
//   P5.GEO.1.3  vertically opposite angles (equal)
//   P5.GEO.1.4  finding unknown angles
//
// No diagram is printed with any of this content, so every figure is
// described fully in words ("AOB is a straight line", "straight lines AB
// and CD cross at O") and every item can be answered without a picture.
// =====================================================================

import { swRng, swInt, swPick, swShuffle } from "../../syllabus-kit.js";

// "48°"
function degrees(value) {
  return `${value}°`;
}

// A whole number of degrees in [lo, hi] that is not in the `avoid` list.
// Used to keep the items on one sheet different from each other, and to keep
// 90° out of questions where a right angle would make two angles equal by accident.
function angleAvoiding(rng, lo, hi, avoid) {
  let value = swInt(rng, lo, hi);
  let guard = 0;
  while (avoid.includes(value) && guard < 200) {
    value = swInt(rng, lo, hi);
    guard += 1;
  }
  return value;
}

// A multiple of 5 in [lo, hi] (both multiples of 5) that is not in `avoid`.
function fiveAvoiding(rng, lo, hi, avoid) {
  let value = 5 * swInt(rng, lo / 5, hi / 5);
  let guard = 0;
  while (avoid.includes(value) && guard < 200) {
    value = 5 * swInt(rng, lo / 5, hi / 5);
    guard += 1;
  }
  return value;
}

function makeDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const add = (q, a, w) => items.push({ q, a, w });

  // ---------- 1. One recall item: the fact itself ----------
  const recall = swPick(rng, [
    ["Angles on a straight line add up to how many degrees?", "180°", "A straight line is 2 right angles: 2 × 90° = 180°"],
    ["Angles at a point add up to how many degrees?", "360°", "A complete turn is 4 right angles: 4 × 90° = 360°"],
    ["Two straight lines cross. What is true about the vertically opposite angles?", "They are equal", "Vertically opposite angles are always equal, whatever their size."],
    ["How many right angles make a straight line?", "2", "A straight line is 180°: 180° ÷ 90° = 2"],
    ["How many right angles make a complete turn?", "4", "A complete turn is 360°: 360° ÷ 90° = 4"],
  ]);
  add(recall[0], recall[1],
      recall[2]);

  // ---------- 2–3. Two angles on a straight line ----------
  const lineA = fiveAvoiding(rng, 20, 160, [90]);
  add(`Two angles are on a straight line. One is ${degrees(lineA)}. Find the other.`, degrees(180 - lineA),
      `Angles on a straight line add up to 180°: 180° − ${lineA}° = ${180 - lineA}°`);
  const lineB = angleAvoiding(rng, 21, 159, [90, lineA, 180 - lineA]);
  add(`Two angles are on a straight line. One is ${degrees(lineB)}. Find the other.`, degrees(180 - lineB),
      `Angles on a straight line add up to 180°: 180° − ${lineB}° = ${180 - lineB}°`);

  // ---------- 4. Vertically opposite: equal ----------
  const crossA = angleAvoiding(rng, 25, 155, [90, lineA, lineB]);
  add(`Two straight lines cross. One angle is ${degrees(crossA)}. Find the vertically opposite angle.`, degrees(crossA),
      `Vertically opposite angles are equal, so the angle is also ${crossA}°`);

  // ---------- 5–6. Three angles at a point ----------
  // (the third angle is always less than 180°)
  const pointA1 = fiveAvoiding(rng, 100, 160, []);
  let pointA2 = fiveAvoiding(rng, 80, 140, [pointA1]);
  while (pointA1 + pointA2 <= 180) pointA2 = fiveAvoiding(rng, 80, 140, [pointA1]);
  add(`Three angles meet at a point. Two of them are ${degrees(pointA1)} and ${degrees(pointA2)}. Find the third.`, degrees(360 - pointA1 - pointA2),
      `Angles at a point add up to 360°: 360° − ${pointA1}° − ${pointA2}° = ${360 - pointA1 - pointA2}°`);
  const pointB1 = angleAvoiding(rng, 96, 164, [pointA1, pointA2]);
  let pointB2 = angleAvoiding(rng, 72, 138, [pointA1, pointA2, pointB1]);
  while (pointB1 + pointB2 <= 180) pointB2 = angleAvoiding(rng, 72, 138, [pointA1, pointA2, pointB1]);
  add(`Three angles meet at a point. Two of them are ${degrees(pointB1)} and ${degrees(pointB2)}. Find the third.`, degrees(360 - pointB1 - pointB2),
      `Angles at a point add up to 360°: 360° − ${pointB1}° − ${pointB2}° = ${360 - pointB1 - pointB2}°`);

  // ---------- 7. Three angles on a straight line ----------
  const line3A = fiveAvoiding(rng, 25, 70, []);
  const line3B = fiveAvoiding(rng, 30, 75, [line3A]);
  add(`Three angles are on a straight line. Two of them are ${degrees(line3A)} and ${degrees(line3B)}. Find the third.`, degrees(180 - line3A - line3B),
      `Angles on a straight line add up to 180°: 180° − ${line3A}° − ${line3B}° = ${180 - line3A - line3B}°`);

  // ---------- 8. Crossing lines: the angle next door ----------
  const crossB = angleAvoiding(rng, 25, 155, [90, crossA, 180 - crossA]);
  add(`Two straight lines cross. One angle is ${degrees(crossB)}. Find the angle next to it.`, degrees(180 - crossB),
      `The angle next to it is on the same straight line: 180° − ${crossB}° = ${180 - crossB}°`);

  // ---------- 9. A right angle on the line ----------
  const withRight = angleAvoiding(rng, 18, 72, [45]);
  add(`A right angle, an angle of ${degrees(withRight)} and one more angle are on a straight line. Find the third angle.`, degrees(90 - withRight),
      `A right angle is 90°: 180° − 90° − ${withRight}° = ${90 - withRight}°`);

  // ---------- 10. Four angles at a point ----------
  const four1 = fiveAvoiding(rng, 60, 110, [90]);
  const four2 = angleAvoiding(rng, 62, 108, [90, four1]);
  add(`Four angles meet at a point. Three of them are 90°, ${degrees(four1)} and ${degrees(four2)}. Find the fourth.`, degrees(270 - four1 - four2),
      `Angles at a point add up to 360°: 360° − 90° − ${four1}° − ${four2}° = ${270 - four1 - four2}°`);

  // ---------- 11. Three angles on a straight line, awkward numbers ----------
  const line3C = angleAvoiding(rng, 23, 68, [line3A, line3B]);
  const line3D = angleAvoiding(rng, 31, 77, [line3A, line3B, line3C]);
  add(`Three angles are on a straight line. Two of them are ${degrees(line3C)} and ${degrees(line3D)}. Find the third.`, degrees(180 - line3C - line3D),
      `Angles on a straight line add up to 180°: 180° − ${line3C}° − ${line3D}° = ${180 - line3C - line3D}°`);

  // ---------- 12. Is it a straight line? ----------
  const testFirst = angleAvoiding(rng, 44, 136, [90]);
  const testTotal = swPick(rng, [180, 180, 176, 178, 182, 184]);
  const testSecond = testTotal - testFirst;
  add(
    `∠AOC = ${degrees(testFirst)} and ∠COB = ${degrees(testSecond)}. Is AOB a straight line? (Yes or No)`,
    testTotal === 180
      ? `Yes (${degrees(testFirst)} + ${degrees(testSecond)} = 180°)`
      : `No (${degrees(testFirst)} + ${degrees(testSecond)} = ${degrees(testTotal)})`,
    `A straight line needs 180°: ${testFirst}° + ${testSecond}° = ${testTotal}°, so ${testTotal === 180 ? "Yes" : "No"}`
  );

  // ---------- 13. All four angles where two lines cross ----------
  const crossC = angleAvoiding(rng, 28, 82, [crossA, crossB, 180 - crossA, 180 - crossB]);
  add(`Two straight lines cross. One angle is ${degrees(crossC)}. Write the other three angles.`, `${degrees(crossC)}, ${degrees(180 - crossC)}, ${degrees(180 - crossC)}`,
      `Opposite angle: ${crossC}°; the angle next to it: 180° − ${crossC}° = ${180 - crossC}°, and its opposite is the same`);

  // ---------- 14. Two equal angles on a straight line ----------
  const lineEqualGiven = 2 * swInt(rng, 12, 58);          // even, 24° to 116°, so each equal angle is whole
  add(`An angle of ${degrees(lineEqualGiven)} and two equal angles are on a straight line. Find each of the equal angles.`, degrees((180 - lineEqualGiven) / 2),
      `180° − ${lineEqualGiven}° = ${180 - lineEqualGiven}° for the 2 equal angles; ${180 - lineEqualGiven}° ÷ 2 = ${(180 - lineEqualGiven) / 2}°`);

  // ---------- 15. Equal angles at a point ----------
  const equalCount = swPick(rng, [3, 5, 6, 8, 9, 10, 12]);
  add(`${equalCount} equal angles meet at a point. Find each angle.`, degrees(360 / equalCount),
      `Angles at a point add up to 360°: 360° ÷ ${equalCount} = ${360 / equalCount}°`);

  // ---------- 16. Right angle + given + two equal angles at a point ----------
  const pointEqualGiven = 2 * swInt(rng, 35, 80);         // even, 70° to 160°
  add(
    `Four angles meet at a point: a right angle, ${degrees(pointEqualGiven)} and two equal angles. Find each of the equal angles.`,
    degrees((270 - pointEqualGiven) / 2),
    `360° − 90° − ${pointEqualGiven}° = ${270 - pointEqualGiven}°; ${270 - pointEqualGiven}° ÷ 2 = ${(270 - pointEqualGiven) / 2}°`
  );

  // ---------- 17–18. "… times as big" on a straight line (units) ----------
  const timesWords = { 2: "twice", 3: "3 times", 4: "4 times", 5: "5 times", 8: "8 times", 9: "9 times" };
  const timesChoices = swShuffle(rng, [2, 3, 4, 5, 8, 9]);
  const timesSmall = timesChoices[0];
  const timesLarge = timesChoices[1];
  add(`Two angles are on a straight line. One is ${timesWords[timesSmall]} as big as the other. Find the smaller angle.`, degrees(180 / (timesSmall + 1)),
      `Smaller = 1 unit, larger = ${timesSmall} units: ${timesSmall + 1} units = 180°, 1 unit = 180° ÷ ${timesSmall + 1} = ${180 / (timesSmall + 1)}°`);
  add(`Two angles are on a straight line. One is ${timesWords[timesLarge]} as big as the other. Find the larger angle.`, degrees(180 - 180 / (timesLarge + 1)),
      `${timesLarge + 1} units = 180°, 1 unit = 180° ÷ ${timesLarge + 1} = ${180 / (timesLarge + 1)}°; larger = ${timesLarge} × ${180 / (timesLarge + 1)}° = ${180 - 180 / (timesLarge + 1)}°`);

  // ---------- 19. Units at a point ----------
  // Every angle in the item is less than 180°: the given angle is 105° to 175°,
  // and the larger of the other two (unitTimes × the smaller) is at most 176°.
  const unitTimes = swPick(rng, [2, 3, 4]);
  const unitSmallRange = { 2: [65, 85], 3: [47, 55], 4: [37, 44] }[unitTimes];
  const unitSmall = swInt(rng, unitSmallRange[0], unitSmallRange[1]);
  const unitGiven = 360 - unitSmall * (unitTimes + 1);
  add(
    `Three angles meet at a point. One is ${degrees(unitGiven)}. Of the other two, one is ${timesWords[unitTimes]} as big as the other. Find the smaller of these two angles.`,
    degrees(unitSmall),
    `360° − ${unitGiven}° = ${360 - unitGiven}° = ${unitTimes + 1} units; 1 unit = ${360 - unitGiven}° ÷ ${unitTimes + 1} = ${unitSmall}°`
  );

  // ---------- 20. Two facts: vertically opposite, then subtract ----------
  const twoStepAOC = angleAvoiding(rng, 104, 152, []);
  const twoStepBOE = angleAvoiding(rng, 26, twoStepAOC - 30, []);
  add(
    `Straight lines AB and CD cross at O. ∠AOC = ${degrees(twoStepAOC)}. Ray OE lies inside ∠BOD and ∠BOE = ${degrees(twoStepBOE)}. Find ∠DOE.`,
    degrees(twoStepAOC - twoStepBOE),
    `∠BOD = ∠AOC = ${twoStepAOC}° (vertically opposite); ∠DOE = ${twoStepAOC}° − ${twoStepBOE}° = ${twoStepAOC - twoStepBOE}°`
  );

  return items;
}

export default {
  id: "p5-11-angles",
  appTitle: "Angles",

  notes: {
    big: "Three angle facts let you work out an angle without a protractor: angles on a straight line add up to 180°, angles at a point add up to 360°, and vertically opposite angles are equal.",

    learn: [
      "I can find an unknown angle on a straight line, because the angles add up to 180°.",
      "I can find an unknown angle at a point, because the angles add up to 360°.",
      "I can spot vertically opposite angles where two straight lines cross, and I know they are equal.",
      "I can find unknown angles in two or more steps and write the reason for each step.",
    ],

    keyIdeas: [
      {
        title: "Angles on a straight line",
        text: "A straight line is a half turn, so the angles on it add up to 180°.\nIf AOB is a straight line and ∠AOC = 132°, then ∠BOC = 180° − 132° = 48°.\nReason to write: ∠s on a str. line",
      },
      {
        title: "Angles at a point",
        text: "All the way round a point is a complete turn, so the angles add up to 360°.\nIf the other angles are 140° and 95°, the last angle is 360° − 140° − 95° = 125°.\nReason to write: ∠s at a pt.",
      },
      {
        title: "Vertically opposite angles",
        text: "When two straight lines cross, the angles that face each other across the crossing point are equal.\nThe angle next to a 70° angle is NOT 70°. It is 180° − 70° = 110°.\nReason to write: vert. opp. ∠s",
      },
      {
        title: "Finding unknown angles",
        text: "1. Look for a clue: a straight line, a full turn round a point, or two straight lines crossing.\n2. Write a number sentence.\n3. Give the reason in brackets. A small square in a corner means 90°.",
      },
    ],

    example: {
      question: "Straight lines AB and CD cross at O. ∠AOC = 118°. Ray OE is drawn inside ∠BOD so that ∠BOE = 43°.\n(a) Find ∠BOC.\n(b) Find ∠DOE.",
      steps: [
        "(a) ∠AOC and ∠BOC are on straight line AB, so they add up to 180°.",
        "∠BOC = 180° − 118° = 62° (∠s on a str. line)",
        "(b) ∠BOD faces ∠AOC across O, so ∠BOD = ∠AOC = 118° (vert. opp. ∠s)",
        "∠BOD is made up of ∠BOE and ∠DOE, so ∠DOE = 118° − 43° = 75°",
      ],
      answer: "(a) 62° (b) 75°",
    },

    vocab: [
      { term: "Vertex", meaning: "The corner point of an angle. In ∠AOB the vertex is O, the middle letter." },
      { term: "Angles on a straight line", meaning: "Angles that sit side by side on one side of a straight line and share the same vertex. They add up to 180°." },
      { term: "Angles at a point", meaning: "Angles that go all the way round one point. They add up to 360°." },
      { term: "Vertically opposite angles", meaning: "The pair of angles facing each other where two straight lines cross. They are equal." },
      { term: "Right angle", meaning: "An angle of 90°, a quarter turn. It is marked with a small square." },
      { term: "Complete turn", meaning: "A turn all the way round, back to the start: 360°. A half turn is 180°." },
    ],

    watchOut: [
      "Do not use 180° unless the question says the line is straight. Do not use 360° unless the angles go all the way round the point.",
      "Where two straight lines cross, only the angle directly opposite is equal. The angle next to it is 180° minus the angle.",
      "Figures are often not drawn to scale, so never measure or guess. Calculate, and write the reason. Remember that a small square means 90°.",
    ],
  },

  drill: {
    title: "Quick drill: angle facts",
    instructions: "No protractor and no diagram needed. Use the three angle facts and write each answer in degrees.",
    make(seed) {
      return makeDrill(seed);
    },
  },

  problemSums: [
    {
      id: "sw27_p5_11_q1",
      title: "Three angles on a straight line",
      marks: 2,
      los: ["P5.GEO.1.1", "P5.GEO.1.4"],
      text: "AOB is a straight line. Rays OC and OD are drawn from O on the same side of the line, with OC between OA and OD. ∠AOC = 47° and ∠COD is a right angle.\nFind ∠DOB.",
      expected: "∠DOB = 43°",
      working: [
        "∠AOC, ∠COD and ∠DOB are on straight line AOB, so they add up to 180°.",
        "∠COD = 90° (right angle)",
        "∠DOB = 180° − 47° − 90°",
        "∠DOB = 43° (∠s on a str. line)",
      ],
    },
    {
      id: "sw27_p5_11_q2",
      title: "Four angles at a point",
      marks: 3,
      los: ["P5.GEO.1.2", "P5.GEO.1.4"],
      text: "Four rays OP, OQ, OR and OS meet at the point O. Going round O in order, the four angles between them are ∠POQ, ∠QOR, ∠ROS and ∠SOP. ∠POQ = 128° and ∠QOR is a right angle. ∠ROS and ∠SOP are equal.\nFind ∠ROS.",
      expected: "∠ROS = 71°",
      working: [
        "The four angles go all the way round O, so they add up to 360° (∠s at a pt.)",
        "∠QOR = 90° (right angle)",
        "∠ROS + ∠SOP = 360° − 128° − 90° = 142°",
        "∠ROS and ∠SOP are equal, so ∠ROS = 142° ÷ 2",
        "∠ROS = 71°",
      ],
    },
    {
      id: "sw27_p5_11_q3",
      title: "Crossing lines, one angle 4 times the other",
      marks: 4,
      los: ["P5.GEO.1.1", "P5.GEO.1.3", "P5.GEO.1.4"],
      text: "Straight lines AB and CD cross at O. ∠AOC is 4 times as large as ∠BOC.\n(a) Find ∠BOC.\n(b) Find ∠AOD.\n(c) Find ∠BOD.",
      expected: "(a) ∠BOC = 36° (b) ∠AOD = 36° (c) ∠BOD = 144°",
      working: [
        "(a) ∠AOC and ∠BOC are on straight line AB, so ∠AOC + ∠BOC = 180° (∠s on a str. line)",
        "Let ∠BOC be 1 unit. Then ∠AOC is 4 units.",
        "5 units = 180°",
        "1 unit = 180° ÷ 5 = 36°, so ∠BOC = 36°",
        "(b) ∠AOD faces ∠BOC across O, so ∠AOD = ∠BOC = 36° (vert. opp. ∠s)",
        "(c) ∠AOC = 4 × 36° = 144°",
        "∠BOD faces ∠AOC across O, so ∠BOD = ∠AOC = 144° (vert. opp. ∠s)",
      ],
    },
    {
      id: "sw27_p5_11_q4",
      title: "Crossing lines with an extra ray",
      marks: 5,
      los: ["P5.GEO.1.1", "P5.GEO.1.2", "P5.GEO.1.3", "P5.GEO.1.4"],
      text: "Straight lines PQ and RS cross at O. ∠POS = 74°. A ray OT is drawn inside ∠QOS so that ∠QOT is 28° larger than ∠TOS.\n(a) Find ∠QOR.\n(b) Find ∠TOS.\n(c) Find ∠ROT.",
      expected: "(a) ∠QOR = 74° (b) ∠TOS = 39° (c) ∠ROT = 141°",
      working: [
        "(a) ∠QOR faces ∠POS across O, so ∠QOR = ∠POS = 74° (vert. opp. ∠s)",
        "(b) ∠POS and ∠QOS are on straight line PQ, so ∠QOS = 180° − 74° = 106° (∠s on a str. line)",
        "∠QOT + ∠TOS = 106°, and ∠QOT is 28° larger than ∠TOS",
        "2 × ∠TOS = 106° − 28° = 78°",
        "∠TOS = 78° ÷ 2 = 39°",
        "(c) ∠QOT = 39° + 28° = 67°",
        "∠ROT = ∠QOR + ∠QOT = 74° + 67° = 141°",
        "Check: ∠POR = ∠QOS = 106° (vert. opp. ∠s), and 106° + 74° + 39° + 141° = 360° (∠s at a pt.)",
      ],
    },
  ],
};
