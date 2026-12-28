# Konzept: Griechisch-Lern-App (Neugriechisch)

> Version 3 · 28.12.2026 · für den persönlichen Gebrauch, Handy zuerst

**Ziel:** Griechisch lernen, wie es heute gesprochen wird, um mit der Familie des Partners (Thessaloniki / Nordgriechenland) zu sprechen.
**Was die App ausmacht:** Die häufigsten Wörter lernt man in echten Sätzen. Es gibt viel Audio, eine klare und farbige Grammatik und gezieltes Aussprachetraining. Das Wiederholen läuft unauffällig im Hintergrund mit.

---

## 1. Die App auf einen Blick

| Bereich | Was man dort macht |
|---|---|
| **1. Alphabet & Aussprache** | Der Einstieg: Buchstaben, Laute und Betonung lernen und sofort echte Wörter lesen |
| **2. Heute lernen** | Die tägliche Einheit mit neuen Sätzen. Fällige alte Wörter sind darin eingebaut |
| **3. Grammatik** | Kurze Lektionen mit Farbtabellen und Hörübungen. Sie werden freigeschaltet, sobald man sie braucht |
| **4. Laute unterscheiden** | Hörtraining für ähnliche Laute und die Betonung, gesprochen von vielen verschiedenen Stimmen |
| **5. Nachsprechen** | Gleichzeitig mit einer Aufnahme mitsprechen und die eigene Satzmelodie mit dem Original vergleichen |
| **6. Zuhören** | Empfehlungen für Podcasts und Videos anderer Anbieter, passend zum eigenen Stand. Nur verlinkt |
| **7. Mit der Familie sprechen** | Situationsdialoge zum Nachspielen und kleine Aufgaben für echte Gespräche mit dem Partner |
| **Fortschritt** | Statistik, Einstellungen, Backup als Datei (Export/Import) |

Der Schwerpunkt liegt auf den Bereichen 1–5. Bereich 6 ist eine Ergänzung, Bereich 7 kommt in einer späteren Ausbaustufe. Einen KI-Gesprächspartner gibt es vorerst nicht.

### Übersichten und Verbindungen
- **Jeder Bereich hat eine eigene Übersicht zum Herunterscrollen.** Sie ist schlicht gestaltet, ohne Thema oder Genre, mit eigenen Grafiken. Jede Lektion zeigt ihren Stand: *erledigt*, *empfohlen* oder *Voraussetzung fehlt*. So sieht man auch, was später kommt.
- **Die Bereiche bleiben getrennt, sind aber verbunden.** Eine Lektion kann Voraussetzungen aus anderen Bereichen haben. Beispiel: Die Grammatik-Lektion „Akkusativ“ setzt das Alphabet und Wortstufe 2 voraus.
- **Weicher Hinweis statt Sperre:** Fehlt eine Voraussetzung, erscheint beim Antippen ein Hinweis. Jede Voraussetzung ist ein **Link, der direkt dorthin springt**, auch in einen anderen Bereich. Dazu gibt es die Knöpfe „Trotzdem starten“ und „Kurztest: Kann ich das schon?“. Ein bestandener Kurztest markiert die Voraussetzung als erledigt.
- **Auch innerhalb von Lektionen** führen Links zu verwandten Inhalten, z. B. „Mehr dazu: Aspekt“.
- **Gestaltung:** Design-Variante 1 („Klar“): hell, ruhig, Indigo als Akzent. Es gibt keine Herzen, keine Streaks und keine Ligen. Die Demo-Bilder liegen in `screenshots/v1/`.

### Der Pinguin (Begleiter)
- **Aussehen:** ein klassischer nachtblauer Pinguin mit weißem Gesicht, rosa Bäckchen und orangem Schnabel. Der Stil ist an die Tiere aus dem Feenwald-Projekt angelehnt. Vorlage: `screenshots/pinguin/`, Version 1. Er heißt **Koukos**.
- **Wo er auftaucht:**
  - Er stellt beim ersten Start die App vor.
  - Er begrüßt auf der Startseite.
  - Er gibt manchmal einen kurzen Tipp in Lektionen.
  - Er freut sich bei richtigen Antworten mit.
