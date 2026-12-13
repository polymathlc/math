// =====================================================================
// P4 · Topic 8 · Angles  (Term 2, Weeks 6–7)
//
// MOE Primary Mathematics Syllabus (2021) objectives — ONLY these three:
//   P4.GEO.1.1  using notation such as ∠ABC and ∠x to name angles
//   P4.GEO.1.2  measuring angles in degrees
//   P4.GEO.1.3  drawing an angle of given size
//
// No diagram is printed with any of this content, so every protractor
// reading is described in words ("the other arm passes through the marks
// 48 and 132") and every item can be answered without a picture.
//
// What a P4 pupil may use here: naming with three letters or one small
// letter; comparing an angle with a right angle (90°) and a straight
// angle (180°) to estimate it and to call it acute, obtuse or reflex;
// reading the scale that starts at 0 on one arm; the two numbers at one
// mark adding up to 180; the parts of a right angle adding up to 90°;
// and simple comparing (more than / less than / times as big). No P5
// angle properties (angles on a straight line, at a point, vertically
// opposite) are used anywhere.
// =====================================================================

import { swRng, swInt, swPick, swShuffle } from "../../syllabus-kit.js";

// "48°"
function degrees(value) {
  return `${value}°`;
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

// "acute" (less than 90°), "right", "obtuse" (between 90° and 180°),
// "straight" (180°) or "reflex" (more than 180°).
function angleKind(size) {
  if (size < 90) return "acute";
  if (size === 90) return "right";
  if (size < 180) return "obtuse";
  if (size === 180) return "straight";
  return "reflex";
}

// Three different capital letters for naming an angle or a triangle.
const LETTER_SETS = [
  ["A", "B", "C"], ["P", "Q", "R"], ["X", "Y", "Z"], ["D", "E", "F"],
  ["L", "M", "N"], ["J", "K", "L"], ["S", "T", "U"], ["G", "H", "K"],
];

const PUPILS = ["Lily", "Ravi", "Hui Min", "Aiman", "Wei Jie", "Siti", "Arjun", "Mei Ling", "Farid", "Nurul"];

function makeDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const add = (q, a, w) => items.push({ q, a, w });
  const letterSets = swShuffle(rng, LETTER_SETS);
  const pupils = swShuffle(rng, PUPILS);

  // =================== NAMING (P4.GEO.1.1) ===================

  // 1. Which letter names the vertex?
  const [nameA, nameB, nameC] = letterSets[0];
  add(
    `In ∠${nameA}${nameB}${nameC}, which letter names the vertex?`,
    nameB,
    "The vertex is always the middle letter of a three-letter name."
  );

  // 2. Another three-letter name for the same angle.
  const [otherA, otherB, otherC] = letterSets[1];
  add(
    `Write another three-letter name for ∠${otherA}${otherB}${otherC}.`,
    `∠${otherC}${otherB}${otherA}`,
    `Read it backwards. The vertex ${otherB} stays in the middle.`
  );

  // 3. The angle at one corner of a triangle.
  const triangleLetters = letterSets[2];
  const triangleVertexIndex = swPick(rng, [0, 1, 2]);
  const vertexLetter = triangleLetters[triangleVertexIndex];
  const sideLetters = triangleLetters.filter((letter, index) => index !== triangleVertexIndex);
  add(
    `Use three letters to name the angle at vertex ${vertexLetter} in triangle ${triangleLetters.join("")}.`,
    `∠${sideLetters[0]}${vertexLetter}${sideLetters[1]}`,
    `Put ${vertexLetter} in the middle. ∠${sideLetters[1]}${vertexLetter}${sideLetters[0]} is also correct.`
  );

  // 4. A small-letter angle written with three letters.
  const [rayEndOne, rayVertex, rayEndTwo] = letterSets[3];
  const smallLetter = swPick(rng, ["a", "x", "m", "p"]);
  add(
    `Arms ${rayVertex}${rayEndOne} and ${rayVertex}${rayEndTwo} meet at ${rayVertex}, and ∠${smallLetter} is written between them. Name ∠${smallLetter} with three letters.`,
    `∠${rayEndOne}${rayVertex}${rayEndTwo}`,
    `The vertex ${rayVertex} goes in the middle: ∠${rayEndOne}${rayVertex}${rayEndTwo} or ∠${rayEndTwo}${rayVertex}${rayEndOne}.`
  );

  // =================== ESTIMATING AND SORTING ===================

  // 5. Acute, obtuse or reflex? (a second kind is asked in spare item 21)
  const kindOrder = swShuffle(rng, ["acute", "obtuse", "reflex"]);
  const sizeForKind = kind => {
    if (kind === "acute") return swInt(rng, 12, 84);
    if (kind === "obtuse") return swInt(rng, 96, 172);
    return swInt(rng, 190, 340);
  };
  const kindHints = {
    acute: size => `${size}° is less than 90°, so it is smaller than a right angle.`,
    obtuse: size => `${size}° is between 90° and 180°.`,
    reflex: size => `${size}° is more than 180°, the size of a straight angle.`,
  };
  const firstKindSize = sizeForKind(kindOrder[0]);
  add(`Is an angle of ${degrees(firstKindSize)} acute, obtuse or reflex?`, kindOrder[0], kindHints[kindOrder[0]](firstKindSize));

  // 6. Estimate: pick the possible size from three choices.
  const estimateBigger = rng() < 0.5;
  const estimateSmall = fiveAvoiding(rng, 20, 70, []);
  const estimateLarge = fiveAvoiding(rng, 110, 165, [180 - estimateSmall]);
  const estimateChoices = swShuffle(rng, [estimateSmall, 90, estimateLarge]).map(degrees).join(", ");
  add(
    `An angle is ${estimateBigger ? "bigger" : "smaller"} than a right angle. Which of ${estimateChoices} could be its size?`,
    degrees(estimateBigger ? estimateLarge : estimateSmall),
    `${estimateBigger ? "Bigger" : "Smaller"} than a right angle means ${estimateBigger ? "more" : "less"} than 90°.`
  );

  // =================== MEASURING (P4.GEO.1.2) ===================

  // 7. Base arm on 0 of the inner scale.
  const innerReading = fiveAvoiding(rng, 15, 165, [90]);
  add(
    `A protractor is placed on an angle. One arm passes through 0 on the inner scale. The other arm passes through ${innerReading} on the inner scale and ${180 - innerReading} on the outer scale. What is the size of the angle?`,
    degrees(innerReading),
    "The base arm is on 0 of the inner scale, so read the inner scale."
  );

  // 8. Base arm on 0 of the outer scale.
  const outerReading = fiveAvoiding(rng, 15, 165, [90, innerReading, 180 - innerReading]);
  add(
    `One arm of an angle passes through 0 on the outer scale of a protractor. The other arm passes through ${180 - outerReading} on the inner scale and ${outerReading} on the outer scale. What is the size of the angle?`,
    degrees(outerReading),
    "The base arm is on 0 of the outer scale, so read the outer scale."
  );

  // 9. Estimate first: smaller than a right angle.
  const smallMark = swInt(rng, 21, 74);
  add(
    `An angle is smaller than a right angle. Its arm crosses the protractor at the marks ${smallMark} and ${180 - smallMark}. What is the size of the angle?`,
    degrees(smallMark),
    `Smaller than a right angle means less than 90°, so it is ${smallMark}°, not ${180 - smallMark}°.`
  );

  // 10. Estimate first: bigger than a right angle.
  let bigMark = swInt(rng, 106, 163);
  while (bigMark === 180 - smallMark) bigMark = swInt(rng, 106, 163);
  add(
    `An angle is bigger than a right angle. Its arm crosses the protractor at the marks ${180 - bigMark} and ${bigMark}. What is the size of the angle?`,
    degrees(bigMark),
    `Bigger than a right angle means more than 90°, so it is ${bigMark}°, not ${180 - bigMark}°.`
  );

  // 11. Counting the small marks after a ten.
  const tensMark = 10 * swInt(rng, 2, 15);
  const smallMarks = swInt(rng, 2, 8);
  add(
    `On the scale you are reading, the arm of an angle is ${smallMarks} small marks past the ${tensMark} mark (counting upwards). Each small mark is 1°. What is the size of the angle?`,
    degrees(tensMark + smallMarks),
    `${tensMark}° + ${smallMarks}° = ${tensMark + smallMarks}°`
  );

  // 12. Neither arm on 0: count from one arm to the other on the same scale.
  const startMark = 5 * swInt(rng, 2, 8);
  const gapSize = 5 * swInt(rng, 7, 22);
  add(
    `One arm of an angle passes through ${startMark} on a protractor scale. The other arm passes through ${startMark + gapSize} on the same scale. What is the size of the angle?`,
    degrees(gapSize),
    `Count from ${startMark} to ${startMark + gapSize}: ${startMark + gapSize} − ${startMark} = ${gapSize}.`
  );

  // =================== DRAWING (P4.GEO.1.3) ===================

  // 13. Reading the wrong scale while drawing.
  const wrongScaleTarget = fiveAvoiding(rng, 20, 160, [90, innerReading, outerReading]);
  const wrongDrawer = pupils[0];
  add(
    `${wrongDrawer} wants to draw an angle of ${degrees(wrongScaleTarget)} but reads the wrong scale on the protractor. What size of angle does ${wrongDrawer} draw?`,
    degrees(180 - wrongScaleTarget),
    `The two numbers at one mark add up to 180: 180 − ${wrongScaleTarget} = ${180 - wrongScaleTarget}.`
  );

  // 14. Where is the same dot on the other scale?
  const dotTarget = fiveAvoiding(rng, 25, 155, [90, wrongScaleTarget, 180 - wrongScaleTarget]);
  const dotDrawer = pupils[1];
  add(
    `To draw ∠ABC = ${degrees(dotTarget)}, ${dotDrawer} marks a dot at ${dotTarget} on the outer scale. Which number on the inner scale is at the same dot?`,
    String(180 - dotTarget),
    `The inner and outer numbers at one mark add up to 180: 180 − ${dotTarget} = ${180 - dotTarget}.`
  );

  // =================== PUTTING ANGLES TOGETHER ===================

  // 15. A right angle split into two parts.
  const splitPart = swInt(rng, 14, 76);
  const [splitA, splitB, splitC] = letterSets[4];
  const splitD = ["D", "S", "W", "V"].find(letter => !letterSets[4].includes(letter));
  add(
    `∠${splitA}${splitB}${splitC} is a right angle. Line ${splitB}${splitD} is drawn inside it and ∠${splitA}${splitB}${splitD} = ${degrees(splitPart)}. Find ∠${splitD}${splitB}${splitC}.`,
    degrees(90 - splitPart),
    `A right angle is 90°: 90° − ${splitPart}° = ${90 - splitPart}°.`
  );

  // 16. "More than": ∠PQR is some degrees more than ∠XYZ.
  const baseAngle = swInt(rng, 24, 70);
  const moreBy = 5 * swInt(rng, 3, 12);
  add(
    `∠PQR is ${degrees(moreBy)} more than ∠XYZ. ∠XYZ = ${degrees(baseAngle)}. Find ∠PQR.`,
    degrees(baseAngle + moreBy),
    `${baseAngle}° + ${moreBy}° = ${baseAngle + moreBy}°`
  );

  // 17. How much bigger is one angle than the other?
  const biggerAngle = swInt(rng, 101, 168);
  const smallerAngle = swInt(rng, 25, 88);
  add(
    `∠a = ${degrees(biggerAngle)} and ∠b = ${degrees(smallerAngle)}. How many degrees bigger is ∠a than ∠b?`,
    degrees(biggerAngle - smallerAngle),
    `${biggerAngle}° − ${smallerAngle}° = ${biggerAngle - smallerAngle}°`
  );

  // 18. Times as big.
  const timesSmall = 5 * swInt(rng, 3, 8);
  const times = swPick(rng, [2, 3, 4]);
  add(
    `∠m is ${times} times as big as ∠n. ∠n = ${degrees(timesSmall)}. Find ∠m.`,
    degrees(times * timesSmall),
    `${times} × ${timesSmall}° = ${times * timesSmall}°`
  );

  // 19. A right angle split into three parts.
  const threeFirst = 5 * swInt(rng, 2, 6);
  let threeSecond = 5 * swInt(rng, 2, 7);
  if (threeSecond === threeFirst) threeSecond += 5;               // two different sizes read better
  const threeLast = 90 - threeFirst - threeSecond;
  add(
    `A right angle is split into three angles. Two of them are ${degrees(threeFirst)} and ${degrees(threeSecond)}. Find the third angle.`,
    degrees(threeLast),
    `90° − ${threeFirst}° − ${threeSecond}° = ${threeLast}°`
  );

  // 20. A right angle split into equal parts, or into "2 times as big" parts.
  if (rng() < 0.5) {
    const equalParts = swPick(rng, [2, 3, 5, 6]);
    add(
      `A right angle is split into ${equalParts} equal angles. What is the size of each angle?`,
      degrees(90 / equalParts),
      `90° ÷ ${equalParts} = ${90 / equalParts}°`
    );
  } else {
    const timesPart = swPick(rng, [2, 4, 5]);
    const oneUnit = 90 / (timesPart + 1);
    add(
      `A right angle is split into ∠x and ∠y. ∠x is ${timesPart} times as big as ∠y. Find ∠y.`,
      degrees(oneUnit),
      `${timesPart + 1} units = 90°, so 1 unit = 90° ÷ ${timesPart + 1} = ${oneUnit}°.`
    );
  }

  // =================== TWO SPARE ITEMS (after the printed 20) ===================

  // 21. A second "acute, obtuse or reflex?" of a different kind.
  const secondKindSize = sizeForKind(kindOrder[1]);
  add(`Is an angle of ${degrees(secondKindSize)} acute, obtuse or reflex?`, kindOrder[1], kindHints[kindOrder[1]](secondKindSize));

  // 22. A drawn angle that came out the wrong size.
  const meantSize = fiveAvoiding(rng, 100, 160, []);
  const drewSize = 180 - meantSize;
  const checkDrawer = pupils[2];
  add(
    `${checkDrawer} was asked to draw ∠PQR = ${degrees(meantSize)}. ∠PQR measures ${degrees(drewSize)}. How many degrees too small is it?`,
    degrees(meantSize - drewSize),
    `${meantSize}° − ${drewSize}° = ${meantSize - drewSize}°`
  );

  return items;
}

