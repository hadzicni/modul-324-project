# AWS-Infrastruktur

Terraform richtet in `us-east-1` ein öffentliches Subnetz mit einer Ubuntu-24.04-EC2-Instanz ein. Die Konfiguration setzt ein AWS Academy Learner Lab mit dem Schlüsselpaar `vockey` und dem Instanzprofil `LabInstanceProfile` voraus. Der Workflow speichert den Terraform-State in einem privaten, versionierten S3-Bucket im selben AWS-Konto.

Die AWS-Ressourcen in `main.tf` basieren auf der [öffentlichen Modul-324-Musterlösung](https://github.com/herrhodel/modul-324-muster/blob/ebdf34b4693e0e6b555266516b521ec281d3855b/terraform/main.tf). Sie entspricht der Terraform-Vorlage des Nginx-Übungsprojekts. Für dieses Projekt verwenden wir eigene Ressourcen-Tags und einen eigenen S3-State. So bleibt die Infrastruktur des Übungsprojekts getrennt. SSH ist auf Wunsch für eine festgelegte Adresse offen. Das Release-Image liegt bereits in der GitHub Container Registry, daher ist hier kein ECR-Repository nötig.

## GitHub vorbereiten

Unter **Settings → Secrets and variables → Actions** das Repository-Secret `AWS_CREDENTIALS` verwenden. Alternativ kann das Secret im GitHub-Environment `aws` liegen. Als Wert dient das vollständige temporäre AWS-CLI-Profil aus dem Learner Lab:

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
