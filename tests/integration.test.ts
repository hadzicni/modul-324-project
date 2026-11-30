import { createElement } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import Tournaments from "../app/ui/tournaments";

// Tournaments are saved in localStorage, so every test starts with an empty storage.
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

describe("tournament creation integration", () => {
  it("creates a tournament from the form and displays it in the list", () => {
    render(createElement(Tournaments));

    const nameInput = screen.getByLabelText<HTMLInputElement>("Turniername");
    fireEvent.change(nameInput, { target: { value: "  Sommer-Cup  " } });
    fireEvent.click(screen.getByRole("button", { name: "Erstellen" }));

    expect(screen.queryByText("Noch keine Turniere vorhanden.")).toBeNull();
    expect(screen.getByText("Sommer-Cup")).toBeTruthy();
    expect(screen.getByText("0 Teilnehmer")).toBeTruthy();
    expect(nameInput.value).toBe("");
  });

  it("focuses the name input when the empty-state button is clicked", () => {
    render(createElement(Tournaments));

    const nameInput = screen.getByLabelText<HTMLInputElement>("Turniername");
    fireEvent.click(screen.getByRole("button", { name: "Turnier erstellen" }));

    expect(document.activeElement).toBe(nameInput);
  });

  it("adds a participant to a tournament and displays the trimmed name", () => {
    render(createElement(Tournaments));

    const tournamentNameInput =
      screen.getByLabelText<HTMLInputElement>("Turniername");
    fireEvent.change(tournamentNameInput, {
      target: { value: "Sommer-Cup" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Erstellen" }));

    const participantInput = screen.getByLabelText<HTMLInputElement>(
      "Teilnehmername für Sommer-Cup",
    );
    fireEvent.change(participantInput, { target: { value: "  Alex  " } });
    fireEvent.click(screen.getByRole("button", { name: "Hinzufügen" }));

    expect(
      screen.getByRole("list", { name: "Teilnehmer von Sommer-Cup" })
        .textContent,
    ).toContain("Alex");
    expect(screen.getByText("1 Teilnehmer")).toBeTruthy();
    expect(participantInput.value).toBe("");
  });
});
