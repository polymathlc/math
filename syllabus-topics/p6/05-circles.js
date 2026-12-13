// =====================================================================
// P6 · Topic 5 · CIRCLES  (Term 2, Weeks 2–5)
//
// MOE 2021 Primary Mathematics syllabus, P6 Measurement — Area and
// circumference of circle:
//   P6.AV.1.1  area and circumference of circle
//              (π = 3.14 or 22/7, as stated in each question; the question
//               may give the radius or the diameter)
//   P6.AV.1.2  finding the area and perimeter of semicircle and quarter
//              circle (the perimeter includes the straight edges)
//   P6.AV.1.3  finding the area and perimeter of composite figures made
//              up of square, rectangle, triangle, semicircle and quarter
//              circle
//
// This module is the worksheet content for the topic: the notes page, the
// 20-item quick drill (seeded, so a sheet and its answer page always match)
// and the four built-in problem sums. The interactive concept app that the
// notes page links to is concept-apps/p6/05-circles.html.
//
// EVERY question states which value of π to use. No diagram is printed
// with the built-in sums, so every figure is fully described in words.
//
// Notation: plain text, a fraction is "22/7", a new line is "\n", areas
// are written with the real character: cm², m².
// =====================================================================

import { swRng, swPick, swDec } from "../../syllabus-kit.js";

// ---------------------------------------------------------------------
// The two values of π a PSLE question may ask for.
//
// Every answer is worked out with whole-number arithmetic (3.14 is
// 314 hundredths, 22/7 is "times 22, divided by 7"), so no answer ever
// carries floating-point noise.
// ---------------------------------------------------------------------
const PI_DECIMAL = { text: "3.14", numerator: 314, denominator: 100 };
const PI_FRACTION = { text: "22/7", numerator: 22, denominator: 7 };

// π × amount, exact to four decimal places.
function timesPi(pi, amount) {
  return Math.round(amount * pi.numerator * 10000 / pi.denominator) / 10000;
}

// A length or an area as text with its unit: "44 cm", "78.5 cm²", "1386 cm²".
function withUnit(value, unit) {
  return `${swDec(value)} ${unit}`;
}

// "Take π = 22/7. " — the sentence that opens every calculation item.
function takePi(pi) {
  return `Take π = ${pi.text}. `;
}

// ---------------------------------------------------------------------
// Number banks for the drill. With π = 22/7 the radius or diameter is a
// multiple of 7 so the 7 cancels; with π = 3.14 the numbers are chosen so
// the multiplication is quick.
// ---------------------------------------------------------------------
const RADII_FOR_FRACTION = [7, 14, 21, 28];
const DIAMETERS_FOR_FRACTION = [7, 14, 21, 28, 35, 42];
const EVEN_DIAMETERS_FOR_FRACTION = [14, 28, 42, 56];
const DIAMETERS_FOR_DECIMAL = [10, 20, 30, 50, 100, 200];
const RADII_FOR_DECIMAL_CIRCUMFERENCE = [5, 10, 15, 25, 50];
const RADII_FOR_DECIMAL_AREA = [2, 3, 4, 5, 10, 20];
const EVEN_DIAMETERS_FOR_DECIMAL_AREA = [4, 6, 8, 10, 20, 40];

// Round things of a sensible size for each unit.
const SMALL_ROUND_THINGS = ["a circular plate", "a round clock face", "a circular tray", "a round mirror"];   // radius up to 15 cm
const LARGE_ROUND_THINGS = ["a round table top", "a circular rug", "a round window", "a circular mat"];       // radius 25 cm or more
const ROUND_PLACES = ["a circular pond", "a circular flower bed", "a round stage", "a circular playground"]; // measured in metres

