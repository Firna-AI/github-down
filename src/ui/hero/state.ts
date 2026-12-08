// "waiting": no data yet. "ready": a forecast to land on. "unavailable":
// githubstatus.com could not be read, so Otto stays neutral.
export type HeroPhase = "waiting" | "ready" | "unavailable";

export type SpinAction = "ignore" | "spin" | "joke";

// What a click on "Spin again" or on Otto does.
export function spinAction(
  phase: HeroPhase,
  spinning: boolean,
  reducedMotion: boolean,
): SpinAction {
  if (phase !== "ready" || spinning) {
    return "ignore";
  }
  return reducedMotion ? "joke" : "spin";
}
