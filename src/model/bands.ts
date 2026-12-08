export type BandId = "zen" | "side" | "nervous" | "panic" | "doom";

export interface Band {
  readonly face: BandId;
  readonly name: string;
  readonly pill: string;
  readonly headline: string;
  readonly oneLiner: string;
}

const ZEN: Band = {
  face: "zen",
  name: "Zen",
  pill: "Zen · 0–20%",
  headline: "Calm seas.",
  oneLiner: "Otto is meditating. Your deploys can relax too.",
};

const SIDE_EYE: Band = {
  face: "side",
  name: "Side-eye",
  pill: "Side-eye · 20–40%",
  headline: "Probably fine.",
  oneLiner: "Otto is sipping coffee with one eyebrow raised.",
};

const NERVOUS: Band = {
  face: "nervous",
  name: "Nervous",
  pill: "Nervous · 40–60%",
  headline: "Coin flip.",
  oneLiner: "Otto has crossed all eight tentacles.",
};

const PANIC: Band = {
  face: "panic",
  name: "Panic",
  pill: "Panic · 60–80%",
  headline: "Brace yourself.",
  oneLiner: "Otto has found the fire extinguisher.",
};

const DOOM: Band = {
  face: "doom",
  name: "Doom",
  pill: "Doom · 80–100%",
  headline: "It’s going to break.",
  oneLiner: "Otto is already typing the postmortem.",
};

export function bandForScore(score: number): Band {
  const percent = Math.round(score);
  if (percent >= 80) return DOOM;
  if (percent >= 60) return PANIC;
  if (percent >= 40) return NERVOUS;
  if (percent >= 20) return SIDE_EYE;
  return ZEN;
}