export default {
  id: "p4-08-angles",
  appTitle: "Angles",

  notes: {
    big: "An angle is made by two arms that meet at a vertex, and its size tells us how wide the arms open. We name angles with letters, estimate them by comparing with a right angle, and measure and draw them in degrees with a protractor.",

    learn: [
      "I can name an angle with three letters, such as ∠ABC (the vertex B in the middle), or with one small letter, such as ∠x.",
      "I can estimate an angle by comparing it with a right angle, and say if it is acute, obtuse or reflex.",
      "I can measure an angle in degrees with a protractor, reading the scale that starts at 0 on one arm.",
      "I can draw an angle of a given size with a ruler and a protractor.",
      "I can find an unknown part of a right angle, and compare the sizes of two angles.",
    ],

    keyIdeas: [
      {
        title: "Naming an angle",
        text: "∠ABC is the angle at B, between arms BA and BC. The vertex is always the MIDDLE letter, so ∠ABC and ∠CBA are the same angle.\nAn angle can also be named with one small letter written inside it, such as ∠x.",
      },
      {
        title: "Estimate first",
        text: "Compare the angle with a right angle (90°).\nAcute: less than 90°.   Obtuse: between 90° and 180°.   Reflex: more than 180°.\nA straight angle is 180°.",
      },
      {
        title: "Measuring with a protractor",
        text: "1. Put the centre of the protractor on the vertex.\n2. Line up the base line with one arm.\n3. Read the scale that starts at 0 on that arm, and stop where the other arm crosses it.\nThe two numbers at one mark add up to 180, so check with your estimate.",
      },
      {
        title: "Drawing an angle of 65°",
        text: "Draw a line BC. Put the protractor's centre on B and its base line along BC. Start at 0 on BC, count round to 65 and make a dot A. Join B to A. ∠ABC = 65°.",
      },
      {
        title: "Parts of a right angle",
        text: "If a right angle is split into two angles, the two parts add up to 90°.\n∠ABD + ∠DBC = 90°, so ∠DBC = 90° − ∠ABD.",
      },
    ],

    example: {
      question: "∠PQR is a right angle. Line QS is drawn inside it. To measure ∠SQR, Amir lines up QR with 0 on the outer scale of his protractor. QS passes through 128 on the inner scale and 52 on the outer scale.\n(a) What is the size of ∠SQR?\n(b) Find ∠PQS.\n(c) Which is bigger, ∠PQS or ∠SQR? By how many degrees?",
      steps: [
        "(a) QR is on 0 of the outer scale, so read the outer scale: ∠SQR = 52°.",
        "Check: ∠SQR is part of a right angle, so it must be less than 90°. 52° makes sense; 128° does not.",
        "(b) ∠PQS + ∠SQR = 90°, so ∠PQS = 90° − 52° = 38°.",
        "(c) 52° is more than 38°, so ∠SQR is bigger.",
        "52° − 38° = 14°",
      ],
      answer: "(a) 52° (b) 38° (c) ∠SQR is bigger, by 14°",
    },

    vocab: [
      { term: "Vertex", meaning: "The point where the two arms of an angle meet. In ∠ABC the vertex is B, the middle letter." },
      { term: "Degree (°)", meaning: "The unit for measuring the size of an angle. A right angle is 90°." },
      { term: "Protractor", meaning: "A tool for measuring and drawing angles. It has two scales, an inner one and an outer one, both from 0° to 180°." },
      { term: "Right angle", meaning: "An angle of 90°, like the corner of a square. It is marked with a small square." },
      { term: "Acute / obtuse angle", meaning: "An acute angle is less than 90°. An obtuse angle is between 90° and 180°." },
      { term: "Reflex angle", meaning: "An angle that is more than 180°, bigger than a straight angle." },
    ],

    watchOut: [
      "Read the scale that starts at 0 on your base arm. Reading the other scale gives 180° minus the angle, so estimate first and check your answer makes sense.",
      "The size of an angle does not depend on how long its arms are. Long arms do not make a big angle.",
      "In a three-letter name the vertex must be the middle letter. ∠BAC is the angle at A, not at B.",
    ],
  },

  drill: {
    title: "Quick drill: naming, measuring, drawing and comparing angles",
    instructions: "No protractor needed. Give each angle in degrees, for example 35°. Use the space to show your working.",
    make(seed) {
      return makeDrill(seed);
    },
  },

  problemSums: [
    {
      id: "sw27_p4_08_q1",
      title: "The biggest angle in the triangle",
      marks: 2,
      los: ["P4.GEO.1.1", "P4.GEO.1.2"],
      text: "The three angles of triangle ABC measure 28°, 37° and 115°. The angle at A is bigger than a right angle. The angle at C is the smallest angle.\n(a) Name the angle at C using three letters.\n(b) What is the size of ∠BAC?",
      expected: "(a) ∠ACB (or ∠BCA) (b) 115°",
      working: [
        "(a) The vertex C goes in the middle, with A and B on either side: ∠ACB (or ∠BCA).",
        "(b) ∠BAC is the angle at A, because A is the middle letter.",
        "Bigger than a right angle means more than 90°.",
        "Of 28°, 37° and 115°, only 115° is more than 90°, so ∠BAC = 115°.",
      ],
    },
    {
      id: "sw27_p4_08_q2",
      title: "Reading the right scale",
      marks: 3,
      los: ["P4.GEO.1.1", "P4.GEO.1.2", "P4.GEO.1.3"],
      text: "Jun Kai measures ∠PQR with a protractor. He puts the centre of the protractor on Q and lines up QR with 0 on the inner scale. Arm QP passes through 48 on the inner scale and 132 on the outer scale.\n(a) What is the size of ∠PQR?\nJun Kai then wants to draw ∠XYZ = 35°, but he reads the wrong scale.\n(b) What size of angle does he draw?\n(c) How many degrees too big is his angle?",
      expected: "(a) ∠PQR = 48° (b) 145° (c) 110°",
      working: [
        "(a) QR passes through 0 on the inner scale, so read the inner scale: ∠PQR = 48°.",
        "Check: 48 + 132 = 180, the two numbers at one mark. The 132 on the outer scale is the wrong reading, because the outer scale does not start at 0 on QR.",
        "(b) The two scales always add up to 180° at the same mark, so the wrong scale gives 180° − 35° = 145°.",
        "(c) 145° − 35° = 110° too big",
      ],
    },
    {
      id: "sw27_p4_08_q3",
      title: "Comparing three angles",
      marks: 4,
      los: ["P4.GEO.1.1", "P4.GEO.1.2"],
      text: "Mei measures ∠DEF with a protractor. Arm ED passes through 0 on the outer scale. Arm EF passes through 116 on the inner scale and 64 on the outer scale.\n(a) What is the size of ∠DEF?\n∠XYZ is 18° smaller than ∠DEF. ∠PQR is 35° bigger than ∠XYZ.\n(b) Find ∠PQR.\n(c) Is ∠PQR smaller or bigger than a right angle? By how many degrees?",
      expected: "(a) 64° (b) 81° (c) Smaller, by 9°",
      working: [
        "(a) ED is on 0 of the outer scale, so read the outer scale: ∠DEF = 64°.",
        "(b) ∠XYZ = 64° − 18° = 46°",
        "∠PQR = 46° + 35° = 81°",
        "(c) A right angle is 90°. 81° is less than 90°, so ∠PQR is smaller than a right angle.",
        "90° − 81° = 9°",
      ],
    },
    {
      id: "sw27_p4_08_q4",
      title: "Three angles in a right angle",
      marks: 5,
      los: ["P4.GEO.1.1", "P4.GEO.1.2", "P4.GEO.1.3"],
      text: "∠ABC is a right angle. Two lines, BD and BE, are drawn from B inside the angle. Going from arm BA towards arm BC, the lines come in the order BD, then BE. This splits ∠ABC into three angles: ∠ABD, ∠DBE and ∠EBC.\n∠DBE = 30° and ∠ABD is 2 times as big as ∠EBC.\n(a) Find ∠EBC.\n(b) Find ∠ABD.\n(c) Ali draws ∠DBC with a protractor. He lines up BC with 0 on the inner scale. At which number on the inner scale should he mark D? Which number on the outer scale is at the same mark?",
      expected: "(a) 20° (b) 40° (c) 50 on the inner scale; 130 on the outer scale",
      working: [
        "∠ABD + ∠DBE + ∠EBC = 90° (the three parts make up the right angle).",
        "So ∠ABD + ∠EBC = 90° − 30° = 60°.",
        "∠EBC is 1 unit and ∠ABD is 2 units, so 3 units = 60°.",
        "(a) 1 unit = 60° ÷ 3 = 20°, so ∠EBC = 20°.",
        "(b) ∠ABD = 2 × 20° = 40°",
        "(c) ∠DBC = ∠DBE + ∠EBC = 30° + 20° = 50°, so Ali marks D at 50 on the inner scale.",
        "The two numbers at one mark add up to 180: 180 − 50 = 130 on the outer scale.",
      ],
    },
  ],
};
