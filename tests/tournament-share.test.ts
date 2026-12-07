import { describe, expect, it } from "vitest";
import {
  createTournament,
  generatePairings,
  saveMatchResult,
} from "../lib/tournament";
import {
  decodeTournament,
  encodeTournament,
  getShareLink,
} from "../lib/tournament-share";

function createPlayedTournament() {
  const participants = ["Anna", "Ben", "Chris", "Dana", "Eli"];
  return {
    ...createTournament("Sommer-Cup"),
    participants,
    rounds: saveMatchResult(generatePairings(participants), 0, 3, 2, 10),
  };
}

function encode(data: unknown) {
  return btoa(JSON.stringify(data));
}

describe("encodeTournament and decodeTournament", () => {
  it("restores the bracket with byes, open places, and results", () => {
    const tournament = createPlayedTournament();

    expect(decodeTournament(encodeTournament(tournament))).toEqual({
      ...tournament,
      id: "",
    });
  });

  it("restores a tournament without pairings", () => {
    const tournament = {
      ...createTournament("Sommer-Cup"),
      participants: ["Anna"],
    };

    expect(decodeTournament(encodeTournament(tournament))).toEqual({
      ...tournament,
      id: "",
    });
  });

  it("supports umlauts and emojis", () => {
    const tournament = {
      ...createTournament("Grümpi 🏆"),
      participants: ["Jürg", "Žana", "李"],
    };

    const decoded = decodeTournament(encodeTournament(tournament));

    expect(decoded?.name).toBe("Grümpi 🏆");
    expect(decoded?.participants).toEqual(["Jürg", "Žana", "李"]);
  });

  it("rejects incomplete and invalid data", () => {
    const data = encodeTournament(createPlayedTournament());

    expect(decodeTournament("")).toBeNull();
    expect(decodeTournament("%%%")).toBeNull();
    expect(decodeTournament(data.slice(0, -10))).toBeNull();
    expect(decodeTournament(encode({ name: "Sommer-Cup" }))).toBeNull();
    expect(decodeTournament(encode(["Sommer-Cup", "Anna"]))).toBeNull();
    expect(decodeTournament(encode(["Sommer-Cup", [1, 2]]))).toBeNull();
  });

  it("rejects rounds that do not form a bracket", () => {
    const participants = ["Anna", "Ben"];

    expect(decodeTournament(encode(["Cup", participants, []]))).toBeNull();
    expect(
      decodeTournament(encode(["Cup", participants, [["Finale", []]]])),
    ).toBeNull();
    expect(
      decodeTournament(
        encode(["Cup", participants, [["Finale", [[0, 1, "2", "1"]]]]]),
      ),
    ).toBeNull();
  });
});

describe("getShareLink", () => {
  it("only uses characters that are safe in a link", () => {
    const link = getShareLink("https://example.com", createPlayedTournament());

    expect(link).toMatch(/^https:\/\/example\.com\/geteilt#[\w-]+$/);
  });

  it("stays short enough for a chat message with 32 participants", () => {
    const participants = Array.from(
      { length: 32 },
      (_, index) => `Teilnehmer ${index + 1}`,
    );
    const tournament = {
      ...createTournament("Sommer-Cup"),
      participants,
      rounds: generatePairings(participants),
    };

    expect(getShareLink("https://example.com", tournament).length).toBeLessThan(
      2000,
    );
  });
});
