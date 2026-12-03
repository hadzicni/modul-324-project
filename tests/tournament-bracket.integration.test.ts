import { createElement } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import TournamentBracket from "../app/ui/tournament-bracket";
import { createTournament } from "../lib/tournament";
import { loadTournaments, saveTournaments } from "../lib/tournament-storage";

beforeEach(() => {
  const values = new Map<string, string>();
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => {
        values.set(key, value);
      },
    },
  });
});
afterEach(cleanup);

function storeTournament(participants: string[]) {
  const tournament = {
    ...createTournament("Sommer-Cup"),
    participants,
  };
  saveTournaments(window.localStorage, [tournament]);
  return tournament;
}

describe("tournament bracket integration", () => {
  it("prevents generating pairings with fewer than two participants", () => {
    const tournament = storeTournament(["Anna"]);

    render(createElement(TournamentBracket, { tournamentId: tournament.id }));

    expect(
      screen.getByRole("button", { name: "Paarungen generieren" }),
    ).toHaveProperty("disabled", true);
    expect(
      screen.getByText(
        "Für die Paarungen werden mindestens zwei Teilnehmer benötigt.",
      ),
    ).toBeTruthy();
  });

  it("generates, displays, and persists the knockout bracket", () => {
    const tournament = storeTournament(["Anna", "Ben", "Chris", "Dana"]);
    const { unmount } = render(
      createElement(TournamentBracket, { tournamentId: tournament.id }),
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Paarungen generieren" }),
    );

    expect(screen.getByRole("region", { name: "Halbfinale" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Finale" })).toBeTruthy();
    expect(screen.getByText("Anna")).toBeTruthy();
    expect(screen.getByText("Dana")).toBeTruthy();
    expect(loadTournaments(window.localStorage)[0].rounds).toHaveLength(2);

    unmount();
    render(createElement(TournamentBracket, { tournamentId: tournament.id }));

    expect(
      screen.getByRole("region", {
        name: "Turnierbaum von Sommer-Cup",
      }),
    ).toBeTruthy();
    expect(screen.getAllByRole("article")).toHaveLength(3);
  });
});
