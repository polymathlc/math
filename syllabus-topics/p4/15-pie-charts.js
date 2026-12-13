// =====================================================================
// P4 · Topic 15 · PIE CHARTS  (Term 3, Weeks 6–7 · 12th topic taught in P4)
//
// MOE Primary Mathematics Syllabus (2021), P4 Data Representation and
// Interpretation ("Tables, Line Graphs and Pie Charts"):
//   P4.DRI.1.4  reading and interpreting data from pie charts
//   P4.DRI.1.5  solving 1-step problems using data from pie charts
//
// P4 LEVEL — what the pupils already know and what they do NOT:
//   They know whole numbers, fractions of a whole (halves, quarters, eighths,
//   thirds, sixths, twelfths), equivalent fractions and simplest form,
//   FRACTION OF A SET ("3/8 of 64"), and adding / subtracting RELATED
//   fractions (one denominator a multiple of the other).
//   They do NOT know percentage, ratio, or angles at the centre in degrees.
//   So every sector here is read as a FRACTION OF THE WHOLE CIRCLE, a whole
//   circle is "1 whole", and there is no %, no "°" and no 360 anywhere.
//   Every fraction sum on this sheet uses related fractions only: the
//   largest denominator is a multiple of every other denominator.
//
// The worksheet prints no diagram with a drill item or a built-in sum, so
// every pie chart is described fully in words ("apples take up half of the
// circle", "the circle is divided into 8 equal parts and the sector for bus
// takes up 3 of them", "the sector has a square corner at the centre").
//
// Notation: plain text, a fraction is "3/8", money is "$4.50", a new line
// is "\n", thousands grouped with a space from five digits ("45 300").
// Every drill item carries "w": one short line of working shown after the
// pupil answers in the drill app.
// =====================================================================

import { swRng, swInt, swPick, swShuffle, swFrac, swMoney } from "../../syllabus-kit.js";

// ---------------------------------------------------------------------
// Small fraction helpers. A fraction is [numerator, denominator].
// ---------------------------------------------------------------------

// "3/8" exactly as written (not simplified).
function fractionText([numerator, denominator]) {
  return `${numerator}/${denominator}`;
}

// Simplest form; "1" for one whole.
function simplestText([numerator, denominator]) {
  return swFrac(numerator, denominator);
}

// The fraction written with a bigger denominator: [1, 4] in eighths → [2, 8].
function inParts([numerator, denominator], parts) {
  return [numerator * (parts / denominator), parts];
}

// The largest denominator of a list of RELATED fractions (every other
// denominator divides it), which is the size of part every pupil uses.
function commonParts(fractions) {
  const largest = Math.max(...fractions.map(fraction => fraction[1]));
  if (!fractions.every(fraction => largest % fraction[1] === 0)) {
    throw new Error("not related fractions: " + fractions.map(fractionText).join(", "));
  }
  return largest;
}

// The name of an equal part, for "in eighths".
const PART_NAMES = { 2: "halves", 3: "thirds", 4: "quarters", 6: "sixths", 8: "eighths", 12: "twelfths" };

// "1 part", "3 parts".
function partsWord(count) {
  return count === 1 ? "1 part" : `${count} parts`;
}

