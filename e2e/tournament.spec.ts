import { expect, test, type Page } from "@playwright/test";

async function createTournament(page: Page, name: string) {
  await page.goto("/");
  // Only shown after the stored tournaments are loaded. Before that, the form does not react yet.
  await expect(page.getByText("Noch keine Turniere vorhanden.")).toBeVisible();
  await page.getByLabel("Turniername").fill(name);
  await page.getByRole("button", { name: "Erstellen", exact: true }).click();
}

async function addParticipant(page: Page, tournament: string, name: string) {
  await page.getByLabel(`Teilnehmername für ${tournament}`).fill(name);
  await page.getByRole("button", { name: "Hinzufügen" }).click();
}

test("Turnier erstellen", async ({ page }) => {
  await createTournament(page, "Sommer-Cup");

  await expect(page.getByText("Sommer-Cup", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText("Sommer-Cup", { exact: true })).toBeVisible();
});

test("Teilnehmer hinzufügen", async ({ page }) => {
  await createTournament(page, "Sommer-Cup");
  await addParticipant(page, "Sommer-Cup", "Anna");

  const participants = page.getByRole("list", {
    name: "Teilnehmer von Sommer-Cup",
  });
  await expect(participants.getByRole("listitem")).toHaveText(["Anna"]);
});

test("Paarungen generieren", async ({ page }) => {
  await createTournament(page, "Sommer-Cup");
  await addParticipant(page, "Sommer-Cup", "Anna");
  await addParticipant(page, "Sommer-Cup", "Ben");
  await page.getByRole("link", { name: "Öffnen" }).click();
  await page.getByRole("button", { name: "Paarungen generieren" }).click();

  const matches = page
    .getByRole("region", { name: "Turnierbaum von Sommer-Cup" })
    .getByRole("article");
  await expect(matches).toHaveCount(1);
  // The order of the two names is not part of the requirement.
  await expect(matches).toContainText("Anna");
  await expect(matches).toContainText("Ben");
});

test("Turniersieger anzeigen", async ({ page }) => {
  await createTournament(page, "Sommer-Cup");
  await addParticipant(page, "Sommer-Cup", "Anna");
  await addParticipant(page, "Sommer-Cup", "Ben");
  await page.getByRole("link", { name: "Öffnen" }).click();
  await page.getByRole("button", { name: "Paarungen generieren" }).click();

  const winner = page.getByRole("region", { name: "Turniersieger" });
  await expect(winner).toContainText("Noch offen");

  await page.getByLabel("Resultat von Anna").fill("1");
  await page.getByLabel("Resultat von Ben").fill("3");
  await page.getByRole("button", { name: "Ergebnis speichern" }).click();

  await expect(winner.getByText("Ben", { exact: true })).toBeVisible();
});
