import type { ForecastQuestion, LinkedText } from "../../model";
import { externalLink, h } from "../dom";

// "Chance GitHub breaks today:", with "breaks" struck through and followed
// by the replacement when GitHub is down.
export function questionNodes(question: ForecastQuestion): (Node | string)[] {
  if (question.replacement === null) {
    return [`${question.before}${question.verb}${question.after}`];
  }
  return [
    question.before,
    h("s", {}, [question.verb]),
    " ",
    h("span", { className: "now" }, [question.replacement]),
    question.after,
  ];
}

export function lineNodes(line: string | LinkedText): (Node | string)[] {
  if (typeof line === "string") {
    return [line];
  }
  return [
    line.before,
    externalLink([line.link.text], line.link.url),
    line.after,
  ];
}

export function lineText(line: LinkedText): string {
  return `${line.before}${line.link.text}${line.after}`;
}
