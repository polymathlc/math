// =====================================================================
// 🚀 TERM 1 STARTER PACK — 2027
//
// Five problem sums per level (P1 to P6), chosen from the topics a school
// teaches in TERM 1 of the MOE Primary Mathematics Syllabus (2021), with the
// PSLE heuristic each one practises, its worked steps, a step-by-step
// explanation app, and a drill bank for the skills underneath.
//
// This file is a PURE ES MODULE: no DOM, no Firebase, no network. Three
// readers share it, so they can never disagree about a question:
//   • term-starter.html — the page pupils practise on and teachers print from.
//   • index.html        — 🚀 Term 1 starter on 📋 Vetting files all 30 into
//                          the question bank (through Vetting, like every
//                          other new question) with their apps attached.
//   • tools/term-starter-tests.mjs — re-works every answer from scratch.
//
// RULES THIS FILE KEEPS
//   • Question ids are PERMANENT (`ts27_p3_q2`). They become bank document ids,
//     so a second press of the Vetting button rewrites the same 30 documents
//     instead of minting copies. Append; never renumber.
//   • Question wording is PLAIN TEXT in the bank's own notation: a new line is
//     "\n", a fraction is "3/4", a mixed number is "1 1/6". No "_" or "^" —
//     the bank's renderer turns those into subscripts and superscripts.
//   • Speed is out of the syllabus (v1.123.0). Nothing here may say "speed" or
//     use km/h, m/s, m/min or cm/s; the tests run syllabus-hide.js over every
//     question to prove it.
//   • Each `los` id must exist in MOE_SYLLABUS (the tests read index.html).
// =====================================================================

export const TS_VERSION = "2027.1";
export const TS_TERM_LABEL = "Term 1 · 2027";
export const TS_PACK_TITLE = "Term 1 Starter Pack";
export const TS_SOURCE = "termStarter";
export const TS_CREATED_BY = "Term 1 Starter Pack";

// ---------------------------------------------------------------------
// The heuristics — the PSLE problem-solving toolkit, in the words the
// pupils are taught. `tip` is the hint button; `steps` is the routine.
// ---------------------------------------------------------------------
export const TS_HEURISTICS = {
  model: {
    name: "Draw a model", icon: "📊",
    tip: "Draw one bar for each person or thing. Line the bars up on the left so you can SEE who has more and by how much.",
    steps: ["Draw a bar for each quantity.", "Mark what you know and put a ? on what you need.", "Read the answer off the model."],
  },
  units: {
    name: "Units and parts", icon: "🧱",
    tip: "When one thing is 'times as many' as another, the smaller one is 1 unit. Count all the units and find what 1 unit is worth.",
    steps: ["Let the smallest quantity be 1 unit.", "Write every quantity in units.", "Total units = total amount, so find 1 unit.", "Multiply to get what the question asks."],
  },
  list: {
    name: "Make a systematic list", icon: "📋",
    tip: "Start from the smallest possibility and go up one at a time, so nothing is missed and nothing is counted twice.",
    steps: ["Decide what to change from row to row.", "Start from the smallest and go up in order.", "Cross out rows that break a rule.", "Count or read off the answer."],
  },
  backwards: {
    name: "Work backwards", icon: "⏪",
    tip: "You know the END. Undo each step in reverse order: + becomes −, − becomes +, × becomes ÷, ÷ becomes ×.",
    steps: ["Write the steps in order as a flow.", "Start from the end.", "Undo the LAST step first, using the opposite operation.", "Keep going until you reach the start."],
  },
  pattern: {
    name: "Look for a pattern", icon: "🔁",
    tip: "Find what changes from one term to the next. Is it the same jump each time?",
    steps: ["Write the terms in a row.", "Find the jump between neighbours.", "Check the jump works for every pair.", "Use the jump to reach the term you need."],
  },
  guess: {
    name: "Guess and check", icon: "🎯",
    tip: "Make a sensible guess, check it against the facts in a table, then adjust the guess up or down.",
    steps: ["Make a first guess.", "Check it against EVERY fact in a table.", "Too big or too small? Adjust.", "Stop when every fact is true."],
  },
  supposition: {
    name: "Make a supposition", icon: "🤔",
    tip: "Suppose they are ALL the same kind. Find how far off the total is, and how much each swap changes it.",
    steps: ["Suppose all are the same kind.", "Work out the total for that supposition.", "Find the difference from the real total.", "Divide by the change from one swap."],
  },
  beforeafter: {
    name: "Before and after", icon: "⏳",
    tip: "Draw the BEFORE and the AFTER. Find the quantity that did NOT change and make its units match.",
    steps: ["Write the ratio or units before.", "Write the ratio or units after.", "Find the quantity that stayed the same and make its units equal.", "The change in units is the change in amount."],
  },
  constdiff: {
    name: "Constant difference", icon: "↔️",
    tip: "When both go up (or both go down) by the same amount, the DIFFERENCE between them never changes.",
    steps: ["Find the difference now.", "It stays the same before and after.", "Match the difference to the units in the 'after' model.", "Find 1 unit, then the answer."],
  },
  consttotal: {
    name: "Constant total", icon: "⚖️",
    tip: "When things are only MOVED from one to another, the TOTAL stays the same.",
    steps: ["Find the total.", "It is the same after the move.", "Share the total into the units of the 'after' model.", "Find what moved from the change."],
  },
  diagram: {
    name: "Draw a diagram", icon: "✏️",
    tip: "Draw the objects (pizzas, ribbons, a number line). A picture makes the sharing or cutting easy to count.",
    steps: ["Draw what the question describes.", "Cut or share it on the drawing.", "Count the pieces or read the value."],
  },
  simplify: {
    name: "Simplify the problem", icon: "🪜",
    tip: "Break a long question into small steps. Answer one small question at a time.",
    steps: ["Split the question into small questions.", "Answer them in order.", "Use each answer in the next step."],
  },
  algebra: {
    name: "Use a letter", icon: "🔤",
    tip: "Let a letter stand for the unknown. Write each quantity using that letter, then put the expressions together.",
    steps: ["Choose the letter for the unknown.", "Write every quantity with the letter.", "Add like terms together.", "Substitute or solve."],
  },
};

