export type Tournament = {
  id: string;
  name: string;
  participants: string[];
  rounds?: TournamentRound[];
};

export type TournamentRound = {
  name: string;
  matches: TournamentMatch[];
};

export type TournamentMatch = {
  participant1: string | null;
  participant2: string | null;
  score1?: number;
  score2?: number;
};

export function createTournament(name: string): Tournament {
  const trimmedName = name.trim();
  if (!trimmedName) {
    throw new Error("Ein Turniername darf nicht leer sein.");
  }

  return {
    id: createTournamentId(),
    name: trimmedName,
    participants: [],
  };
}

// crypto.randomUUID() only exists in secure contexts (HTTPS or localhost),
// but the AWS deployment is served over plain HTTP.
function createTournamentId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"));

  return [
    hex.slice(0, 4),
    hex.slice(4, 6),
    hex.slice(6, 8),
    hex.slice(8, 10),
    hex.slice(10, 16),
  ]
    .map((group) => group.join(""))
    .join("-");
}

export function generatePairings(participants: string[]): TournamentRound[] {
  if (participants.length < 2) {
    throw new Error(
      "Für Spielpaarungen werden mindestens zwei Teilnehmer benötigt.",
    );
  }

  const bracketSize = 2 ** Math.ceil(Math.log2(participants.length));
  const byeCount = bracketSize - participants.length;
  const firstRoundMatches: TournamentMatch[] = participants
    .slice(0, byeCount)
    .map((participant) => ({
      participant1: participant,
      participant2: null,
    }));

  for (let index = byeCount; index < participants.length; index += 2) {
    firstRoundMatches.push({
      participant1: participants[index],
      participant2: participants[index + 1],
    });
  }

  const rounds: TournamentRound[] = [
    {
      name: byeCount > 0 ? "Vorrunde" : getRoundName(firstRoundMatches.length),
      matches: firstRoundMatches,
    },
  ];
  let advancingParticipants = firstRoundMatches.map((match) =>
    match.participant2 === null ? match.participant1 : null,
  );
  let matchCount = firstRoundMatches.length;

  while (matchCount > 1) {
    matchCount /= 2;
    const matches = Array.from({ length: matchCount }, (_, index) => ({
      participant1: advancingParticipants[index * 2],
      participant2: advancingParticipants[index * 2 + 1],
    }));

    rounds.push({ name: getRoundName(matchCount), matches });
    advancingParticipants = matches.map(() => null);
  }

  return rounds;
}

export function getMatchWinner(match: TournamentMatch): string | null {
  const { participant1, participant2, score1, score2 } = match;
  if (score1 === undefined || score2 === undefined || score1 === score2) {
    return null;
  }

  return score1 > score2 ? participant1 : participant2;
}

// generatePairings always ends with the final, a round with a single match.
export function getTournamentWinner(rounds: TournamentRound[]): string | null {
  return getMatchWinner(rounds[rounds.length - 1].matches[0]);
}

// The current round is the first one with an open match. Byes have nothing to play.
// Returns -1 when every match is played.
export function getCurrentRoundIndex(rounds: TournamentRound[]): number {
  return rounds.findIndex((round) =>
    round.matches.some(
      (match) => hasBothParticipants(match) && getMatchWinner(match) === null,
    ),
  );
}

// A result can only be entered or changed until the next match of the winner is
// played. Otherwise that match could end up with the wrong participant.
export function canSaveMatchResult(
  rounds: TournamentRound[],
  roundIndex: number,
  matchIndex: number,
): boolean {
  const match = rounds[roundIndex]?.matches[matchIndex];
  if (!match || !hasBothParticipants(match)) {
    return false;
  }

  const nextMatch = rounds[roundIndex + 1]?.matches[Math.floor(matchIndex / 2)];
  return !nextMatch || getMatchWinner(nextMatch) === null;
}

export function saveMatchResult(
  rounds: TournamentRound[],
  roundIndex: number,
  matchIndex: number,
  score1: number,
  score2: number,
): TournamentRound[] {
  if (!canSaveMatchResult(rounds, roundIndex, matchIndex)) {
    throw new Error("Für dieses Spiel kann kein Ergebnis eingetragen werden.");
  }
  if (
    ![score1, score2].every((score) => Number.isInteger(score) && score >= 0)
  ) {
    throw new Error("Resultate müssen ganze Zahlen ab 0 sein.");
  }
  if (score1 === score2) {
    throw new Error("Unentschieden ist nicht möglich.");
  }

  const playedMatch = {
    ...rounds[roundIndex].matches[matchIndex],
    score1,
    score2,
  };
  const nextMatchIndex = Math.floor(matchIndex / 2);
  const nextPlace = matchIndex % 2 === 0 ? "participant1" : "participant2";

  return rounds.map((round, index) => ({
    ...round,
    matches: round.matches.map((match, position) => {
      if (index === roundIndex && position === matchIndex) {
        return playedMatch;
      }
      if (index === roundIndex + 1 && position === nextMatchIndex) {
        return { ...match, [nextPlace]: getMatchWinner(playedMatch) };
      }
      return match;
    }),
  }));
}

export function updateTournamentParticipants(
  tournament: Tournament,
  participants: string[],
): Tournament {
  const updatedTournament = { ...tournament, participants };
  delete updatedTournament.rounds;
  return updatedTournament;
}

function hasBothParticipants(match: TournamentMatch): boolean {
  return match.participant1 !== null && match.participant2 !== null;
}

function getRoundName(matchCount: number): string {
  const roundNames: Record<number, string> = {
    1: "Finale",
    2: "Halbfinale",
    4: "Viertelfinale",
    8: "Achtelfinale",
    16: "Sechzehntelfinale",
  };

  return roundNames[matchCount] ?? `Runde der letzten ${matchCount * 2}`;
}

export function validateParticipantName(
  name: string,
  existingNames: string[],
): string | null {
  const trimmedName = name.trim();
  if (!trimmedName) {
    return "Bitte gib einen Teilnehmernamen ein.";
  }

  if (
    existingNames.some(
      (existingName) =>
        existingName.trim().toLowerCase() === trimmedName.toLowerCase(),
    )
  ) {
    return "Dieser Teilnehmername ist bereits vorhanden.";
  }

  return null;
}