- **Wo nicht:** Während man zuhört, liest oder antwortet, ist der Pinguin nicht zu sehen. Grund: Dekorative Elemente lenken genau in diesen Momenten ab und verschlechtern das Lernen („Seductive Details“, Rey 2012; Kohärenzprinzip, Mayer). Lernbegleiter in Figurenform haben insgesamt einen kleinen positiven Effekt (Schroeder et al. 2013), vor allem auf die Motivation.
- **Stimmungen:** winkt, ruhig, freut sich, mit Buch (bei Grammatik).
- **Abschaltbar** in den Einstellungen.

### Prioritäten: verstanden werden vor perfekt sein
Grundlage ist die Forschung zur Verständlichkeit (Munro & Derwing): Entscheidend ist, ob man verstanden wird, nicht, ob es fehlerfrei klingt. Jedes Thema wird nach drei Fragen eingeordnet:
1. Wie häufig ist es?
2. Stört ein Fehler das Verstehen?
3. Wie viel Lernzeit kostet es?

Daraus folgt:
- **Grundstein:** Wichtige Themen kommen früh und in einfacher Form, oft als feste Wendung ohne Regel. Die Regel kommt später und greift die bekannten Wendungen wieder auf.
- **Vertiefung:** Feinheiten, bei denen viele Lernende lange Fehler machen, kommen später. Sie sind optional und stehen am Ende der Grammatik-Übersicht.
- **Bewertet wird nur, was gerade geübt wird.** Andere Fehler bekommen einen Hinweis, aber keinen Fehlerpunkt. Beim Sprechen bewertet man sich selbst mit „verständlich?“, nicht mit „perfekt?“.

---

## 2. Forschungsgrundlage

| Befund | Quelle | Umsetzung in der App |
|---|---|---|
| Lernen in **zeitlichen Abständen** wirkt stark (Effektstärke g ≈ 0.80 beim Sprachenlernen) | Kim & Webb 2022 | Ein **Wiederholungsplaner** im Hintergrund bestimmt, wann ein Wort wiederkommt (Abschnitt 6) |
| **Sich aktiv erinnern** wirkt besser als Wiederlesen | Roediger & Karpicke 2006 | Jede Übung verlangt eine Antwort, nur Durchblättern gibt es nicht |
| **Ausdrückliche Grammatikerklärung** wirkt besser als reines Aufschnappen | Norris & Ortega 2000; Spada & Tomita 2010 | Grammatik wird klar erklärt, nicht nur „gefühlt“ |
| Grammatik sitzt besser, wenn man im Gehörten **auf die Form achten muss** | VanPatten; Shintani 2015 | „Hör-Check“: Bevor man eine Form selbst bildet, muss man sie heraushören |
| Die **häufigsten Wörter** bringen den größten Verständnisgewinn | Nation 2006; van Zeeland & Schmitt 2012 | Die Wortreihenfolge folgt der Häufigkeit in gesprochener Sprache |
| **Feste Wendungen** machen das Sprechen flüssiger | Ellis 2012 | Wörter werden in Sätzen und Wendungen gelernt, nie allein |
| **Laut aussprechen** verbessert das Behalten deutlich | MacLeod et al. 2010 | Man antwortet, indem man spricht. Tippen ist optional |
| Laute unterscheiden lernt man am besten mit **vielen verschiedenen Stimmen** | Uchihara, Karas & Thomson 2025 (79 Studien) | Bereich 4 nutzt echte Aufnahmen vieler Sprecher:innen |
| **Mitsprechen** verbessert Rhythmus und Verständlichkeit | Shao & Saito 2022 | Bereich 5 |
| **Untertitel in der Zielsprache** helfen beim Hörverstehen | Montero Perez et al. 2013 | Bereich 6 empfiehlt bevorzugt Angebote mit Untertiteln oder Transkript |
| **Farbliche Hervorhebung** hilft beim Lernen (g ≈ 0.53 fürs Behalten), besonders Anfänger:innen. Zu viele Signale schaden aber | Schneider et al. 2018; Richter et al. 2016 | Grammatikfarben werden gezielt und sparsam eingesetzt (Abschnitt 5) |
| „**Lerntypen**“ gibt es nicht. Lernen im „passenden“ Format bringt nichts | Pashler et al. 2008 | Wir optimieren nicht auf einen Lerntyp. Audio und Bild nutzen wir trotzdem stark, weil das allen hilft |

---

## 3. Wortschatz: welche Wörter und wie viele

