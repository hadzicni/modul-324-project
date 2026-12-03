"use client";

import Link from "next/link";
import { generatePairings, type TournamentRound } from "@/lib/tournament";
import { useStoredTournaments } from "@/app/ui/use-stored-tournaments";

const MATCH_HEIGHT = 80;
const MATCH_GAP = 24;
const ROUND_HEADER_HEIGHT = 36;
const COLUMN_WIDTH = 256;
const COLUMN_GAP = 32;

export default function TournamentBracket({
  tournamentId,
}: {
  tournamentId: string;
}) {
  const { tournaments, setTournaments, isLoaded } = useStoredTournaments();
  const tournament = tournaments.find((item) => item.id === tournamentId);

  function handleGeneratePairings() {
    if (!tournament || tournament.participants.length < 2) {
      return;
    }

    const rounds = generatePairings(tournament.participants);
    setTournaments(
      tournaments.map((item) =>
        item.id === tournamentId ? { ...item, rounds } : item,
      ),
    );
  }

  if (!isLoaded) {
    return null;
  }

  if (!tournament) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 bg-slate-50 p-8 text-slate-900">
        <h1 className="text-2xl font-bold">Turnier nicht gefunden</h1>
        <Link className="text-blue-700 underline" href="/">
          Zurück zu meinen Turnieren
        </Link>
      </main>
    );
  }

  const canGeneratePairings = tournament.participants.length >= 2;

  return (
    <main className="flex-1 bg-slate-50 px-4 py-8 text-slate-900 sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <Link
          href="/"
          className="w-fit text-sm text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
        >
          ← Meine Turniere
        </Link>

        <header className="rounded-lg bg-white px-6 py-5 shadow-sm">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {tournament.name}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {tournament.participants.length} Teilnehmer · K.-o.-System
          </p>
        </header>

        <section
          aria-labelledby="pairings-title"
          className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h2 id="pairings-title" className="text-lg font-semibold">
              Spielpaarungen
            </h2>
            {canGeneratePairings ? (
              <p className="text-sm text-slate-600">
                Die Paarungen werden aus der Teilnehmerliste erstellt.
              </p>
            ) : (
              <p className="text-sm text-slate-600">
                Für die Paarungen werden mindestens zwei Teilnehmer benötigt.
              </p>
            )}
          </div>
          <button
            type="button"
            disabled={!canGeneratePairings}
            onClick={handleGeneratePairings}
            className="rounded-md bg-blue-700 px-5 py-2.5 font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
          >
            {tournament.rounds
              ? "Paarungen neu generieren"
              : "Paarungen generieren"}
          </button>
        </section>

        {tournament.rounds ? (
          <section
            aria-label={`Turnierbaum von ${tournament.name}`}
            className="overflow-x-auto rounded-lg border border-slate-200 bg-white p-5"
          >
            <div
              className="relative flex min-h-80 items-start"
              style={{ gap: `${COLUMN_GAP}px` }}
            >
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0"
                height={
                  ROUND_HEADER_HEIGHT +
                  tournament.rounds[0].matches.length *
                    (MATCH_HEIGHT + MATCH_GAP)
                }
                viewBox={`0 0 ${
                  tournament.rounds.length * (COLUMN_WIDTH + COLUMN_GAP) -
                  COLUMN_GAP
                } ${
                  ROUND_HEADER_HEIGHT +
                  tournament.rounds[0].matches.length *
                    (MATCH_HEIGHT + MATCH_GAP)
                }`}
                width={
                  tournament.rounds.length * (COLUMN_WIDTH + COLUMN_GAP) -
                  COLUMN_GAP
                }
              >
                {tournament.rounds.slice(1).map((round, roundOffset) => {
                  const roundIndex = roundOffset + 1;
                  const previousColumnRight =
                    (roundIndex - 1) * (COLUMN_WIDTH + COLUMN_GAP) +
                    COLUMN_WIDTH;
                  const columnMiddle = previousColumnRight + COLUMN_GAP / 2;
                  const currentColumnLeft =
                    roundIndex * (COLUMN_WIDTH + COLUMN_GAP);

                  return round.matches.map((_, matchIndex) => {
                    const previousCenter1 = getMatchCenter(
                      roundIndex - 1,
                      matchIndex * 2,
                    );
                    const previousCenter2 = getMatchCenter(
                      roundIndex - 1,
                      matchIndex * 2 + 1,
                    );
                    const currentCenter = getMatchCenter(
                      roundIndex,
                      matchIndex,
                    );

                    return (
                      <g
                        key={`${roundIndex}-${matchIndex}`}
                        fill="none"
                        stroke="#94a3b8"
                        strokeWidth="1.5"
                      >
                        <path
                          d={`M ${previousColumnRight} ${previousCenter1} H ${columnMiddle} V ${currentCenter} H ${currentColumnLeft}`}
                        />
                        <path
                          d={`M ${previousColumnRight} ${previousCenter2} H ${columnMiddle} V ${currentCenter}`}
                        />
                      </g>
                    );
                  });
                })}
              </svg>
              {tournament.rounds.map((round, roundIndex) => {
                const matchStride = MATCH_HEIGHT + MATCH_GAP;

                return (
                  <section
                    key={`${round.name}-${roundIndex}`}
                    aria-label={round.name}
                    className="relative z-10 shrink-0"
                    style={{ width: `${COLUMN_WIDTH}px` }}
                  >
                    <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-600">
                      {round.name}
                    </h2>
                    <div
                      className="flex flex-col"
                      style={{
                        gap: `${matchStride * 2 ** roundIndex - MATCH_HEIGHT}px`,
                        paddingTop: `${
                          (matchStride * (2 ** roundIndex - 1)) / 2
                        }px`,
                      }}
                    >
                      {round.matches.map((match, matchIndex) => (
                        <article
                          key={`${roundIndex}-${matchIndex}`}
                          aria-label={`${round.name}, Spiel ${matchIndex + 1}`}
                          className="h-20 overflow-hidden rounded-lg border border-slate-300 bg-white"
                        >
                          <p
                            className={`flex h-10 items-center truncate border-b border-slate-200 px-3 text-sm ${
                              match.participant1 === null
                                ? "text-slate-500"
                                : "font-medium text-slate-900"
                            }`}
                            title={
                              match.participant1 ??
                              getWinnerPlaceholder(
                                tournament.rounds ?? [],
                                roundIndex,
                                matchIndex,
                                0,
                              )
                            }
                          >
                            {match.participant1 ??
                              getWinnerPlaceholder(
                                tournament.rounds ?? [],
                                roundIndex,
                                matchIndex,
                                0,
                              )}
                          </p>
                          <p
                            className={`flex h-10 items-center truncate px-3 text-sm ${
                              match.participant2 === null && roundIndex === 0
                                ? "italic text-slate-500"
                                : match.participant2 === null
                                  ? "text-slate-500"
                                  : "font-medium text-slate-900"
                            }`}
                            title={
                              match.participant2 ??
                              getWinnerPlaceholder(
                                tournament.rounds ?? [],
                                roundIndex,
                                matchIndex,
                                1,
                              )
                            }
                          >
                            {match.participant2 === null && roundIndex === 0
                              ? "Freilos"
                              : (match.participant2 ??
                                getWinnerPlaceholder(
                                  tournament.rounds ?? [],
                                  roundIndex,
                                  matchIndex,
                                  1,
                                ))}
                          </p>
                        </article>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}

function getMatchCenter(roundIndex: number, matchIndex: number): number {
  const matchStride = MATCH_HEIGHT + MATCH_GAP;
  const paddingTop = (matchStride * (2 ** roundIndex - 1)) / 2;

  return (
    ROUND_HEADER_HEIGHT +
    paddingTop +
    matchIndex * matchStride * 2 ** roundIndex +
    MATCH_HEIGHT / 2
  );
}

function getWinnerPlaceholder(
  rounds: TournamentRound[],
  roundIndex: number,
  matchIndex: number,
  participantIndex: number,
): string {
  const previousRound = rounds[roundIndex - 1];
  if (!previousRound) {
    return "";
  }

  const previousMatchIndex = matchIndex * 2 + participantIndex;
  return `Sieger ${previousRound.name} ${previousMatchIndex + 1}`;
}
