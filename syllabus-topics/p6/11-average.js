// =====================================================================
// P6 · Topic 7 · Average  (Term 2 · Weeks 9–10) — moved from P5 in the 2021 syllabus
//
// MOE Primary Mathematics Syllabus (2021):
//   P6.DA.1.1  average as "total value ÷ number of data"
//   P6.DA.1.2  the relationship between average, total value and number of
//              data (total = average × number; finding a missing value; what
//              happens to the average when one value joins or leaves)
//
// The worksheet's QR opens concept-apps/p6/11-average.html.
// Notation: plain text, "\n" for a new line, money as "$4.50", no "_" or "^".
// =====================================================================

import { swRng, swInt, swPick, swShuffle, swFmt, swDec, swMoney } from "../../syllabus-kit.js";

// "4, 7 and 10" — a list of values the way a question reads it aloud.
function listInWords(values) {
  if (values.length === 1) return String(values[0]);
  if (values.length === 2) return `${values[0]} and ${values[1]}`;
  return values.slice(0, -1).join(", ") + " and " + values[values.length - 1];
}

function sumOf(values) {
  return values.reduce((runningTotal, value) => runningTotal + value, 0);
}

// "5th" for "A 5th number is added."
function ordinalShort(n) {
  if (n === 1) return "1st";
  if (n === 2) return "2nd";
  if (n === 3) return "3rd";
  return `${n}th`;
}

// `count` different whole numbers, each from `lowest` up, within `spread` of
// `average`, whose average is exactly `average`. The last value is whatever
// makes the total right, so we retry until it lands in range. Deterministic
// for a given rng; the fallback (average − 1, average + 1, average, …) can only
// be reached if 300 tries fail, which the ranges used below never do.
function wholeNumbersWithAverage(rng, count, average, spread, lowest = 1) {
  for (let attempt = 0; attempt < 300; attempt++) {
    const values = [];
    for (let i = 0; i < count - 1; i++) values.push(swInt(rng, Math.max(lowest, average - spread), average + spread));
    const lastValue = count * average - sumOf(values);
    if (lastValue < lowest || lastValue < average - spread || lastValue > average + spread) continue;
    values.push(lastValue);
    if (new Set(values).size !== values.length) continue;
    return swShuffle(rng, values);
  }
  const fallback = [];
  for (let i = 0; i < count; i++) {
    const step = Math.floor(i / 2) + 1;
    if (i === count - 1 && count % 2 === 1) fallback.push(average);
    else fallback.push(i % 2 === 0 ? average - step : average + step);
  }
  return fallback;
}

