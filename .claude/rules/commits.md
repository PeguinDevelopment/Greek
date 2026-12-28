# Commit-Richtlinien

Diese Regeln gelten für jeden Commit in diesem Projekt.

## Format

```
Type: kurze Beschreibung
```

- Type beginnt mit Großbuchstaben, danach ein Doppelpunkt.
- Beschreibung auf Englisch, kurz und präzise (max. ~72 Zeichen pro Zeile).

## Erlaubte Types

| Type      | Verwendung                  |
|-----------|-----------------------------|
| `Added`   | neue Features               |
| `Fixed`   | Bugfixes                    |
| `Changed` | Code-Umstrukturierung       |
| `Deleted` | Code-Löschung               |
| `Docs`    | Dokumentation               |

Keine anderen Types verwenden (also kein `feat`, `fix`, `chore`, `refactor` usw.).

## Mehrere Punkte und mehrere Types

- Mehrere Punkte unter einem Type werden mit Bindestrichen untereinander aufgelistet.
- Kommen mehrere Types in einem Commit vor, stehen sie untereinander.

## Beispiele

Einzeiler:

```
Added: JWT token validation
```

Mehrere Punkte:

```
Changed:
- config to displayName-based KMP config lookup
- vehicleID to vehicleDisplayName
```

Mehrere Types:

```
Added: JWT token validation
Changed:
- config to displayName-based KMP config lookup
- vehicleID to vehicleDisplayName
```

## Reihenfolge bei Submodulen

In Repositories mit Submodulen:

1. Zuerst die Änderungen in den Submodulen committen und pushen.
2. Danach im Hauptmodul committen (inkl. aktualisierter Submodul-Referenz) und pushen.

Niemals das Hauptmodul pushen, solange es auf einen Submodul-Commit zeigt, der noch nicht gepusht ist.

## Allgemein

- Nur committen oder pushen, wenn der Nutzer das ausdrücklich verlangt (z. B. über `/commit_all` oder `/commit_small`).
- Autor und Datum nie manuell setzen oder fälschen. Git übernimmt sie aus der Konfiguration.
- Keine Secrets, `.env`-Dateien oder Build-Artefakte committen.
