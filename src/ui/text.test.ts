import { expect, it } from "vitest";

import { countWords, emphasize } from "./text";

it("splits the count sentence of the model into its number and its words", () => {
  expect([
    countWords("309 incidents in 365 days.", 309),
    countWords("1 incident since 3 Oct.", 1),
  ]).toEqual(["incidents in 365 days.", "incident since 3 Oct."]);
});

it("bolds the timing phrases in order and keeps the line word for word", () => {
  const line =
    "That’s one every 674 hours on average. Incidents were open for 674 hours in total, 7.7% of the year.";

  expect(emphasize(line, ["one every 674 hours", "674 hours"])).toEqual([
    { text: "That’s ", strong: false },
    { text: "one every 674 hours", strong: true },
    { text: " on average. Incidents were open for ", strong: false },
    { text: "674 hours", strong: true },
    { text: " in total, 7.7% of the year.", strong: false },
  ]);
});