- **Reihenfolge nach Häufigkeit**, nicht danach, wie leicht ein Wort ist. Grundlage ist eine Häufigkeitsliste aus griechischen Untertiteln (OpenSubtitles, wie SUBTLEX-GR), also Alltagssprache aus Filmen und Serien.
- **Gezählt werden Grundformen:** *θέλω, θέλεις, ήθελα* zählen als ein Wort.
- **Erstes Ziel sind 1000 Wörter.** Damit versteht man grob 80–85 % der Wörter in Alltagsgesprächen (≈ A2). Danach kann man auf **2000–3000 Wörter** erweitern, das sind etwa 95 %.
- **Familien-Paket:** Rund 50–100 Wörter und Wendungen für den Familienalltag werden vorgezogen, auch wenn sie in Untertiteln seltener sind. Dazu gehören Verwandtschaft, Essen, Feste, Glückwünsche und Small Talk mit Schwiegereltern.
- **Ein neues Wort pro Satz:** Jeder neue Satz enthält genau ein unbekanntes Wort, alle anderen kennt man schon.
- **Ähnliche Wörter nicht gleichzeitig:** Wörter wie Farben, Wochentage, links/rechts oder Mutter/Vater/Bruder werden auf verschiedene Tage verteilt, weil sie sich beim Lernen gegenseitig stören (Tinkham 1993; Nation 2000). Die Sätze eines Tages hängen dagegen nach Möglichkeit inhaltlich zusammen, das erleichtert das Lernen leicht (Tinkham 1997). Es gibt keine Themen-Einheiten, die Reihenfolge nach Häufigkeit bleibt.
- **Unregelmäßige Formen als eigene Wörter:** Die häufigen unregelmäßigen Vergangenheitsformen (*πήγα, είδα, είπα, ήρθα*) kommen über ihre Häufigkeit früh in den Wortschatz, also lange vor der Grammatik-Lektion dazu.
- **Stufen** umfassen je 100 Wörter. Jede Stufe hat einen **Test zum Überspringen**. Wer davon mindestens 90 % kann, überspringt die Stufe. Zusätzlich gibt es auf jeder Karte einen „Kenn ich schon“-Knopf.

---

## 4. Alphabet & Aussprache (Einstieg, ca. 1–2 Wochen)

Griechisch wird fast immer so ausgesprochen, wie es geschrieben ist. Wer die Regeln kennt, kann jedes Wort vorlesen.

- **Leicht für Deutschsprachige:** χ klingt wie in *ach* bzw. *ich*, viele Buchstaben kennt man aus der Mathematik, und es gibt nur 5 Vokale ohne Unterscheidung zwischen lang und kurz.
- **Falsche Freunde:** Ρ = r, Η = i, Ν = n, Υ = i, Β = w, Χ = ch. Diese Buchstaben werden besonders markiert.
- **Neue Laute:** θ (engl. *th*ink), δ (engl. *th*is), γ (stimmhaftes ch).
- **Laute aus zwei Buchstaben:** ου, αι, ει, οι, αυ/ευ, μπ, ντ, γκ, τσ, τζ.
- **Betonung** verändert die Bedeutung, z. B. *πότε* (wann?) und *ποτέ* (nie). Sie wird von Anfang an mittrainiert.
- **Sechs Schreibweisen für „i“:** *ι, η, υ, ει, οι, υι* klingen alle gleich. Das lernt man hier in der Leserichtung, und die ist leicht. Welche Schreibweise man beim Schreiben wählt, kommt später als Vertiefung in der Grammatik, weil die Endungen die Schreibung meist verraten.

**Ablauf:** Buchstaben kommen in kleinen Gruppen. Dazu liest man sofort echte Wörter, die man schon versteht (*ταξί, καφές, μπανάνα*). Danach folgen Hörübungen („Welches Wort hast du gehört?“) und Übungen in „Laute unterscheiden“. Wer schon lesen kann, macht den Test zum Überspringen.

---

## 5. Grammatik: farbig, aber gezielt

**Ablauf einer Lektion (max. 3 Minuten):**
1. **Erklärung** mit einer kleinen Farbtabelle.
2. **Hör-Check:** Man hört Sätze und muss auf die Form achten, z. B. „Eine Person oder mehrere?“
3. **Selbst sprechen:** Man bildet die Form laut.
4. Die Grammatik wird danach im Hintergrund mitwiederholt.

