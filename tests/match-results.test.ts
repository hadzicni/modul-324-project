import { describe, expect, it } from "vitest";
import {
  canSaveMatchResult,
  generatePairings,
  getCurrentRoundIndex,
  getMatchWinner,
  getTournamentWinner,
  saveMatchResult,
} from "../lib/tournament";
import { parseTournaments } from "../lib/tournament-storage";

const fourParticipants = ["Anna", "Ben", "Chris", "Dana"];

describe("getMatchWinner", () => {
  const match = { participant1: "Anna", participant2: "Ben" };

  it("returns the participant with the higher score", () => {
    expect(getMatchWinner({ ...match, score1: 3, score2: 1 })).toBe("Anna");
    expect(getMatchWinner({ ...match, score1: 0, score2: 2 })).toBe("Ben");
  });

  it("compares the scores as numbers", () => {
    expect(getMatchWinner({ ...match, score1: 10, score2: 9 })).toBe("Anna");
  });

  it("returns null without a result", () => {
    expect(getMatchWinner(match)).toBeNull();
  });
});

describe("saveMatchResult", () => {
  it("moves the winners to their place in the next round", () => {
    let rounds = generatePairings(fourParticipants);
    rounds = saveMatchResult(rounds, 0, 1, 0, 1);

    expect(rounds[1].matches[0]).toEqual({
      participant1: null,
      participant2: "Dana",
    });

    rounds = saveMatchResult(rounds, 0, 0, 2, 1);

    expect(rounds[1].matches[0]).toEqual({
      participant1: "Anna",
      participant2: "Dana",
    });
  });

  it("does not change the given rounds", () => {
    const rounds = generatePairings(fourParticipants);

    saveMatchResult(rounds, 0, 0, 2, 1);

    expect(rounds).toEqual(generatePairings(fourParticipants));
  });

  it("replaces the winner in the next round when a result is corrected", () => {
    let rounds = generatePairings(fourParticipants);
    rounds = saveMatchResult(rounds, 0, 0, 2, 1);
    rounds = saveMatchResult(rounds, 0, 0, 1, 2);

    expect(rounds[1].matches[0].participant1).toBe("Ben");
  });

  it("plays against the participant with a bye", () => {
    const rounds = saveMatchResult(
      generatePairings(["Anna", "Ben", "Chris"]),
      0,
      1,
      0,
      1,
    );

    expect(rounds[1].matches[0]).toEqual({
      participant1: "Anna",
      participant2: "Chris",
    });
  });

  it("rejects a draw and invalid scores", () => {
    const rounds = generatePairings(fourParticipants);

    expect(() => saveMatchResult(rounds, 0, 0, 1, 1)).toThrow("Unentschieden");
    expect(() => saveMatchResult(rounds, 0, 0, -1, 1)).toThrow("ganze Zahlen");
    expect(() => saveMatchResult(rounds, 0, 0, 1.5, 1)).toThrow("ganze Zahlen");
  });

  it("rejects results for byes and open matches", () => {
    const rounds = generatePairings(["Anna", "Ben", "Chris"]);

    expect(() => saveMatchResult(rounds, 0, 0, 1, 0)).toThrow("kein Ergebnis");
    expect(() => saveMatchResult(rounds, 1, 0, 1, 0)).toThrow("kein Ergebnis");
  });

  it("locks a result as soon as the next match is played", () => {
    let rounds = generatePairings(fourParticipants);
    rounds = saveMatchResult(rounds, 0, 0, 2, 1);
    rounds = saveMatchResult(rounds, 0, 1, 2, 1);
    expect(canSaveMatchResult(rounds, 0, 0)).toBe(true);

    rounds = saveMatchResult(rounds, 1, 0, 2, 1);

    expect(canSaveMatchResult(rounds, 0, 0)).toBe(false);
    expect(canSaveMatchResult(rounds, 1, 0)).toBe(true);
  });
});

describe("getCurrentRoundIndex", () => {
  it("moves on when all matches of a round are played", () => {
    let rounds = generatePairings(fourParticipants);
    expect(getCurrentRoundIndex(rounds)).toBe(0);

    rounds = saveMatchResult(rounds, 0, 0, 2, 1);
    expect(getCurrentRoundIndex(rounds)).toBe(0);

    rounds = saveMatchResult(rounds, 0, 1, 2, 1);
    expect(getCurrentRoundIndex(rounds)).toBe(1);

    rounds = saveMatchResult(rounds, 1, 0, 2, 1);
    expect(getCurrentRoundIndex(rounds)).toBe(-1);
  });

  it("does not wait for byes", () => {
    const rounds = saveMatchResult(
      generatePairings(["Anna", "Ben", "Chris"]),
      0,
      1,
      2,
      1,
    );

    expect(getCurrentRoundIndex(rounds)).toBe(1);
  });
});

describe("getTournamentWinner", () => {
  it("returns the winner of the final once it is played", () => {
    let rounds = generatePairings(fourParticipants);
    rounds = saveMatchResult(rounds, 0, 0, 2, 1);
    rounds = saveMatchResult(rounds, 0, 1, 2, 1);
    expect(getTournamentWinner(rounds)).toBeNull();

    rounds = saveMatchResult(rounds, 1, 0, 1, 2);

    expect(getTournamentWinner(rounds)).toBe("Chris");
  });
});

describe("stored results", () => {
  it("keeps results and ignores tournaments with broken scores", () => {
    const tournament = {
      id: "1",
      name: "Sommer-Cup",
      participants: fourParticipants,
      rounds: saveMatchResult(generatePairings(fourParticipants), 0, 0, 2, 1),
    };
    const broken = {
      ...tournament,
      rounds: [
        {
          name: "Finale",
          matches: [{ participant1: "Anna", participant2: "Ben", score1: "2" }],
        },
      ],
    };

    expect(parseTournaments(JSON.stringify([tournament, broken]))).toEqual([
      tournament,
    ]);
  });
});
