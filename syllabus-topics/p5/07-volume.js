// =====================================================================
// P5 · Topic 07 · Volume of Cube and Cuboid  (Term 2, Weeks 4–7)
//
// MOE 2021 objectives covered:
//   P5.AV.2.1  building solids with unit cubes
//   P5.AV.2.2  measuring volume in cubic units, cm³ and m³
//              (no conversion between cm³ and m³)
//   P5.AV.2.3  drawing cubes and cuboids on an isometric grid
//   P5.AV.2.4  volume of a cube / cuboid = length × breadth × height
//   P5.AV.2.5  finding the volume of liquid in a rectangular tank
//   P5.AV.2.6  relationship between ℓ (or ml) and cm³
//
// Worksheet content only: notes, a seeded 20-item drill and four built-in
// problem sums. The interactive lesson is concept-apps/p5/07-volume.html.
// =====================================================================
import { swRng, swInt, swPick, swFmt, swDec } from "../../syllabus-kit.js";

// Things a pupil might measure, and the sensible unit for each.
const VOLUME_UNIT_ITEMS = [
  ["a matchbox", "cm³"],
  ["a classroom", "m³"],
  ["an eraser", "cm³"],
  ["a swimming pool", "m³"],
  ["a lunch box", "cm³"],
  ["a shipping container", "m³"],
  ["a tissue box", "cm³"],
  ["a storeroom", "m³"],
  ["a pencil case", "cm³"],
  ["a school hall", "m³"],
];

// "12 000 cm³" — a whole number of cubic centimetres, Singapore style.
function cubicCentimetres(amount) {
  return `${swFmt(amount)} cm³`;
}

// 4500 → "4.5 ℓ", 6000 → "6 ℓ"
function litres(amountInCubicCentimetres) {
  return `${swDec(amountInCubicCentimetres / 1000)} ℓ`;
}

