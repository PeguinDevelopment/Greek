# Konzept: Griechisch-Lern-App (Neugriechisch)

> Version 4 · 30.12.2026 · für den persönlichen Gebrauch, Handy zuerst

**Ziel:** Griechisch lernen, wie es heute gesprochen wird, um mit der Familie des Partners (Thessaloniki / Nordgriechenland) zu sprechen.
**Was die App ausmacht:** Die häufigsten Wörter lernt man in echten Sätzen. Es gibt viel Audio, eine klare und farbige Grammatik und gezieltes Aussprachetraining. Das Wiederholen läuft unauffällig im Hintergrund mit.

---

## 1. Die App auf einen Blick

| Bereich | Was man dort macht |
|---|---|
| **1. Alphabet & Aussprache** | Der Einstieg: Buchstaben, Laute und Betonung lernen und sofort echte Wörter lesen. Dazu eine farbige Alphabet-Übersicht und ein Zuordnen-Spiel |
| **2. Heute lernen** | Die tägliche Einheit: ein Vorschlag aus nächstem Durchgang und fälligen Wiederholungen, oder man wählt selbst (Abschnitt 3.7) |
| **Wortschatz** | Lektionen mit 8–9 Wörtern in 4 aufbauenden Durchgängen. Wiederholen geht solo oder in Sätzen (Abschnitt 3) |
| **3. Grammatik** | Kurze Lektionen mit Farbtabellen und Hörübungen. Sie werden freigeschaltet, sobald man sie braucht |
| **Verben konjugieren** | Übersicht pro Verb mit allen Zeiten und markierten Unregelmäßigkeiten, dazu Konjugations-Training (Abschnitt 5.1) |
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
| **Feste Wendungen** machen das Sprechen flüssiger | Ellis 2012 | Jedes Wort lernt man auch in Sätzen und Wendungen. Solo-Üben ist zusätzlich möglich |
| **Mehrmals abrufen in einer Sitzung** hilft: 5–7 Abrufe pro Wort behalten deutlich mehr als 1–3, auch nach 4 Wochen. Der Zuwachs wird mit jeder weiteren Wiederholung kleiner | Nakata 2017 | Pro Runde kommt jedes Wort 4–6 Mal dran, in verschiedenen Übungen. Danach geht es mit Abstand weiter (nächster Durchgang) statt mit noch mehr Wiederholungen am selben Tag |
| **Erkennen ist leichter als Abrufen.** Wer selbst produzieren soll, lernt am meisten durch produktives Abrufen | Nakata 2016 (IRAL) | Die Durchgänge werden schwerer: erst auswählen (4 Möglichkeiten), dann selbst bilden (Bausteine, Hören) |
| **Mischen (Interleaving)** wirkt mittelstark (g ≈ 0.42), bei Wörtern aber kaum. Bei ähnlichen Kategorien, z. B. Verbformen, hilft es dagegen | Brunmair & Richter 2019; Studie zur spanischen Konjugation (SSLA) | Übungsarten und Wörter einer Lektion werden gemischt, ähnliche Wörter aber nie gleichzeitig. Beim Konjugieren werden Personen und Zeiten gemischt |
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
- **Ähnliche Wörter nicht gleichzeitig:** Wörter wie Farben, Wochentage, links/rechts oder Mutter/Vater/Bruder werden auf verschiedene Lektionen verteilt, weil sie sich beim Lernen gegenseitig stören (Tinkham 1993; Nation 2000). Die Sätze eines Tages hängen dagegen nach Möglichkeit inhaltlich zusammen, das erleichtert das Lernen leicht (Tinkham 1997). Es gibt keine Themen-Einheiten, die Reihenfolge nach Häufigkeit bleibt.
- **Unregelmäßige Formen als eigene Wörter:** Die häufigen unregelmäßigen Vergangenheitsformen (*πήγα, είδα, είπα, ήρθα*) kommen über ihre Häufigkeit früh in den Wortschatz, also lange vor der Grammatik-Lektion dazu.
- **Stufen** umfassen je 25 Wörter und sind in **3 Lektionen** aufgeteilt (8, 8 und 9 Wörter). Jede Stufe hat einen **Test zum Überspringen**. Wer davon mindestens 90 % kann, überspringt die Stufe. Zusätzlich gibt es auf jeder Karte einen „Kenn ich schon“-Knopf.

