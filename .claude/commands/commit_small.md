---
description: Kleine Änderung schnell als einzelnen Commit nach Richtlinie committen
---

Committe die aktuellen Änderungen und halte dich dabei strikt an die Commit-Richtlinien (`.claude/rules/commits.md`).

## Vorgehen

1. `git status` und `git diff` ansehen (bei Submodulen auch dort).
2. Wenn die Änderungen eine zusammengehörige Sache sind: **ein** Commit.
   - Kommen mehrere Types vor (z. B. `Added` und `Changed`), untereinander in dieselbe Message schreiben.
   - Mehrere Punkte unter einem Type mit Bindestrichen auflisten.
3. Wenn die Änderungen offensichtlich zu mehreren unabhängigen Funktionen gehören, sag mir das und schlage `/commit_all` vor, statt alles in einen Commit zu packen.
4. Bei Submodulen: zuerst im Submodul committen, danach im Hauptmodul.
5. Commit direkt ausführen, ohne vorher nachzufragen. Zeige danach die Message und `git log --oneline -1`.
6. Nicht pushen, außer ich verlange es. Falls gepusht wird: zuerst Submodule, dann Hauptmodul.

   nutze niemals die zeile coauthored by claude ... in deinen commits

$ARGUMENTS