// ---------------------------------------------------------------------
// The drill: 20 quick items, easy → harder, every objective covered.
//   1–2    radius and diameter
//   3–6    circumference (diameter or radius given, both values of π)
//   7–10   area of a circle (radius or diameter given, both values of π)
//   11–12  area of a semicircle and of a quarter circle
//   13–16  curved edge and perimeter of a semicircle and a quarter circle
//   17     working backwards from the circumference
//   18–20  composite figures: subtract a part, add a part, perimeter
// ---------------------------------------------------------------------
function makeCirclesDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const add = (question, answer, working) => items.push({ q: question, a: String(answer), w: working });

  // ---- 1. Radius → diameter ------------------------------------------
  {
    const radius = swPick(rng, [6, 8, 9, 12, 13, 15, 17, 24]);
    add(`The radius of a circle is ${radius} cm. What is its diameter?`, withUnit(radius * 2, "cm"),
      `Diameter = 2 × radius = 2 × ${radius} = ${withUnit(radius * 2, "cm")}`);
  }

  // ---- 2. Diameter → radius ------------------------------------------
  {
    const diameter = swPick(rng, [14, 18, 22, 26, 30, 36, 50, 9, 15]);
    add(`The diameter of a circle is ${diameter} cm. What is its radius?`, withUnit(diameter / 2, "cm"),
      `Radius = diameter ÷ 2 = ${diameter} ÷ 2 = ${withUnit(diameter / 2, "cm")}`);
  }

  // ---- 3. Circumference from the diameter, π = 22/7 ------------------
  {
    const diameter = swPick(rng, DIAMETERS_FOR_FRACTION);
    add(`${takePi(PI_FRACTION)}Find the circumference of a circle of diameter ${diameter} cm.`,
      withUnit(timesPi(PI_FRACTION, diameter), "cm"),
      `C = π × d = 22/7 × ${diameter} = ${withUnit(timesPi(PI_FRACTION, diameter), "cm")}`);
  }

  // ---- 4. Circumference from the diameter, π = 3.14 ------------------
  {
    const diameter = swPick(rng, DIAMETERS_FOR_DECIMAL);
    add(`${takePi(PI_DECIMAL)}Find the circumference of a circle of diameter ${diameter} cm.`,
      withUnit(timesPi(PI_DECIMAL, diameter), "cm"),
      `C = π × d = 3.14 × ${diameter} = ${withUnit(timesPi(PI_DECIMAL, diameter), "cm")}`);
  }

  // ---- 5. Circumference from the radius, π = 22/7 --------------------
  {
    const radius = swPick(rng, RADII_FOR_FRACTION);
    add(`${takePi(PI_FRACTION)}Find the circumference of a circle of radius ${radius} cm.`,
      withUnit(timesPi(PI_FRACTION, 2 * radius), "cm"),
      `C = 2 × π × r = 2 × 22/7 × ${radius} = ${withUnit(timesPi(PI_FRACTION, 2 * radius), "cm")}`);
  }

  // ---- 6. Circumference from the radius, π = 3.14 --------------------
  {
    const radius = swPick(rng, RADII_FOR_DECIMAL_CIRCUMFERENCE);
    const thing = swPick(rng, radius <= 15 ? SMALL_ROUND_THINGS : LARGE_ROUND_THINGS);
    add(`${takePi(PI_DECIMAL)}The radius of ${thing} is ${radius} cm. Find its circumference.`,
      withUnit(timesPi(PI_DECIMAL, 2 * radius), "cm"),
      `C = 2 × π × r = 2 × 3.14 × ${radius} = ${withUnit(timesPi(PI_DECIMAL, 2 * radius), "cm")}`);
  }

  // ---- 7. Area from the radius, π = 22/7 -----------------------------
  {
    const radius = swPick(rng, RADII_FOR_FRACTION);
    add(`${takePi(PI_FRACTION)}Find the area of a circle of radius ${radius} cm.`,
      withUnit(timesPi(PI_FRACTION, radius * radius), "cm²"),
      `A = π × r × r = 22/7 × ${radius} × ${radius} = ${withUnit(timesPi(PI_FRACTION, radius * radius), "cm²")}`);
  }

  // ---- 8. Area from the radius, π = 3.14 -----------------------------
  {
    const radius = swPick(rng, RADII_FOR_DECIMAL_AREA);
    add(`${takePi(PI_DECIMAL)}Find the area of a circle of radius ${radius} cm.`,
      withUnit(timesPi(PI_DECIMAL, radius * radius), "cm²"),
      `A = π × r × r = 3.14 × ${radius} × ${radius} = ${withUnit(timesPi(PI_DECIMAL, radius * radius), "cm²")}`);
  }

  // ---- 9. Area from the DIAMETER, π = 22/7 (halve it first) ----------
  {
    const diameter = swPick(rng, [14, 28, 42]);
    const radius = diameter / 2;
    add(`${takePi(PI_FRACTION)}Find the area of a circle of diameter ${diameter} cm.`,
      withUnit(timesPi(PI_FRACTION, radius * radius), "cm²"),
      `r = ${diameter} ÷ 2 = ${radius} cm; A = 22/7 × ${radius} × ${radius} = ${withUnit(timesPi(PI_FRACTION, radius * radius), "cm²")}`);
  }

  // ---- 10. Area from the DIAMETER, π = 3.14 --------------------------
  {
    const diameter = swPick(rng, EVEN_DIAMETERS_FOR_DECIMAL_AREA);
    const radius = diameter / 2;
    const place = swPick(rng, ROUND_PLACES);
    add(`${takePi(PI_DECIMAL)}The diameter of ${place} is ${diameter} m. Find its area.`,
      withUnit(timesPi(PI_DECIMAL, radius * radius), "m²"),
      `r = ${diameter} ÷ 2 = ${radius} m; A = 3.14 × ${radius} × ${radius} = ${withUnit(timesPi(PI_DECIMAL, radius * radius), "m²")}`);
  }

  // ---- 11. Area of a semicircle, π = 22/7 ----------------------------
  {
    const radius = swPick(rng, RADII_FOR_FRACTION);
    add(`${takePi(PI_FRACTION)}Find the area of a semicircle of radius ${radius} cm.`,
      withUnit(timesPi(PI_FRACTION, radius * radius) / 2, "cm²"),
      `Area = 1/2 × 22/7 × ${radius} × ${radius} = ${withUnit(timesPi(PI_FRACTION, radius * radius) / 2, "cm²")}`);
  }

  // ---- 12. Area of a quarter circle (either value of π) ---------------
  {
    const useFraction = rng() < 0.5;
    const pi = useFraction ? PI_FRACTION : PI_DECIMAL;
    const radius = swPick(rng, useFraction ? [14, 28] : [2, 4, 6, 10, 20]);
    add(`${takePi(pi)}Find the area of a quarter circle of radius ${radius} cm.`,
      withUnit(timesPi(pi, radius * radius) / 4, "cm²"),
      `Area = 1/4 × ${pi.text} × ${radius} × ${radius} = ${withUnit(timesPi(pi, radius * radius) / 4, "cm²")}`);
  }

  // ---- 13. Curved edge of a semicircle, π = 22/7 ---------------------
  {
    const diameter = swPick(rng, EVEN_DIAMETERS_FOR_FRACTION);
    add(`${takePi(PI_FRACTION)}A semicircle has a diameter of ${diameter} cm. Find the length of its curved edge only.`,
      withUnit(timesPi(PI_FRACTION, diameter) / 2, "cm"),
      `Curved edge = 1/2 × 22/7 × ${diameter} = ${withUnit(timesPi(PI_FRACTION, diameter) / 2, "cm")}`);
  }

  // ---- 14. Perimeter of a semicircle (curved edge + diameter) ---------
  {
    const useFraction = rng() < 0.5;
    const pi = useFraction ? PI_FRACTION : PI_DECIMAL;
    const diameter = swPick(rng, useFraction ? [14, 28, 42] : [10, 20, 40]);
    add(`${takePi(pi)}Find the perimeter of a semicircle of diameter ${diameter} cm.`,
      withUnit(timesPi(pi, diameter) / 2 + diameter, "cm"),
      `Curved edge = 1/2 × ${pi.text} × ${diameter} = ${swDec(timesPi(pi, diameter) / 2)}; ${swDec(timesPi(pi, diameter) / 2)} + ${diameter} = ${withUnit(timesPi(pi, diameter) / 2 + diameter, "cm")}`);
  }

  // ---- 15. Curved edge of a quarter circle, π = 22/7 -----------------
  {
    const radius = swPick(rng, RADII_FOR_FRACTION);
    add(`${takePi(PI_FRACTION)}A quarter circle has a radius of ${radius} cm. Find the length of its curved edge only.`,
      withUnit(timesPi(PI_FRACTION, 2 * radius) / 4, "cm"),
      `Curved edge = 1/4 × 2 × 22/7 × ${radius} = ${withUnit(timesPi(PI_FRACTION, 2 * radius) / 4, "cm")}`);
  }

  // ---- 16. Perimeter of a quarter circle (curved edge + 2 radii) ------
  {
    const useFraction = rng() < 0.5;
    const pi = useFraction ? PI_FRACTION : PI_DECIMAL;
    const radius = swPick(rng, useFraction ? RADII_FOR_FRACTION : [10, 20, 50]);
    add(`${takePi(pi)}Find the perimeter of a quarter circle of radius ${radius} cm.`,
      withUnit(timesPi(pi, 2 * radius) / 4 + 2 * radius, "cm"),
      `Curved edge = 1/4 × 2 × ${pi.text} × ${radius} = ${swDec(timesPi(pi, 2 * radius) / 4)}; ${swDec(timesPi(pi, 2 * radius) / 4)} + ${radius} + ${radius} = ${withUnit(timesPi(pi, 2 * radius) / 4 + 2 * radius, "cm")}`);
  }

  // ---- 17. Working backwards: circumference → radius ------------------
  {
    const useFraction = rng() < 0.5;
    const pi = useFraction ? PI_FRACTION : PI_DECIMAL;
    const radius = swPick(rng, useFraction ? RADII_FOR_FRACTION : [5, 10, 15, 50]);
    const circumference = timesPi(pi, 2 * radius);
    add(`${takePi(pi)}The circumference of a circle is ${swDec(circumference)} cm. Find its radius.`,
      withUnit(radius, "cm"),
      `d = C ÷ π = ${swDec(circumference)} ÷ ${pi.text} = ${2 * radius} cm; r = ${2 * radius} ÷ 2 = ${withUnit(radius, "cm")}`);
  }

  // ---- 18. Composite: square with a quarter circle cut out ------------
  {
    const useFraction = rng() < 0.5;
    const pi = useFraction ? PI_FRACTION : PI_DECIMAL;
    const side = swPick(rng, useFraction ? [14, 28] : [10, 20]);
    const quarterCircle = timesPi(pi, side * side) / 4;
    add(`${takePi(pi)}A quarter circle of radius ${side} cm is cut out of a square of side ${side} cm. Find the area of the part of the square that is left.`,
      withUnit(side * side - quarterCircle, "cm²"),
      `Square − quarter circle = ${side} × ${side} − 1/4 × ${pi.text} × ${side} × ${side} = ${side * side} − ${swDec(quarterCircle)} = ${withUnit(side * side - quarterCircle, "cm²")}`);
  }

  // ---- 19. Composite: rectangle and a semicircle, area ----------------
  // ---- 20. The same kind of figure, perimeter -------------------------
  // The semicircle's diameter is one of the shorter sides of the rectangle,
  // so the figure has two long straight sides, one short straight side and
  // one curved edge. The joined side is inside the figure.
  {
    const diameterForArea = swPick(rng, [14, 28]);
    const lengthForArea = swPick(rng, [30, 35, 40, 45]);
    const radiusForArea = diameterForArea / 2;
    const semicircleArea = timesPi(PI_FRACTION, radiusForArea * radiusForArea) / 2;
    add(`${takePi(PI_FRACTION)}A figure is made of a rectangle ${lengthForArea} cm by ${diameterForArea} cm and a semicircle of diameter ${diameterForArea} cm joined to one of the ${diameterForArea} cm sides. Find the area of the figure.`,
      withUnit(lengthForArea * diameterForArea + semicircleArea, "cm²"),
      `Rectangle + semicircle = ${lengthForArea} × ${diameterForArea} + 1/2 × 22/7 × ${radiusForArea} × ${radiusForArea} = ${lengthForArea * diameterForArea} + ${swDec(semicircleArea)} = ${withUnit(lengthForArea * diameterForArea + semicircleArea, "cm²")}`);

    const diameterForPerimeter = swPick(rng, [14, 28].filter(value => value !== diameterForArea));
    const lengthForPerimeter = swPick(rng, [32, 36, 48, 50]);
    const curvedEdge = timesPi(PI_FRACTION, diameterForPerimeter) / 2;
    add(`${takePi(PI_FRACTION)}A figure is made of a rectangle ${lengthForPerimeter} cm by ${diameterForPerimeter} cm and a semicircle of diameter ${diameterForPerimeter} cm joined to one of the ${diameterForPerimeter} cm sides. Find the perimeter of the figure.`,
      withUnit(lengthForPerimeter * 2 + diameterForPerimeter + curvedEdge, "cm"),
      `Curved edge = 1/2 × 22/7 × ${diameterForPerimeter} = ${swDec(curvedEdge)}; ${lengthForPerimeter} + ${lengthForPerimeter} + ${diameterForPerimeter} + ${swDec(curvedEdge)} = ${withUnit(lengthForPerimeter * 2 + diameterForPerimeter + curvedEdge, "cm")}`);
  }

  return items;
}

