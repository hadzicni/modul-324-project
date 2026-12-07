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
};

export function createTournament(name: string): Tournament {
  const trimmedName = name.trim();
  if (!trimmedName) {
    throw new Error("Ein Turniername darf nicht leer sein.");
  }

  return {
    id: crypto.randomUUID(),
    name: trimmedName,
    participants: [],
  };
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

export function updateTournamentParticipants(
  tournament: Tournament,
  participants: string[],
): Tournament {
  const updatedTournament = { ...tournament, participants };
  delete updatedTournament.rounds;
  return updatedTournament;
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
