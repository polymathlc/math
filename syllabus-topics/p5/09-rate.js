// =====================================================================
// P5 · Topic 09 · RATE  (Term 3, Weeks 1–2)
//
// MOE 2021 Primary Mathematics syllabus objectives:
//   P5.RS.1.1  rate as the amount of a quantity per unit of another quantity
//   P5.RS.1.2  finding rate, total amount or number of units given the other two
//   P5.RS.1.3  solving word problems involving rate (including tiered charges)
//
// Speed is NOT in the syllabus, so nothing here is about how quickly things
// move. Every rate is a cost, a flow of water, pages, words, pay or charges.
// =====================================================================
import { swRng, swInt, swPick, swShuffle, swFmt, swMoney } from "../../syllabus-kit.js";

// 160 → "2 h 40 min", 45 → "45 min", 120 → "2 h".
function rateDuration(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} min`;
  if (minutes === 0) return `${hours} h`;
  return `${hours} h ${minutes} min`;
}

// How many additional half-hour blocks are charged after the first hour,
// when a part of a block is charged as a whole block.
function rateHalfHourBlocks(minutesParked) {
  if (minutesParked <= 60) return 0;
  return Math.ceil((minutesParked - 60) / 30);
}

// Two different whole numbers from the same range.
function rateTwoDifferent(rng, lowest, highest) {
  const first = swInt(rng, lowest, highest);
  let second = swInt(rng, lowest, highest);
  while (second === first) second = swInt(rng, lowest, highest);
  return [first, second];
}

function makeRateDrill(seed) {
  const rng = swRng(seed);
  const items = [];
  const add = (q, a, w) => items.push({ q, a, w });

  // ---------- A. Find the rate (total ÷ number of units) ----------
  {
    const minutes = swInt(rng, 3, 9);
    const rate = swPick(rng, [12, 15, 18, 20, 24, 25, 30]);
    add(`A printer prints ${swFmt(rate * minutes)} pages in ${minutes} minutes. How many pages does it print per minute?`,
      `${rate} pages per minute`,
      `${swFmt(rate * minutes)} ÷ ${minutes} = ${rate}`);
  }
  {
    const kilograms = swInt(rng, 2, 8);
    const rate = swInt(rng, 3, 12);
    const food = swPick(rng, ["fish", "prawns", "chicken", "grapes", "cherries"]);
    add(`${kilograms} kg of ${food} cost ${swMoney(rate * kilograms)}. What is the cost per kg?`,
      `${swMoney(rate)} per kg`,
      `${swMoney(rate * kilograms)} ÷ ${kilograms} = ${swMoney(rate)}`);
  }
  {
    const minutes = swInt(rng, 4, 9);
    const rate = swInt(rng, 6, 15);
    add(`A tap fills a ${swFmt(rate * minutes)} ℓ tub in ${minutes} minutes. How many litres flow out per minute?`,
      `${rate} ℓ per minute`,
      `${swFmt(rate * minutes)} ℓ ÷ ${minutes} = ${rate} ℓ`);
  }
  {
    const minutes = swInt(rng, 3, 8);
    const rate = swPick(rng, [25, 30, 35, 40, 45, 50]);
    const name = swPick(rng, ["Siti", "Ravi", "Mei Ling", "Ahmad"]);
    add(`${name} types ${swFmt(rate * minutes)} words in ${minutes} minutes. How many words is that per minute?`,
      `${rate} words per minute`,
      `${swFmt(rate * minutes)} ÷ ${minutes} = ${rate}`);
  }

  // ---------- B. Find the total amount (rate × number of units) ----------
  {
    const rate = swInt(rng, 6, 15);
    const minutes = swInt(rng, 5, 12);
    add(`Water flows from a tap at ${rate} ℓ per minute. How much water flows out in ${minutes} minutes?`,
      `${swFmt(rate * minutes)} ℓ`,
      `${rate} ℓ × ${minutes} = ${swFmt(rate * minutes)} ℓ`);
  }
  {
    const rate = swInt(rng, 8, 15);
    const hours = swInt(rng, 4, 9);
    const name = swPick(rng, ["Mr Tan", "Mdm Lee", "Mr Kumar", "Miss Wong"]);
    add(`${name} is paid $${rate} per hour. How much is the pay for ${hours} hours of work?`,
      swMoney(rate * hours),
      `$${rate} × ${hours} = ${swMoney(rate * hours)}`);
  }
  {
    const rate = swPick(rng, [16, 18, 24, 32, 36]);
    const minutes = swInt(rng, 5, 11);
    add(`A photocopier makes ${rate} copies per minute. How many copies does it make in ${minutes} minutes?`,
      `${swFmt(rate * minutes)} copies`,
      `${rate} × ${minutes} = ${swFmt(rate * minutes)}`);
  }
  {
    const cents = swPick(rng, [60, 80, 120, 150, 180, 250]);
    const count = swInt(rng, 4, 9);
    const thing = swPick(rng, ["pens", "erasers", "curry puffs", "notebooks"]);
    add(`${thing[0].toUpperCase() + thing.slice(1)} cost ${swMoney(cents / 100)} each. What is the cost of ${count} of them?`,
      swMoney(cents * count / 100),
      `${swMoney(cents / 100)} × ${count} = ${swMoney(cents * count / 100)}`);
  }

  // ---------- C. Find the number of units (total ÷ rate) ----------
  {
    const rate = swPick(rng, [8, 12, 15, 20, 25]);
    const minutes = swInt(rng, 6, 14);
    add(`Water flows from a hose into a pool at ${rate} ℓ per minute. How many minutes does it take for ${swFmt(rate * minutes)} ℓ of water to flow in?`,
      `${minutes} minutes`,
      `${swFmt(rate * minutes)} ℓ ÷ ${rate} ℓ = ${minutes}`);
  }
  {
    const rate = swInt(rng, 9, 14);
    const hours = swInt(rng, 5, 12);
    add(`A cleaner is paid $${rate} per hour. How many hours must she work to be paid ${swMoney(rate * hours)}?`,
      `${hours} hours`,
      `${swMoney(rate * hours)} ÷ $${rate} = ${hours}`);
  }
  {
    const rate = swPick(rng, [16, 18, 24, 25, 32]);
    const minutes = swInt(rng, 5, 12);
    add(`A printer prints ${rate} pages per minute. How long does it take to print ${swFmt(rate * minutes)} pages?`,
      `${minutes} minutes`,
      `${swFmt(rate * minutes)} ÷ ${rate} = ${minutes}`);
  }
  {
    const rate = swPick(rng, [6, 8, 12, 15]);
    const weeks = swInt(rng, 6, 12);
    const name = swPick(rng, ["Devi", "Jun Wei", "Aisha", "Ben"]);
    add(`${name} saves $${rate} per week. How many weeks does it take to save ${swMoney(rate * weeks)}?`,
      `${weeks} weeks`,
      `${swMoney(rate * weeks)} ÷ $${rate} = ${weeks}`);
  }

  // ---------- D. Unitary method (find 1 unit, then many) ----------
  {
    const cents = swPick(rng, [120, 150, 180, 250, 350]);
    const given = swInt(rng, 3, 5);
    const wanted = swInt(rng, 6, 9);
    add(`${given} identical files cost ${swMoney(cents * given / 100)}. How much do ${wanted} such files cost?`,
      swMoney(cents * wanted / 100),
      `1 file: ${swMoney(cents * given / 100)} ÷ ${given} = ${swMoney(cents / 100)}; ${wanted} files: ${swMoney(cents / 100)} × ${wanted} = ${swMoney(cents * wanted / 100)}`);
  }
  {
    const rate = swInt(rng, 6, 14);
    const given = swInt(rng, 3, 5);
    const wanted = swInt(rng, 7, 12);
    add(`A tap fills ${rate * given} ℓ in ${given} minutes. At this rate, how much water flows out in ${wanted} minutes?`,
      `${swFmt(rate * wanted)} ℓ`,
      `1 minute: ${rate * given} ÷ ${given} = ${rate} ℓ; ${wanted} minutes: ${rate} × ${wanted} = ${swFmt(rate * wanted)} ℓ`);
  }
  {
    const rate = swPick(rng, [15, 18, 24, 30, 45]);
    const given = swInt(rng, 3, 6);
    const wanted = swInt(rng, 8, 14);
    add(`A machine fills ${swFmt(rate * given)} bottles in ${given} minutes. At this rate, how long does it take to fill ${swFmt(rate * wanted)} bottles?`,
      `${wanted} minutes`,
      `1 minute: ${swFmt(rate * given)} ÷ ${given} = ${rate} bottles; ${swFmt(rate * wanted)} ÷ ${rate} = ${wanted}`);
  }
  {
    const rate = swInt(rng, 4, 9);
    const given = swInt(rng, 3, 5);
    const wanted = swInt(rng, 7, 12);
    add(`${given} kg of rice cost ${swMoney(rate * given)}. At this rate, how many kilograms of rice can be bought with ${swMoney(rate * wanted)}?`,
      `${wanted} kg`,
      `1 kg: ${swMoney(rate * given)} ÷ ${given} = ${swMoney(rate)}; ${swMoney(rate * wanted)} ÷ ${swMoney(rate)} = ${wanted}`);
  }

  // ---------- E. Change of units, and rates working together ----------
  {
    const rate = swInt(rng, 4, 12);
    const period = swPick(rng, [
      { words: "1 hour", minutes: 60 },
      { words: "half an hour", minutes: 30 },
      { words: "a quarter of an hour", minutes: 15 },
    ]);
    add(`Water flows into a tank at ${rate} ℓ per minute. How much water flows in during ${period.words}?`,
      `${swFmt(rate * period.minutes)} ℓ`,
      `${period.words} = ${period.minutes} min, so ${rate} ℓ × ${period.minutes} = ${swFmt(rate * period.minutes)} ℓ`);
  }
  {
    const [tapA, tapB] = rateTwoDifferent(rng, 4, 12);
    const minutes = swInt(rng, 6, 15);
    add(`Tap A flows at ${tapA} ℓ per minute and Tap B at ${tapB} ℓ per minute. With both taps on, how many minutes does it take to fill an empty ${swFmt((tapA + tapB) * minutes)} ℓ tank?`,
      `${minutes} minutes`,
      `Together: ${tapA} + ${tapB} = ${tapA + tapB} ℓ per min; ${swFmt((tapA + tapB) * minutes)} ÷ ${tapA + tapB} = ${minutes}`);
  }

  // ---------- F. Tiered charges ----------
  {
    const first = swPick(rng, [10, 12, 14, 16, 18]);
    const extra = swPick(rng, [5, 6, 7, 8, 9]);
    const hours = swInt(rng, 3, 6);
    add(`A badminton court costs $${first} for the first hour and $${extra} for every additional hour. What is the charge for ${hours} hours?`,
      swMoney(first + (hours - 1) * extra),
      `${hours - 1} additional hours: $${first} + ${hours - 1} × $${extra} = ${swMoney(first + (hours - 1) * extra)}`);
  }
  {
    const firstCents = swPick(rng, [150, 200, 250, 300]);
    const extraCents = swPick(rng, [80, 100, 120, 150]);
    const minutesParked = 60 + swInt(rng, 2, 5) * 30 - swPick(rng, [10, 15, 20]);
    const blocks = rateHalfHourBlocks(minutesParked);
    add(`Parking costs ${swMoney(firstCents / 100)} for the first hour and ${swMoney(extraCents / 100)} for every additional half-hour or part thereof. What is the charge for parking ${rateDuration(minutesParked)}?`,
      swMoney((firstCents + blocks * extraCents) / 100),
      `After the 1st hour, ${rateDuration(minutesParked - 60)} = ${blocks} half-hours: ${swMoney(firstCents / 100)} + ${blocks} × ${swMoney(extraCents / 100)} = ${swMoney((firstCents + blocks * extraCents) / 100)}`);
  }

  // ---------- G. Extras (used when a longer drill is asked for) ----------
  {
    const tap = swInt(rng, 9, 15);
    const drain = swInt(rng, 2, 5);
    const minutes = swInt(rng, 6, 12);
    add(`Water flows into a tank at ${tap} ℓ per minute and drains out at ${drain} ℓ per minute. How many minutes does it take to fill the empty ${swFmt((tap - drain) * minutes)} ℓ tank?`,
      `${minutes} minutes`,
      `Tank fills at ${tap} − ${drain} = ${tap - drain} ℓ per min; ${swFmt((tap - drain) * minutes)} ÷ ${tap - drain} = ${minutes}`);
  }
  {
    const first = swPick(rng, [8, 10, 12]);
    const extra = swPick(rng, [4, 5, 6]);
    const hours = swInt(rng, 3, 6);
    add(`A shop hires out bicycles at $${first} for the first hour and $${extra} for every additional hour. Wei Ming paid ${swMoney(first + (hours - 1) * extra)}. For how many hours did he hire a bicycle?`,
      `${hours} hours`,
      `Extra: ${swMoney(first + (hours - 1) * extra)} − $${first} = ${swMoney((hours - 1) * extra)}; ${swMoney((hours - 1) * extra)} ÷ $${extra} = ${hours - 1}, so 1 + ${hours - 1} = ${hours}`);
  }
  {
    const printerA = swPick(rng, [15, 20, 25, 30]);
    const printerB = swPick(rng, [18, 24, 35, 40]);
    const minutes = swInt(rng, 4, 9);
    add(`Printer A prints ${printerA} pages per minute and Printer B prints ${printerB} pages per minute. How many pages do they print altogether in ${minutes} minutes?`,
      `${swFmt((printerA + printerB) * minutes)} pages`,
      `Together: ${printerA} + ${printerB} = ${printerA + printerB} pages per min; ${printerA + printerB} × ${minutes} = ${swFmt((printerA + printerB) * minutes)}`);
  }
  {
    const [kilogramsA, kilogramsB] = swShuffle(rng, [2, 3, 4, 5, 6]).slice(0, 2);
    const [dollarsA, dollarsB] = rateTwoDifferent(rng, 3, 9);
    const cheaper = dollarsA < dollarsB ? "A" : "B";
    add(`Shop A sells ${kilogramsA} kg of rice for ${swMoney(kilogramsA * dollarsA)}. Shop B sells ${kilogramsB} kg of the same rice for ${swMoney(kilogramsB * dollarsB)}. Which shop is cheaper per kg?`,
      `Shop ${cheaper} (A: ${swMoney(dollarsA)} per kg, B: ${swMoney(dollarsB)} per kg)`,
      `A: ${swMoney(kilogramsA * dollarsA)} ÷ ${kilogramsA} = ${swMoney(dollarsA)} per kg; B: ${swMoney(kilogramsB * dollarsB)} ÷ ${kilogramsB} = ${swMoney(dollarsB)} per kg, so Shop ${cheaper}`);
  }

  return items;
}

export default {
  id: "p5-09-rate",
  appTitle: "Rate",
  notes: {
    big: "A rate tells us how much of one quantity there is for every 1 unit of another quantity, like 8 ℓ per minute or $3 per kg. If we know any two of the rate, the number of units and the total amount, we can find the third.",
    learn: [
      "I can explain a rate as the amount of one quantity per unit of another quantity.",
      "I can find the rate, the total amount or the number of units when I know the other two.",
      "I can use the unitary method: find 1 unit first, then find many units.",
      "I can solve word problems on rate, including taps working together and tiered charges.",
    ],
    keyIdeas: [
      {
        title: "“Per” means “for every 1”",
        text: "8 ℓ per minute means 8 ℓ for every 1 minute. A rate always links two different quantities, such as litres and minutes, or dollars and kilograms.",
      },
      {
        title: "The rate family",
        text: "Total amount = Rate × Number of units\nRate = Total amount ÷ Number of units\nNumber of units = Total amount ÷ Rate",
      },
      {
        title: "Find 1 unit first (unitary method)",
        text: "96 pages in 4 minutes\n1 minute → 96 ÷ 4 = 24 pages\n7 minutes → 24 × 7 = 168 pages",
      },
      {
        title: "Rates working together",
        text: "Two taps filling the same tank: add their rates. A drain letting water out at the same time: subtract its rate.",
      },
      {
        title: "Tiered charges",
        text: "Split the time into blocks. Use each block's own rate, then add. “Or part thereof” means a part of a block is charged as a whole block.",
      },
    ],
    example: {
      question: "A machine seals 96 boxes in 8 minutes. At this rate, how long does it take to seal 300 boxes?",
      steps: [
        "Find 1 unit (the rate): 96 ÷ 8 = 12 boxes per minute.",
        "Number of minutes = total amount ÷ rate: 300 ÷ 12 = 25.",
        "Check: 12 × 25 = 300 boxes ✓",
      ],
      answer: "25 minutes",
    },
    vocab: [
      { term: "rate", meaning: "the amount of one quantity for every 1 unit of another quantity" },
      { term: "per", meaning: "for each; for every one (8 ℓ per minute = 8 ℓ in every 1 minute)" },
      { term: "unitary method", meaning: "find the value of 1 unit first (divide), then the value of many units (multiply)" },
      { term: "at this rate", meaning: "the rate stays the same for the whole question" },
      { term: "tiered charges", meaning: "charges with different rates for different parts, e.g. one price for the first hour and another for each half-hour after that" },
      { term: "or part thereof", meaning: "or any part of it: a part of a block is charged as one whole block" },
    ],
    watchOut: [
      "Dividing the wrong way round: for 96 pages in 4 minutes, pages per minute is 96 ÷ 4, not 4 ÷ 96.",
      "Using the first-hour charge for every hour in a tiered charge. Split the time into blocks first, and count a part of a block as a whole block.",
      "Mixing units: if the rate is per minute but the time is in hours, change the hours to minutes first (1 h = 60 min).",
    ],
  },
  drill: {
    title: "Quick drill: rate, total amount and number of units",
    instructions: "Work out each answer and write the unit. Remember: total amount = rate × number of units. To find a rate, find the amount for 1 unit.",
    make(seed) {
      return makeRateDrill(seed);
    },
  },
  problemSums: [
    {
      id: "sw27_p5_09_q1",
      title: "Printing flyers",
      marks: 3,
      los: ["P5.RS.1.1", "P5.RS.1.2"],
      text: "A printer prints 144 flyers in 6 minutes. At this rate,\n(a) how many flyers does it print in 1 minute?\n(b) how long does it take to print 600 flyers?",
      expected: "(a) 24 flyers (b) 25 minutes",
      working: [
        "(a) 6 minutes → 144 flyers",
        "1 minute → 144 ÷ 6 = 24 flyers",
        "(b) Number of minutes = total amount ÷ rate",
        "600 ÷ 24 = 25 minutes",
        "Check: 24 × 25 = 600 flyers",
      ],
    },
    {
      id: "sw27_p5_09_q2",
      title: "Car park charges",
      marks: 3,
      los: ["P5.RS.1.3"],
      text: "The charges at a car park are as follows.\nFirst hour: $2.40\nEvery additional half-hour or part thereof: $1.30\nMr Lim parked his car at the car park from 9.15 a.m. to 12.25 p.m. How much did he pay?",
      expected: "$8.90",
      working: [
        "Time parked: 9.15 a.m. to 12.25 p.m. = 3 h 10 min",
        "First hour → $2.40",
        "Time after the first hour: 3 h 10 min − 1 h = 2 h 10 min",
        "2 h 10 min = 4 half-hours and 10 min more → 5 half-hour blocks (a part of a block is charged as a whole block)",
        "5 × $1.30 = $6.50",
        "$2.40 + $6.50 = $8.90",
      ],
    },
    {
      id: "sw27_p5_09_q3",
      title: "Two taps, one tank",
      marks: 4,
      los: ["P5.RS.1.2", "P5.RS.1.3"],
      text: "Water flows from Tap A at 9 ℓ per minute and from Tap B at 6 ℓ per minute. Both taps were turned on at the same time to fill an empty tank with a capacity of 360 ℓ. After 12 minutes, Tap B was turned off and Tap A was left on.\n(a) How much water was in the tank when Tap B was turned off?\n(b) How many more minutes did Tap A take to fill the tank completely?",
      expected: "(a) 180 ℓ (b) 20 minutes",
      working: [
        "(a) Both taps together: 9 + 6 = 15 ℓ per minute",
        "15 × 12 = 180 ℓ",
        "(b) Water still needed: 360 − 180 = 180 ℓ",
        "Tap A alone: 180 ÷ 9 = 20 minutes",
        "Check: 180 + 9 × 20 = 360 ℓ",
      ],
    },
    {
      id: "sw27_p5_09_q4",
      title: "Tap on, drain open",
      marks: 5,
      los: ["P5.RS.1.2", "P5.RS.1.3"],
      text: "A tank with a capacity of 310 ℓ contained 48 ℓ of water at first. A tap was turned on and water flowed into the tank at 14 ℓ per minute. After 5 minutes, a drain at the bottom of the tank was opened and water flowed out at 6 ℓ per minute while the tap stayed on.\n(a) How much water was in the tank when the drain was opened?\n(b) How many minutes after the drain was opened was the tank completely filled?\n(c) How much water flowed out through the drain during that time?",
      expected: "(a) 118 ℓ (b) 24 minutes (c) 144 ℓ",
      working: [
        "(a) Water from the tap in 5 minutes: 14 × 5 = 70 ℓ",
        "48 + 70 = 118 ℓ",
        "(b) Water still needed: 310 − 118 = 192 ℓ",
        "With the drain open, the tank gains 14 − 6 = 8 ℓ per minute",
        "192 ÷ 8 = 24 minutes",
        "(c) Water through the drain: 6 × 24 = 144 ℓ",
        "Check: 118 + 14 × 24 − 144 = 310 ℓ",
      ],
    },
  ],
};