export default {
  id: "p5-07-volume",
  appTitle: "Volume of Cube and Cuboid",

  notes: {
    big: "Volume is the amount of space a solid takes up. For a cube or a cuboid we do not need to count unit cubes one by one: we multiply length × breadth × height.",
    learn: [
      "I can build solids with unit cubes and find their volume by counting the cubes, including the hidden ones.",
      "I can measure volume in cubic units, cm³ and m³, and draw cubes and cuboids on isometric dot paper.",
      "I can find the volume of a cuboid (length × breadth × height) and of a cube (edge × edge × edge).",
      "I can find the volume of water in a rectangular tank and how much more water is needed to fill it.",
      "I can change between cm³, ml and ℓ using 1 cm³ = 1 ml and 1000 cm³ = 1 ℓ.",
    ],
    keyIdeas: [
      {
        title: "Volume is space taken up",
        text: "Fill a solid with unit cubes and count them. A solid built from 12 cubes of edge 1 cm has a volume of 12 cm³. Cubes hidden underneath or behind still count.",
      },
      {
        title: "Cuboid and cube",
        text: "Volume of cuboid = length × breadth × height\nVolume of cube = edge × edge × edge\nLength × breadth gives the cubes in one layer. The height gives the number of layers.",
      },
      {
        title: "Units and dot paper",
        text: "Use cm³ for small solids and m³ for big spaces such as rooms. On isometric dot paper, the line joining two neighbouring dots is 1 unit long.",
      },
      {
        title: "Water in a rectangular tank",
        text: "The water is a cuboid too.\nVolume of water = length × breadth × height of water\nCapacity = volume of the tank when it is full to the brim.",
      },
      {
        title: "Litres and cm³",
        text: "1 cm³ = 1 ml\n1000 cm³ = 1000 ml = 1 ℓ\ncm³ to ℓ: divide by 1000. ℓ to cm³: multiply by 1000.",
      },
    ],
    example: {
      question: "A rectangular tank is 50 cm long, 30 cm wide and 40 cm high. It is 2/5 filled with water. How many more litres of water are needed to fill the tank to the brim?",
      steps: [
        "Capacity of tank = 50 × 30 × 40 = 60 000 cm³",
        "The tank is 2/5 filled, so 1 − 2/5 = 3/5 of the tank is empty.",
        "Volume of the empty part = 3/5 × 60 000 = 36 000 cm³",
        "36 000 cm³ = 36 000 ÷ 1000 = 36 ℓ",
      ],
      answer: "36 ℓ",
    },
    vocab: [
      { term: "volume", meaning: "the amount of space a solid takes up" },
      { term: "unit cube", meaning: "a cube with edges 1 unit long, used to measure volume" },
      { term: "cubic centimetre (cm³)", meaning: "the volume of a cube with edges of 1 cm" },
      { term: "cubic metre (m³)", meaning: "the volume of a cube with edges of 1 m" },
      { term: "capacity", meaning: "the greatest amount of liquid a container can hold" },
      { term: "edge", meaning: "a line where two faces of a solid meet; all 12 edges of a cube are equal" },
    ],
    watchOut: [
      "The volume of a cube is edge × edge × edge, not edge × 3. A cube of edge 5 cm has a volume of 5 × 5 × 5 = 125 cm³.",
      "For water in a tank, use the height of the water, not the height of the tank (unless the tank is full).",
      "1000 cm³ make 1 ℓ, not 100 cm³. So 2500 cm³ = 2.5 ℓ = 2 ℓ 500 ml.",
    ],
  },

  drill: {
    title: "Quick drill: volume, tanks and litres",
    instructions: "Work out each answer as quickly as you can. Remember to write the unit (cubic units, cm³, m³, ml or ℓ).",
    make(seed) {
      const rng = swRng(seed);
      const items = [];
      const add = (q, a, w) => items.push({ q, a, w });

      // 1. Counting unit cubes stack by stack (P5.AV.2.1)
      {
        const first = swInt(rng, 2, 4);
        const second = swInt(rng, 1, 3);
        const third = swInt(rng, 2, 5);
        add(`A solid is made of three stacks of unit cubes. The stacks have ${first}, ${second} and ${third} cubes. What is its volume?`,
          `${first + second + third} cubic units`,
          `Add the cubes in each stack: ${first} + ${second} + ${third} = ${first + second + third} cubic units`);
      }

      // 2. Counting unit cubes layer by layer (P5.AV.2.1)
      {
        const layers = swInt(rng, 2, 4);
        const cubesInOneLayer = swInt(rng, 4, 9);
        add(`A solid has ${layers} layers. Each layer has ${cubesInOneLayer} unit cubes. What is its volume?`,
          `${layers * cubesInOneLayer} cubic units`,
          `Cubes in one layer × number of layers: ${cubesInOneLayer} × ${layers} = ${layers * cubesInOneLayer} cubic units`);
      }

      // 3. Centimetre cubes give cm³ (P5.AV.2.2)
      {
        const cubeCount = swInt(rng, 11, 39);
        add(`A solid is built from ${cubeCount} cubes of edge 1 cm. What is its volume?`, `${cubeCount} cm³`,
          `Each 1-cm cube is 1 cm³, so ${cubeCount} cubes = ${cubeCount} cm³`);
      }

      // 4. Choosing between cm³ and m³ (P5.AV.2.2)
      {
        const [thing, unit] = swPick(rng, VOLUME_UNIT_ITEMS);
        add(`Which unit is more sensible for the volume of ${thing}: cm³ or m³?`, unit,
          unit === "m³" ? `${thing[0].toUpperCase()}${thing.slice(1)} is a big space, so measure it in m³.` : `${thing[0].toUpperCase()}${thing.slice(1)} is small enough to hold, so measure it in cm³.`);
      }

      // 5. A cuboid on isometric dot paper (P5.AV.2.3)
      {
        const length = swInt(rng, 3, 5);
        const breadth = swInt(rng, 2, 3);
        const height = swInt(rng, 2, 4);
        add(`On isometric dot paper, a cuboid is drawn ${length} units long, ${breadth} units wide and ${height} units high. What is its volume?`,
          `${length * breadth * height} cubic units`,
          `Volume = length × breadth × height = ${length} × ${breadth} × ${height} = ${length * breadth * height} cubic units`);
      }

      // 6. Volume of a small cuboid (P5.AV.2.4)
      {
        const length = swInt(rng, 4, 6);
        const breadth = swInt(rng, 2, 4);
        const height = swInt(rng, 2, 3);
        add(`Find the volume of a cuboid ${length} cm long, ${breadth} cm wide and ${height} cm high.`,
          cubicCentimetres(length * breadth * height),
          `Volume = ${length} × ${breadth} × ${height} = ${cubicCentimetres(length * breadth * height)}`);
      }

      // 7. Volume of a small cube (P5.AV.2.4)
      {
        const edge = swInt(rng, 2, 5);
        add(`Find the volume of a cube of edge ${edge} cm.`, cubicCentimetres(edge * edge * edge),
          `Edge × edge × edge = ${edge} × ${edge} × ${edge} = ${cubicCentimetres(edge * edge * edge)}`);
      }

      // 8. cm³ to ml (P5.AV.2.6)
      {
        const amount = swPick(rng, [250, 320, 475, 560, 680, 725, 840, 950]);
        add(`Change ${amount} cm³ to millilitres.`, `${amount} ml`, `1 cm³ = 1 ml, so ${amount} cm³ = ${amount} ml`);
      }

      // 9. Whole litres to cm³ (P5.AV.2.6)
      {
        const wholeLitres = swInt(rng, 2, 9);
        add(`Change ${wholeLitres} ℓ to cubic centimetres.`, cubicCentimetres(wholeLitres * 1000),
          `1 ℓ = 1000 cm³, so ${wholeLitres} × 1000 = ${cubicCentimetres(wholeLitres * 1000)}`);
      }

      // 10. Thousands of cm³ to litres (P5.AV.2.6)
      {
        const wholeLitres = swInt(rng, 11, 25);
        add(`Change ${swFmt(wholeLitres * 1000)} cm³ to litres.`, `${wholeLitres} ℓ`,
          `1000 cm³ = 1 ℓ, so ${swFmt(wholeLitres * 1000)} ÷ 1000 = ${wholeLitres} ℓ`);
      }

      // 11. A cuboid measured in metres (P5.AV.2.2, P5.AV.2.4)
      {
        const length = swInt(rng, 5, 8);
        const breadth = swInt(rng, 3, 4);
        const height = swInt(rng, 2, 4);
        add(`A storeroom is ${length} m long, ${breadth} m wide and ${height} m high. Find its volume.`,
          `${length * breadth * height} m³`,
          `Volume = ${length} × ${breadth} × ${height} = ${length * breadth * height} m³`);
      }

      // 12. A cube on isometric dot paper (P5.AV.2.3, P5.AV.2.4)
      {
        const edge = swInt(rng, 2, 4);
        add(`A cube is drawn on isometric dot paper. Each edge is ${edge} units long. What is its volume?`,
          `${edge * edge * edge} cubic units`,
          `Edge × edge × edge = ${edge} × ${edge} × ${edge} = ${edge * edge * edge} cubic units`);
      }

      // 13. Volume of a larger cuboid (P5.AV.2.4)
      {
        const length = swInt(rng, 10, 15);
        const breadth = swInt(rng, 5, 8);
        const height = swInt(rng, 4, 6);
        add(`Find the volume of a cuboid measuring ${length} cm by ${breadth} cm by ${height} cm.`,
          cubicCentimetres(length * breadth * height),
          `Volume = ${length} × ${breadth} × ${height} = ${cubicCentimetres(length * breadth * height)}`);
      }

      // 14. Litres and millilitres to cm³ (P5.AV.2.6)
      {
        const wholeLitres = swInt(rng, 1, 6);
        const millilitres = swPick(rng, [50, 80, 125, 250, 400, 605, 750]);
        add(`Change ${wholeLitres} ℓ ${millilitres} ml to cubic centimetres.`, cubicCentimetres(wholeLitres * 1000 + millilitres),
          `${wholeLitres} ℓ = ${swFmt(wholeLitres * 1000)} cm³ and ${millilitres} ml = ${millilitres} cm³: ${swFmt(wholeLitres * 1000)} + ${millilitres} = ${cubicCentimetres(wholeLitres * 1000 + millilitres)}`);
      }

      // 15. cm³ to litres as a decimal (P5.AV.2.6)
      {
        const amount = swPick(rng, [1500, 2500, 750, 4200, 3600, 6500, 900, 8400]);
        add(`Change ${amount} cm³ to litres. Give your answer as a decimal.`, litres(amount),
          `1000 cm³ = 1 ℓ, so ${amount} ÷ 1000 = ${litres(amount)}`);
      }

      // 16. Volume of water from its depth (P5.AV.2.5)
      {
        const length = swPick(rng, [20, 30, 40]);
        const breadth = swPick(rng, [10, 15]);
        const depth = swInt(rng, 4, 9);
        add(`A rectangular tank is ${length} cm long and ${breadth} cm wide. The water in it is ${depth} cm deep. Find the volume of the water.`,
          cubicCentimetres(length * breadth * depth),
          `Use the depth of the water: ${length} × ${breadth} × ${depth} = ${cubicCentimetres(length * breadth * depth)}`);
      }

      // 17. Capacity of a full tank in litres (P5.AV.2.5, P5.AV.2.6)
      {
        const length = swPick(rng, [30, 40, 50]);
        const breadth = swPick(rng, [10, 20]);
        const height = swPick(rng, [10, 20, 30]);
        add(`A rectangular tank measuring ${length} cm by ${breadth} cm by ${height} cm is full of water. How many litres of water does it hold?`,
          litres(length * breadth * height),
          `${length} × ${breadth} × ${height} = ${cubicCentimetres(length * breadth * height)}; ${swFmt(length * breadth * height)} ÷ 1000 = ${litres(length * breadth * height)}`);
      }

      // 18. A fraction of a tank, in litres (P5.AV.2.5, P5.AV.2.6)
      {
        const length = swPick(rng, [40, 50, 60]);
        const breadth = swPick(rng, [20, 30]);
        const height = swPick(rng, [20, 40]);
        const [numerator, denominator] = swPick(rng, [[1, 2], [1, 4], [3, 4]]);
        const waterVolume = length * breadth * height * numerator / denominator;
        add(`A rectangular tank measuring ${length} cm by ${breadth} cm by ${height} cm is ${numerator}/${denominator} filled with water. How many litres of water are in it?`,
          litres(waterVolume),
          `${length} × ${breadth} × ${height} = ${swFmt(length * breadth * height)} cm³; ${numerator}/${denominator} of it = ${cubicCentimetres(waterVolume)} = ${litres(waterVolume)}`);
      }

      // 19. How much more to fill (P5.AV.2.5, P5.AV.2.6)
      {
        const capacityInLitres = swInt(rng, 6, 12);
        const waterVolume = swInt(rng, 3, capacityInLitres * 2 - 3) * 500;
        add(`A tank can hold ${capacityInLitres} ℓ. It contains ${swFmt(waterVolume)} cm³ of water. How many more cm³ of water are needed to fill it?`,
          cubicCentimetres(capacityInLitres * 1000 - waterVolume),
          `${capacityInLitres} ℓ = ${swFmt(capacityInLitres * 1000)} cm³; ${swFmt(capacityInLitres * 1000)} − ${swFmt(waterVolume)} = ${cubicCentimetres(capacityInLitres * 1000 - waterVolume)}`);
      }

      // 20. Cutting cubes from a block (P5.AV.2.1, P5.AV.2.4)
      {
        const edge = swPick(rng, [2, 3, 4, 5]);
        const alongLength = swInt(rng, 3, 5);
        const alongBreadth = swInt(rng, 2, 4);
        const alongHeight = swInt(rng, 1, 3);
        add(`How many cubes of edge ${edge} cm can be cut from a block ${alongLength * edge} cm long, ${alongBreadth * edge} cm wide and ${alongHeight * edge} cm high?`,
          `${alongLength * alongBreadth * alongHeight} cubes`,
          `${alongLength * edge} ÷ ${edge} = ${alongLength}, ${alongBreadth * edge} ÷ ${edge} = ${alongBreadth}, ${alongHeight * edge} ÷ ${edge} = ${alongHeight}; ${alongLength} × ${alongBreadth} × ${alongHeight} = ${alongLength * alongBreadth * alongHeight} cubes`);
      }

      // Two spare items, used when a longer drill is wanted.
      {
        const wholeLitres = swInt(rng, 1, 7);
        const millilitres = swPick(rng, [150, 275, 340, 460, 625, 890]);
        add(`Change ${wholeLitres * 1000 + millilitres} cm³ to litres and millilitres.`, `${wholeLitres} ℓ ${millilitres} ml`,
          `${wholeLitres * 1000 + millilitres} cm³ = ${wholeLitres * 1000} ml + ${millilitres} ml = ${wholeLitres} ℓ ${millilitres} ml`);
      }
      {
        const edge = swInt(rng, 6, 10);
        add(`A cube has edges of ${edge} cm. Find its volume.`, cubicCentimetres(edge * edge * edge),
          `Edge × edge × edge = ${edge} × ${edge} × ${edge} = ${cubicCentimetres(edge * edge * edge)}`);
      }

      return items;
    },
  },

  problemSums: [
    {
      id: "sw27_p5_07_q1",
      title: "Water in a fish tank",
      marks: 2,
      los: ["P5.AV.2.5", "P5.AV.2.6"],
      text: "A rectangular fish tank is 60 cm long, 25 cm wide and 40 cm high. It contains water to a height of 28 cm. Find the volume of water in the tank. Give your answer in litres.",
      expected: "42 ℓ",
      working: [
        "The water forms a cuboid 60 cm long, 25 cm wide and 28 cm high.",
        "Volume of water = 60 × 25 × 28 = 42 000 cm³",
        "1000 cm³ = 1 ℓ, so 42 000 cm³ = 42 000 ÷ 1000 = 42 ℓ",
      ],
    },
    {
      id: "sw27_p5_07_q2",
      title: "Cubes cut from a block",
      marks: 3,
      los: ["P5.AV.2.1", "P5.AV.2.4"],
      text: "A rectangular block of wood is 24 cm long, 18 cm wide and 12 cm high. It is cut into cubes of edge 6 cm with no wood left over.\n(a) How many cubes are there?\n(b) Three of the cubes are given away. Find the total volume of the cubes that are left.",
      expected: "(a) 24 cubes (b) 4536 cm³",
      working: [
        "(a) Cubes along the length = 24 ÷ 6 = 4",
        "Cubes along the breadth = 18 ÷ 6 = 3",
        "Layers of cubes = 12 ÷ 6 = 2",
        "Number of cubes = 4 × 3 × 2 = 24",
        "(b) Volume of 1 cube = 6 × 6 × 6 = 216 cm³",
        "Cubes left = 24 − 3 = 21",
        "Total volume = 21 × 216 = 4536 cm³",
      ],
    },
    {
      id: "sw27_p5_07_q3",
      title: "How much more to fill the tank",
      marks: 4,
      los: ["P5.AV.2.4", "P5.AV.2.5", "P5.AV.2.6"],
      text: "A rectangular tank is 80 cm long, 45 cm wide and 50 cm high. It is 3/4 filled with water.\n(a) Find the volume of water in the tank in cubic centimetres.\n(b) How many more litres of water are needed to fill the tank to the brim?",
      expected: "(a) 135 000 cm³ (b) 45 ℓ",
      working: [
        "Capacity of tank = 80 × 45 × 50 = 180 000 cm³",
        "(a) Volume of water = 3/4 × 180 000 = 135 000 cm³",
        "(b) Volume still needed = 180 000 − 135 000 = 45 000 cm³",
        "45 000 cm³ = 45 000 ÷ 1000 = 45 ℓ",
      ],
    },
    {
      id: "sw27_p5_07_q4",
      title: "Pouring from Tank A into Tank B",
      marks: 5,
      los: ["P5.AV.2.4", "P5.AV.2.5", "P5.AV.2.6"],
      text: "Tank A is a rectangular tank 40 cm long, 30 cm wide and 35 cm high. It is filled with water to the brim. Tank B is an empty rectangular tank 60 cm long, 35 cm wide and 50 cm high. All the water in Tank A is poured into Tank B.\n(a) Find the volume of water poured into Tank B. Give your answer in litres.\n(b) What fraction of Tank B is filled with water? Give your answer in its simplest form.\n(c) How many more litres of water are needed to fill Tank B to the brim?",
      expected: "(a) 42 ℓ (b) 2/5 (c) 63 ℓ",
      working: [
        "(a) Volume of water in Tank A = 40 × 30 × 35 = 42 000 cm³",
        "42 000 cm³ = 42 000 ÷ 1000 = 42 ℓ",
        "(b) Capacity of Tank B = 60 × 35 × 50 = 105 000 cm³ = 105 ℓ",
        "Fraction of Tank B filled = 42/105 = 2/5",
        "(c) Water still needed = 105 − 42 = 63 ℓ",
      ],
    },
  ],
};
