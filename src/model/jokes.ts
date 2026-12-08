import type { Forecast } from "./forecast";

const GENERAL_JOKES = [
  "Same answer. Otto doesn’t do second opinions.",
  "Otto reads the same backwards. So does his forecast.",
  "Re-running the job didn’t fix it either.",
  "Otto is dizzy now. The odds are not.",
  "Still {n}%. Otto checked twice.",
];

const FACE_JOKES: Record<Forecast["face"], readonly string[]> = {
  zen: ["Inhale. Exhale. Merge.", "Still calm. Otto is one with the uptime."],
  side: [
    "Another sip. Same verdict.",
    "Otto has seen your Friday deploy plan.",
  ],
  nervous: [
    "Otto can no longer feel his tentacles.",
    "Still crossed. All eight.",
  ],
  panic: [
    "The extinguisher is now half empty.",
    "Otto has refreshed the status page fourteen times.",
  ],
  doom: [
    "The postmortem now has a table of contents.",
    "Otto wrote “Lessons learned” in advance.",
  ],
  down: [
    "Spinning a pancake doesn’t help. Otto checked.",
    "Please don’t step on Otto.",
  ],
  wobbly: [
    "Still wobbly. Otto blames the minor incident.",
    "Otto would like the room to stop spinning.",
  ],
};

export function jokeForRespin(
  forecast: Pick<Forecast, "face" | "score">,
  count: number,
): string {
  const index = count - 1;
  const pool = index % 2 === 0 ? FACE_JOKES[forecast.face] : GENERAL_JOKES;
  const line = pool[Math.floor(index / 2) % pool.length];
  return line?.replace("{n}", String(forecast.score)) ?? "";
}