// ---------------------------------------------------------------------
// One level per row. `terms` is the usual order of topics through the year
// (schools vary — Term 1 is what this pack is built for). `focus` is the
// heuristics the level's five problem sums practise.
// ---------------------------------------------------------------------
export const TS_LEVELS = [
  // ───────────────────────────── P1 ─────────────────────────────
  {
    level: "P1",
    name: "Primary 1",
    theme: "Numbers to 20 · number bonds · adding and taking away",
    terms: [
      ["Numbers to 10", "Number bonds", "Addition within 10", "Subtraction within 10"],
      ["Numbers to 20", "Addition and subtraction within 20", "Length (non-standard units)", "Ordinal numbers"],
      ["Numbers to 100", "Multiplication and division (pictures)", "2D shapes and patterns", "Picture graphs"],
      ["Money", "Time (hour and half hour)", "Mental calculation", "Revision"],
    ],
    focus: ["list", "model", "backwards", "pattern", "guess"],
    note: "Pupils start Primary 1 with counting and number bonds, so every problem sum stays within 20 and leans on drawing and listing.",
    drills: ["bond10", "add20", "sub20", "missing20", "spot"],
    questions: [
      {
        id: "ts27_p1_q1", n: 1, heuristic: "list", marks: 2,
        title: "Sweets in two boxes",
        topic: "Number bonds", los: ["P1.WN.1.8"],
        text: "Mei has 8 sweets. She puts all of them into Box A and Box B.\nEach box has at least 1 sweet. Box A has more sweets than Box B.\nHow many different ways can Mei put the sweets into the two boxes?",
        parts: [{ label: "", answer: "3", unit: "ways" }],
        expected: "3 ways",
        working: [
          "List Box B from the smallest number, 1, and go up.",
          "Box B 1, Box A 7 → 7 is more than 1 ✓",
          "Box B 2, Box A 6 → 6 is more than 2 ✓",
          "Box B 3, Box A 5 → 5 is more than 3 ✓",
          "Box B 4, Box A 4 → the same, not more ✗ (stop: Box A gets smaller from here)",
          "There are 3 ways.",
        ],
        app: {
          intro: "Let's list every way to split 8 sweets, one row at a time.",
          steps: [
            { say: "8 sweets go into two boxes. A number bond shows the two parts that make 8.", bars: [{ label: "All", parts: [{ w: 8, t: "8 sweets", c: "k" }] }] },
            { say: "Start Box B with the smallest number it can have: 1. Then Box A has 8 − 1 = 7.", table: { head: ["Box B", "Box A", "A more than B?"], rows: [["1", "7", "✓"]] }, line: "8 = 7 + 1" },
            { say: "Box B gets 2, so Box A gets 6. Still more in Box A.", table: { head: ["Box B", "Box A", "A more than B?"], rows: [["1", "7", "✓"], ["2", "6", "✓"]] }, line: "8 = 6 + 2" },
            { say: "Box B gets 3, so Box A gets 5.", table: { head: ["Box B", "Box A", "A more than B?"], rows: [["1", "7", "✓"], ["2", "6", "✓"], ["3", "5", "✓"]] }, line: "8 = 5 + 3" },
            { say: "Box B gets 4, so Box A gets 4. That is the SAME, not more — cross it out. After this Box A only gets smaller, so we stop.", table: { head: ["Box B", "Box A", "A more than B?"], rows: [["1", "7", "✓"], ["2", "6", "✓"], ["3", "5", "✓"], ["4", "4", "✗"]] }, line: "8 = 4 + 4 ✗" },
            { say: "Count the ticks: 3 ways.", answer: "3 ways" },
          ],
          tinker: { type: "split", whole: 8, names: ["Box A", "Box B"], rule: "a > b && b >= 1", ruleText: "Box A must have more, and Box B at least 1", unit: "sweets" },
        },
      },
      {
        id: "ts27_p1_q2", n: 2, heuristic: "model", marks: 2,
        title: "Ali and Ben's marbles",
        topic: "Addition and Subtraction", los: ["P1.WN.2.7", "P1.WN.2.1"],
        text: "Ali has 7 marbles. Ben has 4 more marbles than Ali.\n(a) How many marbles does Ben have?\n(b) How many marbles do they have altogether?",
        parts: [{ label: "(a)", answer: "11", unit: "marbles" }, { label: "(b)", answer: "18", unit: "marbles" }],
        expected: "(a) 11 marbles (b) 18 marbles",
        working: [
          "Draw Ali's bar: 7.",
          "Ben's bar is as long as Ali's, plus 4 more.",
          "(a) Ben: 7 + 4 = 11 marbles",
          "(b) Altogether: 7 + 11 = 18 marbles",
        ],
        app: {
          intro: "A comparison model: two bars lined up on the left.",
          steps: [
            { say: "Draw Ali's bar. It is 7 marbles long.", bars: [{ label: "Ali", parts: [{ w: 7, t: "7", c: "g" }] }] },
            { say: "Ben has the SAME as Ali, plus 4 more. Line his bar up under Ali's.", bars: [{ label: "Ali", parts: [{ w: 7, t: "7", c: "g" }] }, { label: "Ben", parts: [{ w: 7, t: "7", c: "b" }, { w: 4, t: "4 more", c: "o" }] }] },
            { say: "(a) Ben's bar is 7 + 4.", bars: [{ label: "Ali", parts: [{ w: 7, t: "7", c: "g" }] }, { label: "Ben", parts: [{ w: 7, t: "7", c: "b" }, { w: 4, t: "4", c: "o" }], right: "11" }], line: "(a) 7 + 4 = 11" },
            { say: "(b) Put the two bars together to find the total.", bars: [{ label: "Ali", parts: [{ w: 7, t: "7", c: "g" }], right: "7" }, { label: "Ben", parts: [{ w: 7, t: "7", c: "b" }, { w: 4, t: "4", c: "o" }], right: "11" }], brace: "Altogether ?", line: "(b) 7 + 11 = 18" },
            { say: "Ben has 11 marbles. Altogether they have 18 marbles.", answer: "(a) 11 (b) 18" },
          ],
          tinker: { type: "compare", names: ["Ali", "Ben"], a: 7, more: 4, max: 10, unit: "marbles" },
        },
      },
      {
        id: "ts27_p1_q3", n: 3, heuristic: "backwards", marks: 2,
        title: "Siti's stickers",
        topic: "Addition and Subtraction", los: ["P1.WN.2.3", "P1.WN.2.7"],
        text: "Siti had some stickers. She gave 5 stickers to her sister.\nThen she bought 3 more stickers. Now she has 10 stickers.\nHow many stickers did Siti have at first?",
        parts: [{ label: "", answer: "12", unit: "stickers" }],
        expected: "12 stickers",
        working: [
          "At first ? → give away 5 (− 5) → buy 3 (+ 3) → 10",
          "Undo the last step: 10 − 3 = 7",
          "Undo the first step: 7 + 5 = 12",
          "Siti had 12 stickers at first.",
        ],
        app: {
          intro: "We know the END (10). Walk the story backwards.",
          steps: [
            { say: "Write the story as a flow: start → − 5 → + 3 → 10.", flow: { start: "?", ops: ["− 5", "+ 3"], end: "10" } },
            { say: "The last thing she did was BUY 3. Undo it: take 3 away. 10 − 3 = 7.", flow: { start: "?", ops: ["− 5", "+ 3"], end: "10", back: ["7"] }, line: "10 − 3 = 7" },
            { say: "Before that she GAVE AWAY 5. Undo it: add 5 back. 7 + 5 = 12.", flow: { start: "12", ops: ["− 5", "+ 3"], end: "10", back: ["7", "12"] }, line: "7 + 5 = 12" },
            { say: "Check forwards: 12 − 5 = 7, 7 + 3 = 10 ✓. She had 12 stickers.", answer: "12 stickers" },
          ],
          tinker: { type: "machine", ops: [["-", 5], ["+", 3]], end: 10, min: 0, max: 20, label: "Stickers at first" },
        },
      },
      {
        id: "ts27_p1_q4", n: 4, heuristic: "pattern", marks: 2,
        title: "Counting back",
        topic: "Numbers up to 100", los: ["P1.WN.1.6"],
        text: "Look at the number pattern.\n20, 18, 16, 14, ____, ____\nWhat are the next two numbers?",
        parts: [{ label: "", answer: "12, 10", unit: "" }],
        expected: "12, 10",
        working: [
          "20 → 18 → 16 → 14: each number is 2 less than the one before.",
          "14 − 2 = 12",
          "12 − 2 = 10",
          "The next two numbers are 12 and 10.",
        ],
        app: {
          intro: "Find the jump between neighbours.",
          steps: [
            { say: "Write the numbers in a row.", seq: { terms: ["20", "18", "16", "14", "?", "?"] } },
            { say: "From 20 to 18 the number goes DOWN by 2.", seq: { terms: ["20", "18", "16", "14", "?", "?"], jumps: ["− 2"] } },
            { say: "Check every pair: down by 2 each time.", seq: { terms: ["20", "18", "16", "14", "?", "?"], jumps: ["− 2", "− 2", "− 2"] } },
            { say: "Keep the jump going: 14 − 2 = 12, then 12 − 2 = 10.", seq: { terms: ["20", "18", "16", "14", "12", "10"], jumps: ["− 2", "− 2", "− 2", "− 2", "− 2"] }, line: "14 − 2 = 12, 12 − 2 = 10" },
            { say: "The next two numbers are 12 and 10.", answer: "12, 10" },
          ],
          tinker: { type: "pattern", first: 20, step: -2, show: 4, label: "Find the next number" },
        },
      },
      {
        id: "ts27_p1_q5", n: 5, heuristic: "guess", marks: 2,
        title: "Two mystery numbers",
        topic: "Addition and Subtraction", los: ["P1.WN.2.7", "P1.WN.2.3"],
        text: "Two numbers add up to 12.\nThe bigger number is 4 more than the smaller number.\nWhat are the two numbers?",
        parts: [{ label: "Smaller", answer: "4", unit: "" }, { label: "Bigger", answer: "8", unit: "" }],
        expected: "4 and 8",
        working: [
          "Guess the smaller number, then the bigger number is 4 more.",
          "Smaller 2, bigger 6 → total 8 (too small)",
          "Smaller 3, bigger 7 → total 10 (too small)",
          "Smaller 4, bigger 8 → total 12 ✓",
          "The numbers are 4 and 8.",
        ],
        app: {
          intro: "Guess, check against BOTH facts, then adjust.",
          steps: [
            { say: "Guess the smaller number. The bigger number is always 4 more.", table: { head: ["Smaller", "Bigger (+4)", "Total", "12?"], rows: [] } },
            { say: "Try 2: the bigger is 6. 2 + 6 = 8. Too small — guess bigger.", table: { head: ["Smaller", "Bigger (+4)", "Total", "12?"], rows: [["2", "6", "8", "too small"]] } },
            { say: "Try 3: the bigger is 7. 3 + 7 = 10. Still too small.", table: { head: ["Smaller", "Bigger (+4)", "Total", "12?"], rows: [["2", "6", "8", "too small"], ["3", "7", "10", "too small"]] } },
            { say: "Try 4: the bigger is 8. 4 + 8 = 12. Both facts are true!", table: { head: ["Smaller", "Bigger (+4)", "Total", "12?"], rows: [["2", "6", "8", "too small"], ["3", "7", "10", "too small"], ["4", "8", "12", "✓"]] }, line: "4 + 8 = 12 and 8 − 4 = 4" },
            { say: "The two numbers are 4 and 8.", answer: "4 and 8" },
          ],
          tinker: { type: "guess", unknown: "Smaller number", min: 0, max: 12, cols: [{ h: "Bigger (+4)", f: "x + 4" }, { h: "Total", f: "x + x + 4" }], target: { col: 1, value: 12 } },
        },
      },
    ],
  },
  // ───────────────────────────── P2 ─────────────────────────────
  {
    level: "P2",
    name: "Primary 2",
    theme: "Numbers to 1000 · adding and subtracting 3-digit numbers · 2-step stories",
    terms: [
      ["Numbers to 1000", "Addition and subtraction within 1000", "Multiplication tables of 2, 3, 4, 5 and 10 (start)"],
      ["Multiplication and division", "Length, mass and volume", "Money"],
      ["Fractions (part of a whole)", "Time", "Picture graphs with scales"],
      ["2D and 3D shapes", "Mental calculation", "Revision"],
    ],
    focus: ["model", "backwards", "list", "pattern", "model"],
    note: "Term 1 builds 3-digit numbers and the column methods, so the problem sums are 2-step addition and subtraction stories.",
    drills: ["add3d", "sub3d", "times2to5", "div2to5", "spot"],
    questions: [
      {
        id: "ts27_p2_q1", n: 1, heuristic: "model", marks: 2,
        title: "Apples sold on two days",
        topic: "Addition and Subtraction", los: ["P2.WN.2.2", "P2.WN.2.1"],
        text: "A shop sold 348 apples on Monday.\nIt sold 129 fewer apples on Tuesday than on Monday.\nHow many apples did the shop sell on the two days?",
        parts: [{ label: "", answer: "567", unit: "apples" }],
        expected: "567 apples",
        working: [
          "Tuesday: 348 − 129 = 219 apples",
          "Both days: 348 + 219 = 567 apples",
        ],
        app: {
          intro: "'Fewer than' — Tuesday's bar is SHORTER than Monday's.",
          steps: [
            { say: "Draw Monday's bar: 348 apples.", bars: [{ label: "Mon", parts: [{ w: 348, t: "348", c: "g" }] }] },
            { say: "Tuesday sold 129 FEWER, so its bar stops 129 short of Monday's.", bars: [{ label: "Mon", parts: [{ w: 219, t: "", c: "g" }, { w: 129, t: "129", c: "g" }] }, { label: "Tue", parts: [{ w: 219, t: "?", c: "b" }, { w: 129, t: "129 fewer", c: "q" }] }] },
            { say: "Step 1: find Tuesday. 348 − 129 = 219.", bars: [{ label: "Mon", parts: [{ w: 219, t: "", c: "g" }, { w: 129, t: "129", c: "g" }], right: "348" }, { label: "Tue", parts: [{ w: 219, t: "219", c: "b" }, { w: 129, t: "", c: "q" }], right: "219" }], line: "348 − 129 = 219" },
            { say: "Step 2: add the two days. 348 + 219 = 567.", bars: [{ label: "Mon", parts: [{ w: 348, t: "348", c: "g" }] }, { label: "Tue", parts: [{ w: 219, t: "219", c: "b" }] }], brace: "Total ?", line: "348 + 219 = 567" },
            { say: "The shop sold 567 apples on the two days.", answer: "567 apples" },
          ],
          tinker: { type: "compare", names: ["Mon", "Tue"], a: 348, more: -129, max: 600, unit: "apples" },
        },
      },
      {
        id: "ts27_p2_q2", n: 2, heuristic: "backwards", marks: 2,
        title: "Mr Lim's stamps",
        topic: "Addition and Subtraction", los: ["P2.WN.2.2"],
        text: "Mr Lim had some stamps. He gave away 175 stamps.\nThen he bought 240 stamps. In the end he had 600 stamps.\nHow many stamps did Mr Lim have at first?",
        parts: [{ label: "", answer: "535", unit: "stamps" }],
        expected: "535 stamps",
        working: [
          "At first ? → − 175 → + 240 → 600",
          "Undo + 240: 600 − 240 = 360",
          "Undo − 175: 360 + 175 = 535",
          "He had 535 stamps at first.",
        ],
        app: {
          intro: "Start at the end and undo each step.",
          steps: [
            { say: "The story as a flow: start → − 175 → + 240 → 600.", flow: { start: "?", ops: ["− 175", "+ 240"], end: "600" } },
            { say: "Undo the LAST step (+ 240) by subtracting: 600 − 240 = 360.", flow: { start: "?", ops: ["− 175", "+ 240"], end: "600", back: ["360"] }, line: "600 − 240 = 360" },
            { say: "Undo − 175 by adding: 360 + 175 = 535.", flow: { start: "535", ops: ["− 175", "+ 240"], end: "600", back: ["360", "535"] }, line: "360 + 175 = 535" },
            { say: "Check: 535 − 175 = 360, 360 + 240 = 600 ✓.", answer: "535 stamps" },
          ],
          tinker: { type: "machine", ops: [["-", 175], ["+", 240]], end: 600, min: 175, max: 999, label: "Stamps at first" },
        },
      },
      {
        id: "ts27_p2_q3", n: 3, heuristic: "list", marks: 3,
        title: "Numbers from 4, 0 and 7",
        topic: "Numbers up to 1000", los: ["P2.WN.1.4", "P2.WN.1.2"],
        text: "Use each of the digits 4, 0 and 7 once to make 3-digit numbers.\n(a) What is the greatest number you can make?\n(b) What is the smallest number you can make?\n(c) What is the difference between the two numbers?",
        parts: [{ label: "(a)", answer: "740", unit: "" }, { label: "(b)", answer: "407", unit: "" }, { label: "(c)", answer: "333", unit: "" }],
        expected: "(a) 740 (b) 407 (c) 333",
        working: [
          "0 cannot be the hundreds digit, or the number has only 2 digits.",
          "Hundreds 4: 407, 470",
          "Hundreds 7: 704, 740",
          "(a) Greatest: 740",
          "(b) Smallest: 407",
          "(c) 740 − 407 = 333",
        ],
        app: {
          intro: "List the numbers in order of the hundreds digit.",
          steps: [
            { say: "A 3-digit number cannot start with 0 — '047' is really 47.", table: { head: ["Hundreds", "Numbers"], rows: [["0", "✗ not 3-digit"]] } },
            { say: "Hundreds digit 4: the other two digits can go either way.", table: { head: ["Hundreds", "Numbers"], rows: [["0", "✗ not 3-digit"], ["4", "407, 470"]] } },
            { say: "Hundreds digit 7.", table: { head: ["Hundreds", "Numbers"], rows: [["0", "✗ not 3-digit"], ["4", "407, 470"], ["7", "704, 740"]] } },
            { say: "Greatest: the biggest hundreds, then the biggest tens — 740. Smallest: 407.", line: "(a) 740   (b) 407" },
            { say: "Difference: 740 − 407 = 333.", line: "(c) 740 − 407 = 333", answer: "(a) 740 (b) 407 (c) 333" },
          ],
          tinker: { type: "digits", digits: [4, 0, 7] },
        },
      },
      {
        id: "ts27_p2_q4", n: 4, heuristic: "pattern", marks: 2,
        title: "The 8th number",
        topic: "Numbers up to 1000", los: ["P2.WN.1.5"],
        text: "Look at the number pattern.\n125, 150, 175, 200, ...\nWhat is the 8th number in the pattern?",
        parts: [{ label: "", answer: "300", unit: "" }],
        expected: "300",
        working: [
          "Each number is 25 more than the one before.",
          "5th: 225, 6th: 250, 7th: 275, 8th: 300",
          "The 8th number is 300.",
        ],
        app: {
          intro: "Find the jump, then count on to the 8th place.",
          steps: [
            { say: "Number the places: 1st, 2nd, 3rd, 4th…", seq: { terms: ["125", "150", "175", "200", "?", "?", "?", "?"], places: true } },
            { say: "125 → 150 → 175 → 200: up by 25 each time.", seq: { terms: ["125", "150", "175", "200", "?", "?", "?", "?"], jumps: ["+ 25", "+ 25", "+ 25"], places: true } },
            { say: "Keep adding 25 until the 8th place.", seq: { terms: ["125", "150", "175", "200", "225", "250", "275", "300"], jumps: ["+ 25", "+ 25", "+ 25", "+ 25", "+ 25", "+ 25", "+ 25"], places: true }, line: "200 → 225 → 250 → 275 → 300" },
            { say: "The 8th number is 300.", answer: "300" },
          ],
          tinker: { type: "pattern", first: 125, step: 25, show: 4, label: "Find the next number" },
        },
      },
      {
        id: "ts27_p2_q5", n: 5, heuristic: "model", marks: 3,
        title: "Making two jars equal",
        topic: "Addition and Subtraction", los: ["P2.WN.2.2"],
        text: "Jar A has 360 beads. Jar B has 280 beads.\nHow many beads must be moved from Jar A to Jar B so that both jars have the same number of beads?",
        parts: [{ label: "", answer: "40", unit: "beads" }],
        expected: "40 beads",
        working: [
          "Difference: 360 − 280 = 80",
          "Moving beads takes them OUT of A and puts them INTO B, so move half of the difference.",
          "Half of 80 is 40.",
          "Check: 360 − 40 = 320 and 280 + 40 = 320 ✓",
          "Move 40 beads.",
        ],
        app: {
          intro: "Moving beads makes A smaller AND B bigger at the same time.",
          steps: [
            { say: "Draw both jars as bars.", bars: [{ label: "A", parts: [{ w: 280, t: "280", c: "g" }, { w: 80, t: "80", c: "o" }], right: "360" }, { label: "B", parts: [{ w: 280, t: "280", c: "b" }], right: "280" }] },
            { say: "The extra part of A is 360 − 280 = 80.", bars: [{ label: "A", parts: [{ w: 280, t: "280", c: "g" }, { w: 80, t: "80 more", c: "o" }] }, { label: "B", parts: [{ w: 280, t: "280", c: "b" }] }], line: "360 − 280 = 80" },
            { say: "Cut the extra 80 into two equal halves. Keep one half in A, move the other half to B.", bars: [{ label: "A", parts: [{ w: 280, t: "280", c: "g" }, { w: 40, t: "40", c: "o" }, { w: 40, t: "40", c: "x" }] }, { label: "B", parts: [{ w: 280, t: "280", c: "b" }, { w: 40, t: "+ 40", c: "o" }] }], line: "80 = 40 + 40" },
            { say: "Now both jars have 320 beads.", bars: [{ label: "A", parts: [{ w: 280, t: "280", c: "g" }, { w: 40, t: "40", c: "o" }], right: "320" }, { label: "B", parts: [{ w: 280, t: "280", c: "b" }, { w: 40, t: "40", c: "o" }], right: "320" }], line: "360 − 40 = 320, 280 + 40 = 320 ✓" },
            { say: "Move 40 beads from Jar A to Jar B.", answer: "40 beads" },
          ],
          tinker: { type: "transfer", names: ["Jar A", "Jar B"], a: 360, b: 280, max: 100, goal: "equal", unit: "beads" },
        },
      },
    ],
  },
  // ───────────────────────────── P3 ─────────────────────────────
  {
    level: "P3",
    name: "Primary 3",
    theme: "Numbers to 10 000 · 4-digit addition and subtraction · tables of 6, 7, 8, 9",
    terms: [
      ["Numbers to 10 000", "Addition and subtraction within 10 000", "Multiplication tables of 6, 7, 8 and 9"],
      ["Multiplication and division (3 digits by 1 digit)", "Money", "Length, mass and volume"],
      ["Equivalent fractions", "Time", "Bar graphs"],
      ["Angles", "Perpendicular and parallel lines", "Area and perimeter"],
    ],
    focus: ["model", "simplify", "supposition", "units", "backwards"],
    note: "Term 1 is large numbers and the 6–9 tables, so the problem sums bring in 'times as many' units for the first time.",
    drills: ["tables6to9", "div6to9", "add4d", "sub4d", "divrem", "spot"],
    questions: [
      {
        id: "ts27_p3_q1", n: 1, heuristic: "model", marks: 3,
        title: "Red and blue beads",
        topic: "Addition and Subtraction", los: ["P3.WN.2.2", "P3.WN.2.1"],
        text: "A box has 3465 red beads.\nIt has 1278 more blue beads than red beads.\nHow many beads are there in the box altogether?",
        parts: [{ label: "", answer: "8208", unit: "beads" }],
        expected: "8208 beads",
        working: [
          "Blue: 3465 + 1278 = 4743",
          "Altogether: 3465 + 4743 = 8208 beads",
        ],
        app: {
          intro: "Two steps: find blue first, then the total.",
          steps: [
            { say: "Draw the red bar: 3465.", bars: [{ label: "Red", parts: [{ w: 3465, t: "3465", c: "o" }] }] },
            { say: "Blue has the same as red, plus 1278 more.", bars: [{ label: "Red", parts: [{ w: 3465, t: "3465", c: "o" }] }, { label: "Blue", parts: [{ w: 3465, t: "3465", c: "b" }, { w: 1278, t: "1278", c: "p" }] }] },
            { say: "Step 1: blue = 3465 + 1278 = 4743.", bars: [{ label: "Red", parts: [{ w: 3465, t: "3465", c: "o" }] }, { label: "Blue", parts: [{ w: 3465, t: "3465", c: "b" }, { w: 1278, t: "1278", c: "p" }], right: "4743" }], line: "3465 + 1278 = 4743" },
            { say: "Step 2: altogether = 3465 + 4743 = 8208.", bars: [{ label: "Red", parts: [{ w: 3465, t: "3465", c: "o" }] }, { label: "Blue", parts: [{ w: 4743, t: "4743", c: "b" }] }], brace: "Altogether ?", line: "3465 + 4743 = 8208" },
            { say: "There are 8208 beads altogether.", answer: "8208 beads" },
          ],
          tinker: { type: "compare", names: ["Red", "Blue"], a: 3465, more: 1278, max: 5000, unit: "beads" },
        },
      },
      {
        id: "ts27_p3_q2", n: 2, heuristic: "simplify", marks: 3,
        title: "Boxes of cupcakes",
        topic: "Multiplication and Division", los: ["P3.WN.3.5", "P3.WN.3.2"],
        text: "Mrs Tan baked 56 cupcakes. She packed them equally into boxes of 8.\nShe sold each box for $9.\nHow much money did she collect if she sold all the boxes?",
        parts: [{ label: "", answer: "63", unit: "$" }],
        expected: "$63",
        working: [
          "Number of boxes: 56 ÷ 8 = 7",
          "Money: 7 × $9 = $63",
        ],
        app: {
          intro: "Break it into two small questions.",
          steps: [
            { say: "Small question 1: how many boxes? Share 56 cupcakes into groups of 8.", groups: { total: 56, size: 8, show: 0 } },
            { say: "8, 16, 24, 32, 40, 48, 56 — that is 7 groups of 8.", groups: { total: 56, size: 8, show: 7 }, line: "56 ÷ 8 = 7 boxes" },
            { say: "Small question 2: 7 boxes at $9 each.", bars: [{ label: "$", parts: [{ w: 9, t: "$9", c: "g" }, { w: 9, t: "$9", c: "g" }, { w: 9, t: "$9", c: "g" }, { w: 9, t: "$9", c: "g" }, { w: 9, t: "$9", c: "g" }, { w: 9, t: "$9", c: "g" }, { w: 9, t: "$9", c: "g" }], right: "?" }], line: "7 × $9 = $63" },
            { say: "She collected $63.", answer: "$63" },
          ],
          tinker: { type: "groups", total: 56, size: 8, price: 9 },
        },
      },
      {
        id: "ts27_p3_q3", n: 3, heuristic: "supposition", marks: 3,
        title: "Tricycles and bicycles",
        topic: "Multiplication and Division", los: ["P3.WN.3.5"],
        text: "There are 9 tricycles and bicycles in a shop.\nThere are 22 wheels altogether.\nHow many tricycles are there?",
        parts: [{ label: "", answer: "4", unit: "tricycles" }],
        expected: "4 tricycles",
        working: [
          "Suppose all 9 are bicycles: 9 × 2 = 18 wheels.",
          "Wheels missing: 22 − 18 = 4",
          "Each tricycle has 1 more wheel than a bicycle.",
          "Tricycles: 4 ÷ 1 = 4",
          "Check: 4 × 3 + 5 × 2 = 12 + 10 = 22 ✓",
        ],
        app: {
          intro: "Suppose they are ALL bicycles, then fix the wheels.",
          steps: [
            { say: "Suppose all 9 are bicycles. 9 × 2 = 18 wheels.", table: { head: ["Tricycles", "Bicycles", "Wheels"], rows: [["0", "9", "18"]] }, line: "9 × 2 = 18" },
            { say: "But there are 22 wheels. We are 22 − 18 = 4 wheels short.", line: "22 − 18 = 4" },
            { say: "Change one bicycle into a tricycle: 1 more wheel each time.", table: { head: ["Tricycles", "Bicycles", "Wheels"], rows: [["0", "9", "18"], ["1", "8", "19"], ["2", "7", "20"]] } },
            { say: "We need 4 more wheels, so change 4 bicycles into tricycles.", table: { head: ["Tricycles", "Bicycles", "Wheels"], rows: [["0", "9", "18"], ["1", "8", "19"], ["2", "7", "20"], ["3", "6", "21"], ["4", "5", "22 ✓"]] }, line: "4 ÷ 1 = 4 tricycles" },
            { say: "There are 4 tricycles (and 5 bicycles).", answer: "4 tricycles" },
          ],
          tinker: { type: "guess", unknown: "Tricycles", min: 0, max: 9, cols: [{ h: "Bicycles", f: "9 - x" }, { h: "Wheels", f: "3 * x + 2 * (9 - x)" }], target: { col: 1, value: 22 } },
        },
      },
      {
        id: "ts27_p3_q4", n: 4, heuristic: "units", marks: 3,
        title: "Three times as many stickers",
        topic: "Multiplication and Division", los: ["P3.WN.3.5", "P3.WN.3.4"],
        text: "Ahmad has 3 times as many stickers as Ben.\nThey have 96 stickers altogether.\nHow many stickers does Ahmad have?",
        parts: [{ label: "", answer: "72", unit: "stickers" }],
        expected: "72 stickers",
        working: [
          "Ben: 1 unit. Ahmad: 3 units. Altogether: 4 units.",
          "4 units = 96",
          "1 unit = 96 ÷ 4 = 24",
          "Ahmad: 3 units = 3 × 24 = 72 stickers",
        ],
        app: {
          intro: "The smaller amount is 1 unit.",
          steps: [
            { say: "Ben has 1 unit. Ahmad has 3 times as many: 3 units.", bars: [{ label: "Ben", parts: [{ w: 1, t: "1u", c: "b" }] }, { label: "Ahmad", parts: [{ w: 1, t: "1u", c: "g" }, { w: 1, t: "1u", c: "g" }, { w: 1, t: "1u", c: "g" }] }] },
            { say: "Altogether that is 4 units, and 4 units are 96 stickers.", bars: [{ label: "Ben", parts: [{ w: 1, t: "1u", c: "b" }] }, { label: "Ahmad", parts: [{ w: 1, t: "1u", c: "g" }, { w: 1, t: "1u", c: "g" }, { w: 1, t: "1u", c: "g" }] }], brace: "96", line: "4 units = 96" },
            { say: "1 unit = 96 ÷ 4 = 24.", bars: [{ label: "Ben", parts: [{ w: 1, t: "24", c: "b" }] }, { label: "Ahmad", parts: [{ w: 1, t: "24", c: "g" }, { w: 1, t: "24", c: "g" }, { w: 1, t: "24", c: "g" }] }], line: "1 unit = 96 ÷ 4 = 24" },
            { say: "Ahmad has 3 units: 3 × 24 = 72.", line: "3 units = 3 × 24 = 72", answer: "72 stickers" },
          ],
          tinker: { type: "units", names: ["Ben", "Ahmad"], units: [1, 3], total: 96, unit: "stickers" },
        },
      },
      {
        id: "ts27_p3_q5", n: 5, heuristic: "backwards", marks: 2,
        title: "Think of a number",
        topic: "Multiplication and Division", los: ["P3.WN.3.2", "P3.WN.3.5"],
        text: "Jia Hui thinks of a number. She multiplies it by 7, then subtracts 15.\nThe answer is 48.\nWhat number did Jia Hui think of?",
        parts: [{ label: "", answer: "9", unit: "" }],
        expected: "9",
        working: [
          "? → × 7 → − 15 → 48",
          "Undo − 15: 48 + 15 = 63",
          "Undo × 7: 63 ÷ 7 = 9",
          "The number is 9.",
        ],
        app: {
          intro: "Undo the operations in reverse order.",
          steps: [
            { say: "The flow: ? → × 7 → − 15 → 48.", flow: { start: "?", ops: ["× 7", "− 15"], end: "48" } },
            { say: "Undo − 15 by adding 15: 48 + 15 = 63.", flow: { start: "?", ops: ["× 7", "− 15"], end: "48", back: ["63"] }, line: "48 + 15 = 63" },
            { say: "Undo × 7 by dividing by 7: 63 ÷ 7 = 9.", flow: { start: "9", ops: ["× 7", "− 15"], end: "48", back: ["63", "9"] }, line: "63 ÷ 7 = 9" },
            { say: "Check: 9 × 7 = 63, 63 − 15 = 48 ✓.", answer: "9" },
          ],
          tinker: { type: "machine", ops: [["*", 7], ["-", 15]], end: 48, min: 3, max: 15, label: "Your number" },
        },
      },
    ],
  },
  // ───────────────────────────── P4 ─────────────────────────────
  {
    level: "P4",
    name: "Primary 4",
    theme: "Numbers to 100 000 · factors and multiples · 3-step four operations",
    terms: [
      ["Numbers to 100 000 and rounding", "Factors and multiples", "Four operations (3-step word problems)"],
      ["Fractions (mixed numbers, fraction of a set)", "Tables and line graphs", "Angles"],
      ["Decimals", "Rectangle and square", "Area and perimeter"],
      ["Time (24-hour clock)", "Line symmetry", "Revision"],
    ],
    focus: ["list", "list", "diagram", "simplify", "supposition"],
    note: "Term 1 is factors, multiples and rounding — perfect for systematic lists and number lines.",
    drills: ["isfactor", "hcf", "lcm", "mul4x1", "mul3x2", "round", "spot"],
    questions: [
      {
        id: "ts27_p4_q1", n: 1, heuristic: "list", marks: 2,
        title: "When do the buses meet?",
        topic: "Factors and Multiples", los: ["P4.WN.2.5"],
        text: "Bus A leaves the interchange every 6 minutes. Bus B leaves every 8 minutes.\nBoth buses leave the interchange together at 7.00 a.m.\nWhen will they next leave together?",
        parts: [{ label: "", answer: "7.24 a.m.", unit: "", kind: "time" }],
        expected: "7.24 a.m.",
        working: [
          "Bus A leaves after 6, 12, 18, 24, 30 … minutes",
          "Bus B leaves after 8, 16, 24, 32 … minutes",
          "The first common multiple is 24.",
          "24 minutes after 7.00 a.m. is 7.24 a.m.",
        ],
        app: {
          intro: "List the multiples of 6 and 8 side by side.",
          steps: [
            { say: "Bus A: every 6 minutes. List the multiples of 6.", table: { head: ["Bus A (6)", "Bus B (8)"], rows: [["6", ""], ["12", ""], ["18", ""], ["24", ""], ["30", ""]] } },
            { say: "Bus B: every 8 minutes. List the multiples of 8.", table: { head: ["Bus A (6)", "Bus B (8)"], rows: [["6", "8"], ["12", "16"], ["18", "24"], ["24", "32"], ["30", "40"]] } },
            { say: "24 is in BOTH lists — the first common multiple.", table: { head: ["Bus A (6)", "Bus B (8)"], rows: [["6", "8"], ["12", "16"], ["18", "24 ★"], ["24 ★", "32"], ["30", "40"]] }, line: "Common multiple of 6 and 8: 24" },
            { say: "24 minutes after 7.00 a.m. is 7.24 a.m.", line: "7.00 a.m. + 24 min = 7.24 a.m.", answer: "7.24 a.m." },
          ],
          tinker: { type: "multiples", a: 6, b: 8, upto: 60 },
        },
      },
      {
        id: "ts27_p4_q2", n: 2, heuristic: "list", marks: 3,
        title: "Pencils and erasers in bags",
        topic: "Factors and Multiples", los: ["P4.WN.2.3", "P4.WN.2.1"],
        text: "Miss Ong has 36 pencils and 48 erasers. She packs all of them into bags.\nEvery bag has the same number of pencils and the same number of erasers.\n(a) What is the greatest number of bags she can pack?\n(b) How many erasers are there in each bag?",
        parts: [{ label: "(a)", answer: "12", unit: "bags" }, { label: "(b)", answer: "4", unit: "erasers" }],
        expected: "(a) 12 bags (b) 4 erasers",
        working: [
          "Factors of 36: 1, 2, 3, 4, 6, 9, 12, 18, 36",
          "Factors of 48: 1, 2, 3, 4, 6, 8, 12, 16, 24, 48",
          "Common factors: 1, 2, 3, 4, 6, 12 — the greatest is 12.",
          "(a) 12 bags",
          "(b) 48 ÷ 12 = 4 erasers in each bag",
        ],
        app: {
          intro: "The number of bags must divide BOTH 36 and 48.",
          steps: [
            { say: "List the factors of 36 in pairs: 1 × 36, 2 × 18, 3 × 12, 4 × 9, 6 × 6.", table: { head: ["Factors of 36"], rows: [["1, 2, 3, 4, 6, 9, 12, 18, 36"]] } },
            { say: "List the factors of 48: 1 × 48, 2 × 24, 3 × 16, 4 × 12, 6 × 8.", table: { head: ["Factors of 36", "Factors of 48"], rows: [["1, 2, 3, 4, 6, 9, 12, 18, 36", "1, 2, 3, 4, 6, 8, 12, 16, 24, 48"]] } },
            { say: "Common factors: 1, 2, 3, 4, 6, 12. The greatest is 12.", line: "Greatest common factor = 12 → 12 bags" },
            { say: "Each bag: 36 ÷ 12 = 3 pencils and 48 ÷ 12 = 4 erasers.", line: "48 ÷ 12 = 4 erasers", answer: "(a) 12 (b) 4" },
          ],
          tinker: { type: "factors", a: 36, b: 48 },
        },
      },
      {
        id: "ts27_p4_q3", n: 3, heuristic: "diagram", marks: 2,
        title: "Rounded to 45 300",
        topic: "Numbers up to 100 000", los: ["P4.WN.1.5"],
        text: "A whole number is 45 300 when it is rounded to the nearest 100.\n(a) What is the smallest the number can be?\n(b) What is the greatest the number can be?",
        parts: [{ label: "(a)", answer: "45250", unit: "" }, { label: "(b)", answer: "45349", unit: "" }],
        expected: "(a) 45 250 (b) 45 349",
        working: [
          "Draw a number line from 45 200 to 45 400 with 45 300 in the middle.",
          "Halfway points: 45 250 and 45 350.",
          "45 250 rounds UP to 45 300 — it is the smallest.",
          "45 350 rounds up to 45 400, so the greatest is 45 349.",
        ],
        app: {
          intro: "A number line shows which numbers round to 45 300.",
          steps: [
            { say: "Draw a number line: 45 200, 45 300, 45 400.", line: "45 200 ——— 45 300 ——— 45 400", numline: { from: 45200, to: 45400, marks: [45200, 45300, 45400] } },
            { say: "The halfway points are 45 250 and 45 350.", numline: { from: 45200, to: 45400, marks: [45200, 45250, 45300, 45350, 45400], band: null } },
            { say: "From 45 250 up to 45 349 the number is closer to 45 300 (a 5 in the tens rounds UP).", numline: { from: 45200, to: 45400, marks: [45200, 45250, 45300, 45350, 45400], band: [45250, 45349] }, line: "45 250 → 45 300 ✓   45 350 → 45 400 ✗" },
            { say: "Smallest 45 250, greatest 45 349.", answer: "(a) 45 250 (b) 45 349" },
          ],
          tinker: { type: "round", place: 100, from: 45200, to: 45400, target: 45300 },
        },
      },
      {
        id: "ts27_p4_q4", n: 4, heuristic: "simplify", marks: 3,
        title: "The baker's buns",
        topic: "Four Operations", los: ["P4.WN.3.3", "P4.WN.3.2"],
        text: "A baker baked 1248 buns. She packed them into bags of 6 and sold each bag for $4.\nShe sold all except 15 bags.\nHow much money did she receive?",
        parts: [{ label: "", answer: "772", unit: "$" }],
        expected: "$772",
        working: [
          "Bags: 1248 ÷ 6 = 208",
          "Bags sold: 208 − 15 = 193",
          "Money: 193 × $4 = $772",
        ],
        app: {
          intro: "Three small questions, one after another.",
          steps: [
            { say: "How many bags? 1248 ÷ 6 = 208.", line: "1248 ÷ 6 = 208 bags", bars: [{ label: "Bags", parts: [{ w: 208, t: "208 bags", c: "g" }] }] },
            { say: "How many were sold? All except 15: 208 − 15 = 193.", bars: [{ label: "Bags", parts: [{ w: 193, t: "193 sold", c: "g" }, { w: 15, t: "15", c: "x" }] }], line: "208 − 15 = 193 bags sold" },
            { say: "How much money? 193 bags × $4 = $772.", line: "193 × $4 = $772" },
            { say: "She received $772.", answer: "$772" },
          ],
          tinker: { type: "chain", start: 1248, ops: [["/", 6, "bags of 6"], ["-", 15, "15 bags not sold"], ["*", 4, "$4 a bag"]], prefix: ["", "", "$"] },
        },
      },
      {
        id: "ts27_p4_q5", n: 5, heuristic: "supposition", marks: 3,
        title: "Adult and child tickets",
        topic: "Four Operations", los: ["P4.WN.3.3"],
        text: "Mrs Koh paid $78 for 12 tickets.\nAn adult ticket cost $8 and a child ticket cost $5.\nHow many adult tickets did she buy?",
        parts: [{ label: "", answer: "6", unit: "adult tickets" }],
        expected: "6 adult tickets",
        working: [
          "Suppose all 12 are child tickets: 12 × $5 = $60",
          "Difference: $78 − $60 = $18",
          "Each adult ticket costs $8 − $5 = $3 more.",
          "Adult tickets: $18 ÷ $3 = 6",
          "Check: 6 × $8 + 6 × $5 = $48 + $30 = $78 ✓",
        ],
        app: {
          intro: "Suppose every ticket is a child ticket.",
          steps: [
            { say: "All 12 child tickets would cost 12 × $5 = $60.", line: "12 × $5 = $60" },
            { say: "She paid $78, which is $18 more.", line: "$78 − $60 = $18" },
            { say: "Swapping one child ticket for an adult ticket adds $8 − $5 = $3.", table: { head: ["Adult", "Child", "Cost"], rows: [["0", "12", "$60"], ["1", "11", "$63"], ["2", "10", "$66"]] }, line: "$8 − $5 = $3 per swap" },
            { say: "$18 ÷ $3 = 6 swaps, so 6 adult tickets.", table: { head: ["Adult", "Child", "Cost"], rows: [["0", "12", "$60"], ["1", "11", "$63"], ["2", "10", "$66"], ["…", "…", "…"], ["6", "6", "$78 ✓"]] }, line: "$18 ÷ $3 = 6" },
            { say: "She bought 6 adult tickets.", answer: "6 adult tickets" },
          ],
          tinker: { type: "guess", unknown: "Adult tickets", min: 0, max: 12, cols: [{ h: "Child tickets", f: "12 - x" }, { h: "Cost ($)", f: "8 * x + 5 * (12 - x)" }], target: { col: 1, value: 78 } },
        },
      },
    ],
  },
  // ───────────────────────────── P5 ─────────────────────────────
  {
    level: "P5",
    name: "Primary 5",
    theme: "Numbers to 10 million · four operations · fraction and division",
    terms: [
      ["Whole numbers to 10 million", "Four operations (× ÷ by 10, 100, 1000; order of operations)", "Fraction and division"],
      ["Four operations on fractions", "Area of triangle", "Ratio"],
      ["Decimals (× ÷ by 10, 100, 1000)", "Percentage", "Volume of cube and cuboid"],
      ["Rate", "Angles and triangles", "Average"],
    ],
    focus: ["diagram", "simplify", "constdiff", "consttotal", "model"],
    note: "P5 is where the PSLE heuristics get serious: constant difference and constant total start here.",
    drills: ["x10s", "orderops", "frdiv", "bigwords", "spot"],
    questions: [
      {
        id: "ts27_p5_q1", n: 1, heuristic: "diagram", marks: 3,
        title: "Sharing pizzas",
        topic: "Fraction and Division", los: ["P5.FR.1.1"],
        text: "4 pizzas are shared equally among 6 children.\n(a) What fraction of a pizza does each child get? Give your answer in its simplest form.\n(b) 3 more pizzas are added and shared equally among the same 6 children. How many pizzas does each child get altogether?",
        parts: [{ label: "(a)", answer: "2/3", unit: "pizza", kind: "fraction" }, { label: "(b)", answer: "1 1/6", unit: "pizzas", kind: "fraction" }],
        expected: "(a) 2/3 (b) 1 1/6",
        working: [
          "(a) 4 ÷ 6 = 4/6 = 2/3 of a pizza",
          "(b) 4 + 3 = 7 pizzas",
          "7 ÷ 6 = 7/6 = 1 1/6 pizzas",
        ],
        app: {
          intro: "A whole number divided by a whole number is a fraction.",
          steps: [
            { say: "Cut each of the 4 pizzas into 6 equal slices — one slice for each child from every pizza.", pies: { count: 4, cut: 6, take: 0 } },
            { say: "Each child takes 1 slice from each pizza: 4 slices of a sixth.", pies: { count: 4, cut: 6, take: 1 }, line: "4 ÷ 6 = 4/6" },
            { say: "4/6 simplifies to 2/3 (divide top and bottom by 2).", line: "4/6 = 2/3 of a pizza" },
            { say: "(b) Now there are 7 pizzas. Each child gets 7 slices of a sixth.", pies: { count: 7, cut: 6, take: 1 }, line: "7 ÷ 6 = 7/6 = 1 1/6 pizzas" },
            { say: "(a) 2/3 of a pizza  (b) 1 1/6 pizzas.", answer: "(a) 2/3 (b) 1 1/6" },
          ],
          tinker: { type: "share", items: 4, people: 6, maxItems: 12, maxPeople: 12, noun: "pizza" },
        },
      },
      {
        id: "ts27_p5_q2", n: 2, heuristic: "simplify", marks: 3,
        title: "Cartons of bottles",
        topic: "Four Operations", los: ["P5.WN.2.1", "P5.WN.2.4"],
        text: "A factory makes 2450 bottles every hour. It runs 8 hours a day for 30 days.\nThe bottles are packed into cartons of 100.\nHow many cartons are needed for all the bottles?",
        parts: [{ label: "", answer: "5880", unit: "cartons" }],
        expected: "5880 cartons",
        working: [
          "Bottles in a day: 2450 × 8 = 19 600",
          "Bottles in 30 days: 19 600 × 30 = 588 000",
          "Cartons: 588 000 ÷ 100 = 5880",
        ],
        app: {
          intro: "Multiply by 30 = multiply by 3, then by 10. Divide by 100 = drop two zeros.",
          steps: [
            { say: "Bottles in one day: 2450 × 8 = 19 600.", line: "2450 × 8 = 19 600" },
            { say: "× 30 is × 3 then × 10: 19 600 × 3 = 58 800, then × 10 = 588 000.", line: "19 600 × 30 = 588 000" },
            { say: "÷ 100 moves every digit two places to the right: 588 000 ÷ 100 = 5880.", line: "588 000 ÷ 100 = 5880", placevalue: { from: "588000", to: "5880" } },
            { say: "5880 cartons are needed.", answer: "5880 cartons" },
          ],
          tinker: { type: "chain", start: 2450, ops: [["*", 8, "8 hours"], ["*", 30, "30 days"], ["/", 100, "cartons of 100"]], prefix: ["", "", ""] },
        },
      },
      {
        id: "ts27_p5_q3", n: 3, heuristic: "constdiff", marks: 3,
        title: "Three times as old",
        topic: "Four Operations", los: ["P5.WN.2.4"],
        text: "Mr Tan is 42 years old. His son is 12 years old.\nIn how many years' time will Mr Tan be 3 times as old as his son?",
        parts: [{ label: "", answer: "3", unit: "years" }],
        expected: "3 years",
        working: [
          "The age difference never changes: 42 − 12 = 30 years.",
          "When Mr Tan is 3 times as old: son 1 unit, Mr Tan 3 units, difference 2 units.",
          "2 units = 30 → 1 unit = 15",
          "The son will be 15: 15 − 12 = 3 years' time.",
        ],
        app: {
          intro: "Both get older by the same number of years, so the GAP stays the same.",
          steps: [
            { say: "Now: Mr Tan 42, son 12. The gap is 30 years.", bars: [{ label: "Son", parts: [{ w: 12, t: "12", c: "b" }] }, { label: "Mr Tan", parts: [{ w: 12, t: "12", c: "g" }, { w: 30, t: "gap 30", c: "o" }] }], line: "42 − 12 = 30" },
            { say: "Later: Mr Tan is 3 times as old — son 1 unit, Mr Tan 3 units.", bars: [{ label: "Son", parts: [{ w: 15, t: "1u", c: "b" }] }, { label: "Mr Tan", parts: [{ w: 15, t: "1u", c: "g" }, { w: 15, t: "1u", c: "o" }, { w: 15, t: "1u", c: "o" }] }] },
            { say: "The gap is 2 units, and the gap is still 30 years. 2 units = 30, 1 unit = 15.", bars: [{ label: "Son", parts: [{ w: 15, t: "15", c: "b" }] }, { label: "Mr Tan", parts: [{ w: 15, t: "15", c: "g" }, { w: 30, t: "2u = 30", c: "o" }] }], line: "2 units = 30, 1 unit = 15" },
            { say: "The son will be 15, so that is 15 − 12 = 3 years from now. Check: 45 = 3 × 15 ✓.", line: "15 − 12 = 3", answer: "3 years" },
          ],
          tinker: { type: "ages", a: 42, b: 12, times: 3, names: ["Mr Tan", "Son"], max: 20 },
        },
      },
      {
        id: "ts27_p5_q4", n: 4, heuristic: "consttotal", marks: 4,
        title: "Moving marbles",
        topic: "Four Operations", los: ["P5.WN.2.4"],
        text: "Box A had 1360 marbles and Box B had 860 marbles.\nSome marbles were moved from Box A to Box B.\nThen Box B had 3 times as many marbles as Box A.\nHow many marbles were moved?",
        parts: [{ label: "", answer: "805", unit: "marbles" }],
        expected: "805 marbles",
        working: [
          "Total: 1360 + 860 = 2220 (it does not change when marbles are moved)",
          "After: A 1 unit, B 3 units, total 4 units",
          "4 units = 2220 → 1 unit = 555",
          "Box A after: 555. Moved: 1360 − 555 = 805 marbles",
        ],
        app: {
          intro: "Marbles only MOVE, so the total stays the same.",
          steps: [
            { say: "Before: A 1360, B 860. Total 2220.", bars: [{ label: "A", parts: [{ w: 1360, t: "1360", c: "g" }] }, { label: "B", parts: [{ w: 860, t: "860", c: "b" }] }], line: "1360 + 860 = 2220" },
            { say: "After: B has 3 times as many as A. A is 1 unit, B is 3 units — 4 units in total.", bars: [{ label: "A", parts: [{ w: 555, t: "1u", c: "g" }] }, { label: "B", parts: [{ w: 555, t: "1u", c: "b" }, { w: 555, t: "1u", c: "b" }, { w: 555, t: "1u", c: "b" }] }], brace: "2220" },
            { say: "4 units = 2220, so 1 unit = 555. Box A has 555 after the move.", bars: [{ label: "A", parts: [{ w: 555, t: "555", c: "g" }, { w: 805, t: "moved", c: "x" }] }, { label: "B", parts: [{ w: 1665, t: "1665", c: "b" }] }], line: "1 unit = 2220 ÷ 4 = 555" },
            { say: "Box A went from 1360 to 555. 1360 − 555 = 805 marbles moved. Check: B 860 + 805 = 1665 = 3 × 555 ✓.", line: "1360 − 555 = 805", answer: "805 marbles" },
          ],
          tinker: { type: "transfer", names: ["Box A", "Box B"], a: 1360, b: 860, max: 1360, goal: "times3", unit: "marbles" },
        },
      },
      {
        id: "ts27_p5_q5", n: 5, heuristic: "model", marks: 3,
        title: "A laptop and 4 speakers",
        topic: "Four Operations", los: ["P5.WN.2.4"],
        text: "Jun spent $1250 on a laptop and 4 identical speakers.\nThe laptop cost $770 more than the 4 speakers together.\nHow much did one speaker cost?",
        parts: [{ label: "", answer: "60", unit: "$" }],
        expected: "$60",
        working: [
          "Take away the extra $770: $1250 − $770 = $480",
          "That is 2 equal bars (the 4 speakers, twice): $480 ÷ 2 = $240 for 4 speakers",
          "1 speaker: $240 ÷ 4 = $60",
        ],
        app: {
          intro: "A sum-and-difference model.",
          steps: [
            { say: "Draw the 4 speakers as one bar. The laptop is the same bar plus $770.", bars: [{ label: "4 spk", parts: [{ w: 240, t: "?", c: "b" }] }, { label: "Laptop", parts: [{ w: 240, t: "?", c: "g" }, { w: 770, t: "$770", c: "o" }] }], brace: "$1250" },
            { say: "Take away the $770 extra. What is left is 2 equal bars.", bars: [{ label: "4 spk", parts: [{ w: 240, t: "?", c: "b" }] }, { label: "Laptop", parts: [{ w: 240, t: "?", c: "g" }, { w: 770, t: "$770", c: "x" }] }], line: "$1250 − $770 = $480" },
            { say: "2 bars = $480, so 1 bar (the 4 speakers) = $240.", bars: [{ label: "4 spk", parts: [{ w: 240, t: "$240", c: "b" }] }, { label: "Laptop", parts: [{ w: 240, t: "$240", c: "g" }, { w: 770, t: "$770", c: "o" }] }], line: "$480 ÷ 2 = $240" },
            { say: "1 speaker = $240 ÷ 4 = $60.", bars: [{ label: "4 spk", parts: [{ w: 60, t: "$60", c: "b" }, { w: 60, t: "$60", c: "b" }, { w: 60, t: "$60", c: "b" }, { w: 60, t: "$60", c: "b" }] }], line: "$240 ÷ 4 = $60", answer: "$60" },
          ],
          tinker: { type: "sumdiff", total: 1250, diff: 770, names: ["4 speakers", "Laptop"], split: 4 },
        },
      },
    ],
  },
  // ───────────────────────────── P6 ─────────────────────────────
  {
    level: "P6",
    name: "Primary 6 · PSLE year",
    theme: "Algebra · dividing fractions · ratio (PSLE year)",
    terms: [
      ["Algebra", "Fractions (÷)", "Ratio (changing ratios)", "Percentage"],
      ["Circles", "Volume of cube and cuboid", "Special quadrilaterals"],
      ["Pie charts", "Nets", "Prelim exams"],
      ["PSLE (written papers)", "Revision"],
    ],
    focus: ["algebra", "diagram", "units", "beforeafter", "constdiff"],
    note: "PSLE year starts with algebra, fraction division and ratio. Speed is no longer in the syllabus, so it is not here.",
    drills: ["algsub", "algsimplify", "algsolve", "frdivfr", "ratiosimp", "ratioshare", "spot"],
    questions: [
      {
        id: "ts27_p6_q1", n: 1, heuristic: "algebra", marks: 3,
        title: "Pens and files",
        topic: "Algebra", los: ["P6.ALG.1.2", "P6.ALG.1.3", "P6.ALG.1.4"],
        text: "A pen costs $y. A file costs $3 more than a pen.\nSam buys 4 pens and 2 files.\n(a) Find the total amount Sam pays, in terms of y, in its simplest form.\n(b) If y = 2, how much does Sam pay?",
        parts: [{ label: "(a)", answer: "6y + 6", unit: "$", kind: "algebra" }, { label: "(b)", answer: "18", unit: "$" }],
        expected: "(a) $(6y + 6) (b) $18",
        working: [
          "1 file: $(y + 3)",
          "4 pens: $4y",
          "2 files: $(y + 3) + $(y + 3) = $(2y + 6)",
          "(a) Total: 4y + 2y + 6 = $(6y + 6)",
          "(b) 6 × 2 + 6 = 12 + 6 = $18",
        ],
        app: {
          intro: "Let y stand for the cost of a pen, then build every cost from it.",
          steps: [
            { say: "1 pen = y. 1 file = y + 3.", bars: [{ label: "Pen", parts: [{ w: 2, t: "y", c: "g" }] }, { label: "File", parts: [{ w: 2, t: "y", c: "b" }, { w: 1.5, t: "3", c: "o" }] }] },
            { say: "4 pens = 4y.", bars: [{ label: "4 pens", parts: [{ w: 2, t: "y", c: "g" }, { w: 2, t: "y", c: "g" }, { w: 2, t: "y", c: "g" }, { w: 2, t: "y", c: "g" }] }], line: "4 pens: 4y" },
            { say: "2 files = (y + 3) + (y + 3) = 2y + 6.", bars: [{ label: "2 files", parts: [{ w: 2, t: "y", c: "b" }, { w: 1.5, t: "3", c: "o" }, { w: 2, t: "y", c: "b" }, { w: 1.5, t: "3", c: "o" }] }], line: "2 files: 2y + 6" },
            { say: "Add like terms: 4y + 2y + 6 = 6y + 6.", line: "Total: 4y + 2y + 6 = 6y + 6" },
            { say: "Substitute y = 2: 6 × 2 + 6 = 18.", line: "6 × 2 + 6 = 18", answer: "(a) $(6y + 6) (b) $18" },
          ],
          tinker: { type: "algebra", expr: "6*y + 6", show: "6y + 6", letter: "y", min: 1, max: 10, check: "4*y + 2*(y + 3)", checkShow: "4 pens + 2 files" },
        },
      },
      {
        id: "ts27_p6_q2", n: 2, heuristic: "diagram", marks: 3,
        title: "Cutting a ribbon",
        topic: "Fractions", los: ["P6.FR.1.2", "P6.FR.1.1", "P6.FR.1.3"],
        text: "A ribbon 6 m long is cut into pieces. Each piece is 3/4 m long.\n(a) How many pieces are there?\n(b) Each piece is then cut into 3 equal parts. How long is each part?",
        parts: [{ label: "(a)", answer: "8", unit: "pieces" }, { label: "(b)", answer: "1/4", unit: "m", kind: "fraction" }],
        expected: "(a) 8 pieces (b) 1/4 m",
        working: [
          "(a) 6 ÷ 3/4 = 6 × 4/3 = 8 pieces",
          "(Each metre has 4 quarters, so 6 m has 24 quarters; 24 ÷ 3 = 8.)",
          "(b) 3/4 ÷ 3 = 3/4 × 1/3 = 1/4 m",
        ],
        app: {
          intro: "Draw the ribbon in quarter-metres.",
          steps: [
            { say: "6 m of ribbon. Mark every quarter-metre: 6 × 4 = 24 quarters.", ribbon: { metres: 6, cut: 4, group: 0 } },
            { say: "Each piece is 3 quarters long. Group the quarters in threes.", ribbon: { metres: 6, cut: 4, group: 3 }, line: "24 quarters ÷ 3 = 8 pieces" },
            { say: "That is 6 ÷ 3/4 = 6 × 4/3 = 8.", line: "6 ÷ 3/4 = 6 × 4/3 = 8" },
            { say: "(b) One piece is 3 quarters. Cut it into 3 equal parts: each is 1 quarter, 1/4 m.", ribbon: { metres: 0.75, cut: 4, group: 1 }, line: "3/4 ÷ 3 = 1/4 m" },
            { say: "(a) 8 pieces  (b) 1/4 m.", answer: "(a) 8 (b) 1/4 m" },
          ],
          tinker: { type: "ribbon", metres: 6, pieceNum: 3, pieceDen: 4 },
        },
      },
      {
        id: "ts27_p6_q3", n: 3, heuristic: "units", marks: 4,
        title: "Mrs Lee's money",
        topic: "Fractions", los: ["P6.FR.1.3"],
        text: "Mrs Lee spent 2/5 of her money on a bag and 1/3 of the remainder on a pair of shoes.\nShe had $120 left.\n(a) How much money did she have at first?\n(b) How much more did the bag cost than the shoes?",
        parts: [{ label: "(a)", answer: "300", unit: "$" }, { label: "(b)", answer: "60", unit: "$" }],
        expected: "(a) $300 (b) $60",
        working: [
          "Let her money be 5 units. Bag: 2 units. Remainder: 3 units.",
          "Shoes: 1/3 of 3 units = 1 unit. Left: 2 units.",
          "2 units = $120 → 1 unit = $60",
          "(a) At first: 5 units = 5 × $60 = $300",
          "(b) Bag 2 units − shoes 1 unit = 1 unit = $60",
        ],
        app: {
          intro: "Choose units so every fraction is a whole number of units.",
          steps: [
            { say: "Fifths: let her money be 5 units.", bars: [{ label: "Money", parts: [{ w: 1, t: "1u", c: "k" }, { w: 1, t: "1u", c: "k" }, { w: 1, t: "1u", c: "k" }, { w: 1, t: "1u", c: "k" }, { w: 1, t: "1u", c: "k" }] }] },
            { say: "2/5 on the bag: 2 units. The remainder is 3 units.", bars: [{ label: "Money", parts: [{ w: 1, t: "bag", c: "o" }, { w: 1, t: "bag", c: "o" }, { w: 1, t: "1u", c: "k" }, { w: 1, t: "1u", c: "k" }, { w: 1, t: "1u", c: "k" }] }] },
            { say: "1/3 of the remainder (3 units) is 1 unit — the shoes. 2 units are left.", bars: [{ label: "Money", parts: [{ w: 1, t: "bag", c: "o" }, { w: 1, t: "bag", c: "o" }, { w: 1, t: "shoes", c: "p" }, { w: 1, t: "left", c: "g" }, { w: 1, t: "left", c: "g" }] }] },
            { say: "2 units = $120, so 1 unit = $60.", bars: [{ label: "Money", parts: [{ w: 1, t: "$60", c: "o" }, { w: 1, t: "$60", c: "o" }, { w: 1, t: "$60", c: "p" }, { w: 1, t: "$60", c: "g" }, { w: 1, t: "$60", c: "g" }] }], line: "2 units = $120, 1 unit = $60" },
            { say: "(a) 5 units = $300. (b) Bag − shoes = 2 units − 1 unit = $60.", line: "(a) 5 × $60 = $300   (b) $120 − $60 = $60", answer: "(a) $300 (b) $60" },
          ],
          tinker: { type: "fractionbar", whole: 5, first: 2, secondNum: 1, secondDen: 3, left: 120 },
        },
      },
      {
        id: "ts27_p6_q4", n: 4, heuristic: "beforeafter", marks: 4,
        title: "Boys joining the hall",
        topic: "Ratio", los: ["P6.RAT.1.2"],
        text: "The ratio of the number of boys to the number of girls in a hall was 3 : 5.\nAfter 24 boys joined, the ratio became 7 : 5.\n(a) How many boys were there at first?\n(b) How many children were in the hall in the end?",
        parts: [{ label: "(a)", answer: "18", unit: "boys" }, { label: "(b)", answer: "72", unit: "children" }],
        expected: "(a) 18 boys (b) 72 children",
        working: [
          "The girls did not change: 5 units before and after.",
          "Boys: 3 units → 7 units, an increase of 4 units.",
          "4 units = 24 → 1 unit = 6",
          "(a) Boys at first: 3 × 6 = 18",
          "(b) End: 7 + 5 = 12 units = 12 × 6 = 72 children",
        ],
        app: {
          intro: "Find what did NOT change — the girls.",
          steps: [
            { say: "Before: boys 3 units, girls 5 units.", bars: [{ label: "Boys", parts: [{ w: 1, t: "", c: "b" }, { w: 1, t: "", c: "b" }, { w: 1, t: "", c: "b" }] }, { label: "Girls", parts: [{ w: 1, t: "", c: "p" }, { w: 1, t: "", c: "p" }, { w: 1, t: "", c: "p" }, { w: 1, t: "", c: "p" }, { w: 1, t: "", c: "p" }] }], line: "Before 3 : 5" },
            { say: "After: 7 : 5. The girls are 5 units in BOTH ratios — the units already match.", bars: [{ label: "Boys", parts: [{ w: 1, t: "", c: "b" }, { w: 1, t: "", c: "b" }, { w: 1, t: "", c: "b" }, { w: 1, t: "+", c: "o" }, { w: 1, t: "+", c: "o" }, { w: 1, t: "+", c: "o" }, { w: 1, t: "+", c: "o" }] }, { label: "Girls", parts: [{ w: 1, t: "", c: "p" }, { w: 1, t: "", c: "p" }, { w: 1, t: "", c: "p" }, { w: 1, t: "", c: "p" }, { w: 1, t: "", c: "p" }] }], line: "After 7 : 5" },
            { say: "The boys grew from 3 units to 7 units: 4 units = 24 boys, 1 unit = 6.", bars: [{ label: "Boys", parts: [{ w: 1, t: "6", c: "b" }, { w: 1, t: "6", c: "b" }, { w: 1, t: "6", c: "b" }, { w: 1, t: "6", c: "o" }, { w: 1, t: "6", c: "o" }, { w: 1, t: "6", c: "o" }, { w: 1, t: "6", c: "o" }] }, { label: "Girls", parts: [{ w: 1, t: "6", c: "p" }, { w: 1, t: "6", c: "p" }, { w: 1, t: "6", c: "p" }, { w: 1, t: "6", c: "p" }, { w: 1, t: "6", c: "p" }] }], line: "4 units = 24, 1 unit = 6" },
            { say: "(a) Boys at first 3 × 6 = 18. (b) In the end 12 units = 72 children.", line: "(a) 18   (b) 12 × 6 = 72", answer: "(a) 18 (b) 72" },
          ],
          tinker: { type: "ratio", before: [3, 5], after: [7, 5], change: 24, names: ["Boys", "Girls"], changes: 0 },
        },
      },
      {
        id: "ts27_p6_q5", n: 5, heuristic: "constdiff", marks: 3,
        title: "Ahmad and Bala's money",
        topic: "Ratio", los: ["P6.RAT.1.2"],
        text: "Ahmad and Bala had the same amount of money.\nAhmad spent $36 and Bala spent $90.\nThen Ahmad had 4 times as much money as Bala.\nHow much money did each of them have at first?",
        parts: [{ label: "", answer: "108", unit: "$" }],
        expected: "$108",
        working: [
          "They started equal, so the difference after is $90 − $36 = $54.",
          "After: Bala 1 unit, Ahmad 4 units. Difference 3 units.",
          "3 units = $54 → 1 unit = $18",
          "At first: $18 + $90 = $108 each",
          "Check: Ahmad $108 − $36 = $72 = 4 × $18 ✓",
        ],
        app: {
          intro: "They started equal, so the gap after is just the difference in spending.",
          steps: [
            { say: "At first both bars are the same length.", bars: [{ label: "Ahmad", parts: [{ w: 108, t: "?", c: "g" }] }, { label: "Bala", parts: [{ w: 108, t: "?", c: "b" }] }] },
            { say: "Ahmad spends $36, Bala spends $90. Bala spent $90 − $36 = $54 more.", bars: [{ label: "Ahmad", parts: [{ w: 72, t: "left", c: "g" }, { w: 36, t: "$36", c: "x" }] }, { label: "Bala", parts: [{ w: 18, t: "left", c: "b" }, { w: 90, t: "$90", c: "x" }] }], line: "$90 − $36 = $54" },
            { say: "After: Bala 1 unit, Ahmad 4 units. The difference, 3 units, is $54.", bars: [{ label: "Ahmad", parts: [{ w: 18, t: "1u", c: "g" }, { w: 18, t: "1u", c: "g" }, { w: 18, t: "1u", c: "g" }, { w: 18, t: "1u", c: "g" }] }, { label: "Bala", parts: [{ w: 18, t: "1u", c: "b" }] }], line: "3 units = $54, 1 unit = $18" },
            { say: "Bala had $18 left after spending $90, so each had $18 + $90 = $108 at first.", line: "$18 + $90 = $108", answer: "$108 each" },
          ],
          tinker: { type: "spend", start: 108, spend: [36, 90], times: 4, names: ["Ahmad", "Bala"], min: 90, max: 200 },
        },
      },
    ],
  },
];

