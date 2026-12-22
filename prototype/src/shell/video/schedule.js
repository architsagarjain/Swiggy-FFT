import timeline from './timeline.json';
import { mix } from './motion.js';

/** The approved voice-over, word for word. */
const LINES = {
  riya: 'This is Riya. She’s nineteen, lives in a hostel, and it’s the middle of the month. She has fifteen hundred rupees left, for fifteen days.',
  mode: 'So she opens Swiggy, and turns on Student Mode. She sets her food and allergies once. Now she has four ways to eat well till the thirtieth.',
  gullak: 'First, Gullak. It’s her savings jar. Swiggy sets aside twenty-five rupees each time she orders. Today’s order makes it a hundred. One tap, and it pays for tonight’s dinner.',
  split: 'Next, Split. Last week, Riya paid for a group dinner, so Aman owes her a hundred. She taps, adjust in next order. This time Aman pays two hundred, and Riya pays nothing. They’re square.',
  potli: 'Then comes the Potli. A shop near campus made a little extra food tonight. Riya gets it as a surprise meal, for one hundred and nineteen rupees, worth two hundred or more. AI picks a shop she hasn’t tried. Before paying, she sees if it’s veg, and what it contains. Just not what it is.',
  gate: 'At nine-thirty, it reaches her hostel gate. She scans the code, and opens it.',
  khana: 'A few days later, Ma texts. Khana khaya? Riya taps, not yet. So Ma picks a dinner on her own phone, and pays for it from Kolkata. Riya eats, and writes back. Haan Ma, kha liya.',
  back: 'And that shop? Riya had never heard of it. Now she orders again, at full price.',
  scenes: 'So the shop wins twice. It sells its extra food, and gets a new customer. One rider brings every Potli in one trip. By our estimate, twenty a night pays for itself.',
  end: 'One switch. Four fixes. And Riya makes it to the thirtieth.',
};

export const LENGTH = timeline.length;

/** The same words as captions: short phrases, with figures for numbers. `₹1,500*3` stands for the three words said. */
const CAPTIONS = {
  riya: ['This is Riya.', 'She’s 19, lives in a hostel,', 'and it’s the middle of the month.', 'She has ₹1,500*3 left,', 'for 15 days.'],
  mode: ['So she opens Swiggy,', 'and turns on Student Mode.', 'She sets her food and allergies once.', 'Now she has four ways', 'to eat well till the 30th.'],
  gullak: ['First, Gullak. It’s her savings jar.', 'Swiggy sets aside ₹25*2', 'each time she orders.', 'Today’s order makes it ₹100.*2', 'One tap, and it pays', 'for tonight’s dinner.'],
  split: ['Next, Split.', 'Last week, Riya paid', 'for a group dinner,', 'so Aman owes her ₹100.*2', 'She taps “Adjust in next order”.', 'This time Aman pays ₹200,*2', 'and Riya pays nothing. They’re square.'],
  potli: ['Then comes the Potli.', 'A shop near campus made', 'a little extra food tonight.', 'Riya gets it as a surprise meal,', 'for ₹119,*5 worth ₹200*2 or more.', 'AI picks a shop she hasn’t tried.', 'Before paying, she sees', 'if it’s veg, and what it contains.', 'Just not what it is.'],
  gate: ['At 9:30, it reaches her hostel gate.', 'She scans the code, and opens it.'],
  khana: ['A few days later, Ma texts.', '“Khana khaya?” Riya taps “Not yet”.', 'So Ma picks a dinner', 'on her own phone,', 'and pays for it from Kolkata.', 'Riya eats, and writes back.', '“Haan Ma, kha liya.”'],
  back: ['And that shop?', 'Riya had never heard of it.', 'Now she orders again, at full price.'],
  scenes: ['So the shop wins twice.', 'It sells its extra food,', 'and gets a new customer.', 'One rider brings every Potli', 'in one trip.', 'By our estimate, 20 a night', 'pays for itself.'],
  end: ['One switch. Four fixes.', 'And Riya makes it to the 30th.'],
};