function makeDrillItems(seed) {
  const rng = swRng(seed);
  const items = [];
  const add = (q, a, w) => items.push({ q, a: String(a), w });
  // "(4 + 7 + 10) ÷ 3 = 21 ÷ 3 = 7": the total of the data ÷ how many there are.
  const averageWorking = (values, total, answer, show = swFmt) =>
    `(${values.map(show).join(" + ")}) ÷ ${values.length} = ${show(total)} ÷ ${values.length} = ${answer}`;

  // ---------- A. Average = total ÷ number of data (P6.DA.1.1) ----------

  // 1. Two numbers.
  {
    const average = swInt(rng, 6, 15);
    const gap = swInt(rng, 1, 5);
    add(`Find the average of ${average - gap} and ${average + gap}.`, average,
      averageWorking([average - gap, average + gap], 2 * average, average));
  }
  // 2. Three small numbers.
  {
    const average = swInt(rng, 5, 12);
    const values = wholeNumbersWithAverage(rng, 3, average, 4);
    add(`Find the average of ${listInWords(values)}.`, average, averageWorking(values, sumOf(values), average));
  }
  // 3. Three numbers, one of them 0 (the zero still counts as a number).
  {
    const average = swInt(rng, 4, 9);
    let first = swInt(rng, average + 1, 2 * average - 1);
    if (2 * first === 3 * average) first += 1;          // keep the two non-zero numbers different
    const second = 3 * average - first;
    const values = swShuffle(rng, [0, first, second]);
    add(`Find the average of ${listInWords(values)}.`, average, averageWorking(values, sumOf(values), average));
  }
  // 4. Four numbers.
  {
    const average = swInt(rng, 12, 25);
    const values = wholeNumbersWithAverage(rng, 4, average, 8);
    add(`Find the average of ${listInWords(values)}.`, average, averageWorking(values, sumOf(values), average));
  }
  // 5. Five numbers.
  {
    const average = swInt(rng, 14, 30);
    const values = wholeNumbersWithAverage(rng, 5, average, 9);
    add(`Find the average of ${listInWords(values)}.`, average, averageWorking(values, sumOf(values), average));
  }
  // 6. Three decimal measures (worked in tenths so the answer is exact).
  {
    const unit = swPick(rng, ["kg", "m", "ℓ"]);
    const averageTenths = swInt(rng, 14, 46);
    const valuesTenths = wholeNumbersWithAverage(rng, 3, averageTenths, 9);
    const values = valuesTenths.map(tenths => `${swDec(tenths / 10)} ${unit}`);
    add(`Find the average of ${listInWords(values)}.`, `${swDec(averageTenths / 10)} ${unit}`,
      averageWorking(valuesTenths, sumOf(valuesTenths), `${swDec(averageTenths / 10)} ${unit}`, tenths => swDec(tenths / 10)));
  }
  // 7. Two amounts of money (worked in 10-cent steps).
  {
    const averageTenCents = swInt(rng, 25, 85);
    const gapTenCents = swInt(rng, 3, 12);
    const lower = swMoney((averageTenCents - gapTenCents) / 10);
    const higher = swMoney((averageTenCents + gapTenCents) / 10);
    const pair = swShuffle(rng, [lower, higher]);
    add(`Find the average of ${pair[0]} and ${pair[1]}.`, swMoney(averageTenCents / 10),
      `(${pair[0]} + ${pair[1]}) ÷ 2 = ${swMoney(2 * averageTenCents / 10)} ÷ 2 = ${swMoney(averageTenCents / 10)}`);
  }

  // ---------- B. Total = average × number, number = total ÷ average (P6.DA.1.2) ----------

  // 8. Total of plain numbers.
  {
    const count = swInt(rng, 4, 9);
    const average = swInt(rng, 11, 25);
    add(`The average of ${count} numbers is ${average}. What is their total?`, swFmt(count * average),
      `Total = average × number of data = ${average} × ${count} = ${swFmt(count * average)}`);
  }
  // 9. Total in a context.
  {
    const count = swInt(rng, 3, 8);
    const average = swInt(rng, 32, 45);
    add(`${count} pupils have an average mass of ${average} kg. What is their total mass?`, `${swFmt(count * average)} kg`,
      `Total = average × number = ${average} × ${count} = ${swFmt(count * average)} kg`);
  }
  // 10. Total with a decimal average.
  {
    const count = swPick(rng, [4, 5, 6, 8]);
    const averageTenths = swPick(rng, [15, 25, 35, 45, 12, 18, 24, 36]);
    add(`The average length of ${count} ribbons is ${swDec(averageTenths / 10)} m. What is their total length?`, `${swDec(count * averageTenths / 10)} m`,
      `Total = average × number = ${swDec(averageTenths / 10)} × ${count} = ${swDec(count * averageTenths / 10)} m`);
  }
  // 11. Number of data, plain numbers.
  {
    const count = swInt(rng, 5, 12);
    const average = swInt(rng, 6, 12);
    add(`Some numbers have a total of ${swFmt(count * average)} and an average of ${average}. How many numbers are there?`, count,
      `Number of data = total ÷ average = ${swFmt(count * average)} ÷ ${average} = ${count}`);
  }
  // 12. Number of data in a context.
  {
    const count = swInt(rng, 4, 9);
    const average = swInt(rng, 13, 24);
    add(`Some children collected ${swFmt(count * average)} stickers in all. The average was ${average} stickers per child. How many children were there?`, `${count} children`,
      `Number of children = total ÷ average = ${swFmt(count * average)} ÷ ${average} = ${count}`);
  }

  // ---------- C. Finding a missing value (P6.DA.1.2) ----------

  // 13. Third of three numbers.
  {
    const average = swInt(rng, 9, 16);
    const values = wholeNumbersWithAverage(rng, 3, average, 5);
    add(`The average of 3 numbers is ${average}. Two of them are ${listInWords(values.slice(0, 2))}. Find the third number.`, values[2],
      `Total = 3 × ${average} = ${3 * average}; ${3 * average} − ${values[0]} − ${values[1]} = ${values[2]}`);
  }
  // 14. Fourth of four numbers.
  {
    const average = swInt(rng, 14, 28);
    const values = wholeNumbersWithAverage(rng, 4, average, 7);
    add(`The average of 4 numbers is ${average}. Three of them are ${listInWords(values.slice(0, 3))}. Find the fourth number.`, values[3],
      `Total = 4 × ${average} = ${4 * average}; ${4 * average} − ${values[0]} − ${values[1]} − ${values[2]} = ${values[3]}`);
  }
  // 15. Third of three masses (decimals).
  {
    const averageTenths = swInt(rng, 18, 42);
    const valuesTenths = wholeNumbersWithAverage(rng, 3, averageTenths, 8);
    const known = valuesTenths.slice(0, 2).map(tenths => `${swDec(tenths / 10)} kg`);
    add(`The average mass of 3 parcels is ${swDec(averageTenths / 10)} kg. Two of the parcels have masses of ${listInWords(known)}. Find the mass of the third parcel.`, `${swDec(valuesTenths[2] / 10)} kg`,
      `Total = 3 × ${swDec(averageTenths / 10)} = ${swDec(3 * averageTenths / 10)} kg; ${swDec(3 * averageTenths / 10)} − ${swDec(valuesTenths[0] / 10)} − ${swDec(valuesTenths[1] / 10)} = ${swDec(valuesTenths[2] / 10)} kg`);
  }

  // ---------- D. A value joins or leaves (P6.DA.1.2) ----------

  // 16. A number is added: find the new average.
  {
    const count = swInt(rng, 3, 5);
    const average = swInt(rng, 8, 15);
    const change = swPick(rng, [1, 2, 3]);
    const newNumber = average + (count + 1) * change;
    add(`The average of ${count} numbers is ${average}. A ${ordinalShort(count + 1)} number, ${newNumber}, is added. Find the new average.`, average + change,
      `Total = ${count} × ${average} = ${count * average}; (${count * average} + ${newNumber}) ÷ ${count + 1} = ${count * average + newNumber} ÷ ${count + 1} = ${average + change}`);
  }
  // 17. A pupil joins: the new average (may go up or down).
  {
    const count = swPick(rng, [3, 4, 5]);
    const average = swInt(rng, 34, 42);
    const change = swPick(rng, [-2, -1, 1, 2]);
    const newMass = average + (count + 1) * change;
    add(`${count} boys have an average mass of ${average} kg. A boy of mass ${newMass} kg joins them. Find the new average mass.`, `${average + change} kg`,
      `Total = ${count} × ${average} = ${count * average} kg; (${count * average} + ${newMass}) ÷ ${count + 1} = ${count * average + newMass} ÷ ${count + 1} = ${average + change} kg`);
  }
  // 18. The average changes: find the number that was added.
  {
    const count = swInt(rng, 3, 5);
    const average = swInt(rng, 10, 18);
    const change = swPick(rng, [1, 2]);
    const newNumber = (count + 1) * (average + change) - count * average;
    add(`The average of ${count} numbers is ${average}. When a ${ordinalShort(count + 1)} number is added, the average becomes ${average + change}. Find the ${ordinalShort(count + 1)} number.`, newNumber,
      `New total = ${count + 1} × ${average + change} = ${(count + 1) * (average + change)}; old total = ${count} × ${average} = ${count * average}; ${(count + 1) * (average + change)} − ${count * average} = ${newNumber}`);
  }
  // 19. A number is removed: the average of the rest.
  {
    const count = swPick(rng, [4, 5, 6]);
    const average = swInt(rng, 12, 20);
    const change = swPick(rng, [1, 2]);
    const removed = average + (count - 1) * change;
    add(`The average of ${count} numbers is ${average}. One number, ${removed}, is removed. Find the average of the remaining ${count - 1} numbers.`, average - change,
      `Total = ${count} × ${average} = ${count * average}; (${count * average} − ${removed}) ÷ ${count - 1} = ${count * average - removed} ÷ ${count - 1} = ${average - change}`);
  }
  // 20. Two groups put together (never just average the two averages).
  {
    const firstCount = swPick(rng, [2, 3]);
    const secondCount = firstCount === 2 ? 3 : 2;
    const overallAverage = swInt(rng, 11, 18);
    const step = swPick(rng, [1, 2]);
    const firstAverage = overallAverage - secondCount * step;
    const secondAverage = overallAverage + firstCount * step;
    add(`The average of ${firstCount} numbers is ${firstAverage}. The average of ${secondCount} other numbers is ${secondAverage}. Find the average of all ${firstCount + secondCount} numbers.`, overallAverage,
      `Total = ${firstCount} × ${firstAverage} + ${secondCount} × ${secondAverage} = ${firstCount * firstAverage + secondCount * secondAverage}; ${firstCount * firstAverage + secondCount * secondAverage} ÷ ${firstCount + secondCount} = ${overallAverage}`);
  }

  return items;
}

