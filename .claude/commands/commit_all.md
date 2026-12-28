---
description: Alle Änderungen in viele kleine, changelog-taugliche Commits nach Funktion aufteilen
---

Bitte committe alle Änderungen in diesem Projekt und halte dich dabei strikt an die Commit-Richtlinien (`.claude/rules/commits.md`).

Mache mehrere kleine Commits nach Funktion. Berücksichtige dabei, wer etwas geändert hat und wann etwas geändert wurde. Die kleinen Commits sollen am Ende changelog-tauglich für einen Release des Features sein.

## Vorgehen

1. **Überblick verschaffen**
   - `git status` und `git diff` (inkl. `git diff --staged`) ansehen.
   - Bei Submodulen: `git submodule status` und in jedem geänderten Submodul ebenfalls `git status` / `git diff`.
   - Um zu sehen, wer wann etwas geändert hat, bei Bedarf `git log` und `git blame` auf den betroffenen Dateien verwenden.

2. **Änderungen gruppieren**
   - Fasse zusammen, was fachlich zusammengehört (eine Funktion, ein Bugfix, ein Refactoring, eine Doku-Änderung).
   - Ein Commit = eine logische Änderung. Lieber mehr kleine Commits als einen großen.
   - Gemischte Änderungen in einer Datei hunk-weise trennen (`git add -p`), wenn sie zu verschiedenen Funktionen gehören.
   - Reine Formatierungs- oder Umbenennungs-Änderungen getrennt von inhaltlichen Änderungen committen.

3. **Plan zeigen, bevor committet wird**
   - Liste alle geplanten Commits mit Message und betroffenen Dateien auf.
   - Warte auf meine Bestätigung, bevor du committest.

4. **Committen**
   - Reihenfolge so wählen, dass jeder Commit für sich sinnvoll ist (z. B. Grundlage vor Nutzung).
   - Zuerst Submodule, danach das Hauptmodul (mit aktualisierter Submodul-Referenz).
   - Commit-Messages exakt im Format der Richtlinien (`Added:`, `Fixed:`, `Changed:`, `Deleted:`, `Docs:`).
   - Messages so formulieren, dass sie direkt in ein Changelog übernommen werden können: aus Sicht der Funktion, nicht „misc fixes“ oder „WIP“.

5. **Abschluss**
   - Zeige am Ende `git log --oneline` der neuen Commits.
   - Erstelle zusätzlich einen Changelog-Entwurf für den Release, gruppiert nach Type.
   - Nicht pushen, außer ich verlange es. Falls gepusht wird: zuerst Submodule, dann Hauptmodul.

   nutze niemals die zeile coauthored by claude ... in deinen commits

$ARGUMENTS
