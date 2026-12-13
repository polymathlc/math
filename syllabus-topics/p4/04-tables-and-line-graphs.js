// =====================================================================
// P4 · Topic 04 · Tables and Line Graphs  (Term 1, Weeks 9–10)
//
// MOE Primary Mathematics Syllabus (2021) objectives taught here:
//   P4.DRI.1.1  completing a table from given data
//   P4.DRI.1.2  reading and interpreting data from tables/line graphs
//   P4.DRI.1.3  solve 1-step problems using data from tables/graphs
//
// The worksheet content for the 🗺️ Syllabus Worksheets page: the notes
// page (with the QR to concept-apps/p4/04-tables-and-line-graphs.html),
// a 20-item drill that is rebuilt identically from its seed, and four
// built-in problem sums. Plain-text notation only (see syllabus-kit.js).
//
// No picture is printed with a drill item or a problem sum, so every
// table is written as plain-text rows ("Monday: 24") and every line graph
// is described by the values its points show.
// =====================================================================
import { swRng, swInt, swPick, swShuffle, swFmt, swMoney } from "../../syllabus-kit.js";

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// "Monday 24, Tuesday 31, Wednesday 27" — one data set written on one line.
function listPairs(labels, values, unit) {
  const joiner = unit && unit.startsWith("°") ? "" : " ";
  return labels.map((label, index) => `${label} ${swFmt(values[index])}${unit ? joiner + unit : ""}`).join(", ");
}

// 3 → "3rd", 8 → "8th" (only small whole numbers are needed here).
function ordinal(number) {
  const lastTwo = number % 100;
  if (lastTwo >= 11 && lastTwo <= 13) return number + "th";
  return number + ({ 1: "st", 2: "nd", 3: "rd" }[number % 10] || "th");
}

// n different whole numbers in [lowest, highest].
function differentNumbers(rng, count, lowest, highest) {
  const chosen = new Set();
  while (chosen.size < count) chosen.add(swInt(rng, lowest, highest));
  return [...chosen];
}

// A line-graph series whose consecutive changes are the given changes.
function seriesFromChanges(start, changes) {
  const values = [start];
  changes.forEach(change => values.push(values[values.length - 1] + change));
  return values;
}

// +5, −10, 0 — a change between two points, with its sign.
function signedChange(change) {
  return change > 0 ? `+${change}` : change < 0 ? `−${-change}` : "0";
}