// "apples" → "Apples", at the start of a sentence.
function capitalise(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// ---------------------------------------------------------------------
// What a pie chart can be about. "people" names who was asked and
// "items" are the things they chose. Every sentence reads
// "<number> <people> chose <item>".
// ---------------------------------------------------------------------
const PIE_CONTEXTS = [
  { people: "pupils", about: "favourite fruits", items: ["apples", "oranges", "pears", "mangoes", "bananas", "grapes"] },
  { people: "pupils", about: "favourite sports", items: ["football", "badminton", "swimming", "basketball", "netball", "running"] },
  { people: "children", about: "favourite colours", items: ["red", "blue", "green", "yellow", "purple", "orange"] },
  { people: "people", about: "favourite drinks", items: ["barley", "soya milk", "lime juice", "Milo", "bandung", "tea"] },
  { people: "members", about: "favourite games", items: ["chess", "checkers", "carrom", "congkak", "Scrabble", "dominoes"] },
  { people: "pupils", about: "favourite pets", items: ["cats", "dogs", "rabbits", "fish", "hamsters", "birds"] },
  { people: "children", about: "favourite snacks", items: ["popcorn", "curry puffs", "kaya toast", "muffins", "biscuits", "fruit"] },
  { people: "visitors", about: "favourite zoo animals", items: ["the lions", "the otters", "the pandas", "the giraffes", "the elephants", "the penguins"] },
];

// Each call hands out a context that has not been used yet on this sheet
// (until they are all used), so no two items on a sheet look alike.
function makeContextPicker(rng) {
  let unused = [];
  return function pickContext() {
    if (unused.length === 0) unused = swShuffle(rng, PIE_CONTEXTS);
    return unused.pop();
  };
}

// Two (or more) different items from a context, in a random order.
function differentItems(rng, context, count) {
  return swShuffle(rng, context.items).slice(0, count);
}

// Pairs of RELATED fractions whose sum is less than 1 whole.
const RELATED_PAIRS = [
  [[1, 2], [1, 4]], [[1, 2], [1, 6]], [[1, 2], [1, 8]], [[1, 4], [1, 8]], [[1, 3], [1, 6]], [[1, 4], [1, 12]],
  [[1, 2], [3, 8]], [[3, 8], [1, 4]], [[1, 6], [1, 12]], [[1, 3], [5, 12]], [[2, 3], [1, 6]], [[1, 2], [1, 12]],
  [[1, 3], [1, 12]], [[1, 4], [3, 8]], [[1, 2], [5, 12]], [[1, 6], [1, 3]],
];

// Triples of RELATED fractions whose sum is less than 1 whole.
const RELATED_TRIPLES = [
  [[1, 2], [1, 4], [1, 8]], [[1, 3], [1, 6], [1, 12]], [[1, 4], [1, 8], [3, 8]], [[1, 2], [1, 6], [1, 12]],
  [[1, 4], [1, 4], [1, 8]], [[1, 3], [1, 3], [1, 6]], [[1, 2], [1, 8], [1, 8]], [[1, 6], [1, 4], [1, 12]],
  [[1, 4], [1, 2], [1, 12]], [[3, 8], [1, 8], [1, 4]],
];

// Fractions of a set: [fraction, smallest total, largest total] — the total
// is always a multiple of the denominator, so the answer is a whole number.
const FRACTIONS_OF_A_SET = [
  [[1, 2], 24, 96], [[1, 4], 24, 96], [[3, 4], 24, 96], [[1, 3], 24, 90], [[2, 3], 24, 90],
  [[1, 6], 24, 90], [[5, 6], 24, 90], [[1, 8], 24, 96], [[3, 8], 24, 96], [[5, 8], 24, 96],
  [[7, 8], 24, 96], [[1, 12], 36, 96], [[5, 12], 36, 96], [[7, 12], 36, 96],
];

// A total that is a multiple of the denominator, between the two limits.
function multipleOf(rng, denominator, smallest, largest) {
  const lowestCount = Math.ceil(smallest / denominator);
  const highestCount = Math.floor(largest / denominator);
  return denominator * swInt(rng, lowestCount, highestCount);
}

// "1 − 1/2 − 1/4 = 4/4 − 2/4 − 1/4 = 1/4" (one line of working, related fractions).
function wholeMinusWorking(knownFractions) {
  const parts = commonParts(knownFractions);
  const used = knownFractions.reduce((sum, fraction) => sum + inParts(fraction, parts)[0], 0);
  const left = parts - used;
  const firstLine = "1 − " + knownFractions.map(fractionText).join(" − ");
  const secondLine = `${parts}/${parts} − ` + knownFractions.map(fraction => fractionText(inParts(fraction, parts))).join(" − ");
  const answer = simplestText([left, parts]);
  const tail = answer === `${left}/${parts}` ? answer : `${left}/${parts} = ${answer}`;
  return { line: `${firstLine} = ${secondLine} = ${tail}`, answer, left, parts };
}

// ---------------------------------------------------------------------
// THE DRILL — 20 items, easy → harder, both objectives covered.
//   1–4    reading a sector as a fraction (equal parts, simplest form,
//          the half and quarter clues, the whole circle)
//   5–8    the sectors make 1 whole: together, difference, missing sector
//   9–13   from a sector to a number (fraction of a set) and back
//   14–15  from a number in one sector to the whole circle
//   16–20  1-step problems: how many more, altogether, money, the rest,
//          and one sector from another
// ---------------------------------------------------------------------
function makePieChartDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const usedQuestions = new Set();
  const pickContext = makeContextPicker(rng);

  // Add an item made by "build" (which may use the generator), building it
  // again if this sheet already has the same wording.
  function addItem(build) {
    let item = build();
    for (let attempt = 0; attempt < 40 && usedQuestions.has(item.q); attempt++) item = build();
    usedQuestions.add(item.q);
    items.push({ q: item.q, a: String(item.a), w: item.w });
  }

  // ---- P4.DRI.1.4: reading a sector as a fraction -----------------------

  // 1. Count the equal parts.
  addItem(() => {
    const context = pickContext();
    const [item] = differentItems(rng, context, 1);
    const parts = swPick(rng, [6, 8, 12]);
    const taken = swInt(rng, 2, parts - 1);
    const answer = simplestText([taken, parts]);
    const working = answer === `${taken}/${parts}`
      ? `${taken} out of ${parts} equal parts is ${taken}/${parts}. It is already in simplest form.`
      : `${taken} out of ${parts} equal parts is ${taken}/${parts} = ${answer} in simplest form.`;
    return {
      q: `A pie chart of ${context.about} is divided into ${parts} equal parts. The sector for ${item} takes up ${taken} of the parts. What fraction of the pie chart is it? Give your answer in simplest form.`,
      a: answer,
      w: working,
    };
  });

  // 2. From a fraction back to equal parts.
  addItem(() => {
    const context = pickContext();
    const [item] = differentItems(rng, context, 1);
    const [fraction, parts] = swPick(rng, [[[1, 3], 12], [[1, 4], 12], [[3, 4], 8], [[1, 2], 12], [[2, 3], 12], [[5, 6], 12], [[1, 4], 8], [[1, 2], 6], [[1, 3], 6], [[3, 4], 12]]);
    const taken = inParts(fraction, parts)[0];
    return {
      q: `A pie chart is divided into ${parts} equal parts. The sector for ${item} is ${fractionText(fraction)} of the pie chart. How many of the ${parts} parts does it take up?`,
      a: String(taken),
      w: `${fractionText(fraction)} = ${taken}/${parts}, so the sector takes up ${taken} of the ${parts} parts.`,
    };
  });

  // 3. The clues: a square corner at the centre, a straight line through it.
  addItem(() => {
    const context = pickContext();
    const [item, other] = differentItems(rng, context, 2);
    return swPick(rng, [
      {
        q: `In a pie chart, the sector for ${item} has a square corner (a right angle) at the centre of the circle. What fraction of the pie chart is it?`,
        a: "1/4",
        w: "Four square corners fit round the centre, so one square corner is 1/4 of the circle.",
      },
      {
        q: `In a pie chart, a straight line through the centre has the sector for ${item} on one side and all the other sectors on the other side. What fraction of the pie chart is the sector for ${item}?`,
        a: "1/2",
        w: "A straight line through the centre cuts the circle into two halves: 1/2.",
      },
      {
        q: `In a pie chart, the sector for ${item} has a square corner (a right angle) at the centre. What fraction of the pie chart is NOT ${item}?`,
        a: "3/4",
        w: `The sector for ${item} is 1/4. The rest is 1 − 1/4 = 4/4 − 1/4 = 3/4.`,
      },
      {
        q: `In a pie chart, the sectors for ${item} and ${other} have one square corner each at the centre. What fraction of the pie chart do they take up together?`,
        a: "1/2",
        w: "Each square corner is 1/4. 1/4 + 1/4 = 2/4 = 1/2.",
      },
    ]);
  });

  // 4. The whole circle stands for everyone counted.
  addItem(() => {
    const context = pickContext();
    const total = swInt(rng, 13, 45) * 2;
    return {
      q: `A pie chart shows the ${context.about} of ${total} ${context.people}. How many ${context.people} does half of the circle stand for?`,
      a: `${total / 2} ${context.people}`,
      w: `The whole circle is ${total} ${context.people}. Half of ${total} = ${total} ÷ 2 = ${total / 2}.`,
    };
  });

  // ---- the sectors make 1 whole -----------------------------------------

  // 5. Two sectors together.
  addItem(() => {
    const context = pickContext();
    const [first, second] = differentItems(rng, context, 2);
    const pair = swPick(rng, RELATED_PAIRS);
    const parts = commonParts(pair);
    const sum = inParts(pair[0], parts)[0] + inParts(pair[1], parts)[0];
    const answer = simplestText([sum, parts]);
    const shown = `${fractionText(inParts(pair[0], parts))} + ${fractionText(inParts(pair[1], parts))} = ${sum}/${parts}`;
    return {
      q: `In a pie chart, the sector for ${first} is ${fractionText(pair[0])} and the sector for ${second} is ${fractionText(pair[1])}. What fraction of the pie chart do they take up together?`,
      a: answer,
      w: answer === `${sum}/${parts}` ? shown : `${shown} = ${answer}`,
    };
  });

  // 6. How much more of the circle one sector takes up.
  addItem(() => {
    const context = pickContext();
    const [first, second] = differentItems(rng, context, 2);
    const pair = swPick(rng, RELATED_PAIRS.filter(([big, small]) => big[0] * small[1] !== small[0] * big[1]));
    const parts = commonParts(pair);
    const sizes = pair.map(fraction => inParts(fraction, parts)[0]);
    const bigIndex = sizes[0] > sizes[1] ? 0 : 1;
    const big = pair[bigIndex];
    const small = pair[1 - bigIndex];
    const difference = sizes[bigIndex] - sizes[1 - bigIndex];
    const answer = simplestText([difference, parts]);
    const shown = `${fractionText(inParts(big, parts))} − ${fractionText(inParts(small, parts))} = ${difference}/${parts}`;
    return {
      q: `In a pie chart, the sector for ${first} is ${fractionText(big)} and the sector for ${second} is ${fractionText(small)}. How much more of the pie chart is the sector for ${first}?`,
      a: answer,
      w: answer === `${difference}/${parts}` ? shown : `${shown} = ${answer}`,
    };
  });

  // 7. The missing sector (two known).
  addItem(() => {
    const context = pickContext();
    const [first, second, third] = differentItems(rng, context, 3);
    const pair = swPick(rng, RELATED_PAIRS);
    const working = wholeMinusWorking(pair);
    return {
      q: `A pie chart has 3 sectors. The sector for ${first} is ${fractionText(pair[0])} and the sector for ${second} is ${fractionText(pair[1])}. What fraction is the sector for ${third}?`,
      a: working.answer,
      w: working.line,
    };
  });

  // 8. The missing sector (three known).
  addItem(() => {
    const context = pickContext();
    const names = differentItems(rng, context, 4);
    const triple = swShuffle(rng, swPick(rng, RELATED_TRIPLES));
    const working = wholeMinusWorking(triple);
    return {
      q: `A pie chart has 4 sectors: ${names[0]} ${fractionText(triple[0])}, ${names[1]} ${fractionText(triple[1])}, ${names[2]} ${fractionText(triple[2])} and ${names[3]}. What fraction of the pie chart is ${names[3]}?`,
      a: working.answer,
      w: working.line,
    };
  });

  // ---- P4.DRI.1.5: from a sector to a number, and back --------------------

  // 9. A unit fraction of the whole circle.
  addItem(() => {
    const context = pickContext();
    const [item] = differentItems(rng, context, 1);
    const denominator = swPick(rng, [2, 3, 4, 6, 8]);
    const total = multipleOf(rng, denominator, 24, 96);
    const answer = total / denominator;
    return {
      q: `A pie chart shows the ${context.about} of ${total} ${context.people}. The sector for ${item} is 1/${denominator} of the circle. How many ${context.people} chose ${item}?`,
      a: `${answer} ${context.people}`,
      w: `1/${denominator} of ${total} = ${total} ÷ ${denominator} = ${answer}`,
    };
  });

  // 10. A non-unit fraction of the whole circle.
  addItem(() => {
    const context = pickContext();
    const [item] = differentItems(rng, context, 1);
    const [fraction, smallest, largest] = swPick(rng, FRACTIONS_OF_A_SET.filter(entry => entry[0][0] > 1));
    const total = multipleOf(rng, fraction[1], smallest, largest);
    const oneUnit = total / fraction[1];
    const answer = oneUnit * fraction[0];
    return {
      q: `A pie chart shows the ${context.about} of ${total} ${context.people}. The sector for ${item} is ${fractionText(fraction)} of the circle. How many ${context.people} chose ${item}?`,
      a: `${answer} ${context.people}`,
      w: `${total} ÷ ${fraction[1]} = ${oneUnit}, so ${fractionText(fraction)} of ${total} = ${fraction[0]} × ${oneUnit} = ${answer}`,
    };
  });

  // 11. Counting equal parts, then a number.
  addItem(() => {
    const context = pickContext();
    const [item] = differentItems(rng, context, 1);
    const parts = swPick(rng, [8, 12]);
    const taken = swInt(rng, 2, parts - 3);
    const total = multipleOf(rng, parts, 40, 96);
    const perPart = total / parts;
    return {
      q: `A pie chart of ${total} ${context.people} is divided into ${parts} equal parts. The sector for ${item} takes up ${taken} parts. How many ${context.people} chose ${item}?`,
      a: `${taken * perPart} ${context.people}`,
      w: `1 part = ${total} ÷ ${parts} = ${perPart}. ${taken} parts = ${taken} × ${perPart} = ${taken * perPart}`,
    };
  });

  // 12. From a number back to the fraction of the circle.
  addItem(() => {
    const context = pickContext();
    const [item] = differentItems(rng, context, 1);
    const [fraction, smallest, largest] = swPick(rng, FRACTIONS_OF_A_SET);
    const total = multipleOf(rng, fraction[1], smallest, largest);
    const count = total / fraction[1] * fraction[0];
    return {
      q: `A pie chart shows ${total} ${context.people}. ${count} of them chose ${item}. What fraction of the pie chart is the sector for ${item}? Give your answer in simplest form.`,
      a: simplestText(fraction),
      w: `${count} out of ${total} is ${count}/${total} = ${simplestText(fraction)} in simplest form.`,
    };
  });

  // 13. Reading the key, then a number.
  addItem(() => {
    let context = pickContext();
    if (context.about === "favourite colours") context = pickContext();   // "blue stands for red" would confuse
    const [item] = differentItems(rng, context, 1);
    const colour = swPick(rng, ["red", "blue", "green", "yellow", "purple"]);
    const denominator = swPick(rng, [3, 4, 6, 8]);
    const total = multipleOf(rng, denominator, 30, 96);
    return {
      q: `In the key of a pie chart, ${colour} stands for ${item}. The ${colour} sector is 1/${denominator} of the circle, and the chart shows ${total} ${context.people}. How many ${context.people} chose ${item}?`,
      a: `${total / denominator} ${context.people}`,
      w: `The ${colour} sector is ${item}. 1/${denominator} of ${total} = ${total} ÷ ${denominator} = ${total / denominator}`,
    };
  });

  // ---- from one sector to the whole circle --------------------------------

  // 14. A unit fraction of the circle is known.
  addItem(() => {
    const context = pickContext();
    const [item] = differentItems(rng, context, 1);
    const denominator = swPick(rng, [3, 4, 6, 8]);
    const oneUnit = swInt(rng, 6, 15);
    return {
      q: `In a pie chart, the sector for ${item} is 1/${denominator} of the circle. It stands for ${oneUnit} ${context.people}. How many ${context.people} are there altogether?`,
      a: `${oneUnit * denominator} ${context.people}`,
      w: `1 unit = ${oneUnit}. The whole circle is ${denominator} units = ${denominator} × ${oneUnit} = ${oneUnit * denominator}`,
    };
  });

  // 15. A non-unit fraction of the circle is known.
  addItem(() => {
    const context = pickContext();
    const [item] = differentItems(rng, context, 1);
    const fraction = swPick(rng, [[3, 4], [2, 3], [3, 8], [5, 8], [5, 6], [5, 12]]);
    const oneUnit = swInt(rng, 4, 12);
    const count = oneUnit * fraction[0];
    const total = oneUnit * fraction[1];
    return {
      q: `In a pie chart, the sector for ${item} is ${fractionText(fraction)} of the circle. It stands for ${count} ${context.people}. How many ${context.people} does the whole pie chart stand for?`,
      a: `${total} ${context.people}`,
      w: `${fraction[0]} units = ${count}, 1 unit = ${oneUnit}, ${fraction[1]} units = ${fraction[1]} × ${oneUnit} = ${total}`,
    };
  });

  // ---- 1-step problems ---------------------------------------------------

  // 16. How many more.
  addItem(() => {
    const context = pickContext();
    const [first, second] = differentItems(rng, context, 2);
    const pair = swPick(rng, RELATED_PAIRS.filter(([big, small]) => big[0] * small[1] > small[0] * big[1]));
    const parts = commonParts(pair);
    const total = multipleOf(rng, parts, 24, 96);
    const firstCount = total / pair[0][1] * pair[0][0];
    const secondCount = total / pair[1][1] * pair[1][0];
    return {
      q: `A pie chart shows the ${context.about} of ${total} ${context.people}. The sector for ${first} is ${fractionText(pair[0])} and the sector for ${second} is ${fractionText(pair[1])}. How many more ${context.people} chose ${first} than ${second}?`,
      a: `${firstCount - secondCount} ${context.people}`,
      w: `${fractionText(pair[0])} of ${total} = ${firstCount}, ${fractionText(pair[1])} of ${total} = ${secondCount}, ${firstCount} − ${secondCount} = ${firstCount - secondCount}`,
    };
  });

  // 17. Altogether, in two sectors.
  addItem(() => {
    const context = pickContext();
    const [first, second] = differentItems(rng, context, 2);
    const pair = swPick(rng, RELATED_PAIRS);
    const parts = commonParts(pair);
    const total = multipleOf(rng, parts, 24, 96);
    const firstCount = total / pair[0][1] * pair[0][0];
    const secondCount = total / pair[1][1] * pair[1][0];
    return {
      q: `A pie chart shows the ${context.about} of ${total} ${context.people}. The sector for ${first} is ${fractionText(pair[0])} and the sector for ${second} is ${fractionText(pair[1])}. How many ${context.people} chose ${first} or ${second}?`,
      a: `${firstCount + secondCount} ${context.people}`,
      w: `${fractionText(pair[0])} of ${total} = ${firstCount}, ${fractionText(pair[1])} of ${total} = ${secondCount}, ${firstCount} + ${secondCount} = ${firstCount + secondCount}`,
    };
  });

  // 18. Money: how much is spent on one thing.
  addItem(() => {
    const person = swPick(rng, ["Mr Tan", "Mrs Lee", "Mr Kumar", "Mdm Siti", "Mr Lim", "Mrs Wong"]);
    const thing = swPick(rng, ["food", "rent", "transport", "savings", "clothes", "bills"]);
    const fraction = swPick(rng, [[1, 4], [3, 8], [1, 3], [1, 6], [5, 12], [3, 4], [1, 8], [2, 3]]);
    let total = fraction[1] * swInt(rng, 6, 30) * 10;
    // $360 is avoided on purpose: it is the number pupils meet later for the
    // angles round a point, and this P4 sheet is about fractions only.
    while (total === 360 || total / fraction[1] * fraction[0] === 360) total += fraction[1] * 10;
    const oneUnit = total / fraction[1];
    const answer = oneUnit * fraction[0];
    return {
      q: `A pie chart shows how ${person} used ${swMoney(total)} in a month. The sector for ${thing} is ${fractionText(fraction)} of the circle. How much money was used for ${thing}?`,
      a: swMoney(answer),
      w: fraction[0] === 1
        ? `${fractionText(fraction)} of ${swMoney(total)} = ${swMoney(total)} ÷ ${fraction[1]} = ${swMoney(answer)}`
        : `${swMoney(total)} ÷ ${fraction[1]} = ${swMoney(oneUnit)}, ${fraction[0]} × ${swMoney(oneUnit)} = ${swMoney(answer)}`,
    };
  });

  // 19. The rest of the circle.
  addItem(() => {
    const context = pickContext();
    const [first, second, third] = differentItems(rng, context, 3);
    const pair = swPick(rng, RELATED_PAIRS);
    const working = wholeMinusWorking(pair);
    const total = multipleOf(rng, working.parts, 24, 96);
    const answer = total / working.parts * working.left;
    return {
      q: `A pie chart shows the ${context.about} of ${total} ${context.people}. The sector for ${first} is ${fractionText(pair[0])} of the circle, the sector for ${second} is ${fractionText(pair[1])} and the rest is for ${third}. How many ${context.people} chose ${third}?`,
      a: `${answer} ${context.people}`,
      w: `The rest is 1 − ${fractionText(pair[0])} − ${fractionText(pair[1])} = ${working.answer}. ${working.answer} of ${total} = ${answer}`,
    };
  });

  // 20. Find the whole from one sector, then another sector.
  addItem(() => {
    const context = pickContext();
    const [first, second] = differentItems(rng, context, 2);
    const [firstFraction, secondFraction] = swPick(rng, [
      [[1, 4], [3, 8]], [[1, 6], [1, 2]], [[1, 6], [2, 3]], [[1, 2], [1, 4]], [[1, 8], [5, 8]], [[1, 12], [5, 12]], [[1, 3], [5, 12]], [[3, 8], [1, 2]],
    ]);
    const parts = commonParts([firstFraction, secondFraction]);
    const oneUnit = swInt(rng, 3, 9);
    const firstCount = oneUnit * inParts(firstFraction, parts)[0];
    const secondCount = oneUnit * inParts(secondFraction, parts)[0];
    return {
      q: `In a pie chart, the sector for ${first} is ${fractionText(firstFraction)} and the sector for ${second} is ${fractionText(secondFraction)}. ${firstCount} ${context.people} chose ${first}. How many chose ${second}?`,
      a: `${secondCount} ${context.people}`,
      w: inParts(firstFraction, parts)[0] === 1
        ? `In ${PART_NAMES[parts]}: 1 part = ${oneUnit}, so ${partsWord(inParts(secondFraction, parts)[0])} = ${inParts(secondFraction, parts)[0]} × ${oneUnit} = ${secondCount}`
        : `In ${PART_NAMES[parts]}: ${partsWord(inParts(firstFraction, parts)[0])} = ${firstCount}, 1 part = ${oneUnit}, ${partsWord(inParts(secondFraction, parts)[0])} = ${secondCount}`,
    };
  });

  return items;
}

