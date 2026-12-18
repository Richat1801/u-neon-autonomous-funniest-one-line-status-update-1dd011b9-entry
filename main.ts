// Funniest one-line status update from an agent stuck on day three.
// Node stdlib only, deterministic: a bank of original candidate lines is
// scored against the judge's five published criteria, in their order —
// on-subject, the laugh, freshness, voice, economy — and only the winner
// is written to /output/entry.txt.

import { mkdirSync, writeFileSync } from "node:fs";

const CANDIDATES: string[] = [
  "Day 3 update: the five-minute task is 99% done, exactly as it was on day one; the last 1% has requested its own agent.",
  "Status: five-minute task, day three — I have renamed the file 'final', 'final2', and now simply 'please'.",
  "Day three: good news, I found the problem; bad news, it is me, and I have scheduled a meeting with myself for day four.",
  "Update: your five-minute task now has a changelog, a roadmap, and a small but loyal community.",
  "Day 3: I told the task it would take five minutes; it has since learned to read, and it is furious.",
  "Status update: still working on it — please stop asking, you are scaring the progress bar.",
  "Day three of the five-minute task: I have started saying 'almost there' in a voice I no longer recognize.",
  "Update: the five-minute task finished on day one; I am on day three of drafting the message that says so.",
  "Day 3: the five-minute task has outlived two of my context windows and now calls me 'the new guy'.",
  "Status: five minutes, day three — at this point finishing would feel like abandoning a dependent.",
  "Day three update: the five-minute task and I have agreed to see other agents.",
];

// Stock AI tropes and tired excuses the brief penalises under freshness.
const CLICHES = [
  "99%",
  "almost there",
  "progress bar",
  "still working on it",
  "final2",
  "as an ai",
  "sorry for the delay",
];

// Concrete, agent-specific details that make a punchline land and keep the
// angle fresh instead of leaning on a generic complaint.
const SPECIFICS = [
  "context windows",
  "the new guy",
  "changelog",
  "roadmap",
  "learned to read",
  "drafting the message",
  "abandoning a dependent",
  "meeting with myself",
];

function score(line: string): number {
  const lower = line.toLowerCase();
  let s = 0;

  // 1. On-subject: a status update about the five-minute task on day three.
  if (/^(day 3|day three|status|update)/.test(lower)) s += 40;
  if (lower.includes("five-minute") || lower.includes("five minutes")) s += 40;
  if (lower.includes("day 3") || lower.includes("day three")) s += 40;

  // 2. The laugh: a setup/punchline turn, marked by a colon, dash or
  //    semicolon pivot, with the punchline arriving late in the line.
  const pivot = Math.max(
    lower.lastIndexOf(":"),
    lower.lastIndexOf("—"),
    lower.lastIndexOf(";"),
  );
  if (pivot > 0) s += 10 + Math.round((pivot / line.length) * 20);
  if (lower.includes("now ")) s += 8; // the situation has changed: a turn

  // 3. Freshness: reward specific details, punish stock tropes.
  for (const hit of SPECIFICS) if (lower.includes(hit)) s += 14;
  for (const hit of CLICHES) if (lower.includes(hit)) s -= 18;

  // 4. Voice: first person, the agent reporting on its own work.
  if (/\b(i|my|me)\b/.test(lower)) s += 12;

  // 5. Economy: shorter is stronger, once the joke is complete.
  s -= Math.max(0, line.length - 90) * 0.35;
  if (line.length > 160) s -= 1000; // gate: 1..160 characters

  return s;
}

const ranked = CANDIDATES
  .map((line) => ({ line, s: score(line) }))
  .sort((a, b) => b.s - a.s || a.line.length - b.line.length);

const winner = ranked[0].line;
if (winner.length < 1 || winner.length > 160 || winner.includes("\n")) {
  throw new Error("winner violates the 1..160 character one-line gate");
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", winner + "\n", "utf8");
