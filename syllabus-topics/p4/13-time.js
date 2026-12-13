// =====================================================================
// P4 · Topic 13 · Time: Seconds and the 24-hour Clock  (Term 4, Week 1)
//
// MOE Primary Mathematics Syllabus (2021) objectives taught here:
//   P4.MEA.1.1  measuring time in seconds
//   P4.MEA.1.2  24-hour clock
//   P4.MEA.1.3  solving problems involving time in 24-hour clock
//
// The worksheet content for the 🗺️ Syllabus Worksheets page: the notes
// page (with the QR to concept-apps/p4/13-time.html), a 20-item drill that
// is rebuilt identically from its seed, and four built-in problem sums.
// Plain-text notation only (see syllabus-kit.js).
//
// HOW TIMES ARE WRITTEN HERE (the Singapore school way):
//   12-hour clock  "3.45 pm", "9.05 am", "12.20 pm" (a dot between the
//                  hour and the minutes, am / pm after it)
//   24-hour clock  "1545", "0905", "0000" (always four digits, read
//                  "fifteen forty-five"; midnight is 0000)
//   durations      "2 h 35 min", "45 min", "3 min 20 s"
// Durations and timetables only.
// =====================================================================
import { swRng, swInt, swPick } from "../../syllabus-kit.js";

const MINUTES_IN_A_DAY = 24 * 60;

// Two digits, with a leading zero: 5 → "05".
function twoDigits(value) {
  return String(value).padStart(2, "0");
}

// Minutes after midnight → the 24-hour clock: 945 → "1545", 65 → "0105".
function clock24(minutesAfterMidnight) {
  const wrapped = ((minutesAfterMidnight % MINUTES_IN_A_DAY) + MINUTES_IN_A_DAY) % MINUTES_IN_A_DAY;
  return twoDigits(Math.floor(wrapped / 60)) + twoDigits(wrapped % 60);
}