function makeDrillItems(seed) {
  const rng = swRng(seed);
  const items = [];
  const questionsUsed = new Set();

  // Add one item; if the generator happens to repeat a question, ask it again.
  function addItem(buildItem) {
    let item = buildItem();
    for (let attempt = 0; attempt < 60 && questionsUsed.has(item.q); attempt++) item = buildItem();
    questionsUsed.add(item.q);
    items.push(item);
  }

  // ---------- P4.DRI.1.1 — completing a table ----------
  // 1. a tally into a number
  addItem(() => {
    const groupsOfFive = swInt(rng, 2, 5);
    const extra = swInt(rng, 1, 4);
    return { q: `A tally shows ${groupsOfFive} groups of 5 and ${extra} more. What number goes in the table?`, a: String(groupsOfFive * 5 + extra), w: `Each group is 5: ${groupsOfFive} × 5 + ${extra} = ${groupsOfFive * 5 + extra}` };
  });
  // 2. a missing number from the total (3 rows)
  addItem(() => {
    const [first, second, missing] = differentNumbers(rng, 3, 6, 19);
    const colours = swShuffle(rng, ["Red", "Blue", "Green", "Yellow", "Purple"]).slice(0, 3);
    const total = first + second + missing;
    return { q: `Favourite colour. ${colours[0]}: ${first}, ${colours[1]}: ${second}, ${colours[2]}: ?, Total: ${total}. How many chose ${colours[2].toLowerCase()}?`, a: String(missing),
      w: `Missing number = Total − the others: ${total} − ${first} − ${second} = ${missing}` };
  });
  // 3. a missing number from the total (4 rows, bigger numbers)
  addItem(() => {
    const values = differentNumbers(rng, 4, 24, 96);
    const missingIndex = swInt(rng, 0, 3);
    const total = values.reduce((sum, value) => sum + value, 0);
    const rows = DAY_NAMES.slice(0, 4).map((day, index) => `${day}: ${index === missingIndex ? "?" : values[index]}`).join(", ");
    return { q: `Books borrowed. ${rows}, Total: ${total}. Find the missing number.`, a: String(values[missingIndex]),
      w: `Total − the others: ${total} − ${values.filter((value, index) => index !== missingIndex).join(" − ")} = ${values[missingIndex]}` };
  });
  // 4. the total of a row
  addItem(() => {
    const [first, second, third] = differentNumbers(rng, 3, 28, 42);
    return { q: `Pupils in each class. 4A: ${first}, 4B: ${second}, 4C: ${third}. What number goes in the Total box?`, a: String(first + second + third), w: `Add the row: ${first} + ${second} + ${third} = ${first + second + third}` };
  });
  // 5. a two-way table: the missing cell in a row
  addItem(() => {
    const girls = swInt(rng, 14, 22);
    const boys = swInt(rng, 14, 22);
    const className = swPick(rng, ["4A", "4B", "4C", "4D"]);
    return { q: `Class ${className} row of a table. Boys: ?, Girls: ${girls}, Total: ${boys + girls}. How many boys are in ${className}?`, a: String(boys), w: `Boys = Total − Girls: ${boys + girls} − ${girls} = ${boys}` };
  });
  // 6. a two-way table: the missing cell in a column
  addItem(() => {
    const [first, second, third] = differentNumbers(rng, 3, 15, 24);
    return { q: `The Girls column of a table. 4A: ${first}, 4B: ?, 4C: ${third}, Total: ${first + second + third}. How many girls are in 4B?`, a: String(second), w: `Total − the others: ${first + second + third} − ${first} − ${third} = ${second}` };
  });

  // ---------- P4.DRI.1.2 — reading a table ----------
  // 7. the most
  addItem(() => {
    const values = differentNumbers(rng, 4, 18, 39);
    const days = DAY_NAMES.slice(0, 4);
    const most = days[values.indexOf(Math.max(...values))];
    return { q: `Pupils who walked to school. ${listPairs(days, values)}. On which day did the most pupils walk?`, a: most, w: `The greatest number is ${Math.max(...values)}, so the day = ${most}` };
  });
  // 8. the fewest
  addItem(() => {
    const values = differentNumbers(rng, 4, 12, 45);
    const fruits = swShuffle(rng, ["Apples", "Pears", "Oranges", "Mangoes", "Bananas"]).slice(0, 4);
    const fewest = fruits[values.indexOf(Math.min(...values))];
    return { q: `Fruits sold. ${listPairs(fruits, values)}. Which fruit sold the fewest?`, a: fewest, w: `The smallest number is ${Math.min(...values)}, so the fruit = ${fewest}` };
  });
  // 9. one cell of a two-way table
  addItem(() => {
    const [appleMonday, appleTuesday, pearMonday, pearTuesday] = differentNumbers(rng, 4, 8, 29);
    const askApple = swInt(rng, 0, 1) === 0;
    const askMonday = swInt(rng, 0, 1) === 0;
    const answer = askApple ? (askMonday ? appleMonday : appleTuesday) : (askMonday ? pearMonday : pearTuesday);
    return {
      q: `Table rows: Apples — Monday ${appleMonday}, Tuesday ${appleTuesday}. Pears — Monday ${pearMonday}, Tuesday ${pearTuesday}. How many ${askApple ? "apples" : "pears"} were sold on ${askMonday ? "Monday" : "Tuesday"}?`,
      a: String(answer),
      w: `Find where the ${askApple ? "Apples" : "Pears"} row meets ${askMonday ? "Monday" : "Tuesday"}: the number there = ${answer}`,
    };
  });

  // ---------- P4.DRI.1.2 — reading a line graph ----------
  // 10. counting lines on the scale
  addItem(() => {
    const step = swPick(rng, [2, 5, 10, 20, 50]);
    const lines = swInt(rng, 3, 9);
    return { q: `On a line graph, each line on the vertical axis stands for ${step}. A point is on the ${ordinal(lines)} line above 0. What value does the point show?`, a: swFmt(step * lines), w: `Each line stands for ${step}: ${lines} × ${step} = ${swFmt(step * lines)}` };
  });
  // 11. a point halfway between two labelled lines
  addItem(() => {
    const step = swPick(rng, [10, 20, 100, 200]);
    const lower = swInt(rng, 2, 8) * step;
    return { q: `The labels on a line graph go up in ${step}s. A point is halfway between ${swFmt(lower)} and ${swFmt(lower + step)}. What value does it show?`, a: swFmt(lower + step / 2), w: `Halfway is half of ${step} above ${swFmt(lower)}: ${swFmt(lower)} + ${step / 2} = ${swFmt(lower + step / 2)}` };
  });
  // 12. the greatest increase (one interval is clearly the steepest)
  addItem(() => {
    const changes = swShuffle(rng, differentNumbers(rng, 4, 1, 7));
    const heights = seriesFromChanges(swInt(rng, 2, 6), changes);
    const weeks = heights.map((height, index) => `Week ${index + 1}`);
    const greatest = changes.indexOf(Math.max(...changes));
    return { q: `A line graph shows a plant's height. ${listPairs(weeks, heights, "cm")}. Between which two weeks was the greatest increase?`, a: `Week ${greatest + 1} and Week ${greatest + 2}`,
      w: `Increases each week: ${changes.join(", ")} cm. Greatest ${Math.max(...changes)} cm, so the weeks = Week ${greatest + 1} and Week ${greatest + 2}` };
  });
  // 13. no change (a flat line)
  addItem(() => {
    const flatAt = swInt(rng, 1, 3);
    const changes = [1, 2, 3, 4].map(() => swPick(rng, [5, 10, 15, -5, -10]));
    changes[flatAt] = 0;
    for (let index = 0; index < changes.length; index++) if (index !== flatAt && changes[index] === 0) changes[index] = 5;
    const visitors = seriesFromChanges(swInt(rng, 8, 10) * 5, changes);
    const days = DAY_NAMES.slice(0, 5);
    return { q: `A line graph shows visitors to a library. ${listPairs(days, visitors)}. Between which two days was there no change?`, a: `${days[flatAt]} and ${days[flatAt + 1]}`,
      w: `Changes: ${changes.map(signedChange).join(", ")}. The change is 0, so the days = ${days[flatAt]} and ${days[flatAt + 1]}` };
  });
  // 14. the one decrease
  addItem(() => {
    const fallAt = swInt(rng, 1, 3);
    const changes = [0, 1, 2, 3].map(index => (index === fallAt ? -swInt(rng, 2, 6) : swInt(rng, 1, 5)));
    const temperatures = seriesFromChanges(swInt(rng, 23, 26), changes);
    const times = ["8 am", "10 am", "12 pm", "2 pm", "4 pm"];
    return { q: `A line graph shows the temperature. ${listPairs(times, temperatures, "°C")}. Between which two times did the temperature decrease?`, a: `${times[fallAt]} and ${times[fallAt + 1]}`,
      w: `Changes: ${changes.map(signedChange).join(", ")}°C. Only one fall, so the times = ${times[fallAt]} and ${times[fallAt + 1]}` };
  });
  // 15. an increase between two points
  addItem(() => {
    const start = swInt(rng, 8, 19) * 10;
    const rise = swInt(rng, 3, 9) * 5 + swPick(rng, [0, 10]);
    return { q: `A line graph shows the water in a tank. At 9 am there was ${start} ℓ. At 11 am there was ${start + rise} ℓ. By how much did the water increase?`, a: `${rise} ℓ`, w: `Increase = later − earlier: ${start + rise} − ${start} = ${rise} ℓ` };
  });
  // 16. a decrease between two points
  addItem(() => {
    const high = swInt(rng, 30, 34);
    const fall = swInt(rng, 3, 7);
    return { q: `A line graph shows the temperature was ${high}°C at 2 pm and ${high - fall}°C at 6 pm. By how much did the temperature decrease?`, a: `${fall}°C`, w: `Decrease = earlier − later: ${high} − ${high - fall} = ${fall}°C` };
  });

  // ---------- P4.DRI.1.3 — 1-step problems ----------
  // 17. the total of two days
  addItem(() => {
    const [saturday, sunday] = differentNumbers(rng, 2, 105, 189);
    return { q: `A table shows tickets sold: Saturday ${saturday}, Sunday ${sunday}. How many tickets were sold on the two days altogether?`, a: `${swFmt(saturday + sunday)} tickets`, w: `Add: ${saturday} + ${sunday} = ${swFmt(saturday + sunday)}` };
  });
  // 18. how many more
  addItem(() => {
    const [smaller, larger] = differentNumbers(rng, 2, 120, 480).sort((first, second) => first - second);
    return { q: `A table shows cans collected: Class 4A ${larger}, Class 4B ${smaller}. How many more cans did 4A collect than 4B?`, a: `${larger - smaller} cans`, w: `Subtract: ${larger} − ${smaller} = ${larger - smaller}` };
  });
  // 19. multiply: boxes into pens
  addItem(() => {
    const boxes = swInt(rng, 23, 68);
    const perBox = swInt(rng, 4, 9);
    return { q: `A table shows that a shop sold ${boxes} boxes of pens on Monday. Each box has ${perBox} pens. How many pens did it sell on Monday?`, a: `${swFmt(boxes * perBox)} pens`, w: `Multiply: ${boxes} × ${perBox} = ${swFmt(boxes * perBox)}` };
  });
  // 20. divide: cupcakes into boxes
  addItem(() => {
    const perBox = swPick(rng, [4, 6, 8]);
    const boxes = swInt(rng, 18, 45);
    return { q: `A table shows that a bakery baked ${boxes * perBox} cupcakes on Tuesday. They were packed equally into boxes of ${perBox}. How many boxes were used?`, a: `${boxes} boxes`, w: `Divide: ${boxes * perBox} ÷ ${perBox} = ${boxes}` };
  });
  // 21. money from a line graph
  addItem(() => {
    const price = swInt(rng, 3, 9);
    const tickets = swInt(rng, 46, 95);
    return { q: `A line graph shows that ${tickets} tickets were sold on Friday. Each ticket cost ${swMoney(price)}. How much money was collected on Friday?`, a: swMoney(price * tickets), w: `Multiply: ${tickets} × ${swMoney(price)} = ${swMoney(price * tickets)}` };
  });
  // 22. money saved between two months
  addItem(() => {
    const months = ["January", "February", "March", "April"];
    const changes = [0, 1, 2].map(() => swInt(rng, 2, 5) * 5);
    const savings = seriesFromChanges(swInt(rng, 4, 9) * 5, changes);
    return {
      q: `A line graph shows Mei's savings at the end of each month. ${months.map((month, index) => `${month} ${swMoney(savings[index])}`).join(", ")}. How much more did she have at the end of April than at the end of January?`,
      a: swMoney(savings[3] - savings[0]),
      w: `April − January: ${swMoney(savings[3])} − ${swMoney(savings[0])} = ${swMoney(savings[3] - savings[0])}`,
    };
  });

  return items;
}

