import { ellipse, g, path, rect, text } from "../../svg";
import { cheeks, eye, font, line, outline, part, shape } from "../draw";
import type { Look } from "../look";
import { makePose } from "../pose";

const LIDDED = { px: -11, py: 6, pr: 11, lid: 0.44 };
const MUG_HANDLE = "M315,209c21,0 23,30 0,32";

// 20–40%: Otto sips coffee and raises one eyebrow.
export const SIDE_EYE: Look = {
  face: () => [
    part(196, 184, ...eye(196, 184, LIDDED)),
    part(284, 184, ...eye(284, 184, LIDDED)),
    part(196, 120, line("M172,131Q192,106 218,120", 6)),
    part(284, 148, line("M263,151L306,145", 6)),
    part(240, 236, line("M225,239Q240,242 254,233", 5)),
    ...cheeks("#f0386b", 0.24),
  ],
  pose: makePose({
    1: { pts: "338,280 362,272 368,250 356,234 340,234", layer: 2, sway: 0 },
    6: { pts: "146,282 126,298 124,320 142,334 166,330" },
  }),
  props: {
    front: () => [
      g(
        { transform: "translate(4 12)" },
        g(
          { class: "steam" },
          path("M280,190c-7,-8 5,-14 -1,-24c-5,-8 3,-12 1,-18"),
          path("M300,188c-7,-8 5,-14 -1,-24"),
        ),
        path(MUG_HANDLE, {
          fill: "none",
          ...outline(12),
          "stroke-linecap": "round",
        }),
        path(MUG_HANDLE, {
          fill: "none",
          ...outline(4.5, "#fff4e2"),
          "stroke-linecap": "round",
        }),
        shape(
          "M264,200h52v40a14,14 0 0 1 -14,14h-24a14,14 0 0 1 -14,-14z",
          "#fff4e2",
        ),
        rect(266, 216, 48, 16, { fill: "#25a898" }),
        text(
          290,
          228.5,
          "LGTM",
          font(11.5, 900, "#fff", {
            "text-anchor": "middle",
            "letter-spacing": 0.6,
          }),
        ),
        ellipse(290, 200, 26, 6, { fill: "#7a4528", ...outline(4) }),
      ),
    ],
  },
  lift: 0,
  shake: false,
  wobble: false,
  swayAmp: 1,
  drop: false,
};