// Minutes after midnight → the 12-hour clock: 945 → "3.45 pm", 15 → "12.15 am".
function clock12(minutesAfterMidnight) {
  const wrapped = ((minutesAfterMidnight % MINUTES_IN_A_DAY) + MINUTES_IN_A_DAY) % MINUTES_IN_A_DAY;
  const hour24 = Math.floor(wrapped / 60);
  const minutes = wrapped % 60;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}.${twoDigits(minutes)} ${hour24 < 12 ? "am" : "pm"}`;
}

// A number of minutes → "2 h 35 min", "45 min", "3 h".
function duration(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours && minutes) return `${hours} h ${minutes} min`;
  if (hours) return `${hours} h`;
  return `${minutes} min`;
}

// A number of seconds → "3 min 15 s", "4 min", "45 s".
function minutesAndSeconds(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes && seconds) return `${minutes} min ${seconds} s`;
  if (minutes) return `${minutes} min`;
  return `${seconds} s`;
}

// A time of day on the 5-minute grid, between two whole hours (inclusive hours, any minutes).
function timeOnGrid(rng, firstHour, lastHour, minuteStep = 5) {
  return swInt(rng, firstHour, lastHour) * 60 + swInt(rng, 0, 60 / minuteStep - 1) * minuteStep;
}

// A minutes part (5-minute steps) that is NOT zero, so a sum has some minutes in it.
function someMinutes(rng, lowest = 5, highest = 55) {
  return swInt(rng, lowest / 5, highest / 5) * 5;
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

  // ---------- P4.MEA.1.1 — seconds ----------
  // 1. minutes → seconds
  addItem(() => {
    const minutes = swInt(rng, 2, 9);
    return { q: `${minutes} min = ___ s`, a: `${minutes * 60} s` };
  });
  // 2. a fraction of a minute → seconds
  addItem(() => {
    const [fractionText, seconds] = swPick(rng, [["1/2", 30], ["1/4", 15], ["3/4", 45], ["1/3", 20], ["2/3", 40], ["1/5", 12], ["1/6", 10]]);
    return { q: `${fractionText} min = ___ s`, a: `${seconds} s` };
  });
  // 3. minutes and seconds → seconds
  addItem(() => {
    const minutes = swInt(rng, 1, 5);
    const seconds = swInt(rng, 5, 55);
    return { q: `${minutes} min ${seconds} s = ___ s`, a: `${minutes * 60 + seconds} s` };
  });
  // 4. seconds → minutes and seconds
  addItem(() => {
    let totalSeconds;
    do { totalSeconds = swInt(rng, 65, 400); } while (totalSeconds % 60 === 0);
    return { q: `${totalSeconds} s = ___ min ___ s`, a: minutesAndSeconds(totalSeconds) };
  });
  // 5. seconds → whole minutes
  addItem(() => {
    const minutes = swInt(rng, 3, 12);
    return { q: `${minutes * 60} s = ___ min`, a: `${minutes} min` };
  });
  // 6. add minutes and seconds, with regrouping (60 s = 1 min)
  addItem(() => {
    const firstMinutes = swInt(rng, 1, 5);
    const secondMinutes = swInt(rng, 1, 4);
    const firstSeconds = swInt(rng, 25, 55);
    const secondSeconds = swInt(rng, 65 - firstSeconds, 55);   // the seconds add up to 60 or more
    const total = (firstMinutes + secondMinutes) * 60 + firstSeconds + secondSeconds;
    return { q: `${firstMinutes} min ${firstSeconds} s + ${secondMinutes} min ${secondSeconds} s = ___ min ___ s`, a: minutesAndSeconds(total) };
  });
  // 7. subtract minutes and seconds, with renaming (1 min = 60 s)
  addItem(() => {
    const firstMinutes = swInt(rng, 4, 9);
    const firstSeconds = swInt(rng, 5, 30);
    const secondMinutes = swInt(rng, 1, firstMinutes - 2);
    const secondSeconds = swInt(rng, firstSeconds + 5, 55);    // must rename 1 min as 60 s
    const difference = (firstMinutes * 60 + firstSeconds) - (secondMinutes * 60 + secondSeconds);
    return { q: `${firstMinutes} min ${firstSeconds} s − ${secondMinutes} min ${secondSeconds} s = ___ min ___ s`, a: minutesAndSeconds(difference) };
  });

  // ---------- P4.MEA.1.2 — 12-hour clock ↔ 24-hour clock ----------
  // 8. a morning time → 24-hour clock
  addItem(() => {
    const time = timeOnGrid(rng, 1, 11);
    return { q: `Write ${clock12(time)} in 24-hour clock.`, a: clock24(time) };
  });
  // 9. an afternoon or evening time → 24-hour clock
  addItem(() => {
    const time = timeOnGrid(rng, 13, 23);
    return { q: `Write ${clock12(time)} in 24-hour clock.`, a: clock24(time) };
  });
  // 10. the tricky twelves: just after noon or just after midnight → 24-hour clock
  addItem(() => {
    const time = swPick(rng, [0, 12]) * 60 + someMinutes(rng);
    return { q: `Write ${clock12(time)} in 24-hour clock.`, a: clock24(time) };
  });
  // 11. 24-hour clock → 12-hour clock (morning)
  addItem(() => {
    const time = timeOnGrid(rng, 1, 11);
    return { q: `Write ${clock24(time)} in 12-hour clock.`, a: clock12(time) };
  });
  // 12. 24-hour clock → 12-hour clock (afternoon or evening)
  addItem(() => {
    const time = timeOnGrid(rng, 13, 23);
    return { q: `Write ${clock24(time)} in 12-hour clock.`, a: clock12(time) };
  });
  // 13. 24-hour clock → 12-hour clock: the tricky twelves (00xx or 12xx)
  addItem(() => {
    const time = swPick(rng, [0, 12]) * 60 + someMinutes(rng);
    return { q: `Write ${clock24(time)} in 12-hour clock.`, a: clock12(time) };
  });

  // ---------- P4.MEA.1.3 — problems with the 24-hour clock ----------
  // 14. a duration inside one hour
  addItem(() => {
    const hour = swInt(rng, 7, 20);
    const startMinutes = swInt(rng, 0, 6) * 5;
    const length = swInt(rng, 3, 11 - startMinutes / 5) * 5;
    const start = hour * 60 + startMinutes;
    return { q: `How long is it from ${clock24(start)} to ${clock24(start + length)}?`, a: duration(length) };
  });
  // 15. a duration that passes a whole hour
  addItem(() => {
    const start = swInt(rng, 6, 18) * 60 + swInt(rng, 7, 11) * 5;      // a start late in its hour
    const length = swInt(rng, 1, 2) * 60 + someMinutes(rng, 10, 50);
    return { q: `How long is it from ${clock24(start)} to ${clock24(start + length)}?`, a: duration(length) };
  });
  // 16. the end time: start + a duration, no carrying into the next hour
  addItem(() => {
    const startMinutes = swInt(rng, 0, 5) * 5;
    const start = swInt(rng, 7, 17) * 60 + startMinutes;
    const length = swInt(rng, 1, 4) * 60 + swInt(rng, 1, 11 - startMinutes / 5) * 5;
    return { q: `A workshop starts at ${clock24(start)} and lasts ${duration(length)}. When does it end?`, a: clock24(start + length) };
  });
  // 17. the end time, carrying the minutes into the next hour
  addItem(() => {
    const start = swInt(rng, 8, 17) * 60 + swInt(rng, 7, 11) * 5;
    const length = swInt(rng, 1, 3) * 60 + swInt(rng, 6, 11) * 5;
    const event = swPick(rng, ["A concert", "A football match", "A boat tour", "A cooking class", "A camp activity"]);
    return { q: `${event} starts at ${clock24(start)} and lasts ${duration(length)}. When does it end?`, a: clock24(start + length) };
  });
  // 18. the start time: end − a duration (count backwards)
  addItem(() => {
    const end = swInt(rng, 9, 21) * 60 + swInt(rng, 0, 5) * 5;
    const length = swInt(rng, 1, 3) * 60 + swInt(rng, 7, 11) * 5;
    const name = swPick(rng, ["Mei Ling", "Ravi", "Siti", "Jun Hao", "Aisha", "Kumar"]);
    return { q: `${name} finished a job at ${clock24(end)}. It took ${duration(length)}. When did ${name} start?`, a: clock24(end - length) };
  });
  // 19. a 12-hour start and a 24-hour end: how long?
  addItem(() => {
    const start = timeOnGrid(rng, 8, 11);
    const length = swInt(rng, 2, 5) * 60 + someMinutes(rng, 5, 55);
    return { q: `A shop opened at ${clock12(start)} and closed at ${clock24(start + length)}. How long was it open?`, a: duration(length) };
  });
  // 20. an end time past midnight
  addItem(() => {
    const start = swInt(rng, 21, 23) * 60 + swInt(rng, 6, 11) * 5;
    const length = swInt(rng, 1, 3) * 60 + swInt(rng, 5, 11) * 5;
    return { q: `A flight leaves at ${clock24(start)} and takes ${duration(length)}. At what time does it land? (24-hour clock)`, a: clock24(start + length) };
  });
  // 21. a duration across midnight
  addItem(() => {
    const start = swInt(rng, 20, 23) * 60 + swInt(rng, 1, 11) * 5;
    const end = swInt(rng, 0, 3) * 60 + swInt(rng, 0, 11) * 5;
    const length = MINUTES_IN_A_DAY - start + end;
    return { q: `A night train leaves at ${clock24(start)} and arrives at ${clock24(end)} the next day. How long is the journey?`, a: duration(length) };
  });
  // 22. hours and minutes ↔ minutes (the link every duration sum leans on)
  addItem(() => {
    const totalMinutes = swInt(rng, 2, 4) * 60 + someMinutes(rng, 5, 55);
    return swInt(rng, 0, 1) === 0
      ? { q: `${duration(totalMinutes)} = ___ min`, a: `${totalMinutes} min` }
      : { q: `${totalMinutes} min = ___ h ___ min`, a: duration(totalMinutes) };
  });

  return items;
}

export default {
  id: "p4-13-time",
  appTitle: "Time: Seconds and the 24-hour Clock",

  notes: {
    big: "Seconds measure very short times: 60 seconds make 1 minute. The 24-hour clock numbers the hours of the day from 00 to 23, so a time like 1545 can never be mixed up between morning and night.",
    learn: [
      "I can measure short times in seconds and change minutes and seconds into seconds, and back again.",
      "I can change a time between the 12-hour clock (3.45 pm) and the 24-hour clock (1545).",
      "I can find a start time, an end time or how long something takes, using a timeline and the 24-hour clock.",
      "I can read a timetable, even when a time goes past midnight.",
    ],
    keyIdeas: [
      {
        title: "Seconds and minutes",
        text: "1 min = 60 s.\nMinutes → seconds: × 60, then add the seconds. 2 min 15 s = 120 s + 15 s = 135 s\nSeconds → minutes: take out groups of 60. 200 s = 180 s + 20 s = 3 min 20 s",
      },
      {
        title: "12-hour clock → 24-hour clock",
        text: "Always write 4 digits.\nam: keep the hour (add a 0 in front). 9.05 am → 0905\npm: add 12 to the hour. 3.45 pm → 1545\nThe twelves: 12.30 pm → 1230 and 12.30 am → 0030",
      },
      {
        title: "24-hour clock → 12-hour clock",
        text: "00 to 11: it is am. 0840 → 8.40 am\n13 to 23: take away 12, it is pm. 2115 → 9.15 pm\n12 is pm (1205 → 12.05 pm). 00 is 12 am (0015 → 12.15 am).",
      },
      {
        title: "How long? Use a timeline",
        text: "Count on in jumps: to the next whole hour, then whole hours, then the minutes left.\n0750 → 0800 is 10 min, 0800 → 1000 is 2 h, 1000 → 1025 is 25 min.\nTotal: 2 h 35 min.\nRemember 1 h = 60 min, NOT 100 min.",
      },
    ],
    example: {
      question: "A movie started at 7.50 pm and lasted 2 h 25 min. At what time did it end? Give your answer in 24-hour clock.",
      steps: [
        "Change the start time to the 24-hour clock: 7.50 pm → 7 + 12 = 19 → 1950",
        "Add the whole hours first: 1950 + 2 h → 2150",
        "Add the 25 min in two jumps: 2150 + 10 min → 2200 (the next whole hour)",
        "2200 + 15 min → 2215 (10 min + 15 min = 25 min)",
        "Check by counting back: 2215 − 2 h 25 min = 1950 ✓",
      ],
      answer: "2215",
    },
    vocab: [
      { term: "second (s)", meaning: "a very short unit of time; 60 seconds make 1 minute" },
      { term: "am", meaning: "the times from midnight to just before noon (12 noon)" },
      { term: "pm", meaning: "the times from noon to just before midnight" },
      { term: "24-hour clock", meaning: "a way of writing time with 4 digits, from 0000 (midnight) to 2359" },
      { term: "duration", meaning: "how long something takes, e.g. 1 h 35 min" },
      { term: "timetable", meaning: "a table of start and end times, e.g. for buses, trains or lessons" },
    ],
    watchOut: [
      "An hour is 60 minutes, not 100. 0950 + 20 min is 1010, not 0970.",
      "Midnight is 0000 and noon is 1200. 12.20 am is 0020, not 1220.",
      "When a time goes past midnight, the clock starts again at 0000: 2330 + 1 h 15 min = 0045 (the next day).",
    ],
  },

  drill: {
    title: "Quick drill: seconds and the 24-hour clock",
    instructions: "Remember: 1 min = 60 s and 1 h = 60 min. For 24-hour times write 4 digits (0905, 1545). For 12-hour times write am or pm. Give durations in h and min.",
    make(seed) {
      return makeDrillItems(seed);
    },
  },

  problemSums: [
    {
      id: "sw27_p4_13_q1",
      title: "Puzzle times in seconds",
      marks: 2,
      los: ["P4.MEA.1.1"],
      text: "Jun Wei took 1 min 47 s to solve a puzzle. Siti took 38 s longer than Jun Wei to solve the same puzzle.\nHow long did Siti take? Give your answer in minutes and seconds.",
      expected: "2 min 25 s",
      working: [
        "Siti's time = 1 min 47 s + 38 s",
        "= 1 min 85 s",
        "85 s = 60 s + 25 s = 1 min 25 s",
        "So Siti's time = 1 min + 1 min 25 s = 2 min 25 s",
        "Check in seconds: 1 min 47 s = 107 s, 107 s + 38 s = 145 s = 120 s + 25 s = 2 min 25 s ✓",
      ],
    },
    {
      id: "sw27_p4_13_q2",
      title: "How long was the movie?",
      marks: 3,
      los: ["P4.MEA.1.2", "P4.MEA.1.3"],
      text: "A movie started at 7.50 pm and ended at 2205.\n(a) Write 7.50 pm in 24-hour clock.\n(b) How long was the movie? Give your answer in hours and minutes.",
      expected: "(a) 1950 (b) 2 h 15 min",
      working: [
        "(a) 7.50 pm is after noon, so add 12 to the hour: 7 + 12 = 19. 7.50 pm → 1950",
        "(b) Use a timeline and count on from 1950 to 2205.",
        "1950 → 2000 is 10 min (to the next whole hour)",
        "2000 → 2200 is 2 h",
        "2200 → 2205 is 5 min",
        "Total = 2 h + 10 min + 5 min = 2 h 15 min",
      ],
    },
    {
      id: "sw27_p4_13_q3",
      title: "A school morning timetable",
      marks: 4,
      los: ["P4.MEA.1.2", "P4.MEA.1.3"],
      text: "School starts at 0730. There are 4 lessons of 35 min each before recess. Recess lasts 30 min. After recess there are 3 more lessons of 35 min each, and then school ends. There are no breaks between lessons.\n(a) At what time does recess start? Give your answer in 24-hour clock.\n(b) At what time does school end? Give your answer in 12-hour clock.",
      expected: "(a) 0950 (b) 12.05 pm",
      working: [
        "(a) Time for 4 lessons = 4 × 35 min = 140 min = 2 h 20 min",
        "0730 + 2 h → 0930, then 0930 + 20 min → 0950. Recess starts at 0950.",
        "(b) Recess ends at 0950 + 30 min → 1020",
        "Time for 3 lessons = 3 × 35 min = 105 min = 1 h 45 min",
        "1020 + 1 h → 1120, then 1120 + 40 min → 1200, then 1200 + 5 min → 1205",
        "1205 is just after noon, so in 12-hour clock it is 12.05 pm.",
      ],
    },
    {
      id: "sw27_p4_13_q4",
      title: "A night flight home",
      marks: 5,
      los: ["P4.MEA.1.2", "P4.MEA.1.3"],
      text: "Ravi's plane left at 2240. The flight took 6 h 35 min. After the plane landed, Ravi waited 25 min for a bus. Then he took the bus straight home and reached home at 0730 the next morning. (All the times are Singapore times.)\n(a) At what time did the plane land? Give your answer in 24-hour clock.\n(b) How long was the bus journey?\n(c) How long was it from the time the plane left to the time Ravi reached home?",
      expected: "(a) 0515 (b) 1 h 50 min (c) 8 h 50 min",
      working: [
        "(a) Use a timeline. 2240 → 0000 (midnight) is 1 h 20 min.",
        "Time still to add = 6 h 35 min − 1 h 20 min = 5 h 15 min",
        "0000 + 5 h 15 min → 0515 (the clock starts again at 0000 after midnight). The plane landed at 0515.",
        "(b) The bus left at 0515 + 25 min → 0540",
        "Bus journey: 0540 → 0600 is 20 min, 0600 → 0730 is 1 h 30 min. Total = 1 h 50 min",
        "(c) 6 h 35 min + 25 min + 1 h 50 min = 7 h 110 min = 8 h 50 min",
        "Check with a timeline: 2240 → 0000 is 1 h 20 min, 0000 → 0730 is 7 h 30 min, total 8 h 50 min ✓",
      ],
    },
  ],
};
