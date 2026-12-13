// =====================================================================
// P4 · Topic 8 · Angles  (Term 2, Weeks 6–7)
//
// MOE Primary Mathematics Syllabus (2021) objectives:
//   P4.GEO.1.1  using notation such as ∠ABC and ∠a to name angles
//   P4.GEO.1.2  measuring angles in degrees
//   P4.GEO.1.3  drawing an angle of given size
//   P4.GEO.1.4  relating quarter, half and complete turns to angles in degrees
//   P4.GEO.1.5  8-point compass
//
// No diagram is printed with any of this content, so every protractor
// reading is described in words ("the other arm passes through the marks
// 48 and 132") and every item can be answered without a picture.
//
// Compass directions are measured CLOCKWISE from north in steps of 45°:
//   N 0°, NE 45°, E 90°, SE 135°, S 180°, SW 225°, W 270°, NW 315°.
// =====================================================================

import { swRng, swInt, swPick, swShuffle } from "../../syllabus-kit.js";

// The eight compass directions in clockwise order, 45° apart.
const COMPASS_DIRECTIONS = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];

// "48°"
function degrees(value) {
  return `${value}°`;
}

// Index (0–7) of a compass direction after turning `turnDegrees` (a multiple of 45)
// clockwise (positive) or anticlockwise (negative).
function directionAfterTurn(startIndex, turnDegrees) {
  const steps = turnDegrees / 45;
  return (((startIndex + steps) % 8) + 8) % 8;
}

// The clockwise turn, in degrees, from one direction to another (0–315).
function clockwiseTurn(fromIndex, toIndex) {
  return (((toIndex - fromIndex) % 8) + 8) % 8 * 45;
}

