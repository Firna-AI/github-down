import { jokeForRespin } from "../../model";
import type { Forecast, SiteModel, UnavailableForecast } from "../../model";
import { createAnimator } from "../motion/animator";
import { createOtto } from "../otto/otto";
import {
  browserShareTarget,
  SHARE_LABEL,
  shareForecast,
  shareLabel,
} from "./share";
import { spinAction } from "./state";
import { createHeroView } from "./view";

const FIRST_SPIN_DELAY_MS = 280;
const SHARE_LABEL_MS = 2200;
const FIRST_SPIN_TURNS = 4;
const RESPIN_TURNS = 3;

type Result =
  | { readonly kind: "ready"; readonly forecast: Forecast }
  | { readonly kind: "unavailable"; readonly forecast: UnavailableForecast };

export interface Hero {
  readonly element: HTMLElement;
  show(model: SiteModel): void;
}

// Today's forecast: Otto spins on load, lands on the face of the model, and
// spins again on request.
export function createHero(reducedMotion: boolean, eyebrow: string): Hero {
  const view = createHeroView(eyebrow);
  const otto = createOtto(view.ottoHost);
  const animator = createAnimator(otto, view.stage, reducedMotion);
  let result: Result | null = null;
  let spinning = false;
  let landed = false;
  let respins = 0;
  let shareTimer = 0;

  function land(): void {
    spinning = false;
    if (result === null) {
      return;
    }
    if (result.kind === "unavailable") {
      otto.setLook("neutral", { pop: false, postmortemLabel: "" });
      view.showUnavailable(result.forecast);
      return;
    }
    const { forecast } = result;
    otto.setLook(forecast.face, {
      pop: !reducedMotion,
      postmortemLabel: forecast.postmortemLabel,
    });
    if (reducedMotion && otto.look.drop) {
      otto.setSplat(1);
    }
    landed = true;
    const joke = respins > 0 ? jokeForRespin(forecast, respins) : "";
    view.showForecast(forecast, joke, !reducedMotion);
  }

  function spin(turns: number): void {
    spinning = true;
    view.showSpinning();
    animator.spin({
      turns,
      isReady: () => result !== null,
      onLand: land,
      onScramble: (value) => view.showNumber(String(value)),
    });
  }

  function requestSpin(): void {
    const action = spinAction(
      result?.kind ?? "waiting",
      spinning,
      reducedMotion,
    );
    if (action === "ignore" || result?.kind !== "ready") {
      return;
    }
    respins += 1;
    if (action === "joke") {
      view.showJoke(jokeForRespin(result.forecast, respins));
      return;
    }
    spin(RESPIN_TURNS);
  }

  async function share(): Promise<void> {
    if (!landed || result?.kind !== "ready") {
      return;
    }
    const url = `${location.origin}${location.pathname}`;
    const outcome = await shareForecast(
      result.forecast.shareText,
      url,
      browserShareTarget(),
    );
    const label = shareLabel(outcome);
    if (label === null) {
      return;
    }
    view.showShareLabel(label);
    window.clearTimeout(shareTimer);
    shareTimer = window.setTimeout(
      () => view.showShareLabel(SHARE_LABEL),
      SHARE_LABEL_MS,
    );
  }

  view.onSpin(requestSpin);
  view.onShare(() => {
    void share();
  });

  if (reducedMotion) {
    view.showWaiting("Checking githubstatus.com…");
    animator.rest();
  } else {
    spinning = true;
    view.showWaiting("Spinning…");
    window.setTimeout(() => spin(FIRST_SPIN_TURNS), FIRST_SPIN_DELAY_MS);
  }

  return {
    element: view.element,
    show(model) {
      result =
        model.kind === "unavailable"
          ? { kind: "unavailable", forecast: model.forecast }
          : { kind: "ready", forecast: model.forecast };
      // With motion, the running spin sees the result and lands by itself.
      if (reducedMotion) {
        land();
        animator.rest();
      }
    },
  };
}
