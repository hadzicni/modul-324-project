import { describe, expect, it } from "vitest";
import {
  createTournament,
  generatePairings,
  type Tournament,
} from "../lib/tournament";
import {
  loadTournaments,
  parseTournaments,
  saveTournaments,
  STORAGE_KEY,
} from "../lib/tournament-storage";

function createMemoryStorage() {
  const values = new Map<string, string>();
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
  };
}

describe("saveTournaments and loadTournaments", () => {
  it("loads the saved tournaments with their participants", () => {
    const storage = createMemoryStorage();
    const tournament = {
      ...createTournament("Sommer-Cup"),
      participants: ["Anna", "Ben"],
    };

    saveTournaments(storage, [tournament]);

    expect(loadTournaments(storage)).toEqual([tournament]);
  });

  it("keeps additional fields such as results", () => {
    const storage = createMemoryStorage();
    const tournament = {
      ...createTournament("Sommer-Cup"),
      results: [{ winner: "Anna" }],
    } as Tournament;

    saveTournaments(storage, [tournament]);

    expect(loadTournaments(storage)).toEqual([tournament]);
  });

  it("persists generated rounds", () => {
    const storage = createMemoryStorage();
    const tournament = {
      ...createTournament("Sommer-Cup"),
      participants: ["Anna", "Ben"],
      rounds: generatePairings(["Anna", "Ben"]),
    };

    saveTournaments(storage, [tournament]);

    expect(loadTournaments(storage)).toEqual([tournament]);
  });

  it("returns an empty list when nothing is saved", () => {
    expect(loadTournaments(createMemoryStorage())).toEqual([]);
  });
});

describe("parseTournaments", () => {
  it("returns an empty list for invalid data", () => {
    expect(parseTournaments("{not json")).toEqual([]);
    expect(parseTournaments('{"name":"Sommer-Cup"}')).toEqual([]);
  });

  it("ignores entries that are not tournaments", () => {
    const tournament = createTournament("Sommer-Cup");
    const raw = JSON.stringify([tournament, { name: "Ohne Id" }, null]);

    expect(parseTournaments(raw)).toEqual([tournament]);
  });

  it("ignores entries with malformed generated rounds", () => {
    const raw = JSON.stringify([
      {
        id: "turnier-1",
        name: "Sommer-Cup",
        participants: ["Anna", "Ben"],
        rounds: [{ name: "Finale", matches: [{ participant1: "Anna" }] }],
      },
    ]);

    expect(parseTournaments(raw)).toEqual([]);
  });
});

describe("STORAGE_KEY", () => {
  it("stores the tournaments under the same key", () => {
    const storage = createMemoryStorage();

    saveTournaments(storage, [createTournament("Sommer-Cup")]);

    expect(storage.getItem(STORAGE_KEY)).not.toBeNull();
  });
});