**Regeln für die Farben**, damit es nicht zu viel wird:
- **Ein fester Farbcode für die ganze App:** Genus maskulin, feminin und neutral bekommt je eine Farbe. Eine Farbe bedeutet überall dasselbe.
- **Pro Ansicht hebt man nur ein Merkmal farbig hervor.** In der Lektion zu den Fällen bekommen die Fälle Farben, das Genus tritt dann zurück.
- **Nur das Entscheidende einfärben**, meist die Endung, nicht das ganze Wort.
- **Die Betonung** wird mit einer kleinen Animation gezeigt, die die Betonung von Silbe zu Silbe verschiebt.
- **Farbe allein reicht nicht:** Zusätzlich gibt es Symbole bzw. Unterstreichung, damit alles auch bei Farbschwäche lesbar bleibt.

**Grobe Reihenfolge** (Lektionen werden empfohlen, sobald die nächsten Wörter sie brauchen):

| Lektion | Inhalt | Grundsteine für später |
|---|---|---|
| 1 | Artikel und Genus, *είμαι/έχω* | Genus-Farben von Anfang an |
| 2 | Präsens beider Verbgruppen, Verneinung | Verben zeigen ihre zweite Form klein und grau. *-ομαι*-Verben (*έρχομαι, θυμάμαι*) zunächst als feste Wendungen |
| 3 | Akkusativ, kurze Pronomen (*το, τον, μου*) | Pronomen stehen vor dem Verb (*τον ξέρω*). Fehler bei „ihn/sie/es“ sind häufig und verändern die Bedeutung, deshalb gibt es hier gezielte Hör-Checks |
| 4 | *να* + Konjunktiv | *θέλω να πάω* als feste Wendung |
| 5 | Futur mit *θα*, **Aspekt als Grundstein** (einmal oder andauernd, als Punkt oder Linie dargestellt) | Rückbezug auf Lektion 4: „Darum heißt es *θέλω να πάω*“ |
| 6 | Vergangenheit (Aorist), Imperativ, Pronomen hinter dem Verb (*δώσ' το*) | Die unregelmäßigen Formen kennt man schon als Wörter, hier wird nur das Muster erklärt |
| 7 | Verben auf *-ομαι* (Lektion), Genitiv, Adjektive, Vergleiche | |
| **Vertiefungen** (optional) | Aspekt in Gewohnheiten und Nebensätzen (ein typischer Dauerfehler), wandernde Betonung beim Beugen, Passiv-Vergangenheit (*-θηκα*), Rechtschreibung der i-Laute | |

Wo es geht, stützt sich die Auswahl auf echte Lernerfehler aus dem *Greek Learner Corpus* der Universität Thessaloniki. Typische Fehler dienen dort als falsche Antwortmöglichkeiten in den Hör-Checks.

---

## 6. Wiederholen im Hintergrund

Das Wiederholen ist wichtig, soll aber **nicht der Mittelpunkt** sein. Ziel: **Man lernt jeden Tag Neues, vergisst Altes nicht, und Wörter, die man sicher kann, kosten keine Zeit mehr.**

### 6.1 Mitlernen in Sätzen
Die App merkt sich, **wie gut man jedes einzelne Wort kann**, nicht nur einzelne Karten. Kommt ein bekanntes Wort in einem Satz vor, den man richtig verstanden hat, **zählt das als Wiederholung dieses Wortes**.

Vorbild ist das Wiederholungsmodell der Lernplattform Math Academy. Dort wiederholt man mit jeder schwierigen Aufgabe auch die Grundlagen, die darin stecken, und spart so eigene Wiederholungen.

Zwei Einschränkungen nach der Forschung:
- **Nebenbei gelernt bleibt schwächer hängen als gezielt gelernt.** Nebenbei-Lernen bringt in Studien nur 6–17 % der Wörter (Webb et al. 2023). Ein Wort im Satz zählt deshalb als **teilweise Wiederholung**, nicht als volle.
- **Es zählt nur, wenn das Wort ohnehin bald dran wäre.** Ein Wort, das man gerade gestern gelernt hat, profitiert nicht davon, heute wieder vorzukommen.
- Ist ein Wort im Satz unklar, **tippt man es an**. Dann wird es als „vergessen“ gewertet.

### 6.2 Neue Sätze fangen alte Wörter mit auf
Die App sucht für die neuen Wörter des Tages **gezielt Sätze aus, in denen gerade fällige alte Wörter vorkommen**. Ein neuer Satz erledigt so mehrere Wiederholungen mit. Eine eigene Wiederholungskarte gibt es nur, wenn ein Wort fällig ist und kein passender Satz es abdeckt.

### 6.3 Fundament-Wörter
Sehr häufige Wörter wie *και, το, είναι, δεν, θέλω* kommen in fast jedem Satz vor. Sobald man sie sicher kann, bekommen sie **keine eigenen Karten mehr** und werden nur noch über die Sätze gepflegt. Das trifft schnell auf mehrere hundert Wörter zu. Genau diese Grundlage „hält einen dann nicht auf“.

### 6.4 Wie viel Neues pro Tag?
Eine Bremse, die an manchen Tagen gar nichts Neues erlaubt, gibt es nicht. Stattdessen plant die App mit einem **Zeitbudget** (z. B. 20 Minuten):
- **Jeden Tag gibt es Neues.** Mindestens 3 neue Sätze sind garantiert, normalerweise 7–10.
- Die App misst laufend, **wie viel man behält**. Vergisst man in letzter Zeit mehr, kommen etwas weniger neue Wörter, läuft es gut, etwas mehr. Das passt sich automatisch an.
- Wiederholungen werden **gleichmäßig auf die Tage verteilt**, damit es keine Spitzen gibt. Anki macht das ähnlich mit seinem „Load Balancer“.

### 6.5 Was ist mit „Rückstand“ gemeint?
Gemeint ist nur der Fall, dass man **ein paar Tage nicht in die App schaut**. Dann sind in der Zwischenzeit Wörter „dran“ gewesen, die man nicht wiederholt hat. **Wer täglich lernt, hat nie Rückstand.**

Nach einer Pause:
- Die App zeigt **keine Zahl mit unerledigten Karten**.
- Man macht ganz normal die Tageseinheit im eigenen Zeitbudget, mit neuen Wörtern.
- Die App nimmt zuerst die Wörter, die man am ehesten vergisst, und verteilt den Rest unauffällig auf die nächsten Tage. Das ist fachlich unproblematisch: Der Wiederholungsplaner kommt mit verspäteten Wiederholungen gut zurecht.

### 6.6 Weitere Bausteine
- **Problemwörter:** Wörter, die man immer wieder vergisst, werden erkannt. Sie bekommen einen neuen Beispielsatz, ein Bild oder eine Eselsbrücke, statt endlos wiederzukommen.
- **Merk-Ziel** (Regler, Standard 90 %): Ein niedrigeres Ziel bedeutet weniger Wiederholungen. Daneben zeigt eine **Vorschau** die erwartete Lernzeit der nächsten 7 Tage.

---

## 7. Audio: was am echtesten klingt

| Wofür | Quelle |
|---|---|
| **Laute unterscheiden** | Echte Aufnahmen vieler Sprecher:innen (Mozilla Common Voice, Griechisch) |
| **Lernsätze** | Echte Aufnahmen, wo vorhanden. Sonst die natürlichste verfügbare KI-Stimme, eine weibliche und eine männliche, einmal vorab erzeugt und als Dateien gespeichert. Aktuell klingen die großen Cloud-Anbieter (z. B. Microsoft, Google) am echtesten, kostenlose Offline-Stimmen deutlich roboterhafter. Vor dem Bau vergleiche ich Hörproben. |
| **Familien-Paket** (optional) | **Aufnahmen vom Partner** über eine eingebaute Aufnahmefunktion. Echter geht es nicht, und man hört genau die Sprache, die zu Hause gesprochen wird. |

### Weitere Inhalte in „Laute unterscheiden“ und „Nachsprechen“
- **Geschrieben vs. gesprochen:** In normalem Tempo verschmelzen Wörter, z. B. klingt *τον πατέρα* wie „tombatéra“ und *στην πόλη* wie „stimbóli“. Derselbe Satz kommt langsam und in normalem Tempo.
- **Fragen an der Satzmelodie erkennen:** *Θέλεις καφέ.* (Du willst Kaffee.) und *Θέλεις καφέ;* (Willst du Kaffee?) unterscheiden sich nur im Tonfall.
- **So klingt's im Norden:** Grundlage ist Standardgriechisch, denn das verstehen alle und es ist nie falsch. Damit du die Familie gut verstehst, gibt es zusätzlich Hörbeispiele für typisch nordgriechische Merkmale:
  - Unbetonte Vokale werden verschluckt oder verändert: *Θεσσαλονίκη* klingt etwa wie „Thsaluník“.
  - Dunkles „l“ vor a, o, u.
  - *σε λέω* statt *σου λέω* (ich sag's dir).

  Das sollst du verstehen, musst es aber nicht selbst so sagen.

---

## 8. Technik

- **Installierbare Web-App:** Man ruft eine Webseite auf, legt sie auf den **Startbildschirm des Handys**, und sie funktioniert offline wie eine App. Ein App Store ist nicht nötig. Veröffentlicht wird über GitHub Pages.
- **Handy zuerst:** große Knöpfe, mit einer Hand bedienbar, Mikrofon für Sprechübungen.
- **Fortschritt** wird lokal auf dem Handy gespeichert. **Export und Import als Datei** sind jederzeit möglich, z. B. ins Handy-Dateisystem oder in die Cloud. Bei längerer Zeit ohne Backup erinnert die App daran.
- **Bausteine:** Vite + TypeScript + Svelte · `ts-fsrs` (Wiederholungsplaner) · IndexedDB (Speicher) · Web Audio (Aufnahme, Satzmelodie) · Spracherkennung des Browsers (optional, Chrome/Android).
- **Inhalte** werden einmalig am PC mit Python-Skripten vorbereitet: Frequenzliste → Grundformen → Satzauswahl → Audio. Das Ergebnis liegt als Dateien in der App.

### Aufbau des Codes
| Ordner | Inhalt |
|---|---|
| `src/domain` | Lernlogik ohne Abhängigkeit zur Oberfläche: Datenmodell, Wiederholungsplaner, Tagesplanung, Auswertung, Voraussetzungen, Statistik, Satzmelodie |
| `src/content` | Lerninhalte als typisierte Daten (Alphabet, Wörter, Sätze, Grammatik, Laute, Nachsprechen, Zuhören, Familie) |
| `src/data` | Speicherstand mit Versionierung, IndexedDB, Backup |
| `src/services` | Browser-Dienste: Sprachausgabe, Aufnahme |
| `src/stores` | App-Zustand und Router (Svelte 5) |
| `src/ui` | Bildschirme und Bausteine im Design von Variante 1 |
| `tests` | Tests für Logik und Inhalte (z. B. „ein neues Wort pro Satz“, Verweise, Betonungszeichen) |

**Befehle:** `npm run dev` (Entwicklung), `npm test`, `npm run check`, `npm run build`. Icons neu erzeugen: `node scripts/make-icons.mjs`.

**Inhalt:** Der von Hand geschriebene Starter-Inhalt (rund 75 Wörter in ca. 150 Sätzen, `src/content/words.ts` und `sentences.ts`) bildet den Anfang. Danach folgen die Wörter aus der Inhalts-Pipeline (`src/content/generated/`, rund 430 Wörter in ca. 3000 Sätzen). Eine Wortstufe umfasst vorerst 25 Wörter. Gesprochen wird mit vorab erzeugten Aufnahmen (Azure, Stimmen Athina und Nestoras, siehe Abschnitt 7). Fehlt für einen Text eine Aufnahme, springt die griechische Stimme des Geräts ein.

### Inhalts-Pipeline (`pipeline/`, Python 3)
| Schritt | Datei | Was passiert |
|---|---|---|
| Quellen laden | `fetch.py` | Häufigkeitsliste (FrequencyWords, OpenSubtitles), Tatoeba-Sätze Griechisch/Deutsch mit Verknüpfungen, englisches Wiktionary (kaikki.org) nach `pipeline/raw/` |
| Wörterbuch | `lexicon.py` | Form → Grundform (z. B. *είδα* → *βλέπω*), Genus, Formen für die Wortansicht |
| Aufbau | `build.py` | Häufigkeit je Grundform, Sätze filtern (höchstens 9 Wörter, nur Wörter aus dem Wörterbuch, Akzente, duzen), Artikel und kurze Pronomen nach Satzstellung unterscheiden, Reihenfolge nach i+1 ab dem Starter-Inhalt |
| Bedeutungen | `glosses_de.txt` | Von Hand gepflegte deutsche Bedeutungen, Gruppen und Hinweise. Nur Wörter mit Eintrag kommen in die App |
| Aufnahmen | `speech.py` | Alle Texte, die die App vorliest (`npm run speech-texts`), als MP3 nach `public/audio/<schlüssel>-<f\|m>.mp3`, dazu die Liste `src/content/generated/audio.json`. Der Schlüssel ist ein Hash des Textes (`speechKey` in `src/domain/text.ts`), so findet die App zu jedem Text seine Aufnahme. Wörter und Hörübungen bekommen beide Stimmen, Sätze abwechselnd eine |

Befehle:
```sh
python pipeline/fetch.py              # einmalig, lädt ~300 MB
python pipeline/build.py candidates   # pipeline/build/candidates.tsv: häufige Wörter ohne deutsche Bedeutung
python pipeline/build.py export       # schreibt src/content/generated/words.json und sentences.json
npm run speech-texts                  # sammelt alle Texte zum Vorlesen
python pipeline/speech.py             # erzeugt fehlende Aufnahmen (Zugang in pipeline/.env, Tarif „Free F0“)
```
Die Zugangsdaten für Azure stehen in `pipeline/.env` (`AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`) und werden nie committet. Vorhandene Aufnahmen werden übersprungen, ein Neustart macht also dort weiter, wo der letzte Lauf aufgehört hat. Alles zusammen sind rund 80.000 Zeichen, deutlich unter dem Gratiskontingent.
Neue Wörter: Zeile in `glosses_de.txt` ergänzen, `export` ausführen, `npm test` prüft i+1, Verweise und Akzente. Satz-IDs sind die Tatoeba-IDs (`t123456`), Wort-IDs eine Umschrift (`pragma`); beides bleibt stabil, solange sich die Quellen nicht ändern.

---

## 9. Lizenzen

Für den **privaten Gebrauch** ist alles unten unproblematisch. Wird die App **später veröffentlicht**, sind diese Punkte zu prüfen:

| Quelle | Lizenz | Bei Veröffentlichung |
|---|---|---|
| Common Voice (Aufnahmen) | CC0 | ✅ unkritisch |
| Tatoeba (Sätze, Text) | CC BY 2.0 FR | ✅ ok mit Namensnennung (steht in der App unter Fortschritt → Quellen) |
| Tatoeba (Aufnahmen) | je Aufnahme unterschiedlich | ⚠️ **kritisch:** Aufnahmen mit „NC“ (nicht-kommerziell) oder ohne Lizenz dürfen nicht weitergegeben werden. Man muss pro Datei filtern |
| FrequencyWords (Häufigkeit aus OpenSubtitles 2018) | CC BY-SA 4.0 | ✅ ok mit Namensnennung; in der App steckt nur die abgeleitete Wortreihenfolge |
| Wiktionary über kaikki.org (Grundformen, Formen, Genus) | CC BY-SA 3.0 / GFDL | ✅ ok mit Namensnennung; übernommene Formen stehen unter derselben Lizenz |
| KI-Stimmen aus der Cloud (Azure Speech, Athina/Nestoras) | Nutzungsbedingungen von Microsoft | ⚠️ **prüfen** vor einer kommerziellen Nutzung; in der App wird die Herkunft der Aufnahmen genannt |
| Offline-KI-Stimmen | je Stimme unterschiedlich | ⚠️ manche nur nicht-kommerziell |
| Bilder/Icons | z. B. OpenMoji (CC BY-SA) | ⚠️ „SA“ heißt, abgeleitete Grafiken müssen gleich lizenziert werden |
| Podcasts/Videos (Bereich 6) | Rechte der Anbieter | ✅ unkritisch, solange nur verlinkt wird. Nie herunterladen oder einbetten |
| Aufnahmen vom Partner | eigene | ✅ mit seinem Einverständnis |
| ts-fsrs | MIT | ✅ unkritisch |

---

## 10. Umsetzung in Etappen

| Etappe | Inhalt |
|---|---|
| **0: Gerüst** | Installierbare App, Speicher, Export/Import, Wiederholungsplaner inkl. Mitlernen in Sätzen, Veröffentlichung auf GitHub Pages |
| **1: Alphabet & Aussprache** | Einstiegskurs, erste Übungen in „Laute unterscheiden“, Test zum Überspringen |
| **2: Wörter 1–300 + Familien-Paket** | Inhalte vorbereiten, „Heute lernen“, Grammatik-Lektionen 1–4 |
| **3: Wörter 300–1000** | Grammatik 5–7, „Nachsprechen“ mit Satzmelodie, „Zuhören“-Empfehlungen |
| **4: Mit der Familie sprechen** | Situationsdialoge, Aufnahmefunktion für den Partner |

---

## Quellen

- Kim & Webb (2022): Spaced practice in L2 learning, Meta-Analyse, *Language Learning* 72(1)
- Roediger & Karpicke (2006): Testing Effect, *Psychological Science*
- Norris & Ortega (2000); Spada & Tomita (2010): [explizite vs. implizite Grammatikvermittlung](https://www.eas.utoronto.ca/node/790)
- Shintani (2015): Processing Instruction, *Applied Linguistics* 36(3)
- Nation (2006): [How large a vocabulary is needed?](https://www.wgtn.ac.nz/__data/assets/pdf_file/0018/1626120/2006-How-large-a-vocab.pdf)
- Dimitropoulou et al. (2010): [SUBTLEX-GR](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2010.00218/full)
- Ellis (2012): [Formulaic language](https://public.websites.umich.edu/~ncellis/NickEllis/Publications_files/ARAL2012offprint.pdf)
- MacLeod & Bodner (2017): [Production Effect](https://journals.sagepub.com/doi/10.1177/0963721417691356)
- Uchihara, Karas & Thomson (2025): [Hörtraining mit vielen Stimmen, Meta-Analyse](https://resolve.cambridge.org/core/journals/studies-in-second-language-acquisition/article/high-variability-phonetic-training-hvpt-a-metaanalysis-of-l2-perceptual-training-studies/6ABB8C1F32D88D53EA8D05A4565E76F6/core-reader)
- Shao & Saito (2022): [Shadowing](https://discovery.ucl.ac.uk/10143786/1/TESOL%20Quarterly%20-%202022.pdf)
- Montero Perez et al. (2013): Captioned video, *System*
- Richter, Scheiter & Eitel (2016): [Signaling-Meta-Analyse](https://www.bohrium.com/paper-details/signaling-text-picture-relations-in-multimedia-learning-a-comprehensive-meta-analysis/814569585163370497-11949); Schneider et al. (2018), *Educational Research Review*
- Tinkham (1997): [Semantisches vs. thematisches Gruppieren](https://ideals.illinois.edu/items/19069); Nation (2000): Learning vocabulary in lexical sets, *TESOL Journal*
- Munro & Derwing (1995, 2015): Verständlichkeit vs. Akzent
- Papadopoulou: [Aspekt-Fehler im L2-Griechischen](https://repository-edulll.ekt.gr/edulll/retrieve/1386/244_01_papadopoulou_final_JAL.pdf) · [Greek Learner Corpus](https://glc.lit.auth.gr/?lang=en)
- [Nordgriechische Dialekte](https://www.greek-language.gr/greekLang/modern_greek/studies/dialects/thema_a_1_1en/index.html?mode=pdf)
- Rey (2012): Seductive details, Meta-Analyse, *Educational Research Review*; Schroeder, Adesope & Gilbert (2013): Pedagogical agents, Meta-Analyse, *Journal of Educational Computing Research*
- Pashler et al. (2008): [Learning Styles](https://pubmed.ncbi.nlm.nih.gov/26162104/)
- Webb, Uchihara & Yanagisawa (2023): [Nebenbei-Lernen aus Input, Meta-Analyse](https://www.cambridge.org/core/product/E38E3468FD2090B1FA3051051DE8E70C)
- Skycak: [Wiederholung in aufeinander aufbauendem Wissen (Math Academy)](https://www.justinmath.com/individualized-spaced-repetition-in-hierarchical-knowledge-structures)
- [FSRS: optimales Merk-Ziel](https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-optimal-retention) · [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) · [Anki Load Balancing](https://forums.ankiweb.net/t/native-implementation-of-load-balance/46007)
- Daten: [Tatoeba](https://tatoeba.org/ca/downloads) · [Common Voice Greek](https://datacollective.mozillafoundation.org/datasets/cmj8u3p1q0071nxxbjywkh3f5)
- Empfehlungen für „Zuhören“ (externe Angebote): [Easy Greek](https://www.easy-languages.org/easy-greek), [Super Easy Greek](https://podcasts.apple.com/podcast/id1771677576)