export default {
  id: "p6-11-average",
  appTitle: "Average",
  notes: {
    big: "The average is the 'fair share' number: what every item would be if the total were shared out equally. To find it, add up all the values and divide by how many values there are.",
    learn: [
      "I can find the average of a set of data: average = total value ÷ number of data.",
      "I can find the total value when I know the average and the number of data: total = average × number.",
      "I can find a missing value by finding the total first and then subtracting the values I know.",
      "I can work out what happens to the average when one value joins or leaves the group.",
    ],
    keyIdeas: [
      {
        title: "Average means levelling out",
        text: "Imagine towers of 7, 3, 5 and 1 cubes. Move cubes from the tall towers to the short ones until all 4 towers are equal: each has 4 cubes. The average is 4. The total (16 cubes) never changed.",
      },
      {
        title: "The rule",
        text: "Average = total value ÷ number of data.\nScores of 78, 85, 92 and 81: total = 336, number of data = 4, average = 336 ÷ 4 = 84.",
      },
      {
        title: "Working backwards",
        text: "Total value = average × number of data.\nNumber of data = total value ÷ average.\n6 parcels with an average mass of 14 kg have a total mass of 14 × 6 = 84 kg.",
      },
      {
        title: "Finding a missing value",
        text: "Find the total first, then take away what you know.\nThe average of 4 numbers is 15, and three of them are 12, 18 and 11. Total = 15 × 4 = 60. Fourth number = 60 − 12 − 18 − 11 = 19.",
      },
      {
        title: "When a value joins or leaves",
        text: "Work out the old total and the new total; the difference is the value that joined or left. A value above the average pulls the average up, and a value below it pulls the average down.",
      },
    ],
    example: {
      question: "The average mass of 4 parcels is 3.5 kg. When a fifth parcel is added, the average mass of the 5 parcels becomes 3.8 kg. Find the mass of the fifth parcel.",
      steps: [
        "Total mass of the first 4 parcels = 3.5 × 4 = 14 kg",
        "Total mass of all 5 parcels = 3.8 × 5 = 19 kg",
        "Mass of the fifth parcel = 19 − 14 = 5 kg",
        "Check: 5 kg is more than the old average of 3.5 kg, so the average went up. ✓",
      ],
      answer: "5 kg",
    },
    vocab: [
      { term: "average", meaning: "the value each item would have if the total were shared out equally" },
      { term: "data", meaning: "the values we collected, such as scores, masses or heights" },
      { term: "total value", meaning: "all the values added together" },
      { term: "number of data", meaning: "how many values there are (a value of 0 still counts)" },
      { term: "levelling out", meaning: "moving amounts from the bigger values to the smaller ones until all are equal" },
    ],
    watchOut: [
      "Divide by the number of data, not by the biggest value. A value of 0 still counts as one of the data.",
      "When someone joins or leaves, the number of data changes too: 4 pupils become 5, so divide the new total by 5.",
      "Do not just average two averages. Find each group's total, add the totals, then divide by the number of data in both groups together.",
    ],
  },
  drill: {
    title: "Quick drill: average, total and number of data",
    instructions: "Work these out quickly. Remember: average = total ÷ number of data, and total = average × number of data. Write the unit where there is one.",
    make(seed) {
      return makeDrillItems(seed);
    },
  },
  problemSums: [
    {
      id: "sw27_p6_11_q1",
      title: "Four Mathematics tests",
      marks: 2,
      los: ["P6.DA.1.1"],
      text: "Ravi scored 78, 85, 92 and 81 marks in four Mathematics tests. What was his average score for the four tests?",
      expected: "84 marks",
      working: [
        "Total score = 78 + 85 + 92 + 81 = 336 marks",
        "Average score = total ÷ number of tests = 336 ÷ 4 = 84 marks",
      ],
    },
    {
      id: "sw27_p6_11_q2",
      title: "The fifth parcel",
      marks: 3,
      los: ["P6.DA.1.2"],
      text: "The average mass of 5 parcels is 2.4 kg. The masses of four of the parcels are 1.8 kg, 2.5 kg, 3.1 kg and 1.9 kg. Find the mass of the fifth parcel.",
      expected: "2.7 kg",
      working: [
        "Total mass of the 5 parcels = average × number = 2.4 × 5 = 12 kg",
        "Total mass of the four known parcels = 1.8 + 2.5 + 3.1 + 1.9 = 9.3 kg",
        "Mass of the fifth parcel = 12 − 9.3 = 2.7 kg",
      ],
    },
    {
      id: "sw27_p6_11_q3",
      title: "A new member joins the team",
      marks: 4,
      los: ["P6.DA.1.2"],
      text: "The average height of the 4 members of a basketball team was 152 cm. After a new member joined the team, the average height of the 5 members became 154 cm.\n(a) What was the total height of the first 4 members?\n(b) Find the height of the new member.",
      expected: "(a) 608 cm (b) 162 cm",
      working: [
        "(a) Total height of the first 4 members = 152 × 4 = 608 cm",
        "(b) Total height of all 5 members = 154 × 5 = 770 cm",
        "Height of the new member = 770 − 608 = 162 cm",
        "Check: 162 cm is more than the old average of 152 cm, so the average went up. ✓",
      ],
    },
    {
      id: "sw27_p6_11_q4",
      title: "Three boys in a quiz",
      marks: 5,
      los: ["P6.DA.1.2"],
      text: "In a quiz, the average score of Ahmad, Bala and Charles was 76 marks. The average score of Ahmad and Bala was 71 marks.\n(a) What was Charles's score?\n(b) Bala scored 8 marks more than Ahmad. What was Bala's score?",
      expected: "(a) 86 marks (b) 75 marks",
      working: [
        "(a) Total score of the 3 boys = 76 × 3 = 228 marks",
        "Total score of Ahmad and Bala = 71 × 2 = 142 marks",
        "Charles's score = 228 − 142 = 86 marks",
        "(b) Take away the extra 8 marks so that the two boys are equal: 142 − 8 = 134 marks",
        "Ahmad's score = 134 ÷ 2 = 67 marks",
        "Bala's score = 67 + 8 = 75 marks",
      ],
    },
  ],
};
