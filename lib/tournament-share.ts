import type {
  Tournament,
  TournamentMatch,
  TournamentRound,
} from "./tournament";
import { isTournament } from "./tournament-storage";

// The whole tournament is part of the link, because tournaments are only saved in
// the browser. Matches contain the positions of the participants instead of their
// names to keep the link short. -1 stands for a place that is still open.
type SharedMatch = number[];
type SharedRound = [name: string, matches: SharedMatch[]];
type SharedTournament = [
  name: string,
  participants: string[],
  rounds?: SharedRound[],
];

// The data is in the hash, which browsers do not send to the server.
export function getShareLink(origin: string, tournament: Tournament): string {
  return `${origin}/geteilt#${encodeTournament(tournament)}`;
}

export function encodeTournament({
  name,
  participants,
  rounds,
}: Tournament): string {
  const sharedRounds = rounds?.map((round): SharedRound => [
    round.name,
    round.matches.map((match) => encodeMatch(match, participants)),
  ]);
  const shared: SharedTournament = sharedRounds
    ? [name, participants, sharedRounds]
    : [name, participants];

  return toBase64Url(JSON.stringify(shared));
}

export function decodeTournament(data: string): Tournament | null {
  try {
    // Anyone can change the link, so the result is checked below.
    const [name, participants, rounds] = JSON.parse(
      fromBase64Url(data),
    ) as SharedTournament;
    const tournament = {
      id: "",
      name,
      participants,
      rounds: rounds?.map(([roundName, matches]) => ({
        name: roundName,
        matches: matches.map((match) => decodeMatch(match, participants)),
      })),
    };

    return isTournament(tournament) && isBracket(tournament.rounds)
      ? tournament
      : null;
  } catch {
    return null;
  }
}

function encodeMatch(
  { participant1, participant2, score1, score2 }: TournamentMatch,
  participants: string[],
): SharedMatch {
  const places = [participant1, participant2].map((participant) =>
    participant === null ? -1 : participants.indexOf(participant),
  );
  return score1 === undefined || score2 === undefined
    ? places
    : [...places, score1, score2];
}

function decodeMatch(
  [place1, place2, score1, score2]: SharedMatch,
  participants: string[],
): TournamentMatch {
  return {
    participant1: participants[place1] ?? null,
    participant2: participants[place2] ?? null,
    score1,
    score2,
  };
}

// Every round has half as many matches as the one before, down to the final.
function isBracket(rounds: TournamentRound[] | undefined): boolean {
  return (
    rounds === undefined ||
    (rounds.length > 0 &&
      rounds.every(
        (round, index) =>
          round.matches.length === 2 ** (rounds.length - 1 - index),
      ))
  );
}

// btoa only supports Latin-1, so the text is converted to UTF-8 bytes first.
function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
}

function fromBase64Url(data: string): string {
  const binary = atob(data.replaceAll("-", "+").replaceAll("_", "/"));
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}
