import { expect, it } from "vitest";

import { holdFor, landingTime, spinAt, spinEnd } from "./timeline";

const TAU = 2 * Math.PI;

// How far the face is from the front, in radians from -pi to pi.
function offFront(theta: number): number {
  const turn = ((theta % TAU) + TAU) % TAU;
  return turn > Math.PI ? turn - TAU : turn;
}

it("lands at the mockup's moment when the data is in early", () => {
  // The mockup lands after the 260 ms wind-up and 62.5% of the 2350 ms slow-down.
  const landings = [0, 250, 700].flatMap((readyAt) =>
    [4, 3].map((turns) => landingTime(holdFor(readyAt, turns))),
  );
  for (const landing of landings) {
    expect(landing).toBeCloseTo(1728.75, 6);
  }
});

it("keeps spinning at a steady speed while the data is not in", () => {
  const angle = (t: number) => spinAt(t, 4, null).theta;
  const early = angle(4000) - angle(3000);
  const late = angle(20000) - angle(19000);

  expect(early).toBeGreaterThan(TAU);
  expect(late).toBeCloseTo(early, 9);
  expect(spinAt(20000, 4, null).flare).toBe(spinAt(3000, 4, null).flare);
});

it("lands facing front after late data, with no jump in the spin", () => {
  for (const turns of [4, 3]) {
    for (const readyAt of [1800, 2600, 9000]) {
      const holdMs = holdFor(readyAt, turns);
      const landing = landingTime(holdMs);
      let largestStep = 0;
      for (let t = 1; t <= spinEnd(holdMs); t++) {
        const step =
          spinAt(t, turns, holdMs).theta - spinAt(t - 1, turns, holdMs).theta;
        largestStep = Math.max(largestStep, Math.abs(step));
      }

      expect(landing).toBeGreaterThan(readyAt);
      expect(offFront(spinAt(landing, turns, holdMs).theta)).toBeCloseTo(0, 9);
      expect(
        offFront(spinAt(spinEnd(holdMs), turns, holdMs).theta),
      ).toBeCloseTo(0, 9);
      // The mockup spins at most 0.04 radians per ms, so a larger step is a jump.
      expect(largestStep).toBeLessThan(0.05);
    }
  }
});
