# Tournament Maker

## Projektbeschreibung

Tournament Maker ist eine Web-Applikation zur Erstellung und Verwaltung eigener Turniere.

Benutzer können Turniere erstellen, Teilnehmer hinzufügen und automatisch Spielpaarungen generieren. Die Ergebnisse können nach jedem Match eingetragen werden, sodass die Gewinner in die nächste Runde aufsteigen.

Das Ziel ist eine einfache und übersichtliche Plattform, auf der Turniere für verschiedene Games und Sportarten organisiert werden können.

## Geplante Funktionen

- Turniere erstellen und verwalten
- Teilnehmer hinzufügen und entfernen
- Turnierbaum automatisch generieren
- Match-Ergebnisse eintragen
- Gewinner und Turniersieger anzeigen

## Erweiterungsmöglichkeiten

- Benutzeraccounts
- Unterschiedliche Turniermodi
- Ranglisten und Statistiken
- Turniere über Links teilen
- Live-Ergebnisse anzeigen

## AWS-Deployment

Der Workflow **Release Please** veröffentlicht das Docker-Image in GHCR und deployt danach
denselben Versions-Tag mit Kamal auf EC2. Die öffentliche Adresse steht nach einem
erfolgreichen Lauf in der GitHub-Actions-Zusammenfassung. Die zuletzt von Terraform
ausgegebene Adresse lautet <http://100.26.161.209/>. Bei einem Stopp oder Austausch
der EC2-Instanz kann sich die öffentliche IP ändern.

Die [Kamal-Anleitung](kamal/README.md) beschreibt die Einrichtung und einen manuellen Test.

## Lokale Entwicklung

### Voraussetzungen

- [Node.js](https://nodejs.org/) 20.9 oder neuer
- [pnpm](https://pnpm.io/) 12 (die genaue Version ist in `package.json` festgelegt)

### Installation

```bash
pnpm install
```

### Befehle

| Befehl              | Beschreibung                                                 |
| ------------------- | ------------------------------------------------------------ |
| `pnpm dev`          | Startet den Entwicklungsserver auf <http://localhost:3000>   |
| `pnpm build`        | Erstellt den Production-Build                                |
| `pnpm start`        | Startet den Production-Build (vorher `pnpm build` ausführen) |
| `pnpm lint`         | Prüft den Code mit ESLint                                    |
| `pnpm test`         | Führt alle Unit-Tests mit Vitest aus                         |
| `pnpm e2e`          | Führt die End-to-End-Tests mit Playwright aus                |
| `pnpm format`       | Formatiert den Code mit Prettier                             |
| `pnpm format:check` | Prüft, ob der Code korrekt formatiert ist                    |

### Teststruktur

- `lib/` enthält wiederverwendbare Anwendungslogik.
- `tests/` enthält die Unit-Tests, zum Beispiel `tournament.test.ts`.
- `tests/integration.test.ts` prüft das Zusammenspiel des Turnierformulars mit der Anzeige.

Der Workflow `Unit Tests` führt `pnpm test` bei Pull Requests und bei Pushes auf
`main` aus. Die Ergebnisse stehen in der Job-Zusammenfassung in GitHub Actions.

### End-to-End-Tests

`e2e/` enthält die Playwright-Tests. Sie erstellen den Production-Build und
starten ihn auf <http://127.0.0.1:3100>. Vor dem ersten Lauf einmalig den
Browser installieren:

```bash
pnpm exec playwright install chromium
pnpm e2e
```

Den HTML-Report öffnet `pnpm exec playwright show-report`. Der Workflow
`E2E Tests` läuft bei Pull Requests und bei Pushes auf `main`. Den Report findet
man im Workflow-Lauf unter **Artifacts** als `playwright-report`.

## Mit Docker starten

Mit laufendem Docker im Hauptverzeichnis des Repositorys ausführen:

```bash
docker compose up --build
```

Docker Compose baut das Image aus dem `Dockerfile` und startet die Anwendung. Sie ist unter <http://localhost:3000> erreichbar.

Gestoppt wird sie in einem zweiten Terminal im gleichen Ordner. Dabei wird auch der Container entfernt:

```bash
docker compose down
```

Ohne Docker Compose geht es mit diesen Befehlen. Mit `Ctrl+C` lässt sich der Container stoppen.

```bash
docker build -t tournament-maker .
docker run --rm -p 127.0.0.1:3000:3000 tournament-maker
```

# BBZBL Modul 324: Web-Applikation Template

Dieses Template dient als Vorlage zum Starten eures Projekts.

Ziel ist es ein Repository zu erstellen, welches, [wie das Muster](https://github.com/herrhodel/modul-324-muster) eine
Web-Applikation enthält, welche automatisch getestet, gebaut, released und deployed wird.

> [!NOTE]
> Die Web-Applikation muss in einem Ordner `/app` erstellt werden. Ansonsten müssen Folgescripts angepasst werden.

Je nach Thema, können vom Muster die Grundlagen kopiert und abgeändert werden.
Natürlich soll dieses Repo nicht nur ein Nginx sondern eine eigene Applikation beinhalten.

**Wieso nicht direkt das Muster als Grundlage?**

Dies war tatsächlich mal so. Die Erfahrung hat gezeigt, dass die Komplexität
das Verständnis erschwert. Die Idee ist, dass die einzelnen Schritte bewusster
umgesetzt werden und man nicht am Anfang vor lauter Bäume den Wald nicht mehr sieht.

In der ersten Woche wird bewusst das Muster bei allen zum Laufen gebracht. Dies
soll ermöglichen, dass ein Gesamtüberblick von Anfang an existiert.

> [!NOTE]
> Vorgegebene Ordnerstruktur
> Die Ordnerstruktur soll analog zum Muster aufgesetzt werden.
>
> Der Ordner `docs` wird von Anfang an benötigt und ist direkt im starter
> vorgegeben.
