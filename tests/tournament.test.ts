import { describe, expect, it } from "vitest";
import {
  createTournament,
  generatePairings,
  updateTournamentParticipants,
  validateParticipantName,
} from "../lib/tournament";

describe("createTournament", () => {
  it("trims the tournament name and starts without participants", () => {
    const tournament = createTournament("  Sommer-Cup  ");

    expect(tournament.name).toBe("Sommer-Cup");
    expect(tournament.participants).toEqual([]);
    expect(tournament.id).toBeTruthy();
  });
});

describe("createTournament with an empty name", () => {
  it("rejects a whitespace-only name", () => {
    expect(() => createTournament("   ")).toThrow(
      "Ein Turniername darf nicht leer sein.",
    );
  });
});

describe("createTournament ids", () => {
  it("creates a different id for each tournament", () => {
    const firstTournament = createTournament("Sommer-Cup");
    const secondTournament = createTournament("Sommer-Cup");

    expect(firstTournament.id).not.toBe(secondTournament.id);
  });
});

describe("generatePairings", () => {
  it("creates every round of a four-participant knockout bracket", () => {
    const rounds = generatePairings(["Anna", "Ben", "Chris", "Dana"]);

    expect(rounds).toEqual([
      {
        name: "Halbfinale",
        matches: [
          { participant1: "Anna", participant2: "Ben" },
          { participant1: "Chris", participant2: "Dana" },
        ],
      },
      {
        name: "Finale",
        matches: [{ participant1: null, participant2: null }],
      },
    ]);
  });

  it("assigns byes when the participant count is not a power of two", () => {
    const rounds = generatePairings(["Anna", "Ben", "Chris"]);

    expect(rounds).toEqual([
      {
        name: "Vorrunde",
        matches: [
          { participant1: "Anna", participant2: null },
          { participant1: "Ben", participant2: "Chris" },
        ],
      },
      {
        name: "Finale",
        matches: [{ participant1: "Anna", participant2: null }],
      },
    ]);
  });

  it("balances the first round and the byes for five participants", () => {
    const rounds = generatePairings(["Anna", "Ben", "Chris", "Dana", "Eli"]);

    expect(rounds.map((round) => round.matches.length)).toEqual([4, 2, 1]);
    expect(
      rounds[0].matches.filter((match) => match.participant2 === null),
    ).toHaveLength(3);
    expect(rounds[1].matches).toEqual([
      { participant1: "Anna", participant2: "Ben" },
      { participant1: "Chris", participant2: null },
    ]);
  });

  it("requires at least two participants", () => {
    expect(() => generatePairings(["Anna"])).toThrow(
      "Für Spielpaarungen werden mindestens zwei Teilnehmer benötigt.",
    );
  });

  it("clears generated rounds when the participant list changes", () => {
    const tournament = {
      ...createTournament("Sommer-Cup"),
      participants: ["Anna", "Ben"],
      rounds: generatePairings(["Anna", "Ben"]),
    };

    const updatedTournament = updateTournamentParticipants(tournament, [
      "Anna",
      "Ben",
      "Chris",
    ]);

    expect(updatedTournament.participants).toEqual(["Anna", "Ben", "Chris"]);
    expect(updatedTournament.rounds).toBeUndefined();
  });
});

describe("validateParticipantName", () => {
  it("rejects an empty participant name", () => {
    expect(validateParticipantName("   ", [])).toBe(
      "Bitte gib einen Teilnehmernamen ein.",
    );
  });

  it("rejects a duplicate name regardless of surrounding whitespace or case", () => {
    expect(validateParticipantName("  aLeX ", ["Alex"])).toBe(
      "Dieser Teilnehmername ist bereits vorhanden.",
    );
  });

  it("accepts a unique participant name", () => {
    expect(validateParticipantName("  Alex  ", ["Sam"])).toBeNull();
  });
});
