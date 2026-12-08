import "./styles/frame.css";
import { GITHUB_STATUS_URL } from "../data";
import { externalLink, h } from "./dom";
import { brandMark, externalIcon } from "./icons";

export interface Header {
  readonly element: HTMLElement;
  // Hides the links to the history and the latest incidents.
  hideSectionLinks(): void;
}

export function createHeader(): Header {
  const sectionLinks = [
    h("a", { className: "hide-s", attrs: { href: "#history" } }, ["History"]),
    h("a", { className: "hide-s", attrs: { href: "#recent" } }, [
      "Latest incidents",
    ]),
  ];
  const element = h("header", { className: "top" }, [
    h(
      "a",
      {
        className: "brand",
        attrs: { href: "./", "aria-label": "Outage Otto, home" },
      },
      [brandMark(), "Outage Otto"],
    ),
    h("nav", { attrs: { "aria-label": "Sections" } }, [
      ...sectionLinks,
      externalLink(
        ["githubstatus.com", externalIcon()],
        GITHUB_STATUS_URL,
        "ext",
      ),
    ]),
  ]);
  return {
    element,
    hideSectionLinks() {
      for (const link of sectionLinks) {
        link.hidden = true;
      }
    },
  };
}

export function createFooter(): HTMLElement {
  return h("footer", { className: "foot" }, [
    h("div", { className: "wrap" }, [
      h("p", { className: "legal" }, [
        "Not affiliated with GitHub. For entertainment only. Data: ",
        externalLink(["githubstatus.com"], GITHUB_STATUS_URL),
      ]),
      h("p", {}, ["Otto is an original octopus. Times in UTC."]),
    ]),
  ]);
}
