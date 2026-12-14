"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  canSaveMatchResult,
  generatePairings,
  getCurrentRoundIndex,
  getMatchWinner,
  getTournamentWinner,
  saveMatchResult,
  type Tournament,
  type TournamentRound,
} from "@/lib/tournament";
import { getShareLink } from "@/lib/tournament-share";
import MatchCard from "@/app/ui/match-card";
import ShareLink from "@/app/ui/share-link";
import { useStoredTournaments } from "@/app/ui/use-stored-tournaments";

const MATCH_HEIGHT = 80;
// Leaves room for the buttons and the error message below a match.
const MATCH_GAP = 72;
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

    const hasResults = tournament.rounds?.some((round) =>
      round.matches.some((match) => getMatchWinner(match) !== null),
    );
    if (
      hasResults &&
      !window.confirm(
        "Beim Generieren gehen alle eingetragenen Ergebnisse verloren. Trotzdem neu generieren?",
      )
    ) {
      return;
    }

    updateRounds(generatePairings(tournament.participants));
  }

  function updateRounds(rounds: TournamentRound[]) {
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
  const { rounds } = tournament;
  const shareLink = getShareLink(window.location.origin, tournament);

  return (
    <TournamentView
      tournament={tournament}
      onSaveResult={(roundIndex, matchIndex, score1, score2) => {
        if (rounds) {
          updateRounds(
            saveMatchResult(rounds, roundIndex, matchIndex, score1, score2),
          );
        }
      }}
    >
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
      {/* The key resets the "copied" message when the tournament changes. */}
      <ShareLink key={shareLink} link={shareLink} />
    </TournamentView>
  );
}

type TournamentViewProps = {
  tournament: Tournament;
  // Without it, the tournament can only be viewed.
  onSaveResult?: (
    roundIndex: number,
    matchIndex: number,
    score1: number,
    score2: number,
  ) => void;
  children?: ReactNode;
};