const plain = (w) => w.toLowerCase().replace(/[^\p{L}\p{N}\p{M}]/gu, '');

/** When each word is said. Without recorded times it is a fair guess from the word lengths. */
function timeWords({ id, voice: [start, stop], words: heard }) {
  const text = LINES[id].split(' ');
  const rest = (w) => (/[.?]$/.test(w) ? 0.32 : /,$/.test(w) ? 0.16 : 0);
  const cost = text.map((w) => 0.13 + w.length * 0.045 + rest(w));
  const pace = stop ? (stop - start) / cost.reduce((a, b) => a + b, 0) : 1;
  let at = start;
  const guess = text.map((w, i) => { const t = at; at += cost[i] * pace; return { text: w, t, end: at - rest(w) * pace }; });
  if (!heard?.length) return guess;

  // Line the recording up with the script on the words both have (the longest run of matches) …
  const A = text.map(plain);
  const B = heard.map((h) => plain(h[1]));
  const best = Array.from({ length: A.length + 1 }, () => Array(B.length + 1).fill(0));
  for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) best[i][j] = A[i] === B[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
  const match = Array(A.length).fill(-1);
  for (let i = 0, j = 0; i < A.length && j < B.length;) { if (A[i] === B[j]) match[i++] = j++; else if (best[i + 1][j] >= best[i][j + 1]) i++; else j++; }
  // … then share out what lies between them: figures, spellings, Hindi.
  const time = Array(A.length);
  for (let i = 0; i < A.length;) {
    if (match[i] >= 0) { time[i] = heard[match[i]][0]; i++; continue; }
    let to = i;
    while (to < A.length && match[to] < 0) to++;
    const n = to - i;
    const j0 = i ? match[i - 1] + 1 : 0;
    const j1 = to < A.length ? match[to] : B.length;
    const m = j1 - j0;
    const from = i ? time[i - 1] : start;
    const until = j1 < B.length ? heard[j1][0] : stop || heard.at(-1)[0] + 0.5;
    for (let k = 0; k < n; k++) time[i + k] = m > 0 ? heard[Math.min(j1 - 1, j0 + Math.floor((k * m) / n))][0] : mix(from, until, (k + 1) / (n + 1));
    i = to;
  }
  return guess.map((w, i) => ({ ...w, t: time[i], end: Math.max(time[i] + 0.12, Math.min(time[i + 1] ?? Infinity, time[i] + 0.12 + w.text.length * 0.075)) }));
}

export const CHAPTERS = timeline.chapters.map((c, i, all) => ({ ...c, dur: (all[i + 1]?.at ?? LENGTH) - c.at, words: timeWords(c) }));
export const chapter = (id) => CHAPTERS.find((c) => c.id === id);
export const chapterAt = (t) => CHAPTERS.findLast((c) => t >= c.at) || CHAPTERS[0];

/** The second at which a word is said: its nth time in that chapter. */
export function say(id, word, nth = 1) {
  const hits = chapter(id).words.filter((w) => plain(w.text) === plain(word));
  if (!hits[nth - 1]) throw new Error(`No “${word}” in ${id}`);
  return hits[nth - 1].t;
}

/** How each feature is announced: the cloth covers by `in`, starts to clear at `out` and is gone by `done`, from the chapter's start. */
export const COVER = { in: 0.38, out: 1.42, done: 1.8 };

