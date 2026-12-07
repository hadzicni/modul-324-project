"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { decodeTournament } from "@/lib/tournament-share";
import { TournamentView } from "@/app/ui/tournament-bracket";

function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

function getSnapshot() {
  return window.location.hash.slice(1);
}

// The server never sees the hash.
function getServerSnapshot() {
  return null;
}

export default function SharedTournament() {
  const data = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const tournament = useMemo(
    () => (data === null ? null : decodeTournament(data)),
    [data],
  );

  if (data === null) {
    return null;
  }

  if (!tournament) {
    return (
      <main className="flex flex-1 flex-col items-center justify-center gap-4 bg-slate-50 p-8 text-slate-900">
        <h1 className="text-2xl font-bold">Link ungültig</h1>
        <p>Der Link ist unvollständig oder beschädigt.</p>
        <Link className="text-blue-700 underline" href="/">
          Zur Startseite
        </Link>
      </main>
    );
  }

  return (
    <TournamentView tournament={tournament}>
      {tournament.rounds ? null : (
        <p className="rounded-lg border border-slate-200 bg-white p-5 text-slate-600">
          Die Spielpaarungen wurden noch nicht generiert.
        </p>
      )}
    </TournamentView>
  );
}
