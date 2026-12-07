# AWS-Infrastruktur

Terraform richtet in `us-east-1` ein öffentliches Subnetz mit einer Ubuntu-24.04-EC2-Instanz ein. Die Konfiguration setzt ein AWS Academy Learner Lab mit dem Schlüsselpaar `vockey` und dem Instanzprofil `LabInstanceProfile` voraus. Der Workflow speichert den Terraform-State in einem privaten, versionierten S3-Bucket im selben AWS-Konto.

## GitHub vorbereiten

Unter **Settings → Environments** die Umgebung `aws` anlegen oder öffnen. Dort ein Environment Secret namens `AWS_CREDENTIALS` mit dem Inhalt des temporären AWS-CLI-Profils aus dem Learner Lab hinterlegen:

```ini
[default]
aws_access_key_id = ...
aws_secret_access_key = ...
aws_session_token = ...
```

Wenn die Lab-Zugangsdaten abgelaufen sind, das Secret vor dem nächsten Lauf aktualisieren. Für direkten SSH-Zugriff kann die Environment-Variable `AWS_SSH_CIDR` auf die erlaubte IPv4-Adresse mit `/32` gesetzt werden. Ohne diese Variable bleibt Port 22 geschlossen.

## Infrastruktur bereitstellen

1. In **Actions → Setup Infrastructure on Amazon AWS** den Workflow auf `main` manuell starten.
2. Prüfen, ob der Terraform-Job erfolgreich war. Die öffentliche EC2-IP steht in der Zusammenfassung.
3. In der AWS-Konsole in `us-east-1` prüfen, ob die Instanz `modul-324-project` läuft.

Das Anwendungs-Deployment folgt in Issue #46 und verwendet das Release-Image aus der GitHub Container Registry.