### 3.1 Die Wortschatz-Übersicht
Unter „Wortschatz“ stehen die Stufen untereinander, darin ihre Lektionen. Jede Lektion zeigt ihre Wörter (klein, griechisch) und eine Fortschrittsreihe mit **4 Punkten** für die Durchgänge. Tippt man eine Lektion an, öffnet sich ein Blatt mit drei Knöpfen:

| Knopf | Was passiert |
|---|---|
| **Weiterlernen** (Durchgang 1–4) | Der nächste Durchgang. Hier gibt es **keine Auswahl**: Die Durchgänge bauen aufeinander auf, Sätze kommen ab Durchgang 2 von selbst dazu (Abschnitt 3.4) |
| **Wiederholen · solo** | Gemischte Einzelwort-Übungen zu den Wörtern dieser Lektion |
| **Wiederholen · in Sätzen** | Gemischte Satzübungen zu den Wörtern dieser Lektion |

**Beide Wiederholen-Knöpfe sind immer offen**, sobald Durchgang 1 erledigt ist, auch bei fertigen Lektionen. Kein Wort verschwindet, weil es schon in Sätzen dran war.

Oben in der Übersicht gibt es zusätzlich **„Alles Fällige wiederholen“** und **„Problemwörter üben“**, jeweils solo oder in Sätzen. Diese Runden mischen Wörter aus allen gelernten Lektionen.

**Fortschritt in der Lektion** ist an drei Stellen sichtbar:
- **In der Übersicht und im Blatt:** 4 Striche, einer pro Durchgang. Grün = geschafft, umrandet = der nächste. Daneben steht „2/4“ bzw. „sicher“, wenn alle vier geschafft sind. Fertige Lektionen haben einen Haken statt der Nummer.
- **In der Runde:** oben ein Fortschrittsbalken mit Prozent, darunter „Durchgang 2 von 4“. Kommt ein Wort nach einem Fehler noch einmal, wird die Runde länger und der Balken wächst entsprechend langsamer. Der Balken zeigt also immer ehrlich, wie viel noch fehlt.
- **Am Ende der Runde:** Die Abschlusskarte zeigt die Striche mit dem neuen Durchgang und den Hinweis, dass der nächste Durchgang ab morgen am meisten bringt.

Bricht man eine Runde ab, zählen die beantworteten Übungen schon für das Gedächtnis. Der Durchgang gilt aber erst als geschafft, wenn die Runde ganz fertig ist.

### 3.2 Ablauf einer Runde
1. **Kennenlernen** (nur beim ersten Durchgang eines Wortes): Karte mit Bild (falls vorhanden), griechischem Wort, Aufnahme, Bedeutung, Beispielsatz und einem Feld für die **eigene Eselsbrücke**.
2. **Übungen:** Jedes Wort kommt **4–6 Mal** dran, jedes Mal in einer anderen Übungsart. Wörter und Übungsarten sind gemischt, aber nie zweimal dasselbe Wort direkt hintereinander. Zwei Wörter aus derselben Gruppe (z. B. zwei Farben) kommen nie in derselben Lektion vor (Abschnitt 3, Interferenz).
3. **Fehler kommen wieder:** Eine falsche Antwort zeigt die Lösung und die Eselsbrücke. Das Wort kommt am Ende der Runde noch einmal. Die Runde endet erst, wenn jedes Wort mindestens einmal richtig war.
4. **Abschluss:** kurze Zusammenfassung mit den Wörtern, die noch wackeln.

Eine Runde dauert etwa 4–6 Minuten.

### 3.3 Übungsarten
**Solo:**
- Bild → griechisches Wort wählen (nur bei Wörtern mit Bild)
- Griechisch → Deutsch wählen
- Deutsch → Griechisch wählen
- Hören → Bedeutung wählen
- Wort aus Buchstaben-Bausteinen legen

