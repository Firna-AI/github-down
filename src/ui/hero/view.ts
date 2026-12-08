import "../styles/hero.css";
import "../styles/answer.css";
import { FORECAST_QUESTION } from "../../model";
import type { Forecast, UnavailableForecast } from "../../model";
import { h } from "../dom";
import { shareIcon, spinIcon } from "../icons";
import { lineNodes, lineText, questionNodes } from "./question";
import { SHARE_LABEL } from "./share";

const SPINNING = "Spinning…";
// A non-breaking space holds the line height before the first landing.
const BLANK = "\u00a0";

export interface HeroView {
  readonly element: HTMLElement;
  readonly stage: HTMLElement;
  readonly ottoHost: HTMLElement;
  onSpin(handler: () => void): void;
  onShare(handler: () => void): void;
  // No data yet: the pill shows `pill` and the number shows "--".
  showWaiting(pill: string): void;
  showSpinning(): void;
  showNumber(value: string): void;
  showForecast(forecast: Forecast, joke: string, pop: boolean): void;
  showUnavailable(forecast: UnavailableForecast): void;
  showJoke(text: string): void;
  showShareLabel(text: string): void;
}

function spinButton(className: string): HTMLButtonElement {
  return h("button", { className, attrs: { type: "button" } }, [
    spinIcon(),
    "Spin again",
  ]);
}

// `eyebrow` is the line above the question until the data is in.
export function createHeroView(eyebrowText: string): HeroView {
  const eyebrow = h("p", { className: "eyebrow" }, [eyebrowText]);
  const question = h(
    "h1",
    { attrs: { id: "q-title" } },
    questionNodes(FORECAST_QUESTION),
  );
  const line = h("p", { className: "basis reveal" });
  const disc = h("div", { className: "disc" });
  const ottoHost = h("div", { className: "otto-host" });
  const stage = h(
    "div",
    { className: "stage", attrs: { title: "Spin Otto" } },
    [disc, ottoHost],
  );
  const deskSpin = spinButton("btn btn-primary spin-btn desk");
  const value = h("span", { className: "n" }, ["--"]);
  const number = h(
    "p",
    { className: "num", attrs: { "aria-hidden": "true" } },
    [value, h("span", { className: "pct" }, ["%"])],
  );
  const pill = h("span", { className: "chip" }, [SPINNING]);
  const headline = h("h2", { className: "face-head reveal" }, [BLANK]);
  const oneLiner = h("p", { className: "face-sub reveal" }, [BLANK]);
  const joke = h("p", { className: "quip", attrs: { "aria-live": "polite" } });
  const mobileSpin = spinButton("btn btn-primary only-mobile");
  const shareText = h("span", {}, [SHARE_LABEL]);
  const share = h(
    "button",
    {
      className: "btn btn-ghost",
      attrs: { type: "button", "aria-disabled": "true" },
    },
    [shareIcon(), shareText],
  );
  const actions = h("div", { className: "actions" }, [mobileSpin, share]);
  const status = h("p", { className: "sr", attrs: { "aria-live": "polite" } });
  const element = h(
    "section",
    {
      className: "hero is-spinning",
      attrs: { id: "today", "aria-labelledby": "q-title" },
    },
    [
      h("div", { className: "q" }, [eyebrow, question, line]),
      h("div", { className: "stage-col" }, [stage, deskSpin]),
      h("div", { className: "answer" }, [
        number,
        pill,
        headline,
        oneLiner,
        joke,
        actions,
      ]),
      status,
    ],
  );

  // While Otto spins, "Spin again" stays focusable but does nothing.
  function setBusy(busy: boolean): void {
    for (const button of [deskSpin, mobileSpin]) {
      button.setAttribute("aria-disabled", String(busy));
    }
  }

  function popNumber(): void {
    number.classList.remove("pop");
    // Reading the layout restarts the CSS animation.
    void number.offsetWidth;
    number.classList.add("pop");
  }

  return {
    element,
    stage,
    ottoHost,
    onSpin(handler) {
      for (const target of [deskSpin, mobileSpin, stage]) {
        target.addEventListener("click", handler);
      }
    },
    onShare(handler) {
      share.addEventListener("click", handler);
    },
    showWaiting(pillText) {
      element.classList.add("is-spinning");
      pill.textContent = pillText;
      value.textContent = "--";
      setBusy(true);
    },
    showSpinning() {
      element.classList.add("is-spinning");
      pill.textContent = SPINNING;
      disc.classList.remove("is-flooded");
      setBusy(true);
    },
    showNumber(text) {
      value.textContent = text;
    },
    showForecast(forecast, jokeText, pop) {
      element.dataset.face = forecast.face;
      eyebrow.textContent = forecast.eyebrow;
      question.replaceChildren(...questionNodes(forecast.question));
      const notice = forecast.kind === "band" ? forecast.liveNotice : null;
      line.replaceChildren(
        ...lineNodes(forecast.line),
        ...(notice === null
          ? []
          : [h("span", { className: "live-line" }, lineNodes(notice))]),
      );
      value.textContent = String(forecast.score);
      number.classList.toggle("wide", forecast.score >= 100);
      pill.textContent = forecast.pill;
      headline.textContent = forecast.headline;
      oneLiner.textContent = forecast.oneLiner;
      joke.textContent = jokeText;
      status.textContent = forecast.announcement;
      disc.classList.add("is-flooded");
      element.classList.remove("is-spinning");
      setBusy(false);
      share.setAttribute("aria-disabled", "false");
      if (pop) {
        popNumber();
      }
    },
    showUnavailable(forecast) {
      element.removeAttribute("data-face");
      eyebrow.textContent = forecast.eyebrow;
      question.replaceChildren(...questionNodes(forecast.question));
      line.replaceChildren(...lineNodes(forecast.line));
      for (const part of [number, pill, headline, oneLiner, joke, actions]) {
        part.hidden = true;
      }
      deskSpin.hidden = true;
      stage.classList.add("is-still");
      stage.removeAttribute("title");
      status.textContent = lineText(forecast.line);
      element.classList.remove("is-spinning");
    },
    showJoke(text) {
      joke.textContent = text;
    },
    showShareLabel(text) {
      shareText.textContent = text;
    },
  };
}