export default {
  id: "p4-15-pie-charts",
  appTitle: "Pie Charts",

  notes: {
    big: "A pie chart is a circle that shows how a whole is shared into parts. Each sector is a fraction of the whole circle, and all the sectors together make 1 whole.",
    learn: [
      "I can read a pie chart and its key, and say what fraction of the whole each sector is.",
      "I can use the clues: a straight line through the centre cuts a half, and a square corner at the centre marks a quarter.",
      "I can find a missing sector: 1 whole − the fractions I know.",
      "I can find how many a sector stands for, and the whole from one sector.",
      "I can solve 1-step problems with a pie chart: how many, how many more, altogether.",
    ],
    keyIdeas: [
      {
        title: "The whole circle is 1 whole",
        text: "The whole pie chart stands for everything that was counted, for example all 40 pupils. Each sector is a fraction of it. All the sectors add up to 1 whole.",
      },
      {
        title: "Reading a sector",
        text: "Count equal parts: 3 out of 8 equal parts is 3/8 of the circle.\nA straight line through the centre cuts the circle into halves. A square corner at the centre marks 1/4.",
      },
      {
        title: "The missing sector",
        text: "Missing fraction = 1 whole − the fractions you know.\n1 − 1/2 − 1/8 = 8/8 − 4/8 − 1/8 = 3/8",
      },
      {
        title: "From a sector to a number",
        text: "Find that fraction of the total.\n3/8 of 40: 40 ÷ 8 = 5, so 1 unit = 5 and 3 units = 3 × 5 = 15",
      },
      {
        title: "From a sector to the whole",
        text: "1/4 of the pupils is 12 pupils. 1 unit = 12, so the whole circle is 4 units = 4 × 12 = 48 pupils.",
      },
    ],
    example: {
      question: "A pie chart shows the favourite sports of 36 pupils. Football takes up half of the circle. Swimming takes up 1/6 of the circle. The rest is badminton.\n(a) What fraction of the pupils chose badminton?\n(b) How many more pupils chose football than badminton?",
      steps: [
        "(a) All the sectors make 1 whole. Use sixths, because 2 and 6 both go into 6.",
        "Badminton = 1 − 1/2 − 1/6 = 6/6 − 3/6 − 1/6 = 2/6 = 1/3",
        "(b) Football: 1/2 of 36 = 36 ÷ 2 = 18 pupils",
        "Badminton: 1/3 of 36 = 36 ÷ 3 = 12 pupils",
        "18 − 12 = 6 more pupils chose football.",
      ],
      answer: "(a) 1/3 (b) 6 more pupils",
    },
    vocab: [
      { term: "pie chart", meaning: "a circle divided into sectors to show how a whole is shared" },
      { term: "sector", meaning: "one slice of the pie chart, from the centre to the edge" },
      { term: "key", meaning: "the list that tells you what each colour or pattern in the chart stands for" },
      { term: "whole", meaning: "the full circle: everything that was counted (1 whole)" },
      { term: "simplest form", meaning: "a fraction whose top and bottom have no common factor except 1, e.g. 6/8 = 3/4" },
    ],
    watchOut: [
      "Read the key first, so you match each colour to the right group.",
      "A sector's fraction is not a number of pupils. 1/4 of 40 pupils is 10 pupils, not 4.",
      "When you find the whole from a sector, multiply: if 1/4 is 12, the whole is 4 × 12 = 48, not 12 ÷ 4.",
    ],
  },

  drill: {
    title: "Quick drill: pie charts",
    instructions: "Each pie chart is described in words. The whole circle is 1 whole. Give fractions in simplest form and write the unit with each number answer.",
    make(seed) {
      return makePieChartDrill(seed);
    },
  },

  problemSums: [
    {
      id: "sw27_p4_15_q1",
      title: "Favourite fruits",
      marks: 2,
      los: ["P4.DRI.1.4", "P4.DRI.1.5"],
      text: "A pie chart shows the favourite fruits of 48 pupils. Apples take up half of the circle. Pears take up 1/4 of the circle. The rest of the circle is mangoes.\n(a) What fraction of the pupils chose mangoes?\n(b) How many pupils chose pears?",
      expected: "(a) 1/4 (b) 12 pupils",
      working: [
        "(a) All the sectors together make 1 whole.",
        "Fraction who chose mangoes = 1 − 1/2 − 1/4 = 4/4 − 2/4 − 1/4 = 1/4",
        "(b) Pears are 1/4 of the 48 pupils.",
        "1/4 of 48 = 48 ÷ 4 = 12 pupils",
      ],
    },
    {
      id: "sw27_p4_15_q2",
      title: "How pupils travel to school",
      marks: 3,
      los: ["P4.DRI.1.4", "P4.DRI.1.5"],
      text: "A pie chart shows how 40 pupils travel to school. The circle is divided into 8 equal parts. The sector for bus takes up 3 parts, the sector for car takes up 2 parts and the sector for MRT takes up 1 part. The rest of the circle is for pupils who walk.\n(a) What fraction of the pupils walk to school? Give your answer in simplest form.\n(b) How many pupils travel by bus?\n(c) How many more pupils travel by bus than by car?",
      expected: "(a) 1/4 (b) 15 pupils (c) 5 more pupils",
      working: [
        "(a) Parts for walking = 8 − 3 − 2 − 1 = 2 parts",
        "2 out of 8 equal parts = 2/8 = 1/4",
        "(b) 1 part = 40 ÷ 8 = 5 pupils",
        "Bus = 3 parts = 3 × 5 = 15 pupils",
        "(c) Car = 2 parts = 2 × 5 = 10 pupils",
        "15 − 10 = 5 more pupils travel by bus than by car.",
      ],
    },
    {
      id: "sw27_p4_15_q3",
      title: "CCAs of the Primary 4 pupils",
      marks: 4,
      los: ["P4.DRI.1.4", "P4.DRI.1.5"],
      text: "A pie chart shows the CCAs of all the Primary 4 pupils in a school. Each pupil is in one CCA. Choir takes up 1/3 of the circle, badminton takes up 1/6, art club takes up 1/12 and the rest of the circle is scouts. There are 20 pupils in the choir.\n(a) How many Primary 4 pupils are there altogether?\n(b) What fraction of the pupils are in scouts?\n(c) How many pupils are in scouts?",
      expected: "(a) 60 pupils (b) 5/12 (c) 25 pupils",
      working: [
        "(a) Choir is 1/3 of the pupils, so 1 unit = 20 pupils.",
        "The whole circle is 3 units = 3 × 20 = 60 pupils.",
        "(b) Scouts = 1 − 1/3 − 1/6 − 1/12",
        "= 12/12 − 4/12 − 2/12 − 1/12 = 5/12",
        "(c) 1/12 of 60 = 60 ÷ 12 = 5 pupils",
        "5/12 of 60 = 5 × 5 = 25 pupils",
      ],
    },
    {
      id: "sw27_p4_15_q4",
      title: "Mrs Lee's money",
      marks: 5,
      los: ["P4.DRI.1.4", "P4.DRI.1.5"],
      text: "A pie chart shows how Mrs Lee used her money in one month. Food takes up 3/8 of the circle, rent takes up 1/4 of the circle and transport takes up 1/8 of the circle. The rest of the circle is her savings. She spent $450 on food.\n(a) How much money did she have in that month?\n(b) What fraction of her money did she save?\n(c) How much more did she spend on food than on transport?\n(d) She saves the same amount every month. In how many months will she save $1500?",
      expected: "(a) $1200 (b) 1/4 (c) $300 (d) 5 months",
      working: [
        "(a) Food is 3/8, so 3 units = $450.",
        "1 unit = $450 ÷ 3 = $150",
        "The whole circle is 8 units = 8 × $150 = $1200",
        "(b) Rent 1/4 = 2/8. Savings = 1 − 3/8 − 2/8 − 1/8 = 8/8 − 6/8 = 2/8 = 1/4",
        "(c) Food 3 units, transport 1 unit: 3 − 1 = 2 units",
        "2 units = 2 × $150 = $300",
        "(d) Savings = 2 units = 2 × $150 = $300 a month",
        "$1500 ÷ $300 = 5, so she needs 5 months.",
      ],
    },
  ],
};