export function TournamentView({
  tournament,
  onSaveResult,
  children,
}: TournamentViewProps) {
  const { rounds } = tournament;
  const currentRoundIndex = rounds ? getCurrentRoundIndex(rounds) : -1;
  const winner = rounds ? getTournamentWinner(rounds) : null;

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
            {rounds ? ` · ${getStatus(rounds, currentRoundIndex)}` : null}
          </p>
        </header>

        {children}

        {rounds ? (
          <section
            aria-label={`Turnierbaum von ${tournament.name}`}
            className="overflow-x-auto rounded-lg border border-slate-200 bg-white p-5"
          >
            <div
              className="relative flex min-h-80 items-start"
              style={{ gap: `${COLUMN_GAP}px` }}
            >
              {/* One column more than rounds, for the tournament winner. */}
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute left-0 top-0 z-20"
                height={
                  ROUND_HEADER_HEIGHT +
                  rounds[0].matches.length * (MATCH_HEIGHT + MATCH_GAP)
                }
                viewBox={`0 0 ${
                  (rounds.length + 1) * (COLUMN_WIDTH + COLUMN_GAP) - COLUMN_GAP
                } ${
                  ROUND_HEADER_HEIGHT +
                  rounds[0].matches.length * (MATCH_HEIGHT + MATCH_GAP)
                }`}
                width={
                  (rounds.length + 1) * (COLUMN_WIDTH + COLUMN_GAP) - COLUMN_GAP
                }
              >
                {rounds.slice(1).map((round, roundOffset) => {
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
                <path
                  d={`M ${
                    rounds.length * (COLUMN_WIDTH + COLUMN_GAP) - COLUMN_GAP
                  } ${getMatchCenter(rounds.length - 1, 0)} h ${COLUMN_GAP}`}
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="1.5"
                />
              </svg>
              {rounds.map((round, roundIndex) => {
                const matchStride = MATCH_HEIGHT + MATCH_GAP;

                return (
                  <section
                    key={`${round.name}-${roundIndex}`}
                    aria-label={round.name}
                    className={`relative z-10 shrink-0 self-stretch rounded-sm ${
                      roundIndex === currentRoundIndex
                        ? "bg-blue-50 shadow-[0_0_0_12px_var(--color-blue-50)]"
                        : ""
                    }`}
                    style={{ width: `${COLUMN_WIDTH}px` }}
                  >
                    <h2 className="mb-4 whitespace-nowrap text-sm font-bold uppercase tracking-wide text-slate-600">
                      {round.name}
                      {roundIndex === currentRoundIndex ? (
                        <span className="ml-2 text-xs font-normal normal-case tracking-normal text-blue-700">
                          Aktuelle Runde
                        </span>
                      ) : null}
                    </h2>
                    <div
                      className="flex flex-col"
                      style={{
                        gap: `${matchStride * 2 ** roundIndex - MATCH_HEIGHT}px`,
                        paddingTop: `${
                          (matchStride * (2 ** roundIndex - 1)) / 2
                        }px`,
                        paddingBottom: `${MATCH_GAP}px`,
                      }}
                    >
                      {round.matches.map((match, matchIndex) => {
                        const canSave =
                          onSaveResult !== undefined &&
                          canSaveMatchResult(rounds, roundIndex, matchIndex);

                        return (
                          <MatchCard
                            key={`${roundIndex}-${matchIndex}`}
                            label={`${round.name}, Spiel ${matchIndex + 1}`}
                            match={match}
                            placeholders={[
                              getPlaceholder(rounds, roundIndex, matchIndex, 0),
                              getPlaceholder(rounds, roundIndex, matchIndex, 1),
                            ]}
                            canEnterResult={
                              roundIndex === currentRoundIndex && canSave
                            }
                            canChangeResult={canSave}
                            onSave={(score1, score2) =>
                              onSaveResult?.(
                                roundIndex,
                                matchIndex,
                                score1,
                                score2,
                              )
                            }
                          />
                        );
                      })}
                    </div>
                  </section>
                );
              })}
              <section
                aria-label="Turniersieger"
                className="shrink-0"
                style={{ width: `${COLUMN_WIDTH}px` }}
              >
                <h2 className="mb-4 whitespace-nowrap text-sm font-bold uppercase tracking-wide text-slate-600">
                  Turniersieger
                </h2>
                {/* Puts the card on the line that comes from the final. */}
                <div
                  style={{
                    paddingTop: `${
                      getMatchCenter(rounds.length - 1, 0) -
                      ROUND_HEADER_HEIGHT -
                      MATCH_HEIGHT / 2
                    }px`,
                  }}
                >
                  <div
                    className={`flex h-20 flex-col items-center justify-center gap-1 rounded-lg border border-slate-300 px-3 ${
                      winner
                        ? "bg-white"
                        : "border-dashed bg-slate-50 text-slate-500"
                    }`}
                  >
                    {winner ? (
                      <>
                        <span className="rounded-md bg-yellow-400 px-2 py-0.5 text-xs font-semibold text-slate-900">
                          Sieger
                        </span>
                        <span
                          className="max-w-full truncate text-lg font-semibold text-slate-900"
                          title={winner}
                        >
                          {winner}
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="font-semibold">Noch offen</span>
                        <span className="text-xs">
                          Wird nach dem Finale angezeigt
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </section>
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}

function getStatus(
  rounds: TournamentRound[],
  currentRoundIndex: number,
): string {
  return currentRoundIndex === -1
    ? "Abgeschlossen"
    : `Runde ${currentRoundIndex + 1} von ${rounds.length}`;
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

function getPlaceholder(
  rounds: TournamentRound[],
  roundIndex: number,
  matchIndex: number,
  participantIndex: number,
): string {
  const previousRound = rounds[roundIndex - 1];
  if (!previousRound) {
    return "Freilos";
  }

  const previousMatchIndex = matchIndex * 2 + participantIndex;
  return `Sieger ${previousRound.name} ${previousMatchIndex + 1}`;
}