// ---------------------------------------------------------------------
// Heuristic spotter — short stems pupils sort by the heuristic they need.
// Level-tagged so a P2 pupil is not shown a ratio stem.
// ---------------------------------------------------------------------
export const TS_SPOTTER = [
  { lv: "P1", h: "list", q: "How many ways can 6 be split into two numbers, each at least 1?" },
  { lv: "P1", h: "backwards", q: "Tom had some cars. He got 4 more and now has 11. How many did he have at first?" },
  { lv: "P1", h: "pattern", q: "What comes next: 3, 6, 9, 12, ...?" },
  { lv: "P1", h: "model", q: "May has 9 beads. Lin has 3 fewer beads than May. How many beads does Lin have?" },
  { lv: "P1", h: "guess", q: "Two numbers add up to 10 and their difference is 2. What are they?" },
  { lv: "P2", h: "model", q: "A pail holds 245 ml more than a jug. The jug holds 380 ml. How much do they hold together?" },
  { lv: "P2", h: "backwards", q: "Raju spent $25 and then received $40. He has $90 now. How much did he have at first?" },
  { lv: "P2", h: "list", q: "How many 3-digit numbers can you make with 2, 5 and 8, each used once?" },
  { lv: "P2", h: "pattern", q: "What is the 10th number in 105, 110, 115, 120, ...?" },
  { lv: "P3", h: "units", q: "Ken has 4 times as many cards as Joe. They have 150 cards altogether. How many cards does Joe have?" },
  { lv: "P3", h: "supposition", q: "There are 10 chickens and cows. There are 28 legs altogether. How many cows are there?" },
  { lv: "P3", h: "backwards", q: "A number is divided by 6 and then 9 is added. The answer is 17. Find the number." },
  { lv: "P3", h: "simplify", q: "72 eggs are packed into trays of 6. Each tray is sold for $3. How much money is collected?" },
  { lv: "P4", h: "list", q: "Lights flash every 4 s and every 6 s. They flash together now. When do they next flash together?" },
  { lv: "P4", h: "diagram", q: "A number rounded to the nearest 1000 is 8000. What is the greatest whole number it can be?" },
  { lv: "P4", h: "supposition", q: "20 coins are 10-cent and 50-cent coins. They are worth $6. How many 50-cent coins are there?" },
  { lv: "P4", h: "simplify", q: "A school buys 125 boxes of 24 pencils and gives them to 6 classes equally. How many pencils does each class get?" },
  { lv: "P5", h: "constdiff", q: "Mother is 40 and her daughter is 10. In how many years will Mother be twice as old as her daughter?" },
  { lv: "P5", h: "consttotal", q: "Pail A has 600 ml and Pail B has 200 ml. How much water must be poured from A to B so that both have the same amount?" },
  { lv: "P5", h: "model", q: "A bag and a hat cost $90. The bag costs $30 more than the hat. Find the cost of the hat." },
  { lv: "P5", h: "diagram", q: "3 cakes are shared equally among 4 children. What fraction of a cake does each child get?" },
  { lv: "P6", h: "beforeafter", q: "The ratio of red to blue beads was 2 : 3. After 10 red beads were added it became 4 : 3. How many blue beads are there?" },
  { lv: "P6", h: "algebra", q: "A book costs $k and a pen costs $2 less. Find the cost of 3 books and 3 pens in terms of k." },
  { lv: "P6", h: "units", q: "Sue spent 1/4 of her money on food and 1/3 of the rest on books. She had $40 left. How much did she have at first?" },
  { lv: "P6", h: "constdiff", q: "Ali and Ben had the same number of stamps. Ali gave away 20 and Ben gave away 50. Ali then had 3 times as many as Ben. How many did each have at first?" },
];

