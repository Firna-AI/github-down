import { readIsoTimestamp } from "./timestamps";

export type Impact = "critical" | "major" | "minor" | "none";

export interface Incident {
  readonly code: string;
  readonly name: string;
  readonly impact: Impact;
  readonly url: string;
  // These timestamps are UTC milliseconds since the Unix epoch.
  readonly startedAt: number;
  readonly resolvedAt: number | null;
}

export const GITHUB_STATUS_URL = "https://www.githubstatus.com/";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function isArray(value: unknown): value is readonly unknown[] {
  return Array.isArray(value);
}

function isImpact(value: unknown): value is Impact {
  return (
    value === "critical" ||
    value === "major" ||
    value === "minor" ||
    value === "none"
  );
}

export function readIncidentFields(
  value: Record<string, unknown>,
  idField: "id" | "code",
): Omit<Incident, "startedAt" | "resolvedAt"> | null {
  const code = value[idField];
  const { name, impact } = value;
  if (
    typeof code !== "string" ||
    !/^[a-z0-9]+$/i.test(code) ||
    typeof name !== "string" ||
    name.trim().length === 0
  ) {
    throw new Error("Invalid incident ID or name");
  }
  if (impact === "maintenance") {
    return null;
  }
  if (!isImpact(impact)) {
    throw new Error("Invalid incident impact");
  }
  return { code, name, impact, url: `${GITHUB_STATUS_URL}incidents/${code}` };
}

export function parseIncidentFeed(value: unknown): readonly Incident[] {
  if (!isRecord(value) || !isArray(value.incidents)) {
    throw new Error("Expected an incidents array");
  }

  return value.incidents.flatMap((entry) => {
    if (!isRecord(entry)) {
      throw new Error("Expected an incident object");
    }
    const incident = readIncidentFields(entry, "id");
    if (incident === null) {
      return [];
    }
    const startedAt = readIsoTimestamp(entry.created_at);
    const resolvedAt =
      entry.resolved_at === null ? null : readIsoTimestamp(entry.resolved_at);
    if (resolvedAt !== null && resolvedAt < startedAt) {
      throw new Error("Incident resolution predates its start");
    }
    return [{ ...incident, startedAt, resolvedAt }];
  });
}