**In Sätzen:**
- Lücke im Satz füllen (4 Wörter zur Wahl)
- Satz hören → Übersetzung wählen
- Satz aus Wort-Bausteinen zusammensetzen
- Satz hören → das neue Wort antippen

Falsche Antwortmöglichkeiten stammen aus derselben Lektion oder aus schon gelernten Wörtern derselben Wortart, nie aus derselben Gruppe.

**Bilder:** Freie Emoji-Grafiken (OpenMoji, CC BY-SA 4.0), nur für Wörter, die man eindeutig zeigen kann. Wörter wie *την, για, ότι* bekommen kein Bild. Bei ihnen stehen nur Wörter, alle anderen Übungen gibt es trotzdem.

### 3.4 Vier Durchgänge
Jede Lektion hat **4 Durchgänge**. Sie werden von Durchgang zu Durchgang schwerer, vom Erkennen zum Selbst-Bilden, und von einzelnen Wörtern hin zu Sätzen:

| Durchgang | Schwerpunkt | Übungsarten |
|---|---|---|
| 1 | **Erkennen** (solo) | Kennenlernen, dann Auswählen mit Text: Griechisch → Deutsch, Bild → Wort |
| 2 | **Hören**, erste Sätze | Hören → Bedeutung, Deutsch → Griechisch wählen, Lücke im Satz füllen, Satz hören → Übersetzung |
| 3 | **Selbst bilden** | Wort aus Buchstaben-Bausteinen, Satz aus Wort-Bausteinen, Satz hören → das neue Wort antippen |
| 4 | **Ohne Hilfe**, vor allem Sätze | Nur hören, dann Wort oder Satz selbst zusammensetzen, keine Auswahl mehr |

Der nächste Durchgang wird **ab dem nächsten Tag empfohlen**, weil Abstand mehr bringt als noch eine Runde am selben Tag (Kim & Webb 2022). Gesperrt ist er nicht. Nach dem 4. Durchgang gilt die Lektion als **sicher** (Haken). Danach pflegt der Wiederholungsplaner die Wörter weiter.

### 3.5 Eselsbrücken
- Man schreibt sie **selbst**. Die App gibt keine vor.
- **Eintragen:** auf der Kennenlern-Karte und im Wort-Detail (das Blatt, das beim Antippen eines Wortes aufgeht). Dort kann man sie auch ändern oder löschen.
- **Anzeigen:** nach einer falschen Antwort zusammen mit der Lösung und im Wort-Detail.
- **Speicherung:** auf dem Gerät im Lernstand, also auch im Backup.

### 3.6 Zusammenspiel mit dem Wiederholungsplaner
- Jedes Wort hat **ein** Gedächtnis (FSRS), egal ob in Sätzen oder solo geübt.
- Gewertet wird nach richtig/falsch in den Übungen, pro Wort und Runde: alle Abrufe richtig = „gut“, einzelne Fehler = „schwer“, mehr als die Hälfte falsch = „nochmal“. Pro Wort und Tag zählt nur die **erste** Runde, weitere Runden am selben Tag ändern die Abstände nicht.
- **Bisheriger Fortschritt bei Wörtern** wird beim Umstieg zurückgesetzt. Alphabet- und Grammatik-Fortschritt bleiben erhalten.

### 3.7 „Heute lernen“
Auf der Startseite steht ein **Vorschlag** für heute und darunter die Wahl, wie man heute lernen möchte:

| Auswahl | Inhalt |
|---|---|
| **Empfohlen** (vorausgewählt) | Der nächste fällige Durchgang, danach die fälligen Wiederholungen, im Wechsel solo und in Sätzen |
| **Nur Neues** | Der nächste Durchgang, ohne Wiederholungen |
| **Nur wiederholen · solo** | Fällige Wörter, Einzelwort-Übungen |
| **Nur wiederholen · in Sätzen** | Fällige Wörter, Satzübungen |

Das Zeitbudget (Abschnitt 6.4) gilt weiter. Was nicht hineinpasst, wird still auf die nächsten Tage verschoben.