/** What happens on the phone, and when. Each lands as the voice names it. */
const e = {};
e.switch = say('mode', 'turns') + 0.35;
e.setup = e.switch + 0.35;
e.home = Math.max(e.setup + 1.7, say('mode', 'now') - 0.35);
e.jar100 = say('gullak', 'today’s') + 0.35;
e.use = Math.max(e.jar100 + 1.6, say('gullak', 'tap'));
e.paid = Math.max(e.use + 1.3, say('gullak', 'tonight’s'));
e.owes = say('split', 'owes');
e.adjust = say('split', 'taps') + 0.3;
e.square = Math.max(e.adjust + 2, say('split', 'they’re') - 0.15);
e.pick = say('potli', 'AI') - 0.15;
e.safety = Math.max(e.pick + 2, say('potli', 'before'));
e.pay = say('potli', 'just') + 0.9;
e.gate = say('gate', 'at') + 0.35;
e.scanner = Math.max(e.gate + 1.3, say('gate', 'she') - 0.25);
e.scan = Math.max(e.scanner + 0.9, say('gate', 'code') + 0.05);
e.open = Math.max(e.scan + 1.55, say('gate', 'opens') + 0.15);
e.food = e.open + 1.04; // the times in PotliReveal
e.shopname = e.open + 3.54;
e.ask = chapter('khana').at + COVER.out + 0.15;
e.notyet = Math.max(e.ask + 1.2, say('khana', 'not'));
e.maphone = Math.max(e.notyet + 0.9, say('khana', 'so') - 0.1);
e.choose = Math.max(e.maphone + 0.9, say('khana', 'dinner'));
e.mapays = Math.max(e.choose + 0.8, say('khana', 'pays') + 0.2);
e.riyaphone = Math.max(e.mapays + 0.9, say('khana', 'riya', 2) - 0.5);
e.accept = Math.max(e.riyaphone + 0.75, say('khana', 'eats') + 0.1);
e.khaliya = Math.max(e.accept + 0.9, say('khana', 'haan') + 0.1);
e.menu = chapter('back').at + COVER.out + 0.15;
e.add = say('back', 'orders') + 0.2;
e.shops = say('scenes', 'sells');
e.rider = say('scenes', 'one') + 0.1;
e.swiggy = say('scenes', 'by') - 0.1;
e.night20 = Math.max(e.swiggy + 0.6, say('scenes', 'twenty'));
e.end = say('end', 'and') - 0.35;
export const EVENTS = e;
/** Seconds since each thing happened, or -1. */
export const eventsAt = (t) => Object.fromEntries(Object.entries(e).map(([k, at]) => [k, t >= at ? t - at : -1]));

export const TITLES = {
  gullak: { style: 'coin', day: 'Day 16', fix: 1, name: 'Gullak', line: 'Sets aside ₹25 an order, for when money is tight' },
  split: { style: 'halves', day: 'Day 18', fix: 2, name: 'Split', line: 'The next order settles what she’s owed' },
  potli: { style: 'cloth', day: 'Day 21', fix: 3, name: 'Potli', line: 'A surprise meal for ₹119, at her hostel gate' },
  khana: { style: 'bubble', day: 'Day 24', fix: 4, name: 'Khana Khaya?', line: 'Ma pays for dinner from Kolkata' },
  back: { style: 'sweep', day: 'Day 30', name: 'She goes back', line: 'The shop she loved, at full price' },
  scenes: { style: 'curtain', name: 'Behind the scenes', line: 'One Potli evening: 90\u00a0minutes, one planned trip' },
};

/** The captions, timed. Each token is lit while its words are said. */
export const PHRASES = CHAPTERS.flatMap(({ id, words }) => {
  let i = 0;
  const out = CAPTIONS[id].map((line) => ({
    id,
    words: line.split(' ').map((token) => {
      const [text, n = 1] = token.split('*');
      const said = words.slice(i, (i += Number(n)));
      return { text, t: said[0].t };
    }),
  }));
  if (i !== words.length) throw new Error(`Captions for ${id} cover ${i} of ${words.length} words`);
  const last = words.at(-1).end;
  return out.map((p) => ({ ...p, last }));
}).map((p, i, all) => {
  const next = all[i + 1];
  return { ...p, from: p.words[0].t, to: next?.id === p.id ? next.words[0].t : Math.min(next?.words[0].t ?? LENGTH, p.last + 0.6) };
});
