# Veröffentlichen auf GitHub Pages

Alle Befehle im Projektordner ausführen.

## 1. Pushen

```sh
git push origin main
git push origin v0.1.0
```

Falls der Push mit `RPC failed`, `Connection was reset` oder `the remote end hung up unexpectedly` abbricht, ist die Verbindung beim Hochladen größerer Datenmengen abgebrochen. Kleine Pushes klappen. Es helfen diese Wege, der Reihe nach:

```sh
# a) größeren Puffer für den Upload erlauben
git config http.postBuffer 524288000
git push origin main

# b) Commit für Commit hochladen (Git Bash)
for c in $(git rev-list --reverse origin/main..main); do git push origin $c:refs/heads/main; done
git push origin v0.1.0

# c) über SSH statt HTTPS (der SSH-Schlüssel muss bei GitHub hinterlegt sein)
git remote set-url origin git@github.com:PeguinDevelopment/Greek.git
git push origin main v0.1.0
```

Danach prüfen, ob ein Test-Branch übrig geblieben ist, und ihn gegebenenfalls löschen:

```sh
git ls-remote --heads origin
git push origin --delete test-conn
```

## 2. GitHub Pages einschalten (einmalig)

1. Öffne <https://github.com/PeguinDevelopment/Greek/settings/pages>.
2. Wähle unter **Build and deployment → Source** die Option **GitHub Actions**.
3. Öffne <https://github.com/PeguinDevelopment/Greek/actions>. Der Workflow **Deploy** läuft bei jedem Push auf `main`. Lief er schon vor dem Einschalten und ist fehlgeschlagen, starte ihn über **Run workflow** neu.

Die App ist danach unter <https://peguindevelopment.github.io/Greek/> erreichbar. Auf dem Handy kannst du sie über „Zum Startbildschirm hinzufügen“ installieren.

**Weiße Seite?** Dann steht die Source noch auf „Deploy from a branch“. GitHub zeigt in diesem Fall die Quelldateien statt der gebauten App: Im Seitenquelltext steht `src="./src/main.ts"`, und unter Actions erscheint ein Lauf „pages build and deployment“. Stell die Source auf **GitHub Actions** um und starte den Workflow **Deploy** neu.

**Hinweis:** Bei einem kostenlosen GitHub-Konto funktioniert Pages nur für öffentliche Repositories. Ist das Repository privat, brauchst du GitHub Pro oder musst es öffentlich machen.

## 3. Release anlegen

1. Öffne <https://github.com/PeguinDevelopment/Greek/releases/new>.
2. Fülle das Formular aus:
   - **Tag:** `v1.0.0` (existiert nach dem Push schon)
   - **Titel:** `LearnGreek 1.0.0 – jetzt mit echten Stimmen`
   - **Beschreibung:** den Abschnitt „LearnGreek 1.0.0“ aus [CHANGELOG.md](CHANGELOG.md) einfügen (ohne die Überschrift)
3. Klicke auf **Publish release**.

Mit der GitHub-CLI (`gh`) geht das auch per Befehl. Einmalig installieren und mit dem Konto **PeguinDevelopment** anmelden:

```powershell
winget install --id GitHub.cli
gh auth login
```

Dann das Release anlegen (PowerShell, im Projektordner). Der Befehl nimmt nur den Abschnitt der neuesten Version aus der CHANGELOG.md, also alles zwischen der ersten und der zweiten `## `-Überschrift:

```powershell
$log = Get-Content CHANGELOG.md -Encoding utf8
$heads = @(0..($log.Count - 1) | Where-Object { $log[$_] -like '## *' })
$log[($heads[0] + 1)..($heads[1] - 1)] -join "`n" | Set-Content release-notes.md -Encoding utf8
gh release create v1.0.0 --repo PeguinDevelopment/Greek --title "LearnGreek 1.0.0 – jetzt mit echten Stimmen" --notes-file release-notes.md --latest
Remove-Item release-notes.md
```
