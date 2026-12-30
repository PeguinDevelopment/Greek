import type { GrammarLesson } from './types';

// Grammatik: kurze Lektionen (max. 3 Minuten). Reihenfolge und Grundsteine siehe KONZEPT.md, Abschnitt 5.
// Farben: pro Lektion wird nur EIN Merkmal eingefärbt ([m|…] [f|…] [n|…] = Genus, [hl|…] = das Merkmal der Lektion).

export const grammarLessons: GrammarLesson[] = [
  {
    id: 'g1', area: 'grammar', title: 'Der, die, das', subtitle: 'Artikel, Genus, είμαι und έχω',
    prereqs: [{ kind: 'lesson', id: 'a3' }], recommendAtWords: 15,
    blocks: [
      { type: 'p', text: 'Jedes Nomen hat ein Genus – wie im Deutschen. Die Farben bleiben in der ganzen App gleich.' },
      { type: 'table', head: ['', 'männlich', 'weiblich', 'sächlich'], rows: [['der/die/das', '[m|ο] καφές', '[f|η] μαμά', '[n|το] νερό'], ['typische Endung', '-ος, -ας, -ης', '-α, -η', '-ο, -ι, -μα']], note: 'Das Genus passt oft nicht zum Deutschen: _το νερό_ (das Wasser), aber _ο καφές_ (der Kaffee).' },
      { type: 'tip', text: 'Lern jedes Nomen mit Artikel – die App zeigt ihn immer in Farbe.' },
      { type: 'table', head: ['', 'είμαι (sein)', 'έχω (haben)'], rows: [['ich', 'είμ[hl|αι]', 'έχ[hl|ω]'], ['du', 'είσ[hl|αι]', 'έχ[hl|εις]'], ['er/sie/es', 'είν[hl|αι]', 'έχ[hl|ει]'], ['wir', 'είμαστ[hl|ε]', 'έχ[hl|ουμε]'], ['ihr', 'είστ[hl|ε]', 'έχ[hl|ετε]'], ['sie', 'είν[hl|αι]', 'έχ[hl|ουν]']] },
      { type: 'p', text: '„Ich“ und „du“ lässt man meist weg – die Endung zeigt schon, wer gemeint ist: _Είμαι καλά._' },
    ],
    checks: [
      { audio: 'Η μαμά μου είναι εδώ.', question: 'Welcher Artikel steht vor „μαμά“?', options: [{ label: 'ο', sub: 'männlich' }, { label: 'η', sub: 'weiblich' }, { label: 'το', sub: 'sächlich' }], answer: 1, explain: '[f|η] μαμά – weiblich.' },
      { audio: 'Το νερό είναι εδώ.', question: 'Welcher Artikel steht vor „νερό“?', options: [{ label: 'ο', sub: 'männlich' }, { label: 'η', sub: 'weiblich' }, { label: 'το', sub: 'sächlich' }], answer: 2, explain: '[n|το] νερό – sächlich, anders als im Deutschen.' },
      { audio: 'Έχεις καφέ;', question: 'Wer hat?', options: [{ label: 'ich' }, { label: 'du' }, { label: 'er/sie' }], answer: 1, explain: 'έχ[hl|εις] – die Endung -εις heißt „du“.' },
    ],
    production: [
      { de: 'Ich bin hier.', gr: 'Είμαι εδώ.' },
      { de: 'Hast du Wasser?', gr: 'Έχεις νερό;' },
    ],
  },
  {
    id: 'g2', area: 'grammar', title: 'Verben im Präsens', subtitle: 'zwei Verbgruppen und „nicht“',
    prereqs: [{ kind: 'lesson', id: 'g1' }], recommendAtWords: 30,
    blocks: [
      { type: 'p', text: 'Fast alle Verben enden auf **-ω**. Es gibt zwei Gruppen: Betonung vor der Endung (θέλω) oder auf der Endung (μιλάω, αγαπώ).' },
      { type: 'table', head: ['', 'θέλω (wollen)', 'μιλάω (sprechen)'], rows: [['ich', 'θέλ[hl|ω]', 'μιλ[hl|άω]'], ['du', 'θέλ[hl|εις]', 'μιλ[hl|άς]'], ['er/sie/es', 'θέλ[hl|ει]', 'μιλ[hl|άει]'], ['wir', 'θέλ[hl|ουμε]', 'μιλ[hl|άμε]'], ['ihr', 'θέλ[hl|ετε]', 'μιλ[hl|άτε]'], ['sie', 'θέλ[hl|ουν]', 'μιλ[hl|άνε]']] },
      { type: 'p', text: '**Verneinung:** einfach _δεν_ davor. _Δεν ξέρω._ = Ich weiß nicht.' },
      { type: 'tip', text: 'Bei Verben steht klein und grau eine zweite Form (z. B. _βλέπω · δω_). Die brauchst du später – merk sie dir einfach mit.' },
      { type: 'p', text: 'Manche Verben enden auf **-ομαι** (_έρχομαι_, _θυμάμαι_). Die lernst du vorerst als feste Wendungen, die Regel kommt in Lektion 7.' },
    ],
    checks: [
      { audio: 'Μιλάς ελληνικά;', question: 'Wer spricht?', options: [{ label: 'ich' }, { label: 'du' }, { label: 'wir' }], answer: 1, explain: 'μιλ[hl|άς] – „du“.' },
      { audio: 'Δεν θέλω.', question: 'Ist der Satz verneint?', options: [{ label: 'ja' }, { label: 'nein' }], answer: 0, explain: '[hl|δεν] θέλω – ich will nicht.' },
      { audio: 'Τρώμε στο σπίτι.', question: 'Wer isst?', options: [{ label: 'ich' }, { label: 'du' }, { label: 'wir' }], answer: 2, explain: 'τρώ[hl|με] – „wir“.' },
    ],
    production: [
      { de: 'Ich weiß nicht.', gr: 'Δεν ξέρω.' },
      { de: 'Sprichst du Deutsch?', gr: 'Μιλάς γερμανικά;' },
    ],
  },
  {
    id: 'g3', area: 'grammar', title: 'Akkusativ und kurze Pronomen', subtitle: 'τον καφέ · το ξέρω',
    prereqs: [{ kind: 'lesson', id: 'g2' }, { kind: 'wordStage', stage: 2 }], recommendAtWords: 50,
    blocks: [
      { type: 'p', text: 'Nach den meisten Verben und nach _σε_ steht der **Akkusativ**. Beim Artikel ändert sich nur wenig:' },
      { type: 'table', head: ['', 'männlich', 'weiblich', 'sächlich'], rows: [['wer?', 'ο καφές', 'η μαμά', 'το νερό'], ['wen?', '[hl|τον] καφ[hl|έ]', '[hl|την] μαμά', 'το νερό']], note: 'Männliche Nomen verlieren das -ς: _ο καφές → τον καφέ_.' },
      { type: 'p', text: '**Kurze Pronomen** stehen **vor** dem Verb:' },
      { type: 'table', head: ['', 'Pronomen', 'Beispiel'], rows: [['ihn', '[hl|τον]', '[hl|τον] ξέρω – ich kenne ihn'], ['sie', '[hl|την]', '[hl|την] ξέρω – ich kenne sie'], ['es', '[hl|το]', '[hl|το] ξέρω – ich weiß es'], ['dich', '[hl|σε]', '[hl|σ’] αγαπώ – ich liebe dich'], ['mich', '[hl|με]', '[hl|με] ξέρεις – du kennst mich']] },
      { type: 'tip', text: 'Hör genau hin: τον, την und το klingen ähnlich, bedeuten aber „ihn“, „sie“ und „es“.' },
      { type: 'p', text: 'Besitz zeigt man mit μου, σου … **hinter** dem Nomen: _το σπίτι μου_ = mein Haus.' },
    ],
    checks: [
      { audio: 'Τον ξέρω.', question: 'Wen kenne ich?', options: [{ label: 'ihn' }, { label: 'sie' }, { label: 'es' }], answer: 0, explain: '[hl|τον] ξέρω – ich kenne ihn.' },
      { audio: 'Την ξέρεις;', question: 'Wen kennst du?', options: [{ label: 'ihn' }, { label: 'sie' }, { label: 'es' }], answer: 1, explain: '[hl|την] ξέρεις – kennst du sie?' },
      { audio: 'Θέλω τον καφέ μου.', question: 'Wem gehört der Kaffee?', options: [{ label: 'mir' }, { label: 'dir' }], answer: 0, explain: 'ο καφές [hl|μου] – mein Kaffee.' },
    ],
    production: [
      { de: 'Ich kenne ihn nicht.', gr: 'Δεν τον ξέρω.' },
      { de: 'Ich liebe dich.', gr: 'Σ’ αγαπώ.' },
    ],
  },
  {
    id: 'g4', area: 'grammar', title: 'να + Verb', subtitle: 'θέλω να πάω',
    prereqs: [{ kind: 'lesson', id: 'g2' }], recommendAtWords: 40,
    blocks: [
      { type: 'p', text: 'Griechisch hat keinen Infinitiv. Statt „ich will gehen“ sagt man „ich will, **dass** ich gehe“:' },
      { type: 'example', gr: 'Θέλω [hl|να] πάω.', de: 'Ich will gehen.' },
      { type: 'example', gr: 'Μπορείς [hl|να] έρθεις;', de: 'Kannst du kommen?' },
      { type: 'p', text: 'Beide Verben bekommen ihre Person: _θέλ**ω** να πά**ω**_ (ich – ich), _θέλ**εις** να πά**ς**;_ (du – du).' },
      { type: 'tip', text: 'Nach να steht oft die **zweite Form** des Verbs: _θέλω να **φάω**_, nicht _να τρώω_. Warum, erfährst du in Lektion 5.' },
      { type: 'link', lessonId: 'g5', label: 'Mehr dazu: Aspekt' },
    ],
    checks: [
      { audio: 'Θέλεις να φας;', question: 'Was wird gefragt?', options: [{ label: 'Willst du essen?' }, { label: 'Isst du?' }], answer: 0, explain: 'θέλεις [hl|να] φας – willst du essen?' },
      { audio: 'Δεν μπορώ να μιλήσω τώρα.', question: 'Was kann ich jetzt nicht?', options: [{ label: 'reden' }, { label: 'gehen' }, { label: 'essen' }], answer: 0, explain: '[hl|να] μιλήσω – reden.' },
    ],
    production: [
      { de: 'Ich will Griechisch sprechen.', gr: 'Θέλω να μιλάω ελληνικά.' },
      { de: 'Willst du gehen?', gr: 'Θέλεις να πας;' },
    ],
  },
  {
    id: 'g5', area: 'grammar', title: 'Zukunft und Aspekt', subtitle: 'θα · einmal oder andauernd',
    prereqs: [{ kind: 'lesson', id: 'g4' }], recommendAtWords: 55,
    blocks: [
      { type: 'p', text: 'Die Zukunft bildet man mit **θα** vor dem Verb: _θα πάω_ = ich werde gehen.' },
      { type: 'p', text: 'Griechische Verben haben zwei Formen. Die Wahl hängt davon ab, wie man die Handlung **sieht**:' },
      { type: 'timeline', once: 'θα [hl|φάω] – ich werde (einmal) essen', ongoing: 'θα [hl|τρώω] – ich werde (immer wieder) essen' },
      { type: 'table', head: ['andauernd', 'einmal'], rows: [['τρώω', 'φάω'], ['πίνω', 'πιω'], ['βλέπω', 'δω'], ['λέω', 'πω'], ['γράφω', 'γράψω']] },
      { type: 'tip', text: 'Im Alltag brauchst du meistens die **einmalige** Form – auch nach να. Darum heißt es _θέλω να φάω_.' },
    ],
    checks: [
      { audio: 'Θα σε δω αύριο.', question: 'Einmal oder andauernd?', options: [{ label: 'einmal', visual: 'point' }, { label: 'andauernd', visual: 'line' }], answer: 0, explain: 'θα σε [hl|δω] – ein einzelnes Treffen.' },
      { audio: 'Θα τρώω εδώ κάθε μέρα.', question: 'Einmal oder andauernd?', options: [{ label: 'einmal', visual: 'point' }, { label: 'andauernd', visual: 'line' }], answer: 1, explain: 'θα [hl|τρώω] κάθε μέρα – immer wieder.' },
      { audio: 'Θα πάω αύριο.', question: 'Wann?', options: [{ label: 'jetzt' }, { label: 'in Zukunft' }], answer: 1, explain: '[hl|θα] πάω – Zukunft.' },
    ],
    production: [
      { de: 'Wir sehen uns morgen.', gr: 'Θα σε δω αύριο.' },
      { de: 'Ich schreibe dir morgen.', gr: 'Θα σου γράψω αύριο.' },
    ],
  },
  {
    id: 'g6', area: 'grammar', title: 'Vergangenheit und Aufforderung', subtitle: 'έφαγα · έλα · δώσ’ το',
    prereqs: [{ kind: 'lesson', id: 'g5' }], recommendAtWords: 70,
    blocks: [
      { type: 'p', text: 'Die Vergangenheit (Aorist) baut auf der **einmaligen** Form auf. Die Betonung rutscht nach vorn, bei kurzen Verben kommt ein **ε-** dazu.' },
      { type: 'table', head: ['einmal', 'ich habe …'], rows: [['γράψω', '[hl|έ]γραψα'], ['φάω', '[hl|έ]φαγα'], ['πω', '[hl|εί]πα'], ['δω', '[hl|εί]δα'], ['πιω', '[hl|ή]πια']], note: 'Unregelmäßige Formen kennst du schon als eigene Wörter – hier siehst du nur das Muster.' },
      { type: 'p', text: '**Aufforderungen:** _Έλα!_ (Komm!), _Πες μου!_ (Sag mir!). Hier steht das Pronomen **hinter** dem Verb: _δώσ’ το_ = gib es.' },
    ],
    checks: [
      { audio: 'Έφαγα πολύ.', question: 'Wann?', options: [{ label: 'jetzt' }, { label: 'vorher' }, { label: 'später' }], answer: 1, explain: '[hl|έ]φαγα – ich habe gegessen.' },
      { audio: 'Πες μου!', question: 'Was ist das?', options: [{ label: 'eine Frage' }, { label: 'eine Aufforderung' }], answer: 1, explain: 'Sag mir! – Pronomen hinter dem Verb.' },
    ],
    production: [
      { de: 'Komm her!', gr: 'Έλα εδώ!' },
      { de: 'Ich habe viel gegessen.', gr: 'Έφαγα πολύ.' },
    ],
  },
  {
    id: 'g7', area: 'grammar', title: 'Mehr Formen', subtitle: '-ομαι, Genitiv, Adjektive',
    prereqs: [{ kind: 'lesson', id: 'g3' }, { kind: 'lesson', id: 'g6' }], recommendAtWords: 70,
    blocks: [
      { type: 'table', head: ['', 'έρχομαι (kommen)'], rows: [['ich', 'έρχ[hl|ομαι]'], ['du', 'έρχ[hl|εσαι]'], ['er/sie/es', 'έρχ[hl|εται]'], ['wir', 'ερχ[hl|όμαστε]'], ['ihr', 'έρχ[hl|εστε]'], ['sie', 'έρχ[hl|ονται]']] },
      { type: 'p', text: '**Genitiv** („von“, „des“): _το φαγητό [hl|της] πεθεράς_ = das Essen der Schwiegermutter.' },
      { type: 'p', text: '**Adjektive** passen sich dem Nomen an: [m|ωραίος] καφές, [f|ωραία] μέρα, [n|ωραίο] σπίτι.' },
    ],
    checks: [
      { audio: 'Πότε έρχεσαι;', question: 'Wer kommt?', options: [{ label: 'ich' }, { label: 'du' }, { label: 'er/sie' }], answer: 1, explain: 'έρχ[hl|εσαι] – du.' },
      { audio: 'Ωραία μέρα!', question: 'Welches Genus hat „μέρα“?', options: [{ label: 'männlich' }, { label: 'weiblich' }, { label: 'sächlich' }], answer: 1, explain: '[f|ωραία] μέρα – weiblich.' },
    ],
    production: [
      { de: 'Wann kommst du?', gr: 'Πότε έρχεσαι;' },
      { de: 'Schöner Tag!', gr: 'Ωραία μέρα!' },
    ],
  },
  {
    id: 'g8', area: 'grammar', title: 'Imperfekt', subtitle: 'έτρωγα · πηγαίναμε',
    prereqs: [{ kind: 'lesson', id: 'g6' }], recommendAtWords: 100,
    blocks: [
      { type: 'p', text: 'Das **Imperfekt** erzählt, was **gerade lief** oder **immer wieder** war. Es baut auf der **andauernden** Form auf, die Vergangenheit (έφαγα) auf der einmaligen.' },
      { type: 'timeline', once: 'έφαγα – ich habe gegessen', ongoing: 'έτρωγα – ich aß (gerade, immer wieder)' },
      { type: 'table', head: ['andauernd', 'Imperfekt'], rows: [['γράφω', '[hl|έ]γραφα'], ['τρώω', '[hl|έ]τρωγα'], ['λέω', '[hl|έ]λεγα'], ['μιλάω', 'μιλ[hl|ούσα]'], ['πηγαίνω', '[hl|πή]γαινα']], note: 'Verben wie μιλάω bekommen -ούσα. Die anderen haben dieselben Endungen wie die Vergangenheit: -α, -ες, -ε, -αμε, -ατε, -αν.' },
      { type: 'example', gr: 'Κάθε καλοκαίρι [hl|πηγαίναμε] στη Θεσσαλονίκη.', de: 'Jeden Sommer fuhren wir nach Thessaloniki.' },
      { type: 'tip', text: '**Immer wieder** oder **gerade dabei** → Imperfekt. **Einmal und abgeschlossen** → Vergangenheit.' },
    ],
    checks: [
      { audio: 'Κάθε μέρα έπινα καφέ.', question: 'Einmal oder andauernd?', options: [{ label: 'einmal', visual: 'point' }, { label: 'andauernd', visual: 'line' }], answer: 1, explain: '[hl|έπινα] – jeden Tag, immer wieder.' },
      { audio: 'Χθες ήπια έναν καφέ.', question: 'Einmal oder andauernd?', options: [{ label: 'einmal', visual: 'point' }, { label: 'andauernd', visual: 'line' }], answer: 0, explain: '[hl|ήπια] – einmal, abgeschlossen.' },
      { audio: 'Μιλούσαμε για σένα.', question: 'Wer hat gesprochen?', options: [{ label: 'ich' }, { label: 'wir' }, { label: 'sie' }], answer: 1, explain: 'μιλ[hl|ούσαμε] – wir.' },
    ],
    production: [
      { de: 'Jeden Sommer fuhren wir nach Thessaloniki.', gr: 'Κάθε καλοκαίρι πηγαίναμε στη Θεσσαλονίκη.' },
      { de: 'Ich aß gerade, als du angerufen hast.', gr: 'Έτρωγα, όταν πήρες τηλέφωνο.' },
    ],
  },
  // ───────────── Vertiefungen (optional) ─────────────
  {
    id: 'v1', area: 'grammar', title: 'Aspekt im Alltag', subtitle: 'Gewohnheiten und Nebensätze', optional: true,
    prereqs: [{ kind: 'lesson', id: 'g5' }],
    blocks: [
      { type: 'p', text: 'Ein typischer Dauerfehler: Bei **Gewohnheiten** braucht man die andauernde Form, auch nach να.' },
      { type: 'example', gr: 'Θέλω να [hl|μιλάω] ελληνικά κάθε μέρα.', de: 'Ich will jeden Tag Griechisch sprechen.' },
      { type: 'example', gr: 'Θέλω να [hl|μιλήσω] με τη μαμά σου.', de: 'Ich will (einmal) mit deiner Mama sprechen.' },
    ],
    checks: [
      { audio: 'Θέλω να μιλάω ελληνικά κάθε μέρα.', question: 'Einmal oder andauernd?', options: [{ label: 'einmal', visual: 'point' }, { label: 'andauernd', visual: 'line' }], answer: 1, explain: 'κάθε μέρα – immer wieder: μιλ[hl|άω].' },
    ],
    production: [{ de: 'Ich trinke jeden Tag Kaffee.', gr: 'Πίνω καφέ κάθε μέρα.' }],
  },
  {
    id: 'v2', area: 'grammar', title: 'Wandernde Betonung', subtitle: 'άνθρωπος → ανθρώπου', optional: true,
    prereqs: [{ kind: 'lesson', id: 'g7' }],
    blocks: [
      { type: 'p', text: 'Bei manchen Wörtern rückt die Betonung beim Beugen nach hinten – sie darf höchstens auf der drittletzten Silbe stehen.' },
      { type: 'table', head: ['wer?', 'wessen?'], rows: [['ο [st|άν]θρωπος', 'του αν[st|θρώ]που'], ['η [st|θά]λασσα', 'της θα[st|λάσ]σας']] },
    ],
    checks: [
      { audio: 'Του ανθρώπου.', question: 'Wo liegt die Betonung?', options: [{ label: 'án-thro-pu' }, { label: 'an-thró-pu' }], answer: 1, explain: 'αν[st|θρώ]που – eine Silbe weiter hinten.' },
    ],
    production: [],
  },
  {
    id: 'v3', area: 'grammar', title: 'Passiv in der Vergangenheit', subtitle: '-θηκα', optional: true,
    prereqs: [{ kind: 'lesson', id: 'g7' }],
    blocks: [
      { type: 'p', text: 'Verben auf -ομαι bilden die Vergangenheit oft mit **-θηκα**.' },
      { type: 'table', head: ['jetzt', 'vorher'], rows: [['θυμάμαι (ich erinnere mich)', 'θυμή[hl|θηκα]'], ['λυπάμαι (es tut mir leid)', 'λυπή[hl|θηκα]'], ['χαίρομαι (ich freue mich)', 'χάρ[hl|ηκα]']] },
      { type: 'example', gr: 'Χάρηκα πολύ!', de: 'Freut mich sehr! (nach dem Kennenlernen)' },
    ],
    checks: [
      { audio: 'Χάρηκα πολύ!', question: 'Wann sagt man das?', options: [{ label: 'zur Begrüßung am Morgen' }, { label: 'nachdem man jemanden kennengelernt hat' }], answer: 1, explain: 'χάρηκα – „ich habe mich gefreut“.' },
    ],
    production: [{ de: 'Freut mich sehr!', gr: 'Χάρηκα πολύ!' }],
  },
  {
    id: 'v4', area: 'grammar', title: 'Die i-Laute schreiben', subtitle: 'ι η υ ει οι υι', optional: true,
    prereqs: [{ kind: 'lesson', id: 'a4' }],
    blocks: [
      { type: 'p', text: 'Beim Lesen sind alle gleich. Beim Schreiben helfen ein paar Faustregeln:' },
      { type: 'table', head: ['wo', 'Schreibweise', 'Beispiel'], rows: [['weibliche Nomen auf -i', '[hl|η]', 'η αδερφ[hl|ή]'], ['Verbendung „er/sie“', '[hl|ει]', 'θέλ[hl|ει]'], ['männliche Mehrzahl', '[hl|οι]', 'οι φίλ[hl|οι]'], ['sächliche Nomen auf -i', '[hl|ι]', 'το σπίτ[hl|ι]']] },
      { type: 'tip', text: 'Den Rest merkst du dir am besten mit dem Wort zusammen – genau dafür siehst du jedes Wort geschrieben.' },
    ],
    checks: [
      { audio: 'Θέλει νερό.', question: 'Wie schreibt man das „i“ am Ende von „θέλ_“?', options: [{ label: 'θέλι' }, { label: 'θέλει' }, { label: 'θέλη' }], answer: 1, explain: 'θέλ[hl|ει] – Verbendung „er/sie“.', show: false },
    ],
    production: [],
  },
];
