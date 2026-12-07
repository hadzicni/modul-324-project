import { createElement } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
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
    expect(
      screen.getByRole("link", { name: "Öffnen" }).getAttribute("href"),
    ).toMatch(/^\/turnier\/.+/);
    expect(nameInput.value).toBe("");
  });

  it("shows an error and does not create a tournament without a name", () => {
    render(createElement(Tournaments));

    const nameInput = screen.getByLabelText<HTMLInputElement>("Turniername");
    fireEvent.change(nameInput, { target: { value: "   " } });
    fireEvent.click(screen.getByRole("button", { name: "Erstellen" }));

    expect(screen.getByRole("alert").textContent).toBe(
      "Bitte gib einen Turniernamen ein.",
    );
    expect(screen.getByText("Noch keine Turniere vorhanden.")).toBeTruthy();
    expect(nameInput.value).toBe("   ");
  });

  it("focuses the name input when the empty-state button is clicked", () => {
    render(createElement(Tournaments));

    const nameInput = screen.getByLabelText<HTMLInputElement>("Turniername");
    fireEvent.click(screen.getByRole("button", { name: "Turnier erstellen" }));

    expect(document.activeElement).toBe(nameInput);
  });
});