// ---------------------------------------------------------------------
// The topic
// ---------------------------------------------------------------------
export default {
  id: "p6-05-circles",
  appTitle: "Circles",

  notes: {
    big: "Every point on a circle is the same distance, the radius, from its centre. The distance round a circle is π × diameter and the space inside it is π × radius × radius, where π is about 3.14 or 22/7.",

    learn: [
      "I can name the centre, radius, diameter and circumference of a circle, and use diameter = 2 × radius.",
      "I can find the circumference and the area of a circle using the value of π given in the question.",
      "I can find the area and the perimeter of a semicircle and of a quarter circle, counting the straight edges too.",
      "I can find the area and the perimeter of a composite figure made of squares, rectangles, triangles, semicircles and quarter circles.",
    ],

    keyIdeas: [
      {
        title: "Radius or diameter? Check first",
        text: "Diameter = 2 × radius, and radius = diameter ÷ 2.\nUse the value of π the question gives: 3.14, or 22/7 (handy when the radius or diameter is a multiple of 7).",
      },
      {
        title: "Circumference = π × diameter",
        text: "This is the same as 2 × π × radius.\nDiameter 10 cm, π = 3.14: circumference = 3.14 × 10 = 31.4 cm.",
      },
      {
        title: "Area = π × radius × radius",
        text: "Given the diameter? Halve it first.\nRadius 7 cm, π = 22/7: area = 22/7 × 7 × 7 = 154 cm².",
      },
      {
        title: "Semicircle and quarter circle",
        text: "Area: 1/2 or 1/4 of the circle's area.\nPerimeter = curved edge + straight edges.\nSemicircle: 1/2 × π × diameter + diameter. Quarter circle: 1/4 × 2 × π × radius + radius + radius.",
      },
      {
        title: "Composite figures",
        text: "Area: split the figure into shapes you know, then add the parts or subtract the cut-out.\nPerimeter: go round the outside only. A line inside the figure is not counted.",
      },
    ],

    example: {
      question: "A square has sides of 14 cm. A quarter circle of radius 14 cm is drawn inside the square with its centre at one corner of the square. The part of the square outside the quarter circle is shaded. Take π = 22/7. Find (a) the area and (b) the perimeter of the shaded part.",
      steps: [
        "(a) Area of square = 14 × 14 = 196 cm²",
        "Area of quarter circle = 1/4 × 22/7 × 14 × 14 = 154 cm²",
        "Shaded area = 196 − 154 = 42 cm²",
        "(b) The shaded part has one curved edge and two straight edges of 14 cm.",
        "Curved edge = 1/4 × 2 × 22/7 × 14 = 22 cm",
        "Perimeter = 22 + 14 + 14 = 50 cm",
      ],
      answer: "(a) 42 cm² (b) 50 cm",
    },

    vocab: [
      { term: "radius", meaning: "A straight line from the centre of a circle to any point on the circle. Every radius of a circle has the same length." },
      { term: "diameter", meaning: "A straight line through the centre that joins two points on the circle. It is twice the radius." },
      { term: "circumference", meaning: "The distance all the way round a circle: its perimeter." },
      { term: "π (pi)", meaning: "Circumference ÷ diameter. It is the same for every circle: about 3.14 or 22/7." },
      { term: "semicircle", meaning: "Half of a circle. It has one curved edge and one straight edge, the diameter." },
      { term: "quarter circle", meaning: "A quarter of a circle. It has one curved edge and two straight edges, each a radius." },
    ],

    watchOut: [
      "Using the diameter in the area formula. Area = π × radius × radius, so halve the diameter first.",
      "Forgetting the straight edges. The perimeter of a semicircle is the curved edge PLUS the diameter; a quarter circle has TWO straight edges.",
      "Mixing up the two formulas or the units. Circumference is a length (cm, m); area is in square units (cm², m²).",
    ],
  },

  drill: {
    title: "Quick drill: circumference, area and perimeter",
    instructions: "Use the value of π given in each question. Write the unit with every answer: cm or m for a length, cm² or m² for an area.",
    make: makeCirclesDrill,
  },

  problemSums: [
    {
      id: "sw27_p6_05_q1",
      title: "A round table top",
      marks: 2,
      los: ["P6.AV.1.1"],
      text: "A circular table top has a radius of 35 cm. Take π = 22/7.\n(a) Find the circumference of the table top.\n(b) Find the area of the table top.",
      expected: "(a) 220 cm (b) 3850 cm²",
      working: [
        "(a) Circumference = 2 × π × radius",
        "= 2 × 22/7 × 35 = 220 cm",
        "(b) Area = π × radius × radius",
        "= 22/7 × 35 × 35 = 3850 cm²",
      ],
    },
    {
      id: "sw27_p6_05_q2",
      title: "Fencing a semicircular flower bed",
      marks: 3,
      los: ["P6.AV.1.1", "P6.AV.1.2"],
      text: "A flower bed is in the shape of a semicircle of diameter 28 m. Take π = 22/7.\n(a) Find the area of the flower bed.\n(b) A fence is built all the way round the flower bed. The fence costs $15 for each metre. Find the total cost of the fence.",
      expected: "(a) 308 m² (b) $1080",
      working: [
        "(a) Radius = 28 ÷ 2 = 14 m",
        "Area of semicircle = 1/2 × 22/7 × 14 × 14 = 308 m²",
        "(b) The fence goes along the curved edge AND the straight edge.",
        "Curved edge = 1/2 × 22/7 × 28 = 44 m",
        "Perimeter = 44 + 28 = 72 m",
        "Cost of fence = 72 × $15 = $1080",
      ],
    },
    {
      id: "sw27_p6_05_q3",
      title: "A window with a rounded top",
      marks: 4,
      los: ["P6.AV.1.2", "P6.AV.1.3"],
      text: "A window is made up of a rectangle and a semicircle. The rectangle is 80 cm wide and 120 cm tall. The semicircle sits on top of the rectangle, and its diameter is the 80 cm top side of the rectangle. Take π = 3.14.\n(a) Find the area of the window.\n(b) Find the perimeter of the window.",
      expected: "(a) 12 112 cm² (b) 445.6 cm",
      working: [
        "(a) Area of rectangle = 80 × 120 = 9600 cm²",
        "Radius of semicircle = 80 ÷ 2 = 40 cm",
        "Area of semicircle = 1/2 × 3.14 × 40 × 40 = 2512 cm²",
        "Area of window = 9600 + 2512 = 12 112 cm²",
        "(b) The top side of the rectangle is inside the window, so it is not part of the perimeter.",
        "Curved edge = 1/2 × 3.14 × 80 = 125.6 cm",
        "Perimeter = 125.6 + 120 + 80 + 120 = 445.6 cm",
      ],
    },
    {
      id: "sw27_p6_05_q4",
      title: "The leaf in the square",
      marks: 5,
      los: ["P6.AV.1.2", "P6.AV.1.3"],
      text: "ABCD is a square of side 14 cm. A quarter circle with centre A and radius 14 cm is drawn inside the square from B to D. A second quarter circle with centre C and radius 14 cm is also drawn inside the square from B to D. The part of the square that lies inside both quarter circles looks like a leaf, and it is shaded. Take π = 22/7.\n(a) Find the area of the shaded leaf.\n(b) Find the perimeter of the shaded leaf.\n(c) What fraction of the square is not shaded? Give your answer in its simplest form.",
      expected: "(a) 112 cm² (b) 44 cm (c) 3/7",
      working: [
        "(a) Draw the line BD. It cuts the leaf into two equal halves.",
        "Area of one quarter circle = 1/4 × 22/7 × 14 × 14 = 154 cm²",
        "Area of triangle ABD = 1/2 × 14 × 14 = 98 cm²",
        "Half of the leaf = quarter circle − triangle = 154 − 98 = 56 cm²",
        "Area of the leaf = 2 × 56 = 112 cm²",
        "(b) The leaf has two curved edges and no straight edge.",
        "One curved edge = 1/4 × 2 × 22/7 × 14 = 22 cm",
        "Perimeter of the leaf = 2 × 22 = 44 cm",
        "(c) Area of square = 14 × 14 = 196 cm²",
        "Area not shaded = 196 − 112 = 84 cm²",
        "Fraction not shaded = 84/196 = 3/7",
      ],
    },
  ],
};
