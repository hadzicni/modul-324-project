import { createElement } from "react";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import SharedTournament from "../app/ui/shared-tournament";
import TournamentBracket from "../app/ui/tournament-bracket";
import {
  createTournament,
  generatePairings,
  saveMatchResult,
} from "../lib/tournament";
import { saveTournaments, STORAGE_KEY } from "../lib/tournament-storage";

const writeText = vi.fn<(text: string) => Promise<void>>();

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
  writeText.mockReset().mockResolvedValue();
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
});
afterEach(() => {
  cleanup();
  window.location.hash = "";
});

function storeTournament() {
  const participants = ["Anna", "Ben", "Chris", "Dana"];
  const tournament = {
    ...createTournament("Sommer-Cup"),
    participants,
    rounds: saveMatchResult(generatePairings(participants), 0, 0, 7, 4),
  };
  saveTournaments(window.localStorage, [tournament]);
  return tournament;
}

async function copyLink(tournamentId: string) {
  render(createElement(TournamentBracket, { tournamentId }));
  fireEvent.click(screen.getByRole("button", { name: "Link kopieren" }));
  await screen.findByText("Link kopiert.");
  cleanup();
  return writeText.mock.lastCall![0];
}

function openLink(link: string) {
  window.location.hash = new URL(link).hash;
  render(createElement(SharedTournament));
}

describe("tournament sharing integration", () => {
  it("shows the bracket with the results to someone without the tournament", async () => {
    const link = await copyLink(storeTournament().id);
    window.localStorage.setItem(STORAGE_KEY, "[]");

    openLink(link);

    expect(screen.getByRole("heading", { name: "Sommer-Cup" })).toBeTruthy();
    const match = within(
      screen.getByRole("article", { name: "Halbfinale, Spiel 1" }),
    );
    expect(match.getByText("Anna")).toBeTruthy();
    expect(match.getByText("7")).toBeTruthy();
    expect(match.getByText("4")).toBeTruthy();
  });

  it("does not offer any way to edit the shared tournament", async () => {
    const link = await copyLink(storeTournament().id);
    const stored = window.localStorage.getItem(STORAGE_KEY);

    openLink(link);

    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("spinbutton")).toBeNull();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(stored);
  });

  it("puts new results into the link", async () => {
    const tournament = storeTournament();
    const oldLink = await copyLink(tournament.id);
    render(createElement(TournamentBracket, { tournamentId: tournament.id }));
    const match = within(
      screen.getByRole("article", { name: "Halbfinale, Spiel 2" }),
    );
    const [input1, input2] = match.getAllByRole("spinbutton");
    fireEvent.change(input1, { target: { value: "5" } });
    fireEvent.change(input2, { target: { value: "6" } });
    fireEvent.click(match.getByRole("button", { name: "Ergebnis speichern" }));
    cleanup();

    const newLink = await copyLink(tournament.id);

    expect(newLink).not.toBe(oldLink);
    openLink(newLink);
    const final = within(
      screen.getByRole("article", { name: "Finale, Spiel 1" }),
    );
    expect(final.getByText("Dana")).toBeTruthy();
  });

  it("selects the link when the clipboard is not available", async () => {
    const tournament = storeTournament();
    writeText.mockRejectedValue(new Error("not allowed"));
    render(createElement(TournamentBracket, { tournamentId: tournament.id }));

    fireEvent.click(screen.getByRole("button", { name: "Link kopieren" }));

    await screen.findByText("Bitte den markierten Link von Hand kopieren.");
    const input = screen.getByLabelText<HTMLInputElement>("Link zum Teilen");
    expect(input.selectionEnd).toBe(input.value.length);
  });

  it("explains that a broken link is invalid", () => {
    openLink("http://localhost/geteilt#broken");

    expect(screen.getByRole("heading", { name: "Link ungültig" })).toBeTruthy();
  });
});
