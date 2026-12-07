import type {
  Tournament,
  TournamentMatch,
  TournamentRound,
} from "./tournament";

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
export function isTournament(value: unknown): value is Tournament {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const tournament = value as Record<string, unknown>;
  return (
    typeof tournament.id === "string" &&
    typeof tournament.name === "string" &&
    Array.isArray(tournament.participants) &&
    tournament.participants.every(
      (participant) => typeof participant === "string",
    ) &&
    (tournament.rounds === undefined || isTournamentRounds(tournament.rounds))
  );
}

function isTournamentRounds(value: unknown): value is TournamentRound[] {
  return (
    Array.isArray(value) &&
    value.every((round) => {
      if (typeof round !== "object" || round === null) {
        return false;
      }

      const tournamentRound = round as Record<string, unknown>;
      return (
        typeof tournamentRound.name === "string" &&
        Array.isArray(tournamentRound.matches) &&
        tournamentRound.matches.every(isTournamentMatch)
      );
    })
  );
}

function isTournamentMatch(value: unknown): value is TournamentMatch {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const match = value as Record<string, unknown>;
  return (
    (typeof match.participant1 === "string" || match.participant1 === null) &&
    (typeof match.participant2 === "string" || match.participant2 === null) &&
    isOptionalScore(match.score1) &&
    isOptionalScore(match.score2)
  );
}

function isOptionalScore(value: unknown): value is number | undefined {
  return value === undefined || typeof value === "number";
}
