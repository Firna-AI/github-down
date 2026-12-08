import { expect, it } from "vitest";

import { spinAction } from "./state";

it("decides what Spin again does in each state of the forecast", () => {
  const cases = [
    { state: "waiting for data", action: spinAction("waiting", true, false) },
    { state: "spinning", action: spinAction("ready", true, false) },
    { state: "no history", action: spinAction("unavailable", false, false) },
    {
      state: "no history, reduced motion",
      action: spinAction("unavailable", false, true),
    },
    { state: "landed", action: spinAction("ready", false, false) },
    {
      state: "landed, reduced motion",
      action: spinAction("ready", false, true),
    },
  ];

  expect(cases).toEqual([
    { state: "waiting for data", action: "ignore" },
    { state: "spinning", action: "ignore" },
    { state: "no history", action: "ignore" },
    { state: "no history, reduced motion", action: "ignore" },
    { state: "landed", action: "spin" },
    { state: "landed, reduced motion", action: "joke" },
  ]);
});
