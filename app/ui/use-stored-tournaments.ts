"use client";

import { useSyncExternalStore } from "react";
import type { Tournament } from "@/lib/tournament";
import {
  parseTournaments,
  saveTournaments,
  STORAGE_KEY,
} from "@/lib/tournament-storage";

const listeners = new Set<() => void>();
const noTournaments: Tournament[] = [];
let cachedRaw: string | null = null;
let cachedTournaments: Tournament[] = noTournaments;

function subscribe(listener: () => void) {
  listeners.add(listener);
  // The storage event keeps several open tabs in sync.
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function getSnapshot() {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  // useSyncExternalStore expects the same array as long as the stored data has not changed.
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedTournaments = parseTournaments(raw);
  }
  return cachedTournaments;
}

// The server has no localStorage, so it always renders without tournaments.
function getServerSnapshot() {
  return noTournaments;
}

function subscribeNothing() {
  return () => {};
}

export function useStoredTournaments() {
  const tournaments = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  // False on the server and during hydration. Lets the page wait for the stored
  // tournaments instead of briefly showing "no tournaments".
  const isLoaded = useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );

  function setTournaments(nextTournaments: Tournament[]) {
    saveTournaments(window.localStorage, nextTournaments);
    listeners.forEach((listener) => listener());
  }

  return { tournaments, setTournaments, isLoaded };
}
