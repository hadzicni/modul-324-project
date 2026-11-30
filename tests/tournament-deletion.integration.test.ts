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

function createTournament(name: string) {
  fireEvent.change(screen.getByLabelText("Turniername"), {
    target: { value: name },
  });
  fireEvent.click(screen.getByRole("button", { name: "Erstellen" }));
}

describe("tournament deletion integration", () => {
  it("deletes a tournament only after the user confirms", () => {
    render(createElement(Tournaments));
    createTournament("Sommer-Cup");
    createTournament("Winter-Cup");

    const confirmDeletion = vi
      .spyOn(window, "confirm")
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(true);
    const deleteButton = screen.getByRole("button", {
      name: "Turnier Sommer-Cup löschen",
    });

    fireEvent.click(deleteButton);
    expect(screen.getByText("Sommer-Cup")).toBeTruthy();

    fireEvent.click(deleteButton);

    expect(confirmDeletion).toHaveBeenNthCalledWith(
      2,
      'Soll das Turnier "Sommer-Cup" wirklich gelöscht werden?',
    );
    expect(screen.queryByText("Sommer-Cup")).toBeNull();
    expect(screen.getByText("Winter-Cup")).toBeTruthy();
  });

  it("keeps the tournament deleted after reloading the page", () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const { unmount } = render(createElement(Tournaments));
    createTournament("Sommer-Cup");

    fireEvent.click(
      screen.getByRole("button", { name: "Turnier Sommer-Cup löschen" }),
    );
    unmount();
    render(createElement(Tournaments));

    expect(screen.queryByText("Sommer-Cup")).toBeNull();
    expect(screen.getByText("Noch keine Turniere vorhanden.")).toBeTruthy();
  });
});