### 3.8 Themen-Lektion „Alle Pronomen“
Eine Ausnahme von der Regel „ähnliche Wörter nie zusammen“: In einer eigenen Lektion lernt man **alle Pronomen auf einen Blick**, z. B. *εγώ, εσύ, αυτός …*, die kurzen Formen *με, σε, τον, την …* und *μου, σου, του …*. Sie beginnt mit einer Übersichtstabelle (Person × Form) und läuft dann wie jede andere Lektion mit 4 Durchgängen. Sie steht in der Wortschatz-Übersicht über den Stufen und wird nach Grammatik-Lektion 3 (kurze Pronomen) empfohlen. Pronomen, die man so schon gelernt hat, zählen in den Stufen als gelernt.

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

Die Alphabet-Übersicht hat drei Teile, von oben nach unten: **Lektionen**, **Alle Buchstaben**, **Buchstaben zuordnen**.

### 4.1 Alle Buchstaben (Übersicht)
Ein Raster mit allen Buchstaben **in der Reihenfolge des Alphabets** (Α Β Γ … Ω), danach die Kombinationen. Alle Kacheln sind gleich groß. Jede Kachel zeigt groß/klein, darunter den griechischen Namen in deutschen Buchstaben (Alfa, Vita …), den Laut in Kurzform und ist **farbig nach Art** markiert. Die Arten entsprechen den Lektionen:

| Farbe | Art | Buchstaben |
|---|---|---|
| Grün | wie im Deutschen | α ε ι ο κ μ τ |
| Blau | bekannt aus der Mathematik (mit eigenem Laut: γ δ θ) | γ δ θ λ π σ φ ω ξ ψ |
| Rot + Warnsymbol | **falsche Freunde**: sehen aus wie ein deutscher Buchstabe, klingen anders | ρ η ν υ β χ ζ |
| Lila | zwei Buchstaben, ein Laut | ου αι ει οι υι μπ ντ γκ γγ τσ τζ |
| Orange | klingt je nach Umgebung anders | αυ ευ |

- Eine **Legende** steht über dem Raster. Die Farbe ist nie das einzige Merkmal: Falsche Freunde tragen zusätzlich das Warnsymbol, Kombinationen stehen gesammelt am Ende und bestehen sichtbar aus zwei Buchstaben (Abschnitt 5, Farbregeln).
- Antippen spielt den Laut und öffnet ein kleines Blatt mit Name, Laut, Beispielwort (mit Aufnahme) und dem Warnhinweis.
- Schon gelernte Buchstaben haben einen kleinen Haken.

### 4.2 Buchstaben zuordnen
Kein Aufdecken: **Alle Karten liegen offen** in zwei Spalten. Man tippt links eine Karte an und dann rechts die passende. Ein richtiges Paar wird grün und bleibt stehen, ein falsches blinkt kurz rot. Vor dem Spiel stellt man ein:
- **Was zuordnen?**
  - Buchstabe → Laut, wie er im Deutschen klingt (Β β → w)
  - Buchstabe → griechischer Name (Υ υ → Ipsilon)
  - Name → Laut (Alfa → a)
  Namen gibt es nur für die 24 Einzelbuchstaben. Bei „Laut“ sind auch die Kombinationen (ου, μπ …) dabei.
- **Anzahl Paare:** 4, 6 oder 8.
- **Buchstaben:** nur gelernte, alle, oder eine einzelne Art (z. B. nur falsche Freunde).

Jeder Laut kommt in einer Runde nur einmal vor, denn η, ι und υ klingen alle wie „i“. So ist jede Zuordnung eindeutig. Antippt man einen Buchstaben oder findet ein Paar, wird der Laut vorgespielt. Gezählt werden Fehler und Zeit, die beste Runde pro Einstellung wird gespeichert. Das Zuordnen verändert die Wiederholungsabstände nicht, es ist ein freies Training.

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

**Neu: Lektion „Imperfekt“** (was gerade lief oder immer wieder war: *έγραφα, πήγαινα*). Sie kommt nach Lektion 6 und schaltet das Imperfekt im Konjugations-Training frei.

