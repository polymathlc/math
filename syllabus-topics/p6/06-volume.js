// =====================================================================
// P6 · Topic 06 · Volume: Finding the Missing Dimension  (Term 2, Weeks 5–8)
//
// MOE 2021 objectives covered:
//   P6.AV.2.1  finding one dimension of a cuboid given its volume and the
//              other dimensions
//   P6.AV.2.2  finding the length of one edge of a cube given its volume
//   P6.AV.2.3  finding the height of a cuboid given its volume and base area
//   P6.AV.2.4  finding the area of a face of a cuboid given its volume and
//              one dimension
//   P6.AV.2.5  use of √ and ∛ (perfect squares and perfect cubes)
//
// Worksheet content only: notes, a seeded 20-item drill and four built-in
// problem sums. The interactive lesson is concept-apps/p6/06-volume.html.
// =====================================================================
import { swRng, swInt, swPick, swFmt, swDec } from "../../syllabus-kit.js";

// "12 000 cm³" — a whole number of cubic centimetres, Singapore style.
function cubicCentimetres(amount) {
  return `${swFmt(amount)} cm³`;
}

// "1200 cm²" — a whole number of square centimetres.
function squareCentimetres(amount) {
  return `${swFmt(amount)} cm²`;
}

// 4500 → "4.5 ℓ", 6000 → "6 ℓ"
function litres(amountInCubicCentimetres) {
  return `${swDec(amountInCubicCentimetres / 1000)} ℓ`;
}

