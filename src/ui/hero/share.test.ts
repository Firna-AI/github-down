import { expect, it, vi } from "vitest";

import { shareForecast, shareLabel } from "./share";
import type { ShareTarget } from "./share";

const TEXT = "Otto says there’s a 31% chance GitHub breaks today.";
const PAGE = "https://outage-otto.example/";

type Share = NonNullable<ShareTarget["share"]>;
type Copy = NonNullable<ShareTarget["copy"]>;

it("shares the forecast text and the page URL through the share sheet", async () => {
  const share = vi.fn<Share>(() => Promise.resolve());
  const copy = vi.fn<Copy>(() => Promise.resolve());

  const outcome = await shareForecast(TEXT, PAGE, { share, copy });

  expect(share).toHaveBeenCalledWith({ text: TEXT, url: PAGE });
  expect(copy).not.toHaveBeenCalled();
  expect(shareLabel(outcome)).toBeNull();
});

it("copies the text and the URL without a share sheet and says so", async () => {
  const copy = vi.fn<Copy>(() => Promise.resolve());

  const outcome = await shareForecast(TEXT, PAGE, { share: null, copy });

  expect(copy).toHaveBeenCalledWith(
    "Otto says there’s a 31% chance GitHub breaks today. https://outage-otto.example/",
  );
  expect(shareLabel(outcome)).toBe("Copied to clipboard");
});

it("says that the copy did not work when the clipboard refuses or is missing", async () => {
  const refused = await shareForecast(TEXT, PAGE, {
    share: null,
    copy: () => Promise.reject(new DOMException("Denied", "NotAllowedError")),
  });
  const missing = await shareForecast(TEXT, PAGE, { share: null, copy: null });

  expect([shareLabel(refused), shareLabel(missing)]).toEqual([
    "Copy didn’t work here",
    "Copy didn’t work here",
  ]);
});

it("keeps the label when the visitor closes the share sheet", async () => {
  const outcome = await shareForecast(TEXT, PAGE, {
    share: () =>
      Promise.reject(new DOMException("Share canceled", "AbortError")),
    copy: null,
  });

  expect(shareLabel(outcome)).toBeNull();
});
