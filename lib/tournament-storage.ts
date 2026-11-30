import type { Tournament } from "./tournament";

export const STORAGE_KEY = "tournament-maker:tournaments";

type KeyValueStorage = Pick<Storage, "getItem" | "setItem">;

export function parseTournaments(raw: string | null): Tournament[] {
  if (!raw) {
    return [];
  }

  try {
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(isTournament) : [];
  } catch {
    // Broken data must not break the page, so we start with an empty list.
    return [];
  }
}

export function loadTournaments(storage: KeyValueStorage): Tournament[] {
  return parseTournaments(storage.getItem(STORAGE_KEY));
}

export function saveTournaments(
  storage: KeyValueStorage,
  tournaments: Tournament[],
): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(tournaments));
}

// Only checks the required fields, so later fields such as pairings or results are kept.
function isTournament(value: unknown): value is Tournament {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const tournament = value as Record<string, unknown>;
  return (
    typeof tournament.id === "string" &&
    typeof tournament.name === "string" &&
    Array.isArray(tournament.participants)
  );
}