export default {
  id: "p4-04-tables-and-line-graphs",
  appTitle: "Tables and Line Graphs",

  notes: {
    big: "A table sorts data into rows and columns so a number is quick to find, and its Total helps you fill in a missing number. A line graph shows how something changes over time: the higher the point, the bigger the number.",
    learn: [
      "I can complete a table from given data, using tallies and the totals.",
      "I can read a table by finding where a row and a column meet.",
      "I can read a line graph by checking its scale, and say when the values increase, decrease or stay the same.",
      "I can solve 1-step problems using data from a table or a line graph.",
    ],
    keyIdeas: [
      {
        title: "Rows, columns and totals",
        text: "A row goes across. A column goes down. The Total is the sum of the other numbers in that row or column.\nMissing number = Total − the numbers you know.\n40 − 12 − 9 − 8 = 11",
      },
      {
        title: "Reading a table",
        text: "Find the row heading and the column heading. The number you want is in the cell where they meet.",
      },
      {
        title: "Reading a line graph",
        text: "The horizontal axis shows the time. The vertical axis shows the amount.\nCheck the scale first: what does each line stand for? If the lines go 0, 5, 10, 15, … a point 1 line above 40 shows 45.",
      },
      {
        title: "Up, down or flat",
        text: "A line going up shows an increase. A line going down shows a decrease. A flat line shows no change.\nThe steepest line going up shows the greatest increase.",
      },
      {
        title: "1-step problems",
        text: "Read the numbers you need from the table or graph, then do ONE operation: +, −, × or ÷. Write the unit in your answer.",
      },
    ],
    example: {
      question: "The line graph shows the number of visitors to a library from Monday to Friday. The points show: Monday 40, Tuesday 55, Wednesday 50, Thursday 70, Friday 65.\n(a) Between which two days was the greatest increase?\n(b) How many more visitors were there on Thursday than on Monday?",
      steps: [
        "(a) Find the change between each pair of days next to each other:",
        "Mon to Tue: 55 − 40 = 15 (increase). Tue to Wed: 55 − 50 = 5 (decrease).",
        "Wed to Thu: 70 − 50 = 20 (increase). Thu to Fri: 70 − 65 = 5 (decrease).",
        "The greatest increase is 20, between Wednesday and Thursday. On the graph it is the steepest line going up.",
        "(b) Thursday 70, Monday 40. 70 − 40 = 30",
      ],
      answer: "(a) Wednesday and Thursday (b) 30 more visitors",
    },
    vocab: [
      { term: "row", meaning: "a line of boxes going across a table" },
      { term: "column", meaning: "a line of boxes going down a table" },
      { term: "total", meaning: "all the numbers in a row or column added together" },
      { term: "line graph", meaning: "a graph whose points are joined by straight lines to show a change over time" },
      { term: "axis", meaning: "one of the two number lines of a graph: horizontal (across) or vertical (up)" },
      { term: "scale", meaning: "how much each line on an axis stands for (for example, each line = 5)" },
    ],
    watchOut: [
      "Check the scale. If each line stands for 5, a point 3 lines above 0 shows 15, not 3.",
      "The greatest increase is the steepest line going UP. It is not always at the highest point.",
      "After filling in a table, add the row or column again to check that it matches the Total.",
    ],
  },

  drill: {
    title: "Quick drill: tables and line graphs",
    instructions: "Each table is written as a list. Use the Total to find a missing number. For a line graph, compare the values next to each other. Write the unit when there is one.",
    make(seed) {
      return makeDrillItems(seed);
    },
  },

  problemSums: [
    {
      id: "sw27_p4_04_q1",
      title: "Favourite fruits",
      marks: 2,
      los: ["P4.DRI.1.1", "P4.DRI.1.2"],
      text: "Mrs Tan asked 40 pupils to choose their favourite fruit. The table shows the results. One number is missing.\nApple: 12\nBanana: ?\nMango: 9\nOrange: 8\nTotal: 40\n(a) How many pupils chose banana?\n(b) Which fruit did the most pupils choose?",
      expected: "(a) 11 pupils (b) apple",
      working: [
        "(a) Number who chose banana = 40 − 12 − 9 − 8",
        "= 11",
        "Check: 12 + 11 + 9 + 8 = 40 ✓",
        "(b) Compare 12, 11, 9 and 8. The greatest is 12, so apple was chosen by the most pupils.",
      ],
    },
    {
      id: "sw27_p4_04_q2",
      title: "Boys and girls in Primary 4",
      marks: 3,
      los: ["P4.DRI.1.1", "P4.DRI.1.3"],
      text: "The table shows the number of boys and girls in three Primary 4 classes. Some numbers are missing. Each row lists Boys, Girls and Total.\nClass 4A: Boys 18, Girls 17, Total 35\nClass 4B: Boys 21, Girls ?, Total 39\nClass 4C: Boys ?, Girls 19, Total 36\n(a) How many girls are there in Class 4B?\n(b) How many boys are there in the three classes altogether?\n(c) How many pupils are there in the three classes altogether?",
      expected: "(a) 18 girls (b) 56 boys (c) 110 pupils",
      working: [
        "(a) Girls in 4B = 39 − 21 = 18",
        "(b) Boys in 4C = 36 − 19 = 17",
        "Boys altogether = 18 + 21 + 17 = 56",
        "(c) Pupils altogether = 35 + 39 + 36 = 110",
        "Check: girls altogether = 17 + 18 + 19 = 54, and 56 + 54 = 110 ✓",
      ],
    },
    {
      id: "sw27_p4_04_q3",
      title: "Cups of juice at a stall",
      marks: 4,
      los: ["P4.DRI.1.2", "P4.DRI.1.3"],
      text: "A line graph shows the number of cups of juice sold at a stall each day from Monday to Saturday. The points on the graph show:\nMonday: 30\nTuesday: 45\nWednesday: 40\nThursday: 60\nFriday: 55\nSaturday: 85\n(a) How many more cups were sold on Thursday than on Tuesday?\n(b) Between which two days was the greatest increase in the number of cups sold? What was the increase?\n(c) Each cup of juice cost $2. How much money did the stall collect on Saturday?",
      expected: "(a) 15 cups (b) Friday and Saturday, an increase of 30 cups (c) $170",
      working: [
        "(a) 60 − 45 = 15 more cups",
        "(b) Increases: Mon to Tue 45 − 30 = 15, Wed to Thu 60 − 40 = 20, Fri to Sat 85 − 55 = 30.",
        "Tue to Wed and Thu to Fri are decreases (45 to 40, 60 to 55).",
        "The greatest increase is 30 cups, between Friday and Saturday.",
        "(c) Money collected on Saturday = 85 × $2 = $170",
      ],
    },
    {
      id: "sw27_p4_04_q4",
      title: "Museum tickets",
      marks: 5,
      los: ["P4.DRI.1.2", "P4.DRI.1.3"],
      text: "The table shows the price of each ticket at a museum.\nAdult: $9\nChild: $6\nSenior citizen: $4\nA line graph shows the number of child tickets sold each day from Wednesday to Sunday. The points on the graph show:\nWednesday: 25\nThursday: 30\nFriday: 20\nSaturday: 65\nSunday: 80\n(a) On which day were fewer child tickets sold than on the day before?\n(b) How many child tickets were sold on Saturday and Sunday altogether?\n(c) How much money did the museum collect from child tickets on Sunday?\n(d) On Sunday, the museum also collected $513 from adult tickets. How many adult tickets were sold on Sunday?",
      expected: "(a) Friday (b) 145 child tickets (c) $480 (d) 57 adult tickets",
      working: [
        "(a) Thursday 30, Friday 20. The line goes down from Thursday to Friday, so Friday had fewer than the day before. Every other day had more than the day before.",
        "(b) 65 + 80 = 145 child tickets",
        "(c) Read the price of a child ticket from the table: $6.",
        "Money from child tickets on Sunday = 80 × $6 = $480",
        "(d) Read the price of an adult ticket from the table: $9.",
        "Number of adult tickets = 513 ÷ 9 = 57",
        "Check: 57 × 9 = 513 ✓",
      ],
    },
  ],
};
