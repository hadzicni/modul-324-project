import { createElement } from "react";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import TournamentBracket from "../app/ui/tournament-bracket";
import { createTournament, generatePairings } from "../lib/tournament";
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
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function renderBracket() {
  const participants = ["Anna", "Ben", "Chris", "Dana"];
  const tournament = {
    ...createTournament("Sommer-Cup"),
    participants,
    rounds: generatePairings(participants),
  };
  saveTournaments(window.localStorage, [tournament]);
  return {
    tournament,
    ...render(
      createElement(TournamentBracket, { tournamentId: tournament.id }),
    ),
  };
}

function getMatch(name: string) {
  return within(screen.getByRole("article", { name }));
}

function enterResult(matchName: string, score1: string, score2: string) {
  const match = getMatch(matchName);
  const [input1, input2] = match.getAllByRole("spinbutton");
  fireEvent.change(input1, { target: { value: score1 } });
  fireEvent.change(input2, { target: { value: score2 } });
  fireEvent.click(match.getByRole("button", { name: "Ergebnis speichern" }));
}

describe("match results integration", () => {
  it("plays a tournament from the first match to the final", () => {
    const { tournament, unmount } = renderBracket();
    expect(screen.getByText(/Runde 1 von 2/)).toBeTruthy();
    expect(getMatch("Finale, Spiel 1").queryByRole("spinbutton")).toBeNull();

    enterResult("Halbfinale, Spiel 1", "3", "1");
    enterResult("Halbfinale, Spiel 2", "0", "2");

    expect(screen.getByText(/Runde 2 von 2/)).toBeTruthy();
    expect(getMatch("Finale, Spiel 1").getByText("Anna")).toBeTruthy();
    expect(getMatch("Finale, Spiel 1").getByText("Dana")).toBeTruthy();

    enterResult("Finale, Spiel 1", "10", "9");
    expect(screen.getByText(/Abgeschlossen/)).toBeTruthy();

    unmount();
    render(createElement(TournamentBracket, { tournamentId: tournament.id }));

    const final = getMatch("Finale, Spiel 1");
    expect(final.getByText("10")).toBeTruthy();
    expect(final.getByText("9")).toBeTruthy();
    expect(final.getByText("(Gewinner)").parentElement?.textContent).toContain(
      "Anna",
    );
  });

  it("shows an error for a draw and does not save it", () => {
    renderBracket();

    enterResult("Halbfinale, Spiel 1", "2", "2");

    expect(screen.getByRole("alert").textContent).toBe(
      "Unentschieden ist nicht möglich.",
    );
    const { rounds } = loadTournaments(window.localStorage)[0];
    expect(rounds?.[0].matches[0].score1).toBeUndefined();
  });

  it("does not save an incomplete or negative result", () => {
    renderBracket();

    enterResult("Halbfinale, Spiel 1", "2", "");
    enterResult("Halbfinale, Spiel 1", "2", "-1");

    const { rounds } = loadTournaments(window.localStorage)[0];
    expect(rounds?.[0].matches[0].score1).toBeUndefined();
  });

  it("corrects a result until the next match is played", () => {
    renderBracket();
    enterResult("Halbfinale, Spiel 1", "3", "1");

    fireEvent.click(
      getMatch("Halbfinale, Spiel 1").getByRole("button", {
        name: "Ergebnis ändern",
      }),
    );
    enterResult("Halbfinale, Spiel 1", "1", "3");
    expect(getMatch("Finale, Spiel 1").getByText("Ben")).toBeTruthy();

    enterResult("Halbfinale, Spiel 2", "3", "1");
    enterResult("Finale, Spiel 1", "3", "1");

    expect(getMatch("Halbfinale, Spiel 1").queryByRole("button")).toBeNull();
  });

  it("asks before new pairings discard the results", () => {
    renderBracket();
    enterResult("Halbfinale, Spiel 1", "3", "1");
    vi.spyOn(window, "confirm")
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(true);
    const button = screen.getByRole("button", {
      name: "Paarungen neu generieren",
    });

    fireEvent.click(button);
    expect(getMatch("Finale, Spiel 1").getByText("Anna")).toBeTruthy();

    fireEvent.click(button);
    expect(getMatch("Finale, Spiel 1").queryByText("Anna")).toBeNull();
  });
});