export default {
  id: "p6-06-volume",
  appTitle: "Volume: Finding the Missing Dimension",

  notes: {
    big: "In Primary 5 you multiplied to find a volume. Now you work backwards: when you know the volume, you divide to find a missing length, breadth or height, the area of a face, or the edge of a cube.",
    learn: [
      "I can find the length, breadth or height of a cuboid when I know its volume and the other two dimensions.",
      "I can find the area of a face of a cuboid when I know its volume and one dimension.",
      "I can find the height of a cuboid, or the height of water in a tank, from its volume and base area.",
      "I can find square roots (√) of perfect squares and cube roots (∛) of perfect cubes.",
      "I can find the edge of a cube from its volume, and solve tank problems where the water level changes.",
    ],
    keyIdeas: [
      {
        title: "Work backwards with division",
        text: "Volume = length × breadth × height\nHeight = volume ÷ (length × breadth)\nLength = volume ÷ (breadth × height)\nBreadth = volume ÷ (length × height)",
      },
      {
        title: "Base area and faces",
        text: "Volume = base area × height\nHeight = volume ÷ base area\nArea of a face = volume ÷ the dimension that is not an edge of that face. For example, base area = volume ÷ height.",
      },
      {
        title: "Square root √",
        text: "7 × 7 = 49, so 49 is a perfect square and √49 = 7.\nIf a cuboid has a square base, find the base area first. Then side of square = √(base area).",
      },
      {
        title: "Cube root ∛",
        text: "4 × 4 × 4 = 64, so 64 is a perfect cube and ∛64 = 4.\nEdge of a cube = ∛(volume)\nPerfect cubes: 1, 8, 27, 64, 125, 216, 343, 512, 729, 1000",
      },
      {
        title: "Water level in a tank",
        text: "Height of water = volume of water ÷ base area\nRise in water level = volume added ÷ base area\nChange litres to cm³ first: 1 ℓ = 1000 cm³.",
      },
    ],
    example: {
      question: "A rectangular tank is 60 cm long and 40 cm wide. It contains water to a height of 15 cm. When 18 ℓ more water is poured in, the tank becomes 3/4 full. Find the height of the tank.",
      steps: [
        "Base area of tank = 60 × 40 = 2400 cm²",
        "Water added = 18 ℓ = 18 000 cm³",
        "Rise in water level = 18 000 ÷ 2400 = 7.5 cm",
        "New height of water = 15 + 7.5 = 22.5 cm",
        "3/4 of the height of the tank = 22.5 cm, so 1/4 of the height = 22.5 ÷ 3 = 7.5 cm",
        "Height of tank = 7.5 × 4 = 30 cm",
      ],
      answer: "30 cm",
    },
    vocab: [
      { term: "dimensions", meaning: "the length, breadth and height of a cuboid" },
      { term: "base area", meaning: "the area of the face a solid stands on (length × breadth)" },
      { term: "perfect square", meaning: "a number made by multiplying a whole number by itself, such as 1, 4, 9, 16 and 25" },
      { term: "square root (√)", meaning: "the number that is multiplied by itself to make a perfect square: √81 = 9" },
      { term: "perfect cube", meaning: "a number made by multiplying a whole number by itself three times, such as 1, 8, 27 and 64" },
      { term: "cube root (∛)", meaning: "the number that is multiplied by itself three times to make a perfect cube: ∛125 = 5" },
    ],
    watchOut: [
      "Divide the volume by the product of the two dimensions you know, not by their sum. For a 360 cm³ cuboid that is 9 cm long and 5 cm wide, height = 360 ÷ (9 × 5) = 8 cm.",
      "∛ does not mean ÷ 3 and √ does not mean ÷ 2. ∛27 = 3 because 3 × 3 × 3 = 27. √36 = 6 because 6 × 6 = 36.",
      "Change litres to cm³ before you divide by a base area in cm². 6 ℓ = 6000 cm³, so in a tank of base area 400 cm² the water is 6000 ÷ 400 = 15 cm high.",
    ],
  },

  drill: {
    title: "Quick drill: missing dimensions, √ and ∛",
    instructions: "Work out each answer as quickly as you can. Remember to write the unit (cm, cm² or cm³) where there is one.",
    make(seed) {
      const rng = swRng(seed);
      const items = [];
      const add = (q, a, w) => items.push({ q, a, w });

      // 1. Square root of a small perfect square (P6.AV.2.5)
      {
        const root = swInt(rng, 3, 10);
        add(`Find √${root * root}.`, `${root}`, `${root} × ${root} = ${root * root}, so √${root * root} = ${root}`);
      }

      // 2. Cube root of a small perfect cube (P6.AV.2.5)
      {
        const root = swInt(rng, 2, 5);
        add(`Find ∛${root * root * root}.`, `${root}`, `${root} × ${root} × ${root} = ${root * root * root}, so ∛${root * root * root} = ${root}`);
      }

      // 3. Missing height, small numbers (P6.AV.2.1)
      {
        const length = swInt(rng, 5, 9);
        const breadth = swInt(rng, 2, 4);
        const height = swInt(rng, 3, 8);
        add(`A cuboid has a volume of ${length * breadth * height} cm³. It is ${length} cm long and ${breadth} cm wide. Find its height.`,
          `${height} cm`,
          `Height = volume ÷ (length × breadth) = ${swFmt(length * breadth * height)} ÷ ${length * breadth} = ${height} cm`);
      }

      // 4. Missing length, small numbers (P6.AV.2.1)
      {
        const length = swInt(rng, 6, 12);
        const breadth = swInt(rng, 3, 5);
        const height = swInt(rng, 2, 4);
        add(`A cuboid has a volume of ${length * breadth * height} cm³. It is ${breadth} cm wide and ${height} cm high. Find its length.`,
          `${length} cm`,
          `Length = volume ÷ (breadth × height) = ${swFmt(length * breadth * height)} ÷ ${breadth * height} = ${length} cm`);
      }

      // 5. Missing breadth, small numbers (P6.AV.2.1)
      {
        const length = swInt(rng, 8, 12);
        const breadth = swInt(rng, 3, 7);
        const height = swInt(rng, 2, 5);
        add(`A cuboid has a volume of ${length * breadth * height} cm³. It is ${length} cm long and ${height} cm high. Find its breadth.`,
          `${breadth} cm`,
          `Breadth = volume ÷ (length × height) = ${swFmt(length * breadth * height)} ÷ ${length * height} = ${breadth} cm`);
      }

      // 6. Height from volume and base area (P6.AV.2.3)
      {
        const baseArea = swPick(rng, [20, 25, 30, 40, 50, 60]);
        const height = swInt(rng, 4, 12);
        add(`The base area of a cuboid is ${baseArea} cm². Its volume is ${baseArea * height} cm³. Find its height.`,
          `${height} cm`,
          `Height = volume ÷ base area = ${swFmt(baseArea * height)} ÷ ${baseArea} = ${height} cm`);
      }

      // 7. Base area from volume and height (P6.AV.2.4)
      {
        const baseArea = swPick(rng, [24, 35, 36, 42, 45, 48, 54, 56, 63, 72]);
        const height = swInt(rng, 5, 9);
        add(`A cuboid has a volume of ${baseArea * height} cm³ and a height of ${height} cm. Find its base area.`,
          squareCentimetres(baseArea),
          `Base area = volume ÷ height = ${swFmt(baseArea * height)} ÷ ${height} = ${squareCentimetres(baseArea)}`);
      }

      // 8. Edge of a cube from its volume (P6.AV.2.2)
      {
        const edge = swInt(rng, 3, 6);
        add(`A cube has a volume of ${edge * edge * edge} cm³. Find the length of one edge.`, `${edge} cm`,
          `${edge} × ${edge} × ${edge} = ${edge * edge * edge}, so edge = ∛${edge * edge * edge} = ${edge} cm`);
      }

      // 9. Square root of a larger perfect square (P6.AV.2.5)
      {
        const root = swInt(rng, 11, 20);
        add(`Find √${root * root}.`, `${root}`, `${root} × ${root} = ${root * root}, so √${root * root} = ${root}`);
      }

      // 10. Side of a square from its area (P6.AV.2.5)
      {
        const side = swInt(rng, 6, 12);
        add(`A square has an area of ${side * side} cm². Find the length of one side.`, `${side} cm`,
          `${side} × ${side} = ${side * side}, so side = √${side * side} = ${side} cm`);
      }

      // 11. Area of a side face from volume and length (P6.AV.2.4)
      {
        const length = swInt(rng, 8, 15);
        const faceArea = swPick(rng, [24, 28, 32, 36, 40, 45, 48]);
        add(`A cuboid has a volume of ${swFmt(length * faceArea)} cm³. It is ${length} cm long. Find the area of the face whose edges are its breadth and its height.`,
          squareCentimetres(faceArea),
          `Area of face = volume ÷ length = ${swFmt(length * faceArea)} ÷ ${length} = ${squareCentimetres(faceArea)}`);
      }

      // 12. A missing dimension with larger numbers (P6.AV.2.1)
      {
        const length = swPick(rng, [15, 16, 18, 20, 24, 25]);
        const breadth = swPick(rng, [8, 10, 12, 14]);
        const height = swInt(rng, 5, 13);
        const volume = cubicCentimetres(length * breadth * height);
        const missing = swPick(rng, ["height", "length", "breadth"]);
        if (missing === "height") {
          add(`A rectangular box has a volume of ${volume}. It is ${length} cm long and ${breadth} cm wide. Find its height.`, `${height} cm`,
            `Height = ${volume} ÷ (${length} × ${breadth}) = ${swFmt(length * breadth * height)} ÷ ${length * breadth} = ${height} cm`);
        } else if (missing === "length") {
          add(`A rectangular box has a volume of ${volume}. It is ${breadth} cm wide and ${height} cm high. Find its length.`, `${length} cm`,
            `Length = ${volume} ÷ (${breadth} × ${height}) = ${swFmt(length * breadth * height)} ÷ ${breadth * height} = ${length} cm`);
        } else {
          add(`A rectangular box has a volume of ${volume}. It is ${length} cm long and ${height} cm high. Find its breadth.`, `${breadth} cm`,
            `Breadth = ${volume} ÷ (${length} × ${height}) = ${swFmt(length * breadth * height)} ÷ ${length * height} = ${breadth} cm`);
        }
      }

      // 13. A cuboid with a square base (P6.AV.2.4, P6.AV.2.5)
      {
        const side = swInt(rng, 4, 12);
        const height = swPick(rng, [5, 10, 15, 20]);
        add(`A cuboid with a square base has a volume of ${swFmt(side * side * height)} cm³ and a height of ${height} cm. Find the length of one side of the square base.`,
          `${side} cm`,
          `Base area = ${swFmt(side * side * height)} ÷ ${height} = ${side * side} cm²; side = √${side * side} = ${side} cm`);
      }

      // 14. Height of water from litres and base area (P6.AV.2.3)
      {
        const baseArea = swPick(rng, [400, 500, 600, 800, 1000, 1200]);
        const height = swPick(rng, [5, 10, 15, 20, 25]);
        add(`A rectangular tank has a base area of ${baseArea} cm². ${litres(baseArea * height)} of water is poured into the empty tank. Find the height of the water.`,
          `${height} cm`,
          `${litres(baseArea * height)} = ${cubicCentimetres(baseArea * height)}; height = ${swFmt(baseArea * height)} ÷ ${baseArea} = ${height} cm`);
      }

      // 15. Height of water from the length and breadth of a tank (P6.AV.2.1)
      {
        const length = swPick(rng, [30, 40, 50, 60]);
        const breadth = swPick(rng, [20, 25, 30]);
        const height = swInt(rng, 6, 18);
        add(`A rectangular tank is ${length} cm long and ${breadth} cm wide. It contains ${cubicCentimetres(length * breadth * height)} of water. Find the height of the water.`,
          `${height} cm`,
          `Base area = ${length} × ${breadth} = ${length * breadth} cm²; height = ${swFmt(length * breadth * height)} ÷ ${length * breadth} = ${height} cm`);
      }

      // 16. Edge of a cubical tank from its capacity in litres (P6.AV.2.2, P6.AV.2.5)
      {
        const [capacityInLitres, edge] = swPick(rng, [[1, 10], [8, 20], [27, 30], [64, 40], [125, 50]]);
        add(`A cubical tank holds ${capacityInLitres} ℓ of water when it is full. Find the length of one edge of the tank.`,
          `${edge} cm`,
          `${capacityInLitres} ℓ = ${cubicCentimetres(capacityInLitres * 1000)}; ${edge} × ${edge} × ${edge} = ${swFmt(edge * edge * edge)}, so edge = ${edge} cm`);
      }

      // 17. Rise in water level (P6.AV.2.3)
      {
        const baseArea = swPick(rng, [600, 800, 1000, 1200, 1500]);
        const rise = swInt(rng, 2, 6);
        add(`A rectangular tank has a base area of ${baseArea} cm². ${cubicCentimetres(baseArea * rise)} more water is poured in and none overflows. By how many centimetres does the water level rise?`,
          `${rise} cm`,
          `Rise = volume added ÷ base area = ${swFmt(baseArea * rise)} ÷ ${baseArea} = ${rise} cm`);
      }

      // 18. Volume of a stone from the rise in water level (P6.AV.2.1)
      {
        const length = swPick(rng, [30, 40, 50]);
        const breadth = swPick(rng, [20, 25, 30]);
        const heightBefore = swInt(rng, 8, 15);
        const rise = swInt(rng, 2, 5);
        add(`A rectangular tank is ${length} cm long and ${breadth} cm wide. A stone is put in and sinks completely. The water level rises from ${heightBefore} cm to ${heightBefore + rise} cm. Find the volume of the stone.`,
          cubicCentimetres(length * breadth * rise),
          `Rise = ${heightBefore + rise} − ${heightBefore} = ${rise} cm; stone = ${length} × ${breadth} × ${rise} = ${cubicCentimetres(length * breadth * rise)}`);
      }

      // 19. Cube root of a larger perfect cube (P6.AV.2.5)
      {
        const root = swPick(rng, [11, 12, 13, 14, 15, 20]);
        add(`Find ∛${swFmt(root * root * root)}.`, `${root}`, `${root} × ${root} × ${root} = ${swFmt(root * root * root)}, so ∛${swFmt(root * root * root)} = ${root}`);
      }

      // 20. Height of a partly filled tank (P6.AV.2.3)
      {
        const baseArea = swPick(rng, [400, 500, 600, 800]);
        const tankHeight = swPick(rng, [20, 30, 40]);
        const [numerator, denominator] = swPick(rng, [[1, 2], [1, 4], [3, 4], [2, 5], [3, 5]]);
        const waterVolume = baseArea * tankHeight * numerator / denominator;
        add(`A rectangular tank with a base area of ${baseArea} cm² is ${numerator}/${denominator} filled with ${litres(waterVolume)} of water. Find the height of the tank.`,
          `${tankHeight} cm`,
          `Water: ${swFmt(waterVolume)} ÷ ${baseArea} = ${swDec(waterVolume / baseArea)} cm = ${numerator}/${denominator} of tank; ${swDec(waterVolume / baseArea)}${numerator === 1 ? "" : ` ÷ ${numerator}`} × ${denominator} = ${tankHeight} cm`);
      }

      // Two spare items, used when a longer drill is wanted.
      {
        const squareRoot = swInt(rng, 6, 12);
        const cubeRoot = swInt(rng, 2, 6);
        add(`Find the value of √${squareRoot * squareRoot} + ∛${cubeRoot * cubeRoot * cubeRoot}.`, `${squareRoot + cubeRoot}`,
          `√${squareRoot * squareRoot} = ${squareRoot} and ∛${cubeRoot * cubeRoot * cubeRoot} = ${cubeRoot}: ${squareRoot} + ${cubeRoot} = ${squareRoot + cubeRoot}`);
      }
      {
        const [edge, baseArea] = swPick(rng, [[10, 200], [10, 250], [20, 500], [20, 800], [20, 1000], [30, 1500], [30, 1800]]);
        add(`A cubical tank of edge ${edge} cm is full of water. All the water is poured into an empty rectangular tank with a base area of ${baseArea} cm². Find the height of the water in the rectangular tank.`,
          `${swDec(edge * edge * edge / baseArea)} cm`,
          `Water = ${edge} × ${edge} × ${edge} = ${cubicCentimetres(edge * edge * edge)}; height = ${swFmt(edge * edge * edge)} ÷ ${baseArea} = ${swDec(edge * edge * edge / baseArea)} cm`);
      }

      return items;
    },
  },

  problemSums: [
    {
      id: "sw27_p6_06_q1",
      title: "Height of water in a tank",
      marks: 2,
      los: ["P6.AV.2.1"],
      text: "A rectangular tank is 40 cm long and 30 cm wide. 18 ℓ of water is poured into the empty tank and none of it overflows. Find the height of the water in the tank.",
      expected: "15 cm",
      working: [
        "Volume of water = 18 ℓ = 18 × 1000 = 18 000 cm³",
        "Base area of tank = 40 × 30 = 1200 cm²",
        "Height of water = 18 000 ÷ 1200 = 15 cm",
      ],
    },
    {
      id: "sw27_p6_06_q2",
      title: "A container with a square base",
      marks: 3,
      los: ["P6.AV.2.4", "P6.AV.2.5"],
      text: "A rectangular container has a square base and a height of 25 cm. When it is filled to the brim, it holds 10 ℓ of water.\n(a) Find the base area of the container.\n(b) Find the length of one side of the square base.",
      expected: "(a) 400 cm² (b) 20 cm",
      working: [
        "Capacity of container = 10 ℓ = 10 × 1000 = 10 000 cm³",
        "(a) Base area = volume ÷ height = 10 000 ÷ 25 = 400 cm²",
        "(b) The base is a square, so side × side = 400 cm²",
        "20 × 20 = 400, so side of square base = √400 = 20 cm",
      ],
    },
    {
      id: "sw27_p6_06_q3",
      title: "Metal cubes in a tank",
      marks: 4,
      los: ["P6.AV.2.2", "P6.AV.2.5"],
      text: "A rectangular tank is 45 cm long, 24 cm wide and 30 cm high. It contains water to a height of 12.5 cm. When 10 identical metal cubes are placed in the tank, all the cubes are completely under water and the water level rises to 14.5 cm. No water overflows.\n(a) Find the total volume of the 10 metal cubes.\n(b) Find the length of one edge of each metal cube.",
      expected: "(a) 2160 cm³ (b) 6 cm",
      working: [
        "Rise in water level = 14.5 − 12.5 = 2 cm",
        "The cubes push up a layer of water 45 cm long, 24 cm wide and 2 cm high.",
        "(a) Total volume of 10 cubes = 45 × 24 × 2 = 2160 cm³",
        "(b) Volume of 1 cube = 2160 ÷ 10 = 216 cm³",
        "6 × 6 × 6 = 216, so edge of each cube = ∛216 = 6 cm",
      ],
    },
    {
      id: "sw27_p6_06_q4",
      title: "Pouring until the heights are the same",
      marks: 5,
      los: ["P6.AV.2.1", "P6.AV.2.3"],
      text: "Tank A is a rectangular tank 60 cm long, 40 cm wide and 45 cm high. It is 4/5 filled with water. Tank B is an empty rectangular tank 40 cm long, 30 cm wide and 45 cm high. Both tanks stand on the same level table. Water is poured from Tank A into Tank B until the height of the water in both tanks is the same.\n(a) Find the volume of water in Tank A at first.\n(b) Find the height of the water in each tank in the end.\n(c) How many litres of water were poured into Tank B?",
      expected: "(a) 86 400 cm³ (b) 24 cm (c) 28.8 ℓ",
      working: [
        "Height of water in Tank A at first = 4/5 × 45 = 36 cm",
        "(a) Volume of water at first = 60 × 40 × 36 = 86 400 cm³",
        "(b) The total volume of water does not change. In the end it stands at the same height over both bases.",
        "Base area of Tank A = 60 × 40 = 2400 cm², base area of Tank B = 40 × 30 = 1200 cm²",
        "Total base area = 2400 + 1200 = 3600 cm²",
        "Height of water in each tank = 86 400 ÷ 3600 = 24 cm",
        "(c) Volume of water in Tank B = 40 × 30 × 24 = 28 800 cm³",
        "28 800 cm³ = 28 800 ÷ 1000 = 28.8 ℓ",
      ],
    },
  ],
};
