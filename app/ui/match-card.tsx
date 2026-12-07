"use client";

import { useState, type FormEvent } from "react";
import { getMatchWinner, type TournamentMatch } from "@/lib/tournament";

type MatchCardProps = {
  label: string;
  match: TournamentMatch;
  // Shown for places that are still open, e.g. "Freilos" or "Sieger Halbfinale 1".
  placeholders: [string, string];
  canEnterResult: boolean;
  canChangeResult: boolean;
  onSave: (score1: number, score2: number) => void;
};

export default function MatchCard({
  label,
  match,
  placeholders,
  canEnterResult,
  canChangeResult,
  onSave,
}: MatchCardProps) {
  const [isChanging, setIsChanging] = useState(false);
  const [error, setError] = useState("");
  const hasResult = getMatchWinner(match) !== null;
  const showForm = hasResult ? canChangeResult && isChanging : canEnterResult;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const score1 = Number(formData.get("score1"));
    const score2 = Number(formData.get("score2"));

    if (score1 === score2) {
      setError("Unentschieden ist nicht möglich.");
      return;
    }

    onSave(score1, score2);
    setError("");
    setIsChanging(false);
  }

  const rows = [
    {
      field: "score1",
      name: match.participant1,
      placeholder: placeholders[0],
      score: match.score1,
      isWinner: hasResult && match.score1! > match.score2!,
    },
    {
      field: "score2",
      name: match.participant2,
      placeholder: placeholders[1],
      score: match.score2,
      isWinner: hasResult && match.score2! > match.score1!,
    },
  ];

  const card = (
    <div className="h-full divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-300 bg-white">
      {rows.map((row) => {
        const displayName = row.name ?? row.placeholder;

        return (
          <div
            key={row.field}
            className={`flex h-1/2 items-center justify-between gap-2 px-3 text-sm ${
              row.name === null
                ? "text-slate-500"
                : hasResult && !row.isWinner
                  ? "text-slate-600"
                  : "text-slate-900"
            } ${row.isWinner ? "font-semibold" : ""}`}
          >
            <span className="truncate" title={displayName}>
              {displayName}
            </span>
            {row.isWinner ? <span className="sr-only">(Gewinner)</span> : null}
            {showForm ? (
              <input
                type="number"
                name={row.field}
                aria-label={`Resultat von ${displayName}`}
                defaultValue={row.score}
                min={0}
                step={1}
                required
                className="w-14 shrink-0 rounded border border-slate-300 px-2 py-0.5 text-right text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-700"
              />
            ) : hasResult ? (
              <span className="shrink-0 tabular-nums">{row.score}</span>
            ) : null}
          </div>
        );
      })}
    </div>
  );

  return (
    <article aria-label={label} className="relative h-20">
      {showForm ? (
        <form onSubmit={handleSubmit} className="h-full">
          {card}
          {/* Sits in the gap below the card, so all cards keep the same height. */}
          <div className="absolute inset-x-0 top-full pt-1.5">
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 rounded-md bg-blue-700 px-3 py-1 text-sm font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                Ergebnis speichern
              </button>
              {isChanging ? (
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setIsChanging(false);
                  }}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1 text-sm text-slate-700 hover:border-blue-700 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                  Abbrechen
                </button>
              ) : null}
            </div>
            {error ? (
              <p role="alert" className="mt-0.5 text-xs text-red-700">
                {error}
              </p>
            ) : null}
          </div>
        </form>
      ) : (
        <>
          {card}
          {hasResult && canChangeResult ? (
            <div className="absolute inset-x-0 top-full pt-1.5">
              <button
                type="button"
                onClick={() => setIsChanging(true)}
                className="text-sm text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                Ergebnis ändern
              </button>
            </div>
          ) : null}
        </>
      )}
    </article>
  );
}