### 5.1 Verben konjugieren
Ein eigener Bereich mit zwei Teilen: **Verb-Übersicht** und **Training**. Vorbild ist die App Conjugato (Spanisch): eine Verbseite mit allen Formen, Unregelmäßiges in Rot, und ein tägliches Training mit den angehakten Verben und Zeiten. Die Auswahl der Zeiten wird später noch verfeinert.

**Verb-Übersicht**
- **Liste aller Verben** aus dem Wortschatz (etwa 140), sortiert nach Häufigkeit, mit Suche. Jedes Verb zeigt seine Gruppe (γράφω-, αγαπάω-, μπορώ-, -ομαι-Verben) und einen Haken, wenn es im Training aktiv ist.
- **Verb antippen** öffnet die Verbseite mit zwei Seiten zum Wischen:
  - **Kopf:** Bedeutung, Aufnahme, beide Stämme (andauernd/einmalig)
  - **Seite 1 · Zeiten:** je eine Tabelle mit allen Personen (εγώ … αυτοί) für Präsens, Imperfekt, Vergangenheit (Aorist), Zukunft andauernd und einmalig (*θα γράφω / θα γράψω*)
  - **Seite 2 · Besondere Formen:** Befehlsform (einmalig und andauernd), *να*-Form, Partizip (*γράφοντας*), bei *-ομαι*-Verben die Passiv-Vergangenheit
  - Jede Form mit Aufnahme. Die Endung ist farbig wie in der Grammatik
  - **Unregelmäßig in Rot:** Formen, die nicht nach dem Muster der Gruppe gebildet werden, sind rot und zusätzlich unterstrichen (Farbe nie allein). Ein Verb mit unregelmäßigen Formen trägt in der Liste ein rotes Zeichen
  - Knopf „Dieses Verb üben“

**Training**. Vorbild ist die App Conjugato (Spanisch): eine Verbseite mit allen Formen, Unregelmäßiges in Rot, und ein tägliches Training mit den angehakten Verben und Zeiten. Die Auswahl der Zeiten wird später noch verfeinert.

**Verb-Übersicht**
- **Liste aller Verben** aus dem Wortschatz (etwa 140), sortiert nach Häufigkeit, mit Suche. Jedes Verb zeigt seine Gruppe (γράφω-, αγαπάω-, μπορώ-, -ομαι-Verben) und einen Haken, wenn es im Training aktiv ist.
- **Verb antippen** öffnet die Verbseite:
  - Bedeutung, Aufnahme, beide Stämme (andauernd/einmalig)
  - **Tabellen pro Zeit:** Präsens, Imperfekt, Vergangenheit (Aorist), Zukunft andauernd und einmalig (*θα γράφω / θα γράψω*), *να*-Form, Befehlsform
  - Jede Form mit Aufnahme. Die Endung ist farbig wie in der Grammatik
  - **Unregelmäßig** markiert: Formen, die nicht nach dem Muster der Gruppe gebildet werden, bekommen eine eigene Markierung (Farbe + Symbol). Ein Verb mit unregelmäßigen Formen trägt das Symbol auch in der Liste
  - Knopf „Dieses Verb üben“

**Training**
- **Abfrage:** Person, Verb und Zeit, z. B. *εσύ · γράφω · Vergangenheit*. Man **tippt** die Form ein. Eine einblendbare griechische Tastatur mit Akzent-Taste hilft (die Handy-Tastatur geht auch). Alternativ **Auswahl aus 4 Formen**.
- **Akzente:** Stimmt alles bis auf den Akzent, zählt es als **„fast richtig“** mit Hinweis, wo er hingehört.
- **Mischen:** Personen, Zeiten und Verben werden gemischt, weil Mischen bei Verbformen nachweislich hilft (Abschnitt 2). Falsche Formen kommen am Ende der Runde wieder.
- **Tagesziel:** eine einstellbare Zahl an Abfragen pro Tag (25, 50 oder 100, Standard 50) aus den angehakten Verben und Zeiten. Ein Zähler zeigt, wie viele heute schon geschafft sind. Mehr ist jederzeit möglich.
- **Statistik:** welche Verben und Zeiten noch nicht sitzen. Daraus gibt es eine Runde „Schwache Formen üben“.

