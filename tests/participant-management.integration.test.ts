import { createElement } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Tournaments from "../app/ui/tournaments";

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

describe("participant management integration", () => {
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

  it("rejects empty and duplicate participant names with helpful errors", () => {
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
    fireEvent.change(participantInput, { target: { value: "   " } });
    fireEvent.click(screen.getByRole("button", { name: "Hinzufügen" }));

    expect(screen.getByRole("alert").textContent).toBe(
      "Bitte gib einen Teilnehmernamen ein.",
    );
    expect(screen.getByText("0 Teilnehmer")).toBeTruthy();

    fireEvent.change(participantInput, { target: { value: "Alex" } });
    fireEvent.click(screen.getByRole("button", { name: "Hinzufügen" }));
    fireEvent.change(participantInput, { target: { value: " alex " } });
    fireEvent.click(screen.getByRole("button", { name: "Hinzufügen" }));

    expect(screen.getByRole("alert").textContent).toBe(
      "Dieser Teilnehmername ist bereits vorhanden.",
    );
    expect(screen.getByText("1 Teilnehmer")).toBeTruthy();
    expect(
      screen.getByRole("list", { name: "Teilnehmer von Sommer-Cup" })
        .textContent,
    ).toContain("Alex");
  });

  it("removes a participant from the tournament list", () => {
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
    fireEvent.change(participantInput, { target: { value: "Alex" } });
    fireEvent.click(screen.getByRole("button", { name: "Hinzufügen" }));

    const removeButton = screen.getByRole("button", {
      name: "Teilnehmer Alex aus Sommer-Cup entfernen (1)",
    });
    const confirmRemoval = vi
      .spyOn(window, "confirm")
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(true);

    fireEvent.click(removeButton);
    expect(screen.getByText("Alex")).toBeTruthy();
    expect(screen.getByText("1 Teilnehmer")).toBeTruthy();

    fireEvent.click(removeButton);

    expect(confirmRemoval).toHaveBeenCalledTimes(2);
    expect(screen.queryByText("Alex")).toBeNull();
    expect(screen.getByText("0 Teilnehmer")).toBeTruthy();
  });
});
