import type { Impact } from "../data";

export const IMPACTS = ["critical", "major", "minor", "none"] as const;

export const IMPACT_LABELS: Readonly<Record<Impact, string>> = {
  critical: "Critical",
  major: "Major",
  minor: "Minor",
  none: "No impact",
};