**Auswahl, was trainiert wird**
- **Verben werden automatisch angehakt**, sobald man sie im Wortschatz gelernt hat (erster Durchgang).
- **Zeiten werden automatisch angehakt**, sobald die passende Grammatik-Lektion erledigt ist: Präsens ← Lektion 2, Zukunft ← Lektion 5, Vergangenheit und Befehlsform ← Lektion 6, Imperfekt ← neue Lektion „Imperfekt“, *να*-Form ← Lektion 4.
- **Beides kann man von Hand ab- und wieder anhaken.** Ein von Hand entfernter Haken wird nicht automatisch neu gesetzt.
- Schnellauswahl: „gelernte Verben“, „die 50 häufigsten“, „nach Gruppe“.

**Daten:** Die Formen kommen aus den Wiktionary-Tabellen (CC BY-SA), die die Pipeline schon herunterlädt. Unregelmäßigkeit berechnet die Pipeline, indem sie jede Form mit dem Muster der Gruppe vergleicht. Die Aufnahmen der Formen macht wie bisher Azure, die zusätzlichen Zeichen passen ins Gratis-Kontingent.

Die Formen werden als eigene Lernobjekte geführt (Verb + Zeit), unabhängig vom Wort-Gedächtnis.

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
| OpenMoji (Bilder zu Wörtern) | CC BY-SA 4.0 | ✅ ok mit Namensnennung (steht in der App unter Fortschritt → Quellen) |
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
| **Version 1.1** | In dieser Reihenfolge, jeder Schritt einzeln committet: 1. Übungsbausteine und Lektionsmodell mit Tests · 2. Wortschatz-Lektionen mit Durchgängen, Wiederholen, „Heute lernen“, Pronomen-Lektion und Eselsbrücken · 3. Bilder · 4. Alphabet-Übersicht und Memory (in 1.1.1 durch „Zuordnen“ ersetzt) · 5. Konjugationsdaten aus der Pipeline, Lektion „Imperfekt“, Verb-Übersicht und Training · 6. Aufnahmen der neuen Texte, Tests, Release Notes |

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
- Nakata (2017): [Within-session repeated retrieval](https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/does-repeated-practice-make-perfect-the-effects-of-withinsession-repeated-retrieval-on-second-language-vocabulary-learning/F14BA8A576CD2563D14CEA46E35D842E), *SSLA* 39 · Nakata (2016): [Retrieval formats](https://www.degruyterbrill.com/document/doi/10.1515/iral-2015-0022/html), *IRAL*
- Brunmair & Richter (2019): [Interleaving, Meta-Analyse](https://pubmed.ncbi.nlm.nih.gov/31556629/) · [Übungsart und -reihenfolge bei spanischer Konjugation](https://www.cambridge.org/core/journals/studies-in-second-language-acquisition/article/dynamic-interplay-between-practice-type-and-practice-schedule-in-a-second-language/C01D682D82EDBD00AF29965FCA57BAF3), *SSLA*
- Bilder: [OpenMoji](https://openmoji.org) (CC BY-SA 4.0)
- Webb, Uchihara & Yanagisawa (2023): [Nebenbei-Lernen aus Input, Meta-Analyse](https://www.cambridge.org/core/product/E38E3468FD2090B1FA3051051DE8E70C)
- Skycak: [Wiederholung in aufeinander aufbauendem Wissen (Math Academy)](https://www.justinmath.com/individualized-spaced-repetition-in-hierarchical-knowledge-structures)
- [FSRS: optimales Merk-Ziel](https://github.com/open-spaced-repetition/fsrs4anki/wiki/The-optimal-retention) · [ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs) · [Anki Load Balancing](https://forums.ankiweb.net/t/native-implementation-of-load-balance/46007)
- Daten: [Tatoeba](https://tatoeba.org/ca/downloads) · [Common Voice Greek](https://datacollective.mozillafoundation.org/datasets/cmj8u3p1q0071nxxbjywkh3f5)
- Empfehlungen für „Zuhören“ (externe Angebote): [Easy Greek](https://www.easy-languages.org/easy-greek), [Super Easy Greek](https://podcasts.apple.com/podcast/id1771677576)