// The smaller angle between two compass directions (0–180).
function smallerAngleBetween(fromIndex, toIndex) {
  const clockwise = clockwiseTurn(fromIndex, toIndex);
  return Math.min(clockwise, 360 - clockwise);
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

// Three different capital letters for naming an angle or a triangle.
const LETTER_SETS = [
  ["A", "B", "C"], ["P", "Q", "R"], ["X", "Y", "Z"], ["D", "E", "F"],
  ["L", "M", "N"], ["J", "K", "L"], ["S", "T", "U"], ["G", "H", "K"],
];

function makeDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const add = (q, a) => items.push({ q, a });
  const letterSets = swShuffle(rng, LETTER_SETS);

  // ---------- 1. Recall: a turn in degrees ----------
  const turnFacts = swShuffle(rng, [
    ["a quarter turn", 90],
    ["a half turn", 180],
    ["a three-quarter turn", 270],
    ["a complete turn", 360],
  ]);
  add(`How many degrees are there in ${turnFacts[0][0]}?`, degrees(turnFacts[0][1]));

  // ---------- 2. Naming: which letter is the vertex? ----------
  const [nameA, nameB, nameC] = letterSets[0];
  add(`In ∠${nameA}${nameB}${nameC}, which letter names the vertex?`, nameB);

  // ---------- 3. Naming: another name for the same angle ----------
  const [otherA, otherB, otherC] = letterSets[1];
  add(`Write another three-letter name for ∠${otherA}${otherB}${otherC}.`, `∠${otherC}${otherB}${otherA}`);

  // ---------- 4. Naming: the angle at one vertex of a triangle ----------
  const [triangleP, triangleQ, triangleR] = letterSets[2];
  const triangleVertex = swPick(rng, [0, 1, 2]);
  const triangleLetters = [triangleP, triangleQ, triangleR];
  const vertexLetter = triangleLetters[triangleVertex];
  const sideLetters = triangleLetters.filter((letter, index) => index !== triangleVertex);
  add(
    `Use three letters to name the angle at vertex ${vertexLetter} in triangle ${triangleP}${triangleQ}${triangleR}.`,
    `∠${sideLetters[0]}${vertexLetter}${sideLetters[1]} (or ∠${sideLetters[1]}${vertexLetter}${sideLetters[0]})`
  );

  // ---------- 5. A second turn fact in degrees ----------
  add(`How many degrees are there in ${turnFacts[1][0]}?`, degrees(turnFacts[1][1]));

  // ---------- 6. Right angles in a turn ----------
  const rightAngleTurn = swPick(rng, [["a half turn", 2], ["a three-quarter turn", 3], ["a complete turn", 4]]);
  add(`How many right angles make ${rightAngleTurn[0]}?`, String(rightAngleTurn[1]));

  // ---------- 7. Degrees back to a fraction of a turn ----------
  const turnFraction = swPick(rng, [[90, "1/4 (a quarter turn)"], [180, "1/2 (a half turn)"], [270, "3/4 (a three-quarter turn)"]]);
  add(`A turn of ${degrees(turnFraction[0])} is what fraction of a complete turn?`, turnFraction[1]);

  // ---------- 8. The minute hand of a clock turning clockwise ----------
  const clockStart = swInt(rng, 1, 12);
  const clockQuarters = swPick(rng, [1, 2, 3]);
  const clockEnd = ((clockStart - 1 + clockQuarters * 3) % 12) + 1;
  add(
    `The minute hand of a clock turns clockwise from ${clockStart} to ${clockEnd}. How many degrees does it turn?`,
    degrees(clockQuarters * 90)
  );

  // ---------- 9. Protractor: base arm on 0 of the inner scale ----------
  const innerReading = fiveAvoiding(rng, 15, 165, [90]);
  add(
    `A protractor is placed on an angle. One arm passes through 0 on the inner scale. The other arm passes through ${innerReading} on the inner scale and ${180 - innerReading} on the outer scale. What is the size of the angle?`,
    degrees(innerReading)
  );

  // ---------- 10. Protractor: base arm on 0 of the outer scale ----------
  const outerReading = fiveAvoiding(rng, 15, 165, [90, innerReading, 180 - innerReading]);
  add(
    `One arm of an angle passes through 0 on the outer scale of a protractor. The other arm passes through ${180 - outerReading} on the inner scale and ${outerReading} on the outer scale. What is the size of the angle?`,
    degrees(outerReading)
  );

  // ---------- 11. Estimate first: smaller than a right angle ----------
  const smallMark = swInt(rng, 21, 74);
  add(
    `An angle is smaller than a right angle. The arm of the angle crosses the protractor at the marks ${smallMark} and ${180 - smallMark}. What is the size of the angle?`,
    degrees(smallMark)
  );

  // ---------- 12. Estimate first: bigger than a right angle ----------
  let bigMark = swInt(rng, 106, 163);
  while (bigMark === 180 - smallMark) bigMark = swInt(rng, 106, 163);
  add(
    `An angle is bigger than a right angle. The arm of the angle crosses the protractor at the marks ${180 - bigMark} and ${bigMark}. What is the size of the angle?`,
    degrees(bigMark)
  );

  // ---------- 13. Drawing: reading the wrong scale ----------
  const wrongScaleTarget = fiveAvoiding(rng, 20, 160, [90, innerReading, outerReading]);
  const drawer = swPick(rng, ["Lily", "Ravi", "Hui Min", "Aiman", "Wei Jie"]);
  add(
    `${drawer} wants to draw an angle of ${degrees(wrongScaleTarget)} but reads the wrong scale on the protractor. What size of angle does ${drawer} draw?`,
    degrees(180 - wrongScaleTarget)
  );

  // ---------- 14. Compass: turn through right angles ----------
  const rightStart = 2 * swInt(rng, 0, 3);                         // N, E, S or W
  const rightTurn = swPick(rng, [90, 180, 270]);
  const rightClockwise = rng() < 0.5;
  add(
    `Facing ${COMPASS_DIRECTIONS[rightStart]}, you turn ${degrees(rightTurn)} ${rightClockwise ? "clockwise" : "anticlockwise"}. Which direction are you facing now?`,
    COMPASS_DIRECTIONS[directionAfterTurn(rightStart, rightClockwise ? rightTurn : -rightTurn)]
  );

  // ---------- 15. Compass: the opposite direction (a half turn) ----------
  const oppositeStart = 2 * swInt(rng, 0, 3) + 1;                  // NE, SE, SW or NW
  add(`Which direction is opposite to ${COMPASS_DIRECTIONS[oppositeStart]}?`, COMPASS_DIRECTIONS[directionAfterTurn(oppositeStart, 180)]);

  // ---------- 16. Compass: turn through an odd multiple of 45° ----------
  let eighthStart = swInt(rng, 0, 7);
  if (eighthStart === rightStart) eighthStart = (eighthStart + 3) % 8;
  const eighthTurn = swPick(rng, [45, 135, 225]);
  const eighthClockwise = rng() < 0.5;
  add(
    `Facing ${COMPASS_DIRECTIONS[eighthStart]}, you turn ${degrees(eighthTurn)} ${eighthClockwise ? "clockwise" : "anticlockwise"}. Which direction are you facing now?`,
    COMPASS_DIRECTIONS[directionAfterTurn(eighthStart, eighthClockwise ? eighthTurn : -eighthTurn)]
  );

  // ---------- 17. Compass: the smaller angle between two directions ----------
  const betweenFrom = swInt(rng, 0, 7);
  const betweenGap = swPick(rng, [3, 5]);                           // 135° either way round
  const betweenTo = (betweenFrom + betweenGap) % 8;
  add(
    `What is the smaller angle between ${COMPASS_DIRECTIONS[betweenFrom]} and ${COMPASS_DIRECTIONS[betweenTo]}?`,
    degrees(smallerAngleBetween(betweenFrom, betweenTo))
  );

  // ---------- 18. Compass: the smaller turn, and which way ----------
  const shortFrom = swInt(rng, 0, 7);
  const shortGap = swPick(rng, [1, 2, 3, 5, 6, 7]);                 // never 4 (a half turn is the same either way)
  const shortTo = (shortFrom + shortGap) % 8;
  const shortClockwise = clockwiseTurn(shortFrom, shortTo);
  const shortAnswer = shortClockwise < 180
    ? `${degrees(shortClockwise)} clockwise`
    : `${degrees(360 - shortClockwise)} anticlockwise`;
  add(
    `Facing ${COMPASS_DIRECTIONS[shortFrom]}, what is the smaller turn to face ${COMPASS_DIRECTIONS[shortTo]}? Give the size and say clockwise or anticlockwise.`,
    shortAnswer
  );

  // ---------- 19. Compass: a big clockwise turn ----------
  const bigFrom = 2 * swInt(rng, 0, 3);
  const bigGap = swPick(rng, [5, 6, 7]);
  const bigTo = (bigFrom + bigGap) % 8;
  add(
    `Facing ${COMPASS_DIRECTIONS[bigFrom]}, you turn clockwise until you face ${COMPASS_DIRECTIONS[bigTo]}. How many degrees do you turn?`,
    degrees(clockwiseTurn(bigFrom, bigTo))
  );

  // ---------- 20. Two turns, one after the other ----------
  const twoStart = swInt(rng, 0, 7);
  const firstTurn = swPick(rng, [["a quarter turn", 90], ["a three-quarter turn", 270], ["a half turn", 180]]);
  const firstClockwise = rng() < 0.5;
  const secondTurn = swPick(rng, [45, 135]);
  const afterFirst = directionAfterTurn(twoStart, firstClockwise ? firstTurn[1] : -firstTurn[1]);
  const afterSecond = directionAfterTurn(afterFirst, firstClockwise ? -secondTurn : secondTurn);
  add(
    `Facing ${COMPASS_DIRECTIONS[twoStart]}, you make ${firstTurn[0]} ${firstClockwise ? "clockwise" : "anticlockwise"}, then turn ${degrees(secondTurn)} ${firstClockwise ? "anticlockwise" : "clockwise"}. Which direction are you facing now?`,
    COMPASS_DIRECTIONS[afterSecond]
  );

  return items;
}

