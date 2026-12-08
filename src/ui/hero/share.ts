export const SHARE_LABEL = "Share the forecast";
const COPIED_LABEL = "Copied to clipboard";
const COPY_FAILED_LABEL = "Copy didn’t work here";

export interface ShareTarget {
  // The system share sheet, when the browser has one.
  readonly share:
    ((data: { text: string; url: string }) => Promise<void>) | null;
  readonly copy: ((text: string) => Promise<void>) | null;
}

export type ShareOutcome = "shared" | "cancelled" | "copied" | "failed";

export async function shareForecast(
  text: string,
  url: string,
  target: ShareTarget,
): Promise<ShareOutcome> {
  try {
    if (target.share !== null) {
      await target.share({ text, url });
      return "shared";
    }
    if (target.copy === null) {
      return "failed";
    }
    await target.copy(`${text} ${url}`);
    return "copied";
  } catch (error) {
    return error instanceof DOMException && error.name === "AbortError"
      ? "cancelled"
      : "failed";
  }
}

// The button label after a share, or null to keep the usual label.
export function shareLabel(outcome: ShareOutcome): string | null {
  switch (outcome) {
    case "copied":
      return COPIED_LABEL;
    case "failed":
      return COPY_FAILED_LABEL;
    case "shared":
    case "cancelled":
      return null;
  }
}

export function browserShareTarget(): ShareTarget {
  // Both APIs are missing outside a secure context, whatever the DOM types say.
  const clipboard: Clipboard | undefined = navigator.clipboard;
  return {
    share:
      typeof navigator.share === "function"
        ? (data) => navigator.share(data)
        : null,
    copy: clipboard === undefined ? null : (text) => clipboard.writeText(text),
  };
}
