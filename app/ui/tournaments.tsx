"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  createTournament,
  updateTournamentParticipants,
} from "@/lib/tournament";
import { useStoredTournaments } from "@/app/ui/use-stored-tournaments";

export default function Tournaments() {
  const { tournaments, setTournaments, isLoaded } = useStoredTournaments();
  const [name, setName] = useState("");
  const nameInput = useRef<HTMLInputElement>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTournaments([createTournament(name), ...tournaments]);
    setName("");
  }

  function handleAddParticipant(
    event: FormEvent<HTMLFormElement>,
    tournamentId: string,
  ) {
    event.preventDefault();
    const form = event.currentTarget;
    const participantName = new FormData(form).get("participantName");
    if (typeof participantName !== "string" || !participantName.trim()) {
      return;
    }

    setTournaments(
      tournaments.map((tournament) =>
        tournament.id === tournamentId
          ? updateTournamentParticipants(tournament, [
              ...tournament.participants,
              participantName.trim(),
            ])
          : tournament,
      ),
    );
    form.reset();
  }

  function handleRemoveParticipant(
    tournamentId: string,
    participantIndex: number,
    participantName: string,
  ) {
    if (
      !window.confirm(`Soll "${participantName}" wirklich entfernt werden?`)
    ) {
      return;
    }

    setTournaments(
      tournaments.map((tournament) =>
        tournament.id === tournamentId
          ? updateTournamentParticipants(
              tournament,
              tournament.participants.filter(
                (_, index) => index !== participantIndex,
              ),
            )
          : tournament,
      ),
    );
  }

  function handleDeleteTournament(
    tournamentId: string,
    tournamentName: string,
  ) {
    if (
      !window.confirm(
        `Soll das Turnier "${tournamentName}" wirklich gelöscht werden?`,
      )
    ) {
      return;
    }

    setTournaments(
      tournaments.filter((tournament) => tournament.id !== tournamentId),
    );
  }

  return (
    <>
      <section className="bg-neutral-50 px-4 py-16 dark:bg-neutral-900">
        <div className="mx-auto flex max-w-3xl flex-col gap-10">
          <div className="flex flex-col gap-3 text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-gray-50">
              Turniere erstellen und verwalten
            </h1>
            <p className="text-gray-700 dark:text-gray-300">
              Teilnehmer eintragen, Spielpaarungen generieren, Sieger ermitteln.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-2">
            <label
              htmlFor="tournament-name"
              className="text-sm text-gray-500 dark:text-gray-400"
            >
              Turniername
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="tournament-name"
                ref={nameInput}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="z. B. Sommer-Cup 2026"
                className="flex-1 rounded-md border border-gray-300 bg-gray-100 px-4 py-3 text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-50"
              />
              <button
                type="submit"
                className="rounded-md bg-gray-700 px-12 py-3 font-bold text-white hover:bg-gray-900 dark:bg-gray-200 dark:text-gray-900 dark:hover:bg-white"
              >
                Erstellen
              </button>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Nach dem Erstellen werden die Teilnehmer hinzugefügt.
            </p>
          </form>
        </div>
      </section>

      <section className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-12">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">
          Meine Turniere
        </h2>
        {!isLoaded ? null : tournaments.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 px-4 py-8 dark:border-gray-600 dark:bg-gray-900">
            <p className="text-gray-700 dark:text-gray-300">
              Noch keine Turniere vorhanden.
            </p>
            <button
              type="button"
              onClick={() => nameInput.current?.focus()}
              className="rounded-md bg-gray-700 px-6 py-2 font-bold text-white hover:bg-gray-900 dark:bg-gray-200 dark:text-gray-900 dark:hover:bg-white"
            >
              Turnier erstellen
            </button>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {tournaments.map((tournament) => (
              <li
                key={tournament.id}
                className="rounded-lg border border-gray-300 bg-white px-8 py-4 dark:border-gray-600 dark:bg-gray-900"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-gray-900 dark:text-gray-50">
                      {tournament.name}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {tournament.participants.length} Teilnehmer
                    </p>
                  </div>
                  <Link
                    href={`/turnier/${tournament.id}`}
                    className="rounded-md border border-gray-300 px-3 py-1 text-sm text-gray-700 hover:border-blue-700 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-500 dark:border-gray-600 dark:text-gray-300 dark:hover:border-blue-400 dark:hover:text-blue-400"
                  >
                    Öffnen
                  </Link>
                  <button
                    type="button"
                    aria-label={`Turnier ${tournament.name} löschen`}
                    onClick={() =>
                      handleDeleteTournament(tournament.id, tournament.name)
                    }
                    className="rounded-md border border-gray-300 px-3 py-1 text-sm text-gray-700 hover:border-red-700 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-500 dark:border-gray-600 dark:text-gray-300 dark:hover:border-red-400 dark:hover:text-red-400"
                  >
                    Löschen
                  </button>
                </div>
                <ul
                  aria-label={`Teilnehmer von ${tournament.name}`}
                  className="mt-2 list-disc pl-5 text-gray-700 dark:text-gray-300"
                >
                  {tournament.participants.map((participant, index) => (
                    <li key={`${participant}-${index}`} className="py-1">
                      <div className="flex items-center justify-between gap-3">
                        <span>{participant}</span>
                        <button
                          type="button"
                          aria-label={`Teilnehmer ${participant} aus ${tournament.name} entfernen (${index + 1})`}
                          onClick={() =>
                            handleRemoveParticipant(
                              tournament.id,
                              index,
                              participant,
                            )
                          }
                          className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-500 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-red-400"
                        >
                          <svg
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            className="h-5 w-5"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M4 7h16M10 11v6m4-6v6M5 7l1 13h12l1-13M9 7V4h6v3"
                            />
                          </svg>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
                <form
                  onSubmit={(event) =>
                    handleAddParticipant(event, tournament.id)
                  }
                  className="mt-4 flex flex-col gap-3 sm:flex-row"
                >
                  <label
                    htmlFor={`participant-name-${tournament.id}`}
                    className="sr-only"
                  >
                    Teilnehmername für {tournament.name}
                  </label>
                  <input
                    id={`participant-name-${tournament.id}`}
                    name="participantName"
                    required
                    placeholder="Teilnehmername"
                    className="flex-1 rounded-md border border-gray-300 bg-gray-100 px-4 py-2 text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-50"
                  />
                  <button
                    type="submit"
                    className="rounded-md bg-gray-700 px-6 py-2 font-bold text-white hover:bg-gray-900 dark:bg-gray-200 dark:text-gray-900 dark:hover:bg-white"
                  >
                    Hinzufügen
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