export default {
  id: "p4-08-angles",
  appTitle: "Angles",

  notes: {
    big: "An angle is the amount of turn between two arms that meet at a vertex. We name angles with letters, measure and draw them in degrees with a protractor, and use turns and the 8-point compass to describe direction.",

    learn: [
      "I can name an angle with three letters, such as ∠ABC (the vertex B in the middle), or with one small letter, such as ∠a.",
      "I can measure an angle in degrees with a protractor, reading the scale that starts at 0 on one arm.",
      "I can draw an angle of a given size with a ruler and a protractor.",
      "I know that a quarter turn is 90°, a half turn is 180°, a three-quarter turn is 270° and a complete turn is 360°.",
      "I can use the 8-point compass to give directions and to find the angle turned between two directions.",
    ],

    keyIdeas: [
      {
        title: "Naming an angle",
        text: "∠ABC is the angle at B, between arms BA and BC. The vertex is always the MIDDLE letter, so ∠ABC and ∠CBA are the same angle.\nAn angle can also be named with one small letter written inside it, such as ∠a.",
      },
      {
        title: "Measuring with a protractor",
        text: "1. Put the centre of the protractor on the vertex.\n2. Line up the base line with one arm.\n3. Read the scale that starts at 0 on that arm, and stop where the other arm crosses it.\nEstimate first: smaller than a right angle means less than 90°.",
      },
      {
        title: "Drawing an angle of 65°",
        text: "Draw a line BC. Put the protractor's centre on B and its base line along BC. Start at 0 on BC, count round to 65 and make a dot A. Join B to A. ∠ABC = 65°.",
      },
      {
        title: "Turns and degrees",
        text: "1/4 turn = 90° (1 right angle)   1/2 turn = 180°   3/4 turn = 270°   complete turn = 360°.\nClockwise is the way the hands of a clock turn. Anticlockwise is the other way.",
      },
      {
        title: "The 8-point compass",
        text: "Clockwise from north: N, NE, E, SE, S, SW, W, NW. Two directions next to each other are 45° apart, so N to E is 90° and N to S is 180°.",
      },
    ],

    example: {
      question: "Ahmad is facing south-west.\n(a) He turns 90° clockwise. Which direction is he facing now?\n(b) From there, he turns to face east by the smaller turn. How many degrees does he turn, and is it clockwise or anticlockwise?",
      steps: [
        "(a) Clockwise from south-west: west (45°), then north-west (90°).",
        "So after turning 90° clockwise, Ahmad faces north-west.",
        "(b) Clockwise from north-west: north (45°), north-east (90°), east (135°). That is 3 steps of 45° = 135°.",
        "The other way round is 360° − 135° = 225° anticlockwise, which is bigger.",
        "So the smaller turn is 135° clockwise.",
      ],
      answer: "(a) North-west (b) 135° clockwise",
    },

    vocab: [
      { term: "Vertex", meaning: "The point where the two arms of an angle meet. In ∠ABC the vertex is B, the middle letter." },
      { term: "Degree (°)", meaning: "The unit for measuring the size of an angle. A complete turn is 360°." },
      { term: "Protractor", meaning: "A tool for measuring and drawing angles. It has two scales, an inner one and an outer one, both from 0° to 180°." },
      { term: "Right angle", meaning: "An angle of 90°, a quarter turn. It is marked with a small square." },
      { term: "Clockwise / anticlockwise", meaning: "Clockwise is the way the hands of a clock turn. Anticlockwise is the opposite way." },
      { term: "8-point compass", meaning: "N, NE, E, SE, S, SW, W and NW. Each direction is 45° from the next." },
    ],

    watchOut: [
      "Read the scale that starts at 0 on your base arm. Reading the other scale gives 180° minus the angle, so estimate first and check your answer makes sense.",
      "The size of an angle does not depend on how long its arms are. Long arms do not make a big angle.",
      "In a three-letter name the vertex must be the middle letter. ∠BAC is the angle at A, not at B.",
    ],
  },

  drill: {
    title: "Quick drill: naming, measuring, turns and the compass",
    instructions: "No protractor needed. Write each angle in degrees and each direction in words, for example north-east.",
    make(seed) {
      return makeDrill(seed);
    },
  },

  problemSums: [
    {
      id: "sw27_p4_08_q1",
      title: "The minute hand turns",
      marks: 2,
      los: ["P4.GEO.1.4"],
      text: "The minute hand of a clock is pointing at 12. It turns clockwise until it points at 9.\n(a) What fraction of a complete turn has the minute hand made?\n(b) How many degrees has it turned?",
      expected: "(a) 3/4 (b) 270°",
      working: [
        "(a) From 12 to 3 is a quarter turn, from 3 to 6 is another quarter turn and from 6 to 9 is another quarter turn.",
        "3 quarter turns = 3/4 of a complete turn",
        "(b) A quarter turn = 90°",
        "3 × 90° = 270°",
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
        "Check: the outer scale's 132° would be bigger than a right angle, but QP is only a little way round from QR.",
        "(b) The two scales always add up to 180° at the same mark, so the wrong scale gives 180° − 35° = 145°.",
        "(c) 145° − 35° = 110° too big",
      ],
    },
    {
      id: "sw27_p4_08_q3",
      title: "Turning in the field",
      marks: 4,
      los: ["P4.GEO.1.4", "P4.GEO.1.5"],
      text: "Siti stands in the middle of a field, facing north-east.\n(a) She turns 135° clockwise. Which direction is she facing now?\n(b) From there, she turns 225° anticlockwise. Which direction is she facing now?\n(c) What is the smaller angle between north-east and the direction she faces at the end?",
      expected: "(a) South (b) North-west (c) 90°",
      working: [
        "Each step round the 8-point compass is 45°.",
        "(a) 135° ÷ 45° = 3 steps clockwise from north-east: east, south-east, south. Siti faces south.",
        "(b) 225° ÷ 45° = 5 steps anticlockwise from south: south-east, east, north-east, north, north-west. Siti faces north-west.",
        "(c) From north-west to north-east clockwise: north (45°), north-east (90°).",
        "The smaller angle is 90°. (The other way round is 360° − 90° = 270°.)",
      ],
    },
    {
      id: "sw27_p4_08_q4",
      title: "The robot's commands",
      marks: 5,
      los: ["P4.GEO.1.4", "P4.GEO.1.5"],
      text: "A robot is facing north. It follows three commands in order:\nCommand 1: Turn 90° clockwise.\nCommand 2: Make a three-quarter turn anticlockwise.\nCommand 3: Turn 45° clockwise.\n(a) Which direction is the robot facing after each command?\n(b) How many degrees does the robot turn altogether?\n(c) What is the smaller turn the robot must make to face north again? Say whether it is clockwise or anticlockwise.",
      expected: "(a) East, south, south-west (b) 405° (c) 135° clockwise",
      working: [
        "(a) Command 1: 90° clockwise from north is east.",
        "Command 2: a three-quarter turn = 3 × 90° = 270°. Anticlockwise from east: north (90°), west (180°), south (270°). The robot faces south.",
        "Command 3: 45° clockwise from south is south-west.",
        "(b) 90° + 270° + 45° = 405°",
        "(c) Clockwise from south-west: west (45°), north-west (90°), north (135°).",
        "Anticlockwise from south-west to north is 360° − 135° = 225°, which is bigger.",
        "The smaller turn is 135° clockwise.",
      ],
    },
  ],
};