// =====================================================================
// LOOKUPS
// =====================================================================
export function tsLevel(level) {
  const key = String(level || "").toUpperCase();
  return TS_LEVELS.find(l => l.level === key) || null;
}
export function tsAllQuestions() {
  return TS_LEVELS.reduce((out, l) => out.concat(l.questions.map(q => Object.assign({ level: l.level }, q))), []);
}
export function tsQuestionById(id) {
  return tsAllQuestions().find(q => q.id === id) || null;
}
export function tsHeuristic(key) {
  return TS_HEURISTICS[key] || { name: key, icon: "💡", tip: "", steps: [] };
}

// =====================================================================
// RANDOMNESS — a small seeded generator, so a drill sheet printed with a
// seed can be printed again identically (the answer page matches the sheet).
// =====================================================================
export function tsRng(seed) {
  let s = (Number(seed) >>> 0) || 0x9e3779b9;
  return function next() {
    // mulberry32
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function randInt(rng, lo, hi) { return lo + Math.floor(rng() * (hi - lo + 1)); }
function pick(rng, list) { return list[Math.floor(rng() * list.length)]; }
export function tsGcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; }
export function tsLcm(a, b) { return a / tsGcd(a, b) * b; }
// Numbers are written the Singapore way: a thin space between groups of three
// once a number has five digits or more ("45 300"), none on four ("3465").
export function tsFmt(n) {
  const neg = n < 0; const s = String(Math.abs(n));
  if (s.length < 5) return (neg ? "−" : "") + s;
  return (neg ? "−" : "") + s.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}
// "7/6" → "1 1/6", "4/6" → "2/3", "8/4" → "2". The answer form every drill uses.
export function tsFracText(num, den) {
  if (den < 0) { num = -num; den = -den; }
  const g = tsGcd(num, den) || 1; num /= g; den /= g;
  if (den === 1) return String(num);
  const whole = Math.trunc(num / den), rest = Math.abs(num % den);
  return whole ? `${whole} ${rest}/${den}` : `${num}/${den}`;
}

// =====================================================================
// DRILLS — each kind makes one item {q, a, kind?, opts?} from a seeded rng.
// `a` is the canonical answer string; tsCheckAnswer decides what else counts.
// =====================================================================
export const TS_DRILLS = {
  // ── P1 ──
  bond10: { name: "Number bonds to 10", icon: "🔗", make(rng) { const w = randInt(rng, 5, 10), p = randInt(rng, 1, w - 1); return { q: `${w} = ${p} + ?`, a: String(w - p) }; } },
  add20: { name: "Adding within 20", icon: "➕", make(rng) { const a = randInt(rng, 2, 12), b = randInt(rng, 1, 20 - a); return { q: `${a} + ${b} = ?`, a: String(a + b) }; } },
  sub20: { name: "Taking away within 20", icon: "➖", make(rng) { const a = randInt(rng, 8, 20), b = randInt(rng, 1, a - 1); return { q: `${a} − ${b} = ?`, a: String(a - b) }; } },
  missing20: { name: "Missing numbers", icon: "❓", make(rng) { const a = randInt(rng, 2, 10), c = randInt(rng, a + 1, 20); return { q: `${a} + ? = ${c}`, a: String(c - a) }; } },
  // ── P2 ──
  add3d: { name: "Adding 3-digit numbers", icon: "➕", make(rng) { const a = randInt(rng, 105, 689), b = randInt(rng, 106, 999 - a); return { q: `${a} + ${b} = ?`, a: String(a + b) }; } },
  sub3d: { name: "Subtracting 3-digit numbers", icon: "➖", make(rng) { const a = randInt(rng, 300, 999), b = randInt(rng, 101, a - 50); return { q: `${a} − ${b} = ?`, a: String(a - b) }; } },
  times2to5: { name: "Tables of 2, 3, 4, 5, 10", icon: "✖️", make(rng) { const t = pick(rng, [2, 3, 4, 5, 10]), k = randInt(rng, 2, 10); return { q: `${t} × ${k} = ?`, a: String(t * k) }; } },
  div2to5: { name: "Dividing by 2, 3, 4, 5, 10", icon: "➗", make(rng) { const t = pick(rng, [2, 3, 4, 5, 10]), k = randInt(rng, 2, 10); return { q: `${t * k} ÷ ${t} = ?`, a: String(k) }; } },
  // ── P3 ──
  tables6to9: { name: "Tables of 6, 7, 8, 9", icon: "✖️", make(rng) { const t = pick(rng, [6, 7, 8, 9]), k = randInt(rng, 2, 12); return { q: `${t} × ${k} = ?`, a: String(t * k) }; } },
  div6to9: { name: "Dividing by 6, 7, 8, 9", icon: "➗", make(rng) { const t = pick(rng, [6, 7, 8, 9]), k = randInt(rng, 2, 12); return { q: `${t * k} ÷ ${t} = ?`, a: String(k) }; } },
  add4d: { name: "Adding 4-digit numbers", icon: "➕", make(rng) { const a = randInt(rng, 1005, 6999), b = randInt(rng, 1006, 9999 - a); return { q: `${a} + ${b} = ?`, a: String(a + b) }; } },
  sub4d: { name: "Subtracting 4-digit numbers", icon: "➖", make(rng) { const a = randInt(rng, 3000, 9999), b = randInt(rng, 1001, a - 100); return { q: `${a} − ${b} = ?`, a: String(a - b) }; } },
  divrem: { name: "Division with remainder", icon: "🧮", make(rng) { const d = randInt(rng, 3, 9), qq = randInt(rng, 4, 30), r = randInt(rng, 1, d - 1); return { q: `${d * qq + r} ÷ ${d} = ? R ?`, a: `${qq} R ${r}`, kind: "remainder" }; } },
  // ── P4 ──
  isfactor: { name: "Is it a factor?", icon: "🔍", make(rng) { const d = randInt(rng, 3, 9); const yes = rng() < 0.5; let n = d * randInt(rng, 3, 11); if (!yes) n += randInt(rng, 1, d - 1); return { q: `Is ${d} a factor of ${n}? (yes / no)`, a: n % d === 0 ? "yes" : "no", kind: "yesno" }; } },
  hcf: { name: "Greatest common factor", icon: "🔗", make(rng) { const g = pick(rng, [2, 3, 4, 5, 6, 8, 9, 12]); let x = randInt(rng, 2, 7), y = randInt(rng, 2, 7); while (tsGcd(x, y) !== 1 || x === y) { x = randInt(rng, 2, 7); y = randInt(rng, 2, 7); } return { q: `Greatest common factor of ${g * x} and ${g * y}?`, a: String(g) }; } },
  lcm: { name: "Lowest common multiple", icon: "🧩", make(rng) { let a = randInt(rng, 2, 9), b = randInt(rng, 2, 9); while (a === b) b = randInt(rng, 2, 9); return { q: `Lowest common multiple of ${a} and ${b}?`, a: String(tsLcm(a, b)) }; } },
  mul4x1: { name: "4-digit × 1-digit", icon: "✖️", make(rng) { const a = randInt(rng, 1002, 2499), b = randInt(rng, 2, 9); return { q: `${a} × ${b} = ?`, a: String(a * b) }; } },
  mul3x2: { name: "3-digit × 2-digit", icon: "✖️", make(rng) { const a = randInt(rng, 102, 499), b = randInt(rng, 11, 39); return { q: `${a} × ${b} = ?`, a: String(a * b) }; } },
  round: { name: "Rounding", icon: "🎯", make(rng) { const place = pick(rng, [10, 100, 1000]); const n = randInt(rng, 10000, 99999); const r = Math.round(n / place) * place; return { q: `Round ${tsFmt(n)} to the nearest ${place}.`, a: String(r) }; } },
  // ── P5 ──
  x10s: { name: "× and ÷ by 10, 100, 1000", icon: "🔟", make(rng) { const m = pick(rng, [10, 100, 1000, 20, 300, 4000]); const base = randInt(rng, 12, 980); if (rng() < 0.5) return { q: `${tsFmt(base)} × ${tsFmt(m)} = ?`, a: String(base * m) }; return { q: `${tsFmt(base * m)} ÷ ${tsFmt(m)} = ?`, a: String(base) }; } },
  orderops: { name: "Order of operations", icon: "🧮", make(rng) {
    const forms = [
      () => { const a = randInt(rng, 20, 60), b = randInt(rng, 2, 9), c = randInt(rng, 2, 9); return { q: `${a} − ${b} × ${c} = ?`, v: a - b * c }; },
      () => { const b = randInt(rng, 2, 9), c = randInt(rng, 2, 9), a = randInt(rng, 2, 30); return { q: `${a} + ${b * c} ÷ ${c} = ?`, v: a + b }; },
      () => { const a = randInt(rng, 2, 12), b = randInt(rng, 2, 12), c = randInt(rng, 2, 9); return { q: `(${a} + ${b}) × ${c} = ?`, v: (a + b) * c }; },
      () => { const c = randInt(rng, 2, 9), k = randInt(rng, 2, 9), b = randInt(rng, 1, 20); return { q: `(${c * k + b} − ${b}) ÷ ${c} = ?`, v: k }; },
      () => { const a = randInt(rng, 2, 9), b = randInt(rng, 2, 9), c = randInt(rng, 2, 9), d = randInt(rng, 2, 9); return { q: `${a} × ${b} + ${c} × ${d} = ?`, v: a * b + c * d }; },
    ];
    const f = pick(rng, forms)(); if (f.v < 0) return TS_DRILLS.orderops.make(rng);
    return { q: f.q, a: String(f.v) };
  } },
  frdiv: { name: "Division as a fraction", icon: "🍕", make(rng) { const d = randInt(rng, 3, 12), n = randInt(rng, 1, 2 * d); if (n % d === 0) return TS_DRILLS.frdiv.make(rng); return { q: `${n} ÷ ${d} = ? (simplest form)`, a: tsFracText(n, d), kind: "fraction", simplest: true }; } },
  bigwords: { name: "Large numbers in numerals", icon: "🔢", make(rng) {
    const m = randInt(rng, 1, 9), th = randInt(rng, 0, 999), u = randInt(rng, 0, 999);
    const n = m * 1000000 + th * 1000 + u;
    return { q: `Write in numerals: ${tsWords(n)}`, a: String(n) };
  } },
  // ── P6 ──
  algsub: { name: "Substitute into an expression", icon: "🔤", make(rng) { const L = pick(rng, ["a", "k", "n", "p", "y"]); const m = randInt(rng, 2, 9), c = randInt(rng, 1, 15), v = randInt(rng, 2, 10); if (rng() < 0.5) return { q: `Find ${m}${L} + ${c} when ${L} = ${v}.`, a: String(m * v + c) }; return { q: `Find ${m}${L} − ${c} when ${L} = ${v}.`, a: String(m * v - c) }; } },
  algsimplify: { name: "Simplify", icon: "🧹", make(rng) { const L = pick(rng, ["a", "b", "m", "x", "y"]); const p = randInt(rng, 2, 9), q2 = randInt(rng, 1, 8), c = randInt(rng, 1, 12); const sub = rng() < 0.4 && p > q2; const coef = sub ? p - q2 : p + q2; const plus = rng() < 0.5; return { q: `Simplify ${p}${L} ${sub ? "−" : "+"} ${q2}${L} ${plus ? "+" : "−"} ${c}`, a: `${coef === 1 ? "" : coef}${L} ${plus ? "+" : "−"} ${c}`, kind: "algebra" }; } },
  algsolve: { name: "Solve the equation", icon: "⚖️", make(rng) { const L = pick(rng, ["x", "y", "n"]); const m = randInt(rng, 2, 9), v = randInt(rng, 2, 12), c = randInt(rng, 1, 20); return { q: `${m}${L} + ${c} = ${m * v + c}. Find ${L}.`, a: String(v) }; } },
  frdivfr: { name: "Fraction ÷ fraction", icon: "➗", make(rng) {
    const b = randInt(rng, 2, 9), a = randInt(rng, 1, b - 1), d = randInt(rng, 2, 12), c = randInt(rng, 1, d - 1);
    if (tsGcd(a, b) !== 1 || tsGcd(c, d) !== 1) return TS_DRILLS.frdivfr.make(rng);
    return { q: `${a}/${b} ÷ ${c}/${d} = ? (simplest form)`, a: tsFracText(a * d, b * c), kind: "fraction", simplest: true };
  } },
  ratiosimp: { name: "Ratio in simplest form", icon: "⚖️", make(rng) { let x = randInt(rng, 1, 9), y = randInt(rng, 1, 9); while (tsGcd(x, y) !== 1 || x === y) { x = randInt(rng, 1, 9); y = randInt(rng, 1, 9); } const k = randInt(rng, 2, 12); return { q: `Write ${x * k} : ${y * k} in its simplest form.`, a: `${x} : ${y}`, kind: "ratio" }; } },
  ratioshare: { name: "Share in a ratio", icon: "🍰", make(rng) { let x = randInt(rng, 1, 7), y = randInt(rng, 1, 7); while (x === y) y = randInt(rng, 1, 7); const u = randInt(rng, 3, 25); return { q: `$${(x + y) * u} is shared between Ann and Bo in the ratio ${x} : ${y}. How much does Ann get? ($)`, a: String(x * u) }; } },
  // ── every level ──
  spot: { name: "Which heuristic?", icon: "🧠", spot: true },
};

// "3 045 120" in words, the way a P5 paper writes it.
export function tsWords(n) {
  const ones = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  function under100(x) { if (x < 20) return ones[x]; const t = Math.floor(x / 10), o = x % 10; return tens[t] + (o ? "-" + ones[o] : ""); }
  function under1000(x, lead) {
    const h = Math.floor(x / 100), r = x % 100;
    if (!h) return (lead && r ? "and " : "") + under100(r);
    return ones[h] + " hundred" + (r ? " and " + under100(r) : "");
  }
  if (n === 0) return "zero";
  const m = Math.floor(n / 1e6), th = Math.floor((n % 1e6) / 1000), u = n % 1000;
  const out = [];
  if (m) out.push(under1000(m, false) + " million");
  if (th) out.push(under1000(th, false) + " thousand");
  if (u) out.push(u < 100 && out.length ? "and " + under100(u) : under1000(u, false));
  return out.join(", ").replace(", and ", " and ");
}

// A drill run for one kind: `count` items from `seed`. The spotter kind draws
// its stems from TS_SPOTTER (this level and below) as 4-option choices.
export function tsDrillItems(kind, count, seed, level) {
  const rng = tsRng(seed);
  const spec = TS_DRILLS[kind];
  if (!spec) return [];
  if (spec.spot) return tsSpotterItems(count, rng, level);
  const out = [], seen = new Set();
  let guard = 0;
  while (out.length < count && guard++ < count * 40) {
    const item = spec.make(rng);
    if (seen.has(item.q)) continue;
    seen.add(item.q);
    out.push(Object.assign({ kind: "number" }, item, { drill: kind }));
  }
  return out;
}
function tsSpotterItems(count, rng, level) {
  const order = ["P1", "P2", "P3", "P4", "P5", "P6"];
  const cap = order.indexOf(String(level || "P6").toUpperCase());
  const pool = TS_SPOTTER.filter(s => order.indexOf(s.lv) <= (cap < 0 ? 5 : cap));
  const keys = Array.from(new Set(pool.map(s => s.h)));
  const shuffled = pool.slice().sort(() => rng() - 0.5);
  const out = [];
  for (let i = 0; i < Math.min(count, shuffled.length); i++) {
    const s = shuffled[i];
    const wrong = keys.filter(k => k !== s.h).sort(() => rng() - 0.5).slice(0, 3);
    const opts = wrong.concat([s.h]).sort(() => rng() - 0.5);
    out.push({ q: s.q, a: tsHeuristic(s.h).name, kind: "choice", opts: opts.map(k => tsHeuristic(k).name), drill: "spot" });
  }
  return out;
}

// =====================================================================
// CHECKING AN ANSWER — forgiving about how it is written, strict about
// what it says. "$1,250", "1250", "1 250 dollars" all read as 1250;
// "4/6" equals 2/3 but is NOT accepted where the simplest form is asked.
// Returns { ok, close, note }.
// =====================================================================
export function tsParseNumber(text) {
  const s = String(text == null ? "" : text).toLowerCase()
    .replace(/[−–—]/g, "-").replace(/\$/g, "")
    .replace(/(\d)[,\s  ](?=\d{3}\b)/g, "$1")
    .replace(/[a-z]+\.?/g, " ").trim();
  // Mixed number "1 1/6", fraction "7/6", or a plain decimal.
  let m = s.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (m) { const w = +m[1], n = +m[2], d = +m[3]; if (!d) return null; const sign = w < 0 ? -1 : 1; return { num: sign * (Math.abs(w) * d + n), den: d, text: s }; }
  m = s.match(/^(-?\d+)\s*\/\s*(\d+)$/);
  if (m) { if (!+m[2]) return null; return { num: +m[1], den: +m[2], text: s }; }
  m = s.match(/^-?\d+(\.\d+)?$/);
  if (m) { const v = parseFloat(s); const dp = (s.split(".")[1] || "").length; const den = Math.pow(10, dp); return { num: Math.round(v * den), den, text: s }; }
  return null;
}
function eqRational(a, b) { return a && b && a.num * b.den === b.num * a.den; }
function isSimplest(p) { return p && tsGcd(p.num, p.den) === 1 && !(p.den === 1 && /\//.test(p.text)); }
function improper(p) { return p && Math.abs(p.num) > p.den && p.den > 1 && /^-?\d+\s*\/\s*\d+$/.test(p.text); }

export function tsNormalizeAlgebra(text) {
  return String(text == null ? "" : text).toLowerCase().replace(/[−–—]/g, "-").replace(/\$/g, "").replace(/[()\s]/g, "").replace(/×|\*/g, "");
}
export function tsCheckAnswer(given, expected, opts = {}) {
  const kind = opts.kind || "number";
  const g = String(given == null ? "" : given).trim();
  if (!g) return { ok: false, close: false, note: "Type an answer first." };
  if (kind === "choice" || kind === "yesno") {
    const ok = g.toLowerCase() === String(expected).toLowerCase();
    return { ok, close: false, note: ok ? "" : "" };
  }
  if (kind === "algebra") {
    const a = tsNormalizeAlgebra(g), b = tsNormalizeAlgebra(expected);
    if (a === b) return { ok: true };
    // Accept the terms in either order: "6+6y" for "6y+6".
    const terms = s => s.replace(/-/g, "+-").split("+").filter(Boolean).sort().join("+");
    if (terms(a) === terms(b)) return { ok: true };
    return { ok: false, close: false, note: "Collect the letter terms together, then the number terms." };
  }
  if (kind === "ratio") {
    const nums = s => (String(s).match(/\d+/g) || []).map(Number);
    const a = nums(g), b = nums(expected);
    if (a.length === b.length && a.every((v, i) => v === b[i])) return { ok: true };
    if (a.length === b.length && a.length >= 2 && a[0] * b[1] === a[1] * b[0]) return { ok: false, close: true, note: "That ratio is equal, but not in its simplest form." };
    return { ok: false, close: false };
  }
  if (kind === "remainder") {
    const nums = s => (String(s).match(/\d+/g) || []).map(Number);
    const a = nums(g), b = nums(expected);
    return { ok: a.length === 2 && a[0] === b[0] && a[1] === b[1], close: false, note: "Write it as quotient R remainder, e.g. 7 R 3." };
  }
  if (kind === "time") {
    const t = s => String(s).toLowerCase().replace(/\s|\./g, "").replace(/:/g, "");
    { const ok = t(g) === t(expected) || t(g) === t(expected).replace(/am|pm/, ""); return { ok, close: false, note: ok ? "" : "Write the time like 7.24 a.m." }; }
  }
  if (kind === "list") {
    const nums = s => (String(s).match(/\d+/g) || []).map(Number).sort((x, y) => x - y).join(",");
    return { ok: nums(g) === nums(expected), close: false };
  }
  const pg = tsParseNumber(g), pe = tsParseNumber(expected);
  if (!pg) {
    // Several numbers in one box ("12, 10") — compare as a list in order.
    const many = s => (String(s).match(/-?\d+(?:\.\d+)?/g) || []).join(",");
    if (many(expected).includes(",") && many(g) === many(expected)) return { ok: true };
    return { ok: false, close: false, note: "Write just the number." };
  }
  if (!pe) {
    const many = s => (String(s).match(/-?\d+(?:\.\d+)?/g) || []).join(",");
    return { ok: many(g) === many(expected), close: false };
  }
  if (eqRational(pg, pe)) {
    if (opts.simplest && (!isSimplest(pg) || improper(pg))) return { ok: false, close: true, note: improper(pg) ? "Right value! Write it as a mixed number." : "Right value! Now simplify the fraction." };
    return { ok: true };
  }
  return { ok: false, close: false };
}

// =====================================================================
// THE BANK DOCUMENT — what 🚀 Term 1 starter files into 📋 Vetting.
// The same shape the bank's own builders write (see tcgQuizBankDoc): a
// text block for the wording, `expected` + `markingGuide` for the key,
// `los` for the 📐 map, and the explanation app in `explanationApps`.
// =====================================================================
export function tsMarkingGuide(q) {
  const h = tsHeuristic(q.heuristic);
  return [`Heuristic: ${h.name}.`].concat(q.working || []).concat([`Answer: ${q.expected}`]).join("\n");
}
export function tsBankDoc(q, level, opts = {}) {
  const lv = level || q.level || "";
  const now = opts.now || new Date().toISOString();
  const doc = {
    id: q.id,
    title: q.title,
    level: lv,
    topic: q.topic || "",
    topics: q.topic ? [q.topic] : [],
    concept: tsHeuristic(q.heuristic).name,
    los: (q.los || []).slice(),
    blocks: [{ id: q.id + "_b1", type: "text", content: q.text }],
    expected: q.expected,
    markingGuide: tsMarkingGuide(q),
    marks: q.marks,
    source: TS_SOURCE,
    termStarter: { pack: TS_VERSION, level: lv, n: q.n, heuristic: q.heuristic },
    createdAt: opts.createdAt || now,
    createdBy: TS_CREATED_BY,
  };
  if (opts.withApp !== false) {
    doc.explanationApps = [{
      id: "xa_" + q.id.replace(/[^a-z0-9_]/g, ""),
      title: `${tsHeuristic(q.heuristic).icon} ${tsHeuristic(q.heuristic).name} — step by step`,
      html: tsAppHtml(q, lv),
      height: 620,
      source: "pasted",
      updatedAt: now,
    }];
  }
  return doc;
}

// =====================================================================
// THE EXPLANATION APP — one self-contained page per question.
// It runs inside the sealed frame the explanation apps use (scripts only,
// no network, no images except data:), so everything is inline: the style,
// the step player, the bar-model renderer and the "try it yourself" toy.
// The question's own data is embedded as JSON with "<" escaped, so wording
// can never close the script tag.
// =====================================================================
export function tsAppData(q, level) {
  const h = tsHeuristic(q.heuristic);
  return {
    id: q.id, level: level || q.level || "", n: q.n, title: q.title, text: q.text,
    heuristic: { key: q.heuristic, name: h.name, icon: h.icon, tip: h.tip, steps: h.steps },
    intro: (q.app && q.app.intro) || "",
    steps: (q.app && q.app.steps) || [],
    tinker: (q.app && q.app.tinker) || null,
    expected: q.expected,
  };
}
export function tsAppHtml(q, level) {
  const json = JSON.stringify(tsAppData(q, level)).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  return `<style>${TS_APP_CSS}</style>
<div class="tsa" id="tsa">
  <div class="tsa-top"><span class="tsa-brand">Polymath · Maths</span><span class="tsa-chip" id="tsaChip"></span></div>
  <h1 class="tsa-title" id="tsaTitle"></h1>
  <div class="tsa-q" id="tsaQ"></div>
  <div class="tsa-tabs" role="tablist">
    <button type="button" class="tsa-tab on" data-tab="walk" role="tab" aria-selected="true">👣 Step by step</button>
    <button type="button" class="tsa-tab" data-tab="play" role="tab" aria-selected="false">🧪 Try it yourself</button>
    <button type="button" class="tsa-tab" data-tab="how" role="tab" aria-selected="false">💡 The heuristic</button>
  </div>
  <section class="tsa-pane" data-pane="walk">
    <p class="tsa-intro" id="tsaIntro"></p>
    <div class="tsa-stage" id="tsaStage" aria-live="polite"></div>
    <p class="tsa-say" id="tsaSay"></p>
    <ol class="tsa-lines" id="tsaLines"></ol>
    <div class="tsa-answer" id="tsaAnswer" hidden></div>
    <div class="tsa-nav">
      <button type="button" class="tsa-btn ghost" id="tsaBack">◀ Back</button>
      <div class="tsa-dots" id="tsaDots"></div>
      <button type="button" class="tsa-btn" id="tsaNext">Next ▶</button>
    </div>
  </section>
  <section class="tsa-pane" data-pane="play" hidden><div id="tsaPlay"></div></section>
  <section class="tsa-pane" data-pane="how" hidden><div id="tsaHow"></div></section>
</div>
<script>window.TSA_DATA=${json};(${tsAppRuntime.toString()})();</script>`;
}

const TS_APP_CSS = `
:root{--bg:#fff;--soft:#FAFAFA;--line:#E8E8E4;--ink:#1A1A1A;--ink2:#5C5C5C;--ink3:#8A8A8A;--acc:#C8E6C9;--acc2:#81C784;--acc3:#2E7D32;--accbg:#F1F8E9;
--g:#C8E6C9;--b:#BBDEFB;--o:#FFE0B2;--p:#E1BEE7;--k:#ECEFF1;--sh:0 1px 3px rgba(0,0,0,.04),0 4px 12px rgba(0,0,0,.06);--shb:0 1px 2px rgba(0,0,0,.05),0 2px 8px rgba(0,0,0,.08)}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:'Century Gothic',CenturyGothic,AppleGothic,'Segoe UI',sans-serif;font-size:15px;line-height:1.55}
.tsa{max-width:860px;margin:0 auto;padding:18px 18px 26px;animation:tsaIn .4s ease both}
@keyframes tsaIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.tsa-top{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px}
.tsa-brand{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--ink3)}
.tsa-chip{background:var(--accbg);color:var(--acc3);border:1px solid var(--acc);border-radius:999px;padding:3px 10px;font-size:12px;font-weight:700}
.tsa-title{font-size:20px;margin:2px 0 8px;letter-spacing:.01em}
.tsa-q{background:var(--soft);border:1px solid var(--line);border-radius:12px;padding:12px 14px;white-space:pre-line;font-size:14.5px}
.tsa-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:14px 0 10px}
.tsa-tab{border:1px solid var(--line);background:#fff;border-radius:999px;padding:7px 13px;font:inherit;font-size:13px;cursor:pointer;box-shadow:var(--shb);transition:transform .2s,box-shadow .2s,background .2s}
.tsa-tab:hover{transform:translateY(-1px)}.tsa-tab.on{background:var(--acc);border-color:var(--acc2);font-weight:700}
.tsa-intro{color:var(--ink2);margin:4px 0 10px}
.tsa-stage{min-height:150px;background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px;box-shadow:var(--sh);overflow-x:auto}
.tsa-say{font-size:15.5px;margin:12px 2px 6px;min-height:2.6em;animation:tsaIn .35s ease both}
.tsa-lines{margin:6px 0 0;padding-left:22px;color:var(--ink2);font-family:Consolas,'Courier New',monospace;font-size:13.5px}
.tsa-lines li{animation:tsaIn .3s ease both;margin:2px 0}.tsa-lines li.new{color:var(--acc3);font-weight:700}
.tsa-answer{margin-top:10px;background:var(--accbg);border:1px solid var(--acc2);border-radius:12px;padding:10px 14px;font-weight:700;animation:tsaPop .45s cubic-bezier(.34,1.56,.64,1) both}
@keyframes tsaPop{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}}
.tsa-nav{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px}
.tsa-btn{border:0;background:var(--acc);color:var(--ink);font:inherit;font-weight:700;border-radius:10px;padding:9px 16px;cursor:pointer;box-shadow:var(--shb);transition:transform .2s,box-shadow .2s,background .2s}
.tsa-btn:hover{transform:translateY(-1px);background:var(--acc2)}.tsa-btn:active{transform:translateY(.5px)}.tsa-btn:disabled{opacity:.4;cursor:default;transform:none}
.tsa-btn.ghost{background:#fff;border:1px solid var(--line)}
.tsa-dots{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
.tsa-dot{width:9px;height:9px;border-radius:50%;background:var(--line);border:0;padding:0;cursor:pointer;transition:background .25s,transform .25s}.tsa-dot.on{background:var(--acc2);transform:scale(1.25)}
/* bar model */
.tsa-bars{display:grid;gap:12px}
.tsa-row{display:grid;grid-template-columns:70px 1fr auto;align-items:center;gap:10px}
.tsa-lbl{font-weight:700;font-size:13px;text-align:right;color:var(--ink2)}
.tsa-track{display:flex;height:36px;min-width:0}
.tsa-seg{height:100%;border:1.5px solid rgba(0,0,0,.28);margin-right:-1.5px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;overflow:hidden;white-space:nowrap;transition:width .55s cubic-bezier(.4,0,.2,1),background .35s;border-radius:2px}
.tsa-seg.g{background:var(--g)}.tsa-seg.b{background:var(--b)}.tsa-seg.o{background:var(--o)}.tsa-seg.p{background:var(--p)}.tsa-seg.k{background:var(--k)}
.tsa-seg.q{background:repeating-linear-gradient(45deg,#fff,#fff 6px,#F3F3F0 6px,#F3F3F0 12px);border-style:dashed}
.tsa-seg.x{background:repeating-linear-gradient(-45deg,#FFEBEE,#FFEBEE 5px,#FFCDD2 5px,#FFCDD2 10px);color:#B71C1C;text-decoration:line-through}
.tsa-right{font-weight:700;font-size:13px;min-width:44px}
.tsa-brace{margin:4px 0 0 80px;border-top:2px solid var(--ink3);border-radius:0 0 0 0;position:relative;text-align:center;font-weight:700;font-size:13px;padding-top:6px;color:var(--ink2)}
.tsa-brace:before,.tsa-brace:after{content:"";position:absolute;top:-8px;width:2px;height:8px;background:var(--ink3)}.tsa-brace:before{left:0}.tsa-brace:after{right:0}
/* tables */
.tsa-table{border-collapse:collapse;margin:0 auto;font-size:14px}
.tsa-table th,.tsa-table td{border:1px solid var(--line);padding:6px 14px;text-align:center}
.tsa-table th{background:var(--soft);font-size:12.5px;color:var(--ink2)}
.tsa-table tr.new td{background:var(--accbg);animation:tsaIn .35s ease both}
/* flow */
.tsa-flow{display:flex;align-items:center;flex-wrap:wrap;gap:8px;justify-content:center}
.tsa-box{min-width:58px;padding:9px 12px;border-radius:12px;border:1.5px solid var(--ink3);text-align:center;font-weight:700;background:#fff}
.tsa-box.end{background:var(--accbg);border-color:var(--acc2)}.tsa-box.start{background:var(--o)}
.tsa-op{font-weight:700;color:var(--ink2);font-size:13px;display:flex;flex-direction:column;align-items:center}
.tsa-op small{color:#C62828;font-size:12px}
/* sequence */
.tsa-seq{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;align-items:flex-end}
.tsa-term{display:flex;flex-direction:column;align-items:center;gap:4px}
.tsa-term b{min-width:52px;padding:9px 8px;border-radius:10px;border:1.5px solid var(--line);text-align:center;background:#fff;transition:background .3s}
.tsa-term b.q{border-style:dashed;color:var(--ink3)}.tsa-term b.new{background:var(--accbg);border-color:var(--acc2)}
.tsa-term small{color:var(--ink3);font-size:11px}
.tsa-jump{font-size:11px;color:var(--acc3);font-weight:700;min-width:40px;text-align:center;padding-bottom:12px}
/* misc visuals */
.tsa-pies{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}
.tsa-grp{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.tsa-g{display:grid;grid-template-columns:repeat(4,14px);gap:3px;padding:6px;border-radius:10px;border:1.5px dashed var(--line)}
.tsa-g.on{border-style:solid;border-color:var(--acc2);background:var(--accbg)}
.tsa-g i{width:14px;height:14px;border-radius:50%;background:#FFCC80;display:block}
.tsa-ribbon{display:flex;flex-wrap:wrap;gap:0;justify-content:center}
.tsa-ribbon span{height:26px;border:1px solid rgba(0,0,0,.25);margin-right:-1px;transition:background .3s}
.tsa-pv{display:grid;gap:6px;justify-content:center}
.tsa-pv div{display:flex;gap:4px;justify-content:flex-end}
.tsa-pv span{width:30px;height:34px;border:1px solid var(--line);display:flex;align-items:center;justify-content:center;font-weight:700;border-radius:6px}
.tsa-numline{position:relative;height:84px;margin:6px 20px}
.tsa-numline .axis{position:absolute;left:0;right:0;top:34px;height:2px;background:var(--ink2)}
.tsa-numline .tick{position:absolute;top:26px;width:2px;height:18px;background:var(--ink2)}
.tsa-numline .tl{position:absolute;top:50px;transform:translateX(-50%);font-size:11.5px;font-weight:700;white-space:nowrap}
.tsa-numline .band{position:absolute;top:24px;height:22px;background:rgba(129,199,132,.35);border:1.5px solid var(--acc2);border-radius:6px;transition:left .5s,width .5s}
/* play + how */
.tsa-card{border:1px solid var(--line);border-radius:14px;padding:14px 16px;box-shadow:var(--sh);background:#fff;margin-bottom:12px}
.tsa-card h3{margin:0 0 8px;font-size:15px}
.tsa-row2{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:8px 0}
.tsa-in{width:110px;font:inherit;font-size:16px;padding:7px 10px;border:1.5px solid var(--line);border-radius:10px}
.tsa-in:focus{outline:none;border-color:var(--acc2);box-shadow:0 0 0 3px var(--accbg)}
input[type=range]{width:220px;accent-color:#66BB6A}
.tsa-big{font-size:22px;font-weight:700;transition:color .3s}
.tsa-ok{color:var(--acc3);font-weight:700}.tsa-no{color:#C62828;font-weight:700}
.tsa-pulse{animation:tsaPulse .45s ease}@keyframes tsaPulse{0%{transform:scale(1)}40%{transform:scale(1.08);color:var(--acc3)}100%{transform:scale(1)}}
.tsa-how ol{margin:6px 0 0;padding-left:20px}.tsa-how li{margin:4px 0}
.tsa-frac{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1;font-size:.9em;margin:0 2px}
.tsa-frac span:first-child{border-bottom:1.5px solid currentColor;padding:0 2px}
@media (max-width:520px){.tsa-row{grid-template-columns:52px 1fr auto}.tsa-brace{margin-left:62px}.tsa-title{font-size:18px}}
`;

// The step player. Serialised with toString() into the app page, so it must
// be self-contained: no imports, no closures over this module.
function tsAppRuntime() {
  var D = window.TSA_DATA || {}; var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function math(s) {
    return esc(s).replace(/(\d+)\s(\d+)\/(\d+)/g, '$1<span class="tsa-frac"><span>$2</span><span>$3</span></span>')
      .replace(/(^|[^\d\/])(\d+)\/(\d+)(?![\d\/])/g, '$1<span class="tsa-frac"><span>$2</span><span>$3</span></span>');
  }
  $("tsaChip").textContent = (D.heuristic.icon || "") + " " + D.heuristic.name;
  $("tsaTitle").textContent = (D.level ? D.level + " · " : "") + D.title;
  $("tsaQ").innerHTML = math(D.text);
  $("tsaIntro").textContent = D.intro || "";
  var steps = D.steps || [], at = 0;
  // One scale for the whole app, so a bar keeps its length from step to step
  // and the width transition reads as the SAME bar changing.
  var maxW = 0;
  steps.forEach(function (s) { (s.bars || []).forEach(function (b) { var w = 0; (b.parts || []).forEach(function (p) { w += +p.w || 0; }); if (w > maxW) maxW = w; }); });
  function barsHtml(s) {
    var rows = (s.bars || []).map(function (b) {
      var segs = (b.parts || []).map(function (p) { var pct = maxW ? (100 * (+p.w || 0) / maxW) : 0; return '<div class="tsa-seg ' + esc(p.c || "k") + '" style="width:' + pct.toFixed(3) + '%" title="' + esc(p.t) + '">' + math(p.t) + "</div>"; }).join("");
      return '<div class="tsa-row"><div class="tsa-lbl">' + esc(b.label) + '</div><div class="tsa-track">' + segs + '</div><div class="tsa-right">' + math(b.right || "") + "</div></div>";
    }).join("");
    return '<div class="tsa-bars">' + rows + "</div>" + (s.brace ? '<div class="tsa-brace">' + math(s.brace) + "</div>" : "");
  }
  function tableHtml(t, prev) {
    var before = prev && prev.table ? prev.table.rows.length : 0;
    return '<table class="tsa-table"><thead><tr>' + t.head.map(function (h) { return "<th>" + esc(h) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      (t.rows.length ? t.rows.map(function (r, i) { return '<tr class="' + (i >= before ? "new" : "") + '">' + r.map(function (c) { return "<td>" + math(c) + "</td>"; }).join("") + "</tr>"; }).join("") : '<tr><td colspan="' + t.head.length + '" style="color:#8A8A8A">your guesses go here</td></tr>') + "</tbody></table>";
  }
  function flowHtml(f) {
    var back = f.back || [], parts = ['<div class="tsa-box start">' + esc(f.start) + "</div>"];
    var vals = [];
    // The value after each op, read off the walk back (last op first).
    for (var i = 0; i < f.ops.length - 1; i++) vals.push(back[f.ops.length - 2 - i] || "?");
    f.ops.forEach(function (op, i) {
      parts.push('<div class="tsa-op">' + esc(op) + "→" + "</div>");
      parts.push(i < f.ops.length - 1 ? '<div class="tsa-box">' + esc(vals[i] != null ? vals[i] : "?") + "</div>" : '<div class="tsa-box end">' + esc(f.end) + "</div>");
    });
    var undo = f.ops.slice().reverse().map(function (op) { return op.replace("+", "#").replace("−", "+").replace("#", "−").replace("×", "@").replace("÷", "×").replace("@", "÷"); });
    return '<div class="tsa-flow">' + parts.join("") + '</div><div class="tsa-flow" style="margin-top:12px;color:#5C5C5C;font-size:13px">Undo, from the end: ' + undo.map(function (u, i) { return '<span class="tsa-op"><b>' + esc(u) + "</b>" + (back[i] ? "<small>= " + esc(back[i]) + "</small>" : "") + "</span>"; }).join(" → ") + "</div>";
  }
  function seqHtml(q, prev) {
    var known = prev && prev.seq ? prev.seq.terms : null;
    var out = [];
    q.terms.forEach(function (t, i) {
      if (i) out.push('<div class="tsa-jump">' + esc((q.jumps || [])[i - 1] || "") + "</div>");
      var isNew = known && known[i] === "?" && t !== "?";
      out.push('<div class="tsa-term"><b class="' + (t === "?" ? "q" : isNew ? "new" : "") + '">' + esc(t) + "</b>" + (q.places ? "<small>" + ordinal(i + 1) + "</small>" : "") + "</div>");
    });
    return '<div class="tsa-seq">' + out.join("") + "</div>";
  }
  function ordinal(n) { var s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  function pie(cut, take, size) {
    var r = size / 2 - 2, cx = size / 2, cy = size / 2, svg = '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size + '">';
    for (var i = 0; i < cut; i++) {
      var a0 = (i / cut) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / cut) * 2 * Math.PI - Math.PI / 2;
      var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      svg += '<path d="M' + cx + "," + cy + " L" + x0.toFixed(2) + "," + y0.toFixed(2) + " A" + r + "," + r + " 0 0 1 " + x1.toFixed(2) + "," + y1.toFixed(2) + ' Z" fill="' + (i < take ? "#81C784" : "#FFE0B2") + '" stroke="#5C5C5C" stroke-width="1.2"/>';
    }
    return svg + "</svg>";
  }
  function piesHtml(p) { var s = ""; for (var i = 0; i < p.count; i++) s += pie(p.cut, p.take, 74); return '<div class="tsa-pies">' + s + '</div><p style="text-align:center;color:#5C5C5C;font-size:13px;margin:8px 0 0">' + (p.take ? "Green = one child's share" : "Each pizza cut into " + p.cut + " equal slices") + "</p>"; }
  function groupsHtml(g) {
    var n = Math.round(g.total / g.size), out = "";
    for (var i = 0; i < n; i++) { var dots = ""; for (var j = 0; j < g.size; j++) dots += "<i></i>"; out += '<div class="tsa-g ' + (i < g.show ? "on" : "") + '" title="box ' + (i + 1) + '">' + dots + "</div>"; }
    return '<div class="tsa-grp">' + out + '</div><p style="text-align:center;color:#5C5C5C;font-size:13px;margin:8px 0 0">' + (g.show ? g.show + " boxes of " + g.size : g.total + " cupcakes") + "</p>";
  }
  function ribbonHtml(r) {
    var n = Math.round(r.metres * r.cut), out = "", colors = ["#C8E6C9", "#BBDEFB"];
    for (var i = 0; i < n; i++) { var c = r.group ? colors[Math.floor(i / r.group) % 2] : "#FFE0B2"; out += '<span style="width:' + Math.max(12, Math.min(26, 600 / n)) + "px;background:" + c + '"></span>'; }
    return '<div class="tsa-ribbon">' + out + '</div><p style="text-align:center;color:#5C5C5C;font-size:13px;margin:8px 0 0">' + n + " quarter-metres" + (r.group ? " · grouped in " + r.group + (r.group === 1 ? "" : "s") : "") + "</p>";
  }
  function pvHtml(p) {
    function row(s) { var cells = s.split("").map(function (c) { return "<span>" + esc(c) + "</span>"; }).join(""); return "<div>" + cells + "</div>"; }
    return '<div class="tsa-pv">' + row(p.from) + '<div style="justify-content:center;color:#5C5C5C;font-size:13px">÷ 100 → two places to the right</div>' + row(p.to) + "</div>";
  }
  function numlineHtml(n) {
    var span = n.to - n.from, out = '<div class="tsa-numline"><div class="axis"></div>';
    if (n.band) out += '<div class="band" style="left:' + (100 * (n.band[0] - n.from) / span) + "%;width:" + (100 * (n.band[1] - n.band[0]) / span) + '%"></div>';
    (n.marks || []).forEach(function (m) { var x = 100 * (m - n.from) / span; out += '<div class="tick" style="left:' + x + '%"></div><div class="tl" style="left:' + x + '%">' + m.toLocaleString("en").replace(/,/g, " ") + "</div>"; });
    return out + "</div>";
  }
  function stageHtml(s, prev) {
    var h = "";
    if (s.bars) h += barsHtml(s);
    if (s.table) h += tableHtml(s.table, prev);
    if (s.flow) h += flowHtml(s.flow);
    if (s.seq) h += seqHtml(s.seq, prev);
    if (s.pies) h += piesHtml(s.pies);
    if (s.groups) h += groupsHtml(s.groups);
    if (s.ribbon) h += ribbonHtml(s.ribbon);
    if (s.placevalue) h += pvHtml(s.placevalue);
    if (s.numline) h += numlineHtml(s.numline);
    return h;
  }
  // A step with no picture keeps the last picture on stage, so the working
  // lines read against the model they came from.
  function lastVisual(i) { for (var k = i; k >= 0; k--) { var s = steps[k]; if (s.bars || s.table || s.flow || s.seq || s.pies || s.groups || s.ribbon || s.placevalue || s.numline) return k; } return -1; }
  function render() {
    var s = steps[at] || {}, vi = lastVisual(at);
    var html = vi >= 0 ? stageHtml(steps[vi], vi > 0 ? steps[lastVisual(vi - 1)] : null) : '<p style="color:#8A8A8A;text-align:center">Press Next to begin.</p>';
    $("tsaStage").innerHTML = html;
    var say = $("tsaSay"); say.textContent = s.say || ""; say.style.animation = "none"; void say.offsetWidth; say.style.animation = "";
    var lines = []; for (var k = 0; k <= at; k++) if (steps[k].line) lines.push({ t: steps[k].line, isNew: k === at });
    $("tsaLines").innerHTML = lines.map(function (l) { return '<li class="' + (l.isNew ? "new" : "") + '">' + math(l.t) + "</li>"; }).join("");
    var ans = $("tsaAnswer"); if (s.answer) { ans.hidden = false; ans.innerHTML = "✓ Answer: " + math(s.answer); } else ans.hidden = true;
    $("tsaBack").disabled = at === 0; $("tsaNext").textContent = at >= steps.length - 1 ? "↻ Again" : "Next ▶";
    $("tsaDots").innerHTML = steps.map(function (_, i) { return '<button type="button" class="tsa-dot ' + (i === at ? "on" : "") + '" data-i="' + i + '" aria-label="Step ' + (i + 1) + '"></button>'; }).join("");
  }
  $("tsaNext").onclick = function () { at = at >= steps.length - 1 ? 0 : at + 1; render(); };
  $("tsaBack").onclick = function () { if (at > 0) { at--; render(); } };
  $("tsaDots").onclick = function (e) { var b = e.target.closest("[data-i]"); if (b) { at = +b.getAttribute("data-i"); render(); } };
  document.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") $("tsaNext").click(); if (e.key === "ArrowLeft") $("tsaBack").click(); });
  [].forEach.call(document.querySelectorAll(".tsa-tab"), function (t) {
    t.onclick = function () {
      [].forEach.call(document.querySelectorAll(".tsa-tab"), function (x) { x.classList.toggle("on", x === t); x.setAttribute("aria-selected", x === t ? "true" : "false"); });
      [].forEach.call(document.querySelectorAll(".tsa-pane"), function (p) { p.hidden = p.getAttribute("data-pane") !== t.getAttribute("data-tab"); });
    };
  });
  // ---- The heuristic card ----
  $("tsaHow").innerHTML = '<div class="tsa-card tsa-how"><h3>' + esc(D.heuristic.icon + " " + D.heuristic.name) + "</h3><p>" + esc(D.heuristic.tip) + "</p><ol>" + (D.heuristic.steps || []).map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol></div>";
  // ---- Try it yourself ----
  function pulse(el) { el.classList.remove("tsa-pulse"); void el.offsetWidth; el.classList.add("tsa-pulse"); }
  function fmt(n) { var s = String(n); return s.length >= 5 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, " ") : s; }
  function evalF(f, vars) { var names = Object.keys(vars); try { return Function.apply(null, names.concat(["return (" + f + ");"])).apply(null, names.map(function (k) { return vars[k]; })); } catch (e) { return NaN; } }
  var T = D.tinker, P = $("tsaPlay");
  function card(title, body) { return '<div class="tsa-card"><h3>' + esc(title) + "</h3>" + body + "</div>"; }
  if (!T) { P.innerHTML = card("Try it yourself", "<p>Work through the steps, then try the question again on your own.</p>"); return render(); }
  var play = {
    guess: function () {
      P.innerHTML = card("🎯 Guess and check", '<p>Type a guess for <b>' + esc(T.unknown) + '</b>. The table checks it against the facts.</p><div class="tsa-row2"><label>' + esc(T.unknown) + ' <input class="tsa-in" id="pg" type="number" min="' + T.min + '" max="' + T.max + '"></label><button class="tsa-btn" id="pgo" type="button">Check</button></div><table class="tsa-table" id="pt"><thead><tr><th>' + esc(T.unknown) + "</th>" + T.cols.map(function (c) { return "<th>" + esc(c.h) + "</th>"; }).join("") + "<th>Result</th></tr></thead><tbody></tbody></table>");
      var tb = P.querySelector("#pt tbody");
      function go() {
        var x = +$("pg").value; if (!isFinite(x) || $("pg").value === "") return;
        var vals = T.cols.map(function (c) { return evalF(c.f, { x: x }); }), tv = vals[T.target.col];
        var res = tv === T.target.value ? '<span class="tsa-ok">✓ every fact fits!</span>' : tv < T.target.value ? "too small ↑" : "too big ↓";
        var tr = document.createElement("tr"); tr.className = "new"; tr.innerHTML = "<td>" + x + "</td>" + vals.map(function (v) { return "<td>" + fmt(v) + "</td>"; }).join("") + "<td>" + res + "</td>"; tb.appendChild(tr);
        $("pg").select();
      }
      $("pgo").onclick = go; $("pg").onkeydown = function (e) { if (e.key === "Enter") go(); };
    },
    split: function () {
      P.innerHTML = card("🔗 Split the " + T.whole, '<p>Slide to choose how many go in ' + esc(T.names[0]) + '. Rule: ' + esc(T.ruleText) + '.</p><div class="tsa-row2"><input type="range" id="ps" min="0" max="' + T.whole + '" value="' + Math.ceil(T.whole / 2) + '"></div><div class="tsa-big" id="pv"></div><p id="pr"></p>');
      function upd() { var a = +$("ps").value, b = T.whole - a; $("pv").textContent = T.names[0] + " " + a + "  +  " + T.names[1] + " " + b + "  =  " + T.whole; pulse($("pv")); var ok = evalF(T.rule, { a: a, b: b }); $("pr").innerHTML = ok ? '<span class="tsa-ok">✓ This way works.</span>' : '<span class="tsa-no">✗ This breaks the rule.</span>'; }
      $("ps").oninput = upd; upd();
    },
    compare: function () {
      var more = T.more, a0 = T.a;
      P.innerHTML = card("📊 Change the numbers", '<p>Move the sliders and watch the model and the total change.</p><div class="tsa-row2"><label>' + esc(T.names[0]) + ' <input type="range" id="pa" min="1" max="' + T.max + '" value="' + a0 + '"></label><b id="paV"></b></div><div class="tsa-row2"><label>' + (more >= 0 ? "more" : "fewer") + ' <input type="range" id="pm" min="1" max="' + Math.max(Math.abs(more) * 2, 10) + '" value="' + Math.abs(more) + '"></label><b id="pmV"></b></div><div id="pbars" style="margin:10px 0"></div><div class="tsa-big" id="pt"></div>');
      function upd() {
        var a = +$("pa").value, m = +$("pm").value * (more >= 0 ? 1 : -1), b = Math.max(0, a + m), mx = Math.max(a, b) || 1;
        $("paV").textContent = fmt(a); $("pmV").textContent = fmt(Math.abs(m));
        $("pbars").innerHTML = '<div class="tsa-bars"><div class="tsa-row"><div class="tsa-lbl">' + esc(T.names[0]) + '</div><div class="tsa-track"><div class="tsa-seg g" style="width:' + (100 * a / mx) + '%">' + fmt(a) + '</div></div><div class="tsa-right"></div></div><div class="tsa-row"><div class="tsa-lbl">' + esc(T.names[1]) + '</div><div class="tsa-track"><div class="tsa-seg b" style="width:' + (100 * b / mx) + '%">' + fmt(b) + '</div></div><div class="tsa-right"></div></div></div>';
        $("pt").textContent = T.names[1] + " = " + fmt(b) + "   ·   Altogether = " + fmt(a + b); pulse($("pt"));
      }
      $("pa").oninput = upd; $("pm").oninput = upd; upd();
    },
    machine: function () {
      var ops = T.ops;
      P.innerHTML = card("⚙️ The number machine", '<p>Put a number in. Can you find the one that comes out as <b>' + fmt(T.end) + '</b>?</p><div class="tsa-row2"><label>' + esc(T.label) + ' <input class="tsa-in" id="pm" type="number" min="' + T.min + '" max="' + T.max + '"></label><button class="tsa-btn" id="pmgo" type="button">Run ▶</button></div><div class="tsa-flow" id="pmf"></div><p id="pmr"></p>');
      function go() {
        var v = +$("pm").value; if ($("pm").value === "") return; var parts = ['<div class="tsa-box start">' + fmt(v) + "</div>"];
        ops.forEach(function (o) { v = o[0] === "+" ? v + o[1] : o[0] === "-" ? v - o[1] : o[0] === "*" ? v * o[1] : v / o[1]; parts.push('<div class="tsa-op">' + { "+": "+", "-": "−", "*": "×", "/": "÷" }[o[0]] + " " + o[1] + " →</div>"); parts.push('<div class="tsa-box">' + fmt(v) + "</div>"); });
        $("pmf").innerHTML = parts.join(""); $("pmr").innerHTML = v === T.end ? '<span class="tsa-ok">✓ That comes out as ' + fmt(T.end) + "!</span>" : v < T.end ? "Too small — try a bigger number, or work backwards." : "Too big — try a smaller number, or work backwards.";
      }
      $("pmgo").onclick = go; $("pm").onkeydown = function (e) { if (e.key === "Enter") go(); };
    },
    pattern: function () {
      var k = T.show, terms = [];
      for (var i = 0; i < k; i++) terms.push(T.first + i * T.step);
      P.innerHTML = card("🔁 " + esc(T.label), '<p>Type the next number. Keep going as far as you like!</p><div class="tsa-seq" id="pps"></div><div class="tsa-row2"><input class="tsa-in" id="ppi" type="number"><button class="tsa-btn" id="ppgo" type="button">Add</button><span id="ppr"></span></div>');
      function draw() { $("pps").innerHTML = terms.map(function (t, i) { return (i ? '<div class="tsa-jump"></div>' : "") + '<div class="tsa-term"><b class="' + (i >= k ? "new" : "") + '">' + fmt(t) + "</b><small>" + ordinal(i + 1) + "</small></div>"; }).join(""); }
      function go() { var v = +$("ppi").value, want = T.first + terms.length * T.step; if ($("ppi").value === "") return; if (v === want) { terms.push(v); draw(); $("ppr").innerHTML = '<span class="tsa-ok">✓</span>'; $("ppi").value = ""; } else $("ppr").innerHTML = '<span class="tsa-no">✗ Look at the jump again.</span>'; $("ppi").focus(); }
      $("ppgo").onclick = go; $("ppi").onkeydown = function (e) { if (e.key === "Enter") go(); }; draw();
    },
    digits: function () {
      var d = T.digits;
      P.innerHTML = card("🔢 Make the numbers", '<p>Tap the digits in order to build a 3-digit number. Can you find all of them?</p><div class="tsa-row2" id="pdb"></div><div class="tsa-big" id="pdn">_ _ _</div><p id="pdr"></p><div class="tsa-row2"><b>Found:</b> <span id="pdf">none yet</span></div>');
      var cur = [], used = [], found = [];
      function draw() { $("pdb").innerHTML = d.map(function (x, i) { return '<button class="tsa-btn ' + (used.indexOf(i) >= 0 ? "ghost" : "") + '" data-i="' + i + '" type="button"' + (used.indexOf(i) >= 0 ? " disabled" : "") + ">" + x + "</button>"; }).join("") + '<button class="tsa-btn ghost" id="pdc" type="button">Clear</button>'; $("pdn").textContent = (cur.join(" ") + " _ _ _").trim().split(" ").slice(0, 3).join(" "); $("pdf").textContent = found.length ? found.sort().join(", ") : "none yet"; }
      P.onclick = function (e) {
        var b = e.target.closest("[data-i]"); if (e.target.id === "pdc") { cur = []; used = []; draw(); return; } if (!b) return;
        var i = +b.getAttribute("data-i"); cur.push(d[i]); used.push(i);
        if (cur.length === 3) { var n = cur.join(""); if (cur[0] === 0) $("pdr").innerHTML = '<span class="tsa-no">' + n + " starts with 0 — it is not a 3-digit number.</span>"; else if (found.indexOf(n) < 0) { found.push(n); $("pdr").innerHTML = '<span class="tsa-ok">✓ ' + n + " is new! (" + found.length + " found)</span>"; } else $("pdr").textContent = n + " — you already have that one."; cur = []; used = []; }
        draw();
      };
      draw();
    },
    transfer: function () {
      P.innerHTML = card("↔️ Move them across", '<p>Slide to move some from ' + esc(T.names[0]) + " to " + esc(T.names[1]) + '. The total never changes.</p><div class="tsa-row2"><input type="range" id="pt" min="0" max="' + T.max + '" step="' + (T.max > 200 ? 5 : 1) + '" value="0" style="width:min(420px,100%)"><b id="ptv"></b></div><div id="ptb"></div><p id="ptr"></p>');
      function upd() {
        var m = +$("pt").value, a = T.a - m, b = T.b + m, mx = T.a + T.b;
        $("ptv").textContent = "moved " + fmt(m);
        $("ptb").innerHTML = '<div class="tsa-bars"><div class="tsa-row"><div class="tsa-lbl">' + esc(T.names[0]) + '</div><div class="tsa-track"><div class="tsa-seg g" style="width:' + (100 * a / mx) + '%">' + fmt(a) + '</div></div><div class="tsa-right"></div></div><div class="tsa-row"><div class="tsa-lbl">' + esc(T.names[1]) + '</div><div class="tsa-track"><div class="tsa-seg b" style="width:' + (100 * b / mx) + '%">' + fmt(b) + '</div></div><div class="tsa-right"></div></div></div>';
        var ok = T.goal === "equal" ? a === b : b === 3 * a;
        $("ptr").innerHTML = "Total " + fmt(a + b) + " · " + (ok ? '<span class="tsa-ok">✓ ' + (T.goal === "equal" ? "Equal!" : esc(T.names[1]) + " is 3 times " + esc(T.names[0]) + "!") + "</span>" : (T.goal === "equal" ? "not equal yet" : esc(T.names[1]) + " ÷ " + esc(T.names[0]) + " = " + (a ? (b / a).toFixed(2) : "—")));
      }
      $("pt").oninput = upd; upd();
    },
    units: function () {
      P.innerHTML = card("🧱 Units", '<p>Change the total and see what 1 unit is worth.</p><div class="tsa-row2"><label>Total <input type="range" id="pu" min="' + (T.units[0] + T.units[1]) + '" max="' + T.total * 2 + '" step="' + (T.units[0] + T.units[1]) + '" value="' + T.total + '"></label><b id="puv"></b></div><div id="pub"></div><div class="tsa-big" id="pur"></div>');
      function upd() {
        var tot = +$("pu").value, n = T.units[0] + T.units[1], u = tot / n; $("puv").textContent = fmt(tot);
        var row = function (name, k, c) { var s = ""; for (var i = 0; i < k; i++) s += '<div class="tsa-seg ' + c + '" style="width:' + (100 / Math.max(T.units[0], T.units[1])) + '%">' + fmt(u) + "</div>"; return '<div class="tsa-row"><div class="tsa-lbl">' + esc(name) + '</div><div class="tsa-track">' + s + '</div><div class="tsa-right">' + fmt(u * k) + "</div></div>"; };
        $("pub").innerHTML = '<div class="tsa-bars">' + row(T.names[0], T.units[0], "b") + row(T.names[1], T.units[1], "g") + "</div>";
        $("pur").textContent = n + " units = " + fmt(tot) + "  →  1 unit = " + fmt(u); pulse($("pur"));
      }
      $("pu").oninput = upd; upd();
    },
    groups: function () {
      P.innerHTML = card("📦 Pack and sell", '<p>Change the box size and the price.</p><div class="tsa-row2"><label>Box of <input type="range" id="pgs" min="2" max="14" value="' + T.size + '"></label><b id="pgsv"></b></div><div class="tsa-row2"><label>$ per box <input type="range" id="pgp" min="1" max="20" value="' + T.price + '"></label><b id="pgpv"></b></div><div class="tsa-big" id="pgr"></div><p id="pgn"></p>');
      function upd() { var s = +$("pgs").value, p = +$("pgp").value, b = Math.floor(T.total / s), left = T.total % s; $("pgsv").textContent = s; $("pgpv").textContent = "$" + p; $("pgr").textContent = T.total + " ÷ " + s + " = " + b + " boxes → " + b + " × $" + p + " = $" + b * p; $("pgn").textContent = left ? left + " cupcakes are left over (not a full box)." : "No cupcakes left over."; pulse($("pgr")); }
      $("pgs").oninput = upd; $("pgp").oninput = upd; upd();
    },
    multiples: function () {
      P.innerHTML = card("🚌 Two timetables", '<p>Change how often each bus leaves. The ★ times are when they leave together.</p><div class="tsa-row2"><label>Bus A every <input type="range" id="pma" min="2" max="12" value="' + T.a + '"></label><b id="pmav"></b></div><div class="tsa-row2"><label>Bus B every <input type="range" id="pmb" min="2" max="12" value="' + T.b + '"></label><b id="pmbv"></b></div><div id="pml"></div>');
      function upd() {
        var a = +$("pma").value, b = +$("pmb").value, out = ""; $("pmav").textContent = a + " min"; $("pmbv").textContent = b + " min";
        for (var t = 0; t <= T.upto; t++) { var A = t % a === 0, B = t % b === 0; if (!A && !B) continue; out += '<span class="tsa-box ' + (A && B ? "end" : "") + '" style="display:inline-block;margin:3px;min-width:52px;font-size:12px">' + (A && B ? "★ " : A ? "A " : "B ") + "7." + (t < 10 ? "0" : "") + t + "</span>"; }
        $("pml").innerHTML = out;
      }
      $("pma").oninput = upd; $("pmb").oninput = upd; upd();
    },
    factors: function () {
      P.innerHTML = card("🔗 Common factors", '<p>Try a number of bags. Does it share BOTH amounts with none left over?</p><div class="tsa-row2"><label>Bags <input type="range" id="pf" min="1" max="' + Math.min(T.a, T.b) + '" value="1"></label><b id="pfv"></b></div><div class="tsa-big" id="pfr"></div><p id="pfn"></p>');
      function upd() { var n = +$("pf").value, ra = T.a % n, rb = T.b % n; $("pfv").textContent = n; $("pfr").textContent = T.a + " ÷ " + n + " = " + Math.floor(T.a / n) + (ra ? " R " + ra : "") + "   ·   " + T.b + " ÷ " + n + " = " + Math.floor(T.b / n) + (rb ? " R " + rb : ""); $("pfn").innerHTML = !ra && !rb ? '<span class="tsa-ok">✓ ' + n + " is a common factor.</span>" : '<span class="tsa-no">✗ Something is left over.</span>'; pulse($("pfr")); }
      $("pf").oninput = upd; upd();
    },
    round: function () {
      P.innerHTML = card("🎯 Does it round to " + fmt(T.target) + "?", '<p>Slide along the number line.</p><div class="tsa-row2"><input type="range" id="pr" min="' + T.from + '" max="' + T.to + '" value="' + T.target + '" style="width:100%"></div><div class="tsa-big" id="prv"></div><p id="prr"></p>');
      function upd() { var v = +$("pr").value, r = Math.round(v / T.place) * T.place; $("prv").textContent = fmt(v) + " → " + fmt(r); $("prr").innerHTML = r === T.target ? '<span class="tsa-ok">✓ rounds to ' + fmt(T.target) + "</span>" : '<span class="tsa-no">✗ rounds to ' + fmt(r) + "</span>"; }
      $("pr").oninput = upd; upd();
    },
    chain: function () {
      P.innerHTML = card("🪜 One small step at a time", '<p>Change the starting number and watch every step update.</p><div class="tsa-row2"><label>Start <input class="tsa-in" id="pc" type="number" value="' + T.start + '"></label></div><ol id="pcl" class="tsa-lines"></ol>');
      function upd() { var v = +$("pc").value, out = ""; T.ops.forEach(function (o, i) { var nv = o[0] === "+" ? v + o[1] : o[0] === "-" ? v - o[1] : o[0] === "*" ? v * o[1] : v / o[1]; out += "<li>" + fmt(v) + " " + { "+": "+", "-": "−", "*": "×", "/": "÷" }[o[0]] + " " + o[1] + " = " + (T.prefix[i] || "") + (Math.round(nv * 100) / 100) + '  <span style="color:#8A8A8A">(' + esc(o[2]) + ")</span></li>"; v = nv; }); $("pcl").innerHTML = out; }
      $("pc").oninput = upd; upd();
    },
    share: function () {
      P.innerHTML = card("🍕 Share them out", '<p>Change the number of ' + esc(T.noun) + 's and children.</p><div class="tsa-row2"><label>' + esc(T.noun) + 's <input type="range" id="psi" min="1" max="' + T.maxItems + '" value="' + T.items + '"></label><b id="psiv"></b></div><div class="tsa-row2"><label>Children <input type="range" id="psp" min="2" max="' + T.maxPeople + '" value="' + T.people + '"></label><b id="pspv"></b></div><div class="tsa-big" id="psr"></div>');
      function g(a, b) { while (b) { var t = b; b = a % b; a = t; } return a; }
      function upd() { var i = +$("psi").value, p = +$("psp").value, k = g(i, p), n = i / k, d = p / k, w = Math.floor(n / d), r = n % d; $("psiv").textContent = i; $("pspv").textContent = p; $("psr").innerHTML = i + " ÷ " + p + " = " + math(i + "/" + p) + (k > 1 ? " = " + math(n + "/" + d) : "") + (w && r ? " = " + math(w + " " + r + "/" + d) : d === 1 ? " = " + n : "") + " each"; pulse($("psr")); }
      $("psi").oninput = upd; $("psp").oninput = upd; upd();
    },
    ages: function () {
      P.innerHTML = card("↔️ The gap stays the same", '<p>Move the years forward. Both ages grow, the gap never changes.</p><div class="tsa-row2"><label>Years from now <input type="range" id="pay" min="0" max="' + T.max + '" value="0"></label><b id="payv"></b></div><div id="pab"></div><p id="par"></p>');
      function upd() { var y = +$("pay").value, a = T.a + y, b = T.b + y, mx = T.a + T.max; $("payv").textContent = y; $("pab").innerHTML = '<div class="tsa-bars"><div class="tsa-row"><div class="tsa-lbl">' + esc(T.names[1]) + '</div><div class="tsa-track"><div class="tsa-seg b" style="width:' + (100 * b / mx) + '%">' + b + '</div></div><div class="tsa-right"></div></div><div class="tsa-row"><div class="tsa-lbl">' + esc(T.names[0]) + '</div><div class="tsa-track"><div class="tsa-seg g" style="width:' + (100 * b / mx) + '%">' + b + '</div><div class="tsa-seg o" style="width:' + (100 * (a - b) / mx) + '%">gap ' + (a - b) + '</div></div><div class="tsa-right">' + a + "</div></div></div>"; $("par").innerHTML = a === T.times * b ? '<span class="tsa-ok">✓ ' + a + " = " + T.times + " × " + b + "</span>" : a + " ÷ " + b + " = " + (a / b).toFixed(2); }
      $("pay").oninput = upd; upd();
    },
    sumdiff: function () {
      P.innerHTML = card("⚖️ Sum and difference", '<p>Guess the cost of the ' + esc(T.names[0]) + '. The laptop is always $' + T.diff + ' more.</p><div class="tsa-row2"><label>' + esc(T.names[0]) + ' $<input class="tsa-in" id="psd" type="number" value="100"></label></div><div class="tsa-big" id="psdr"></div><p id="psdn"></p>');
      function upd() { var s = +$("psd").value, l = s + T.diff, t = s + l; $("psdr").textContent = "$" + s + " + $" + l + " = $" + t; $("psdn").innerHTML = t === T.total ? '<span class="tsa-ok">✓ Total is $' + T.total + "! One speaker = $" + s + " ÷ " + T.split + " = $" + (s / T.split) + "</span>" : t < T.total ? "Too small — the total must be $" + T.total : "Too big — the total must be $" + T.total; pulse($("psdr")); }
      $("psd").oninput = upd; upd();
    },
    algebra: function () {
      P.innerHTML = card("🔤 Substitute", '<p>Change ' + esc(T.letter) + ' and check that ' + esc(T.show) + ' always equals ' + esc(T.checkShow) + '.</p><div class="tsa-row2"><label>' + esc(T.letter) + ' = <input type="range" id="pal" min="' + T.min + '" max="' + T.max + '" value="2"></label><b id="palv"></b></div><div class="tsa-big" id="palr"></div><p id="paln"></p>');
      function upd() { var v = +$("pal").value, vars = {}; vars[T.letter] = v; var a = evalF(T.expr, vars), b = evalF(T.check, vars); $("palv").textContent = v; $("palr").textContent = T.show + " = " + a; $("paln").innerHTML = esc(T.checkShow) + " = " + b + (a === b ? ' <span class="tsa-ok">✓ same</span>' : ""); pulse($("palr")); }
      $("pal").oninput = upd; upd();
    },
    ribbon: function () {
      P.innerHTML = card("🎀 Cut the ribbon", '<p>Change the length of each piece (in quarters of a metre).</p><div class="tsa-row2"><label>Piece = <input type="range" id="prq" min="1" max="8" value="' + T.pieceNum + '"></label><b id="prqv"></b></div><div id="prr"></div><div class="tsa-big" id="prt"></div>');
      function upd() { var k = +$("prq").value, n = T.metres * T.pieceDen, pieces = Math.floor(n / k), left = n % k, out = "", cols = ["#C8E6C9", "#BBDEFB"]; for (var i = 0; i < n; i++) out += '<span style="width:20px;background:' + (i < pieces * k ? cols[Math.floor(i / k) % 2] : "#FFCDD2") + '"></span>'; $("prqv").innerHTML = math(k + "/" + T.pieceDen) + " m"; $("prr").innerHTML = '<div class="tsa-ribbon">' + out + "</div>"; $("prt").innerHTML = T.metres + " ÷ " + math(k + "/" + T.pieceDen) + " → " + pieces + " pieces" + (left ? ", " + math(left + "/" + T.pieceDen) + " m left over" : ""); pulse($("prt")); }
      $("prq").oninput = upd; upd();
    },
    fractionbar: function () {
      P.innerHTML = card("🧱 Change the money left", '<p>The model stays the same: 5 units, bag 2 units, shoes 1 unit, 2 units left.</p><div class="tsa-row2"><label>Money left $<input type="range" id="pfl" min="20" max="400" step="10" value="' + T.left + '"></label><b id="pflv"></b></div><div class="tsa-big" id="pflr"></div>');
      function upd() { var l = +$("pfl").value, u = l / 2; $("pflv").textContent = "$" + l; $("pflr").textContent = "1 unit = $" + u + "  ·  at first 5 units = $" + 5 * u + "  ·  bag − shoes = $" + u; pulse($("pflr")); }
      $("pfl").oninput = upd; upd();
    },
    ratio: function () {
      P.innerHTML = card("⏳ Before and after", '<p>Change how many boys join. When does the ratio become ' + T.after.join(" : ") + '?</p><div class="tsa-row2"><label>Boys at first <input type="range" id="prb" min="3" max="60" step="3" value="3"></label><b id="prbv"></b></div><div class="tsa-big" id="prr2"></div><p id="prn"></p>');
      function upd() { var b = +$("prb").value, u = b / T.before[0], g = u * T.before[1], after = b + T.change; $("prbv").textContent = b; $("prr2").textContent = "Boys " + b + " + " + T.change + " = " + after + " · Girls " + g; $("prn").innerHTML = after * T.after[1] === g * T.after[0] ? '<span class="tsa-ok">✓ ' + after + " : " + g + " = " + T.after.join(" : ") + "</span>" : "Ratio now " + after + " : " + g; pulse($("prr2")); }
      $("prb").oninput = upd; upd();
    },
    spend: function () {
      P.innerHTML = card("💵 Equal at the start", '<p>Guess how much each had at first.</p><div class="tsa-row2"><label>Each had $<input type="range" id="psp2" min="' + T.min + '" max="' + T.max + '" step="2" value="' + T.min + '"></label><b id="psp2v"></b></div><div class="tsa-big" id="psp2r"></div><p id="psp2n"></p>');
      function upd() { var s = +$("psp2").value, a = s - T.spend[0], b = s - T.spend[1]; $("psp2v").textContent = "$" + s; $("psp2r").textContent = T.names[0] + " $" + a + " · " + T.names[1] + " $" + b; $("psp2n").innerHTML = a === T.times * b ? '<span class="tsa-ok">✓ $' + a + " = " + T.times + " × $" + b + "</span>" : b > 0 ? T.names[0] + " has " + (a / b).toFixed(2) + " times as much" : "Bala has nothing left!"; pulse($("psp2r")); }
      $("psp2").oninput = upd; upd();
    },
  };
  (play[T.type] || function () { P.innerHTML = card("Try it yourself", "<p>Try the question again on your own.</p>"); })();
  render();
}

// =====================================================================
// THE PRINTED WORKSHEET — sized the way the bank's printer sizes it:
// working space grows with the marks, and each part gets its own answer
// line. Exported so the page and the tests agree on the numbers.
// =====================================================================
export function tsWorkingMm(q) {
  const m = Number(q.marks) || 2;
  return Math.min(80, 20 + m * 11 + Math.max(0, (q.parts || []).length - 1) * 3);
}
export function tsAnswerLine(q) {
  const parts = q.parts || [];
  if (parts.length <= 1) {
    const p = parts[0] || {};
    const unit = p.unit === "$" ? "$" : "";
    const after = p.unit && p.unit !== "$" ? p.unit : "";
    return [{ label: "Ans:", pre: unit, post: after }];
  }
  return parts.map(p => ({ label: `Ans ${p.label || ""}`.trim() + ":", pre: p.unit === "$" ? "$" : "", post: p.unit && p.unit !== "$" ? p.unit : "" }));
}
