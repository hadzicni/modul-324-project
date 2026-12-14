# Deployment auf AWS mit Kamal

`Gemfile`, `Gemfile.lock` und der Aufbau von `config/deploy.yml` stammen aus dem
[Nginx-Übungsprojekt](https://github.com/brxic/m324-ngnix/tree/f0c67e1/kamal). Kamal
verwendet hier das fertige GHCR-Image und leitet HTTP auf Port 3000 im Container weiter.

## GitHub einrichten

Unter **Settings → Secrets and variables → Actions → Secrets** die folgenden
**Repository secrets** verwenden.

| Name                  | Wert                                                                                                                                                                                                                                                                                  |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AWS_CREDENTIALS`     | Der vollständige `[default]`-Block aus **AWS Academy Learner Lab → AWS Details → AWS CLI → Show**, mit Access Key, Secret Key und Session Token. Bei Ablauf den vorhandenen Eintrag aktualisieren.                                                                                    |
| `AWS_SSH_PRIVATE_KEY` | Der vollständige Inhalt der **PEM-Datei** zum EC2-Schlüsselpaar `vockey`. Öffne im Learner Lab **AWS Details** und klicke bei **SSH key** auf **Download PEM**. Kopiere den Inhalt inklusive BEGIN- und END-Zeile. Verwende das Lab, in dem die Instanz mit Terraform angelegt wurde. |

Unter **Settings → Secrets and variables → Actions → Variables → New repository variable**
`AWS_SSH_HOST_FINGERPRINT` hinzufügen. Öffne in der AWS-Konsole in **us-east-1**
**EC2 → Instances → modul-324-project → Actions → Monitor and troubleshoot → Get system log**.
Suche im Startprotokoll nach **SSH HOST KEY FINGERPRINTS** und kopiere aus der Zeile
mit **ED25519** nur den Wert, der mit `SHA256:` beginnt. Dieser öffentliche
Fingerabdruck identifiziert den Server. Nach einem Austausch der Instanz muss er aktualisiert werden.

GitHub stellt den GHCR-Token mit Leserechten bei jedem Lauf automatisch bereit.
Der Workflow erlaubt SSH vorübergehend für die öffentliche IP des Runners und
entfernt seine Regel am Ende des Jobs.

## Deployment testen

Auf GitHub unter **Actions → Deploy to Amazon AWS → Run workflow** den Branch
`main` und einen bereits veröffentlichten GHCR-Tag ohne `v` auswählen. Der Job
prüft die HTTP-Antwort und zeigt die deployte Version und URL in der Zusammenfassung.
Beim nächsten Release startet derselbe Job automatisch nach dem Image-Push.
Das Learner Lab muss beim Deployment aktiv sein und `AWS_CREDENTIALS` muss
die Zugangsdaten der laufenden Sitzung enthalten.
