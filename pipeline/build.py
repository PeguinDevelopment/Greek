"""Inhalts-Pipeline: Häufigkeitsliste + Tatoeba + Wiktionary → Wörter und Sätze für die App.

Ablauf
  1. Häufigkeit je Form (Untertitel) → Häufigkeit je Grundform
  2. Tatoeba-Sätze mit deutscher Übersetzung filtern (kurz, nur griechische Wörter, Akzente, duzen)
  3. Jedes Wort im Satz einer Grundform zuordnen (Wörterbuch + Regeln für Artikel/Pronomen)
  4. Reihenfolge nach i+1: ein Wort kommt erst dran, wenn es einen Satz gibt, in dem alle anderen
     Wörter schon bekannt sind. Start ist der handgeschriebene Starter-Inhalt (src/content/words.ts).
  5. Deutsche Bedeutungen aus pipeline/glosses_de.txt (gepflegt, Format: Schlüssel :: Deutsch :: Gruppe :: Hinweis :: Wortart); Wörter ohne Bedeutung bleiben weg.

Aufrufe
  python pipeline/build.py candidates   → pipeline/build/candidates.tsv (Wörter, für die Bedeutungen fehlen)
  python pipeline/build.py export       → src/content/generated/{words,sentences}.json
"""
import bz2
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

import lexicon
from greek import ELISION, GREEK_WORD, accent_ok, fold, lower, normalize, tokenize

HERE = Path(__file__).parent
RAW = HERE / "raw"
BUILD = HERE / "build"
ROOT = HERE.parent
OUT = ROOT / "src" / "content" / "generated"

MAX_TOKENS = 9
MAX_WORDS = 900  # so viele Grundformen (nach Häufigkeit) kommen in Frage
LOOKAHEAD = 80
MIN_SENTENCES = 2

# ───────────── Grundform-Schlüssel ─────────────
ARTICLE = "ο|art"
CLITIC_ACC = {"το", "τον", "την", "τη", "τα", "τους", "τις"}
CLITIC_GEN = {"του", "της", "τους"}
ARTICLE_FORMS = {"ο", "η", "το", "τον", "την", "τη", "οι", "τα", "του", "της", "των", "τους", "τις"}
SE_FORMS = {"στο", "στη", "στην", "στον", "στα", "στους", "στις", "στου", "στης"}
# feste Zuordnungen für Formen, die das Wörterbuch nicht eindeutig auflöst
FIXED = {
    "μου": "μου|pron", "σου": "σου|pron", "μας": "μας|pron", "σας": "σας|pron",
    "καλά": "καλά|adv", "και": "και|conj", "να": "να|part", "θα": "θα|part", "δεν": "δεν|part",
    "μη": "μη|part", "μην": "μη|part", "ότι": "ότι|conj", "που": "που|pron", "πού": "πού|adv",
    "τι": "τι|pron", "ναι": "ναι|part", "όχι": "όχι|part", "πολύ": "πολύ|adv", "λίγο": "λίγο|adv",
    "ελληνικά": "ελληνικά|noun", "δε": "δεν|part", "δύο": "δύο|num", "εγώ": "εγώ|pron", "εσύ": "εσύ|pron",
    "μόνο": "μόνο|adv", "δυο": "δύο|num", "λεπτό": "λεπτό|noun", "λεπτά": "λεπτό|noun", "ορίστε": "ορίστε|interj",
    "βράδυ": "βράδυ|noun", "θείος": "θείος|noun", "θείο": "θείος|noun", "θείε": "θείος|noun", "παιδιά": "παιδί|noun", "χρόνια": "χρόνος|noun", "γερμανικά": "γερμανικά|noun", "αγγλικά": "αγγλικά|noun",
    "είναι": "είμαι|verb", "γεια": "γεια|interj", "καλημέρα": "καλημέρα|interj", "καλησπέρα": "καλησπέρα|interj", "ένα": "ένας|art", "μια": "ένας|art", "μία": "ένας|art", "έναν": "ένας|art", "ενός": "ένας|art", "μιας": "ένας|art",
    "αυτό": "αυτός|pron", "αυτή": "αυτός|pron", "αυτά": "αυτός|pron", "αυτοί": "αυτός|pron", "αυτόν": "αυτός|pron", "αυτήν": "αυτός|pron",
    "για": "για|prep", "από": "από|prep", "με": "με|prep", "σε": "σε|prep", "ως": "ως|prep",
    "πάω": "πάω|verb", "πας": "πάω|verb", "πάει": "πάω|verb", "πάμε": "πάω|verb", "πάτε": "πάω|verb", "πάνε": "πάω|verb",
    "τώρα": "τώρα|adv", "εδώ": "εδώ|adv", "εκεί": "εκεί|adv", "ακόμα": "ακόμα|adv", "ακόμη": "ακόμα|adv",
}
FUNCTION_POS = {"pron", "art", "prep", "conj", "part", "adv"}
POS_PRIORITY = ["pron", "art", "prep", "conj", "part", "adv", "adj", "verb", "noun", "num", "interj", "phrase"]
# Schlüssel der Starter-Wörter (src/content/words.ts: id → Grundform-Schlüssel), wo der Name abweicht
STARTER_KEYS = {
    "to_pron": "το#pron", "ton_pron": "τον#pron", "se_pron": "σε#pron", "se": "σε|prep", "o": ARTICLE,
    "enas": "ένας|art", "pote_nie": "ποτέ|adv", "pote": "πότε|adv",
    "parakalo": "παρακαλώ|verb", "efcharisto": "ευχαριστώ|verb", "giati": "γιατί|adv",
}
# weitere Schlüssel, die zum selben Starter-Wort gehören (Nebenformen)
STARTER_ALIASES = {"αγαπάω|verb": "agapo", "μιλώ|verb": "milao", "πηγαίνω|verb": "pao", "γιατί|conj": "giati"}


def resolve(i: int, words: list[str], cands: list[list[str]], choose) -> str | None:
    """Grundform des i-ten Worts, mit Blick auf die Nachbarwörter."""
    w = words[i]
    nxt = cands[i + 1] if i + 1 < len(words) else None
    prev = cands[i - 1] if i > 0 else []
    next_is_verb = nxt is not None and any(k.endswith("|verb") for k in nxt) and not any(k.endswith("|noun") or k.endswith("|adj") for k in nxt)
    next_is_clitic = i + 1 < len(words) and words[i + 1] in CLITIC_ACC | {"μου", "σου", "του", "της", "μας", "σας"}
    if w in SE_FORMS:
        return "σε|prep"
    if w in ("σε", "με", "σ’", "μ’") and (next_is_verb or next_is_clitic):
        return f"{ELISION.get(w, w)}#pron"
    if w in CLITIC_GEN and prev and any(k.endswith("|noun") or k.endswith("|adj") for k in prev) and not (nxt and any(k.endswith(("|noun", "|adj")) for k in nxt)):
        return f"{w}#pron"
    if w in CLITIC_ACC | CLITIC_GEN | {"τ’"}:
        base = ELISION.get(w, w)
        if nxt is None or next_is_verb or next_is_clitic:
            return f"{'την' if base == 'τη' else base}#pron"
    if w in ARTICLE_FORMS or w == "τ’":
        return ARTICLE
    w = ELISION.get(w, w)
    if w in FIXED:
        return FIXED[w]
    return choose(w)


class Pipeline:
    def __init__(self) -> None:
        self.lex = lexicon.load()
        self.freq = self._load_freq()
        self.score = self._lemma_scores()

    # ───────────── Häufigkeit ─────────────
    @staticmethod
    def _load_freq() -> dict[str, int]:
        out: dict[str, int] = {}
        for line in open(RAW / "el_50k.txt", encoding="utf8"):
            form, n = line.split()
            out[lower(form)] = out.get(lower(form), 0) + int(n)
        return out

    def _lemma_scores(self) -> Counter:
        """Belege je Grundform: Häufigkeit aller Formen, die nur zu ihr gehören (zur Auflösung mehrdeutiger Formen)."""
        score: Counter = Counter()
        for form, keys in self.lex["forms"].items():
            if len(keys) == 1:
                score[keys[0]] += self.freq.get(form, 0)
        return score

    def candidates_of(self, w: str) -> list[str]:
        w = ELISION.get(w, w)
        return self.lex["forms"].get(w, [])

    def choose(self, w: str) -> str | None:
        keys = self.candidates_of(w)
        if not keys:
            return None
        # Ist das Wort selbst eine Grundform (πάντα, εγώ), gilt diese, nach Wortart-Vorrang.
        own = [k for k in keys if k.split("|")[0] == w and k.split("|")[1] in FUNCTION_POS]
        if own:
            return min(own, key=lambda k: POS_PRIORITY.index(k.split("|")[1]) if k.split("|")[1] in POS_PRIORITY else 99)
        # sonst die Grundform mit den meisten Belegen; Ausrufe/seltene Wortarten zurückstellen
        return max(keys, key=lambda k: self.score[k] * (0.1 if k.endswith(("|interj", "|phrase", "|num")) else 1))

    def tag(self, gr: str) -> list[str] | None:
        toks = tokenize(gr)
        words = [lower(t[1]) for t in toks]
        if not words or any(not GREEK_WORD.match(w) or not accent_ok(w) for w in words):
            return None
        cands = [self.candidates_of(w) or ([FIXED[w]] if w in FIXED else []) for w in words]
        out = [resolve(i, words, cands, self.choose) for i in range(len(words))]
        return None if any(k is None for k in out) else out  # type: ignore[return-value]

    def lemma_frequency(self) -> Counter:
        """Häufigkeit je Grundform (jede Form zählt für ihre wahrscheinlichste Grundform)."""
        c: Counter = Counter()
        for form, n in self.freq.items():
            words = [form]
            k = resolve(0, words, [self.candidates_of(form)], self.choose)
            if k:
                c[k] += n
        return c

    # ───────────── Sätze ─────────────
    @staticmethod
    def pairs() -> list[tuple[str, str, str]]:
        ell = {}
        for line in bz2.open(RAW / "ell_sentences.tsv.bz2", "rt", encoding="utf8"):
            i, _, t = line.rstrip("\n").split("\t", 2)
            ell[i] = t
        links = defaultdict(list)
        for line in bz2.open(RAW / "ell-deu_links.tsv.bz2", "rt", encoding="utf8"):
            a, b = line.split()
            links[a].append(b)
        need = {b for v in links.values() for b in v}
        deu = {}
        for line in bz2.open(RAW / "deu_sentences.tsv.bz2", "rt", encoding="utf8"):
            i, _, t = line.rstrip("\n").split("\t", 2)
            if i in need:
                deu[i] = t
        out = []
        for a, bs in links.items():
            if a not in ell:
                continue
            # die erste Übersetzung, die duzt (die App duzt)
            de = next((deu[b] for b in bs if b in deu and not formal(deu[b], ell[a])), None)
            if de:
                out.append((a, ell[a], de))
        return out


SECOND_PLURAL = re.compile(r"(?:^|\s)(?:σας|εσείς|είστε|ήσασταν)(?:\s|[.,;!]|$)|\w(?:ετε|άτε|είτε|ατε|ήστε|είστε)\b")


def formal(de: str, gr: str) -> bool:
    """Siezen im Deutschen erkennen (die App duzt): „Sie/Ihnen/Ihr“ groß mitten im Satz, oder
    „Sie“ am Satzanfang, wenn der griechische Satz die 2. Person Mehrzahl benutzt (sonst ist es „sie“)."""
    if re.search(r"(?<![.!?„\"] )(?<!^)\b(Sie|Ihnen|Ihr|Ihre[mnrs]?)\b", de):
        return True
    return bool(re.match(r"(Sie|Ihr|Ihre[mnrs]?|Ihnen)\b", de) and SECOND_PLURAL.search(lower(gr)))


def starter_words() -> list[dict]:
    src = (ROOT / "src" / "content" / "words.ts").read_text(encoding="utf8")
    return [
        {"id": m.group(1), "gr": m.group(2), "pos": m.group(3)}
        for m in re.finditer(r"w\(\{ id: '([^']+)', gr: '([^']+)', de: '(?:[^'\\]|\\.)*', pos: '([^']+)'", src)
    ]


def starter_sentence_texts() -> set[str]:
    src = (ROOT / "src" / "content" / "sentences.ts").read_text(encoding="utf8")
    return {same_key(m.group(1)) for m in re.finditer(r"\['([^']+)', '", src)}


def same_key(gr: str) -> str:
    """Sätze, die sich nur in Satzzeichen oder Akzenten unterscheiden, gelten als gleich."""
    return " ".join(fold(t[1]) for t in tokenize(gr))


def starter_key(p: Pipeline, w: dict) -> str:
    if w["id"] in STARTER_KEYS:
        return STARTER_KEYS[w["id"]]
    if w["gr"] in FIXED:
        return FIXED[w["gr"]]
    keys = p.lex["forms"].get(lower(w["gr"]), [])
    own = [k for k in keys if k.split("|")[0] == w["gr"]]
    pos = {"interj": ("interj", "part", "adv", "verb"), "art": ("art",)}.get(w["pos"], (w["pos"],))
    for k in own:
        if k.split("|")[1] in pos:
            return k
    return own[0] if own else f"{w['gr']}|{w['pos']}"


def load_glosses() -> dict[str, dict]:
    path = HERE / "glosses_de.txt"
    out = {}
    if not path.exists():
        return out
    for line in path.read_text(encoding="utf8").splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        parts = [x.strip() for x in line.split("::")]
        key, de = parts[0], parts[1]
        col = lambda i: parts[i].strip() if len(parts) > i and parts[i].strip() else None
        out[key] = {"de": de, "group": col(2), "note": col(3), "pos": col(4)}
    return out


def order(tagged: dict[str, list[str]], known: set[str], allowed: list[str]) -> tuple[list[str], dict[str, str]]:
    """i+1-Reihenfolge. Liefert die neuen Wörter in Lernreihenfolge und je Satz das Wort, mit dem er frei wird."""
    by_lemma = defaultdict(list)
    for sid, lemmas in tagged.items():
        for l in set(lemmas):
            by_lemma[l].append(sid)
    known = set(known)
    remaining = [l for l in allowed if l not in known]
    sequence: list[str] = []
    while remaining:
        pick = None
        for l in remaining[:LOOKAHEAD]:
            if any(all(x in known or x == l for x in tagged[s]) for s in by_lemma[l]):
                pick = l
                break
        if pick is None:
            break
        known.add(pick)
        sequence.append(pick)
        remaining.remove(pick)
    unlocked = {}
    rank = {l: i for i, l in enumerate(sequence)}
    for sid, lemmas in tagged.items():
        new = [l for l in lemmas if l in rank]
        if all(l in known for l in lemmas):
            unlocked[sid] = max(new, key=rank.__getitem__) if new else ""
    return sequence, unlocked


def run(mode: str) -> None:
    p = Pipeline()
    freq = p.lemma_frequency()
    starter = starter_words()
    s_keys = {starter_key(p, w): w["id"] for w in starter} | STARTER_ALIASES
    glosses = load_glosses()

    seen = starter_sentence_texts()
    tagged: dict[str, list[str]] = {}
    texts: dict[str, tuple[str, str]] = {}
    for tid, gr, de in p.pairs():
        gr = normalize(gr)
        if len(gr.split()) > MAX_TOKENS or re.search(r"[0-9A-Za-z]", gr) or same_key(gr) in seen:
            continue
        lemmas = p.tag(gr)
        if lemmas is None:
            continue
        seen.add(same_key(gr))
        sid = f"t{tid}"
        tagged[sid] = lemmas
        texts[sid] = (gr, de)

    ranked = [k for k, _ in freq.most_common() if k == lower(k)][:MAX_WORDS]
    if mode == "candidates":
        BUILD.mkdir(exist_ok=True)
        sentences_per = Counter(l for ls in tagged.values() for l in set(ls))
        with open(BUILD / "candidates.tsv", "w", encoding="utf8") as f:
            f.write("# Schlüssel\tRang\tSätze\tGenus\tEnglisch\n")
            for i, k in enumerate(ranked):
                if k in s_keys or k in glosses:
                    continue
                info = p.lex["lemmas"].get(k, {})
                f.write(f"{k}\t{i + 1}\t{sentences_per[k]}\t{info.get('gender') or ''}\t{' / '.join(info.get('glosses', []))[:160]}\n")
        print(f"{len(tagged)} Sätze nutzbar, Kandidaten in {BUILD / 'candidates.tsv'}")
        return

    # nur Wörter mit deutscher Bedeutung; Starter-Wörter gelten als bekannt
    allowed = [k for k in ranked if k in glosses or k in s_keys]
    allowed_set = set(allowed) | set(s_keys)
    usable = {sid: ls for sid, ls in tagged.items() if all(l in allowed_set for l in ls)}
    # Wörter mit zu wenig Sätzen herausnehmen, bis alles stabil ist
    while True:
        sequence, unlocked = order(usable, set(s_keys), allowed)
        count = Counter(l for sid in unlocked for l in set(usable[sid]))
        thin = {l for l in sequence if count[l] < MIN_SENTENCES}
        if not thin:
            break
        usable = {sid: ls for sid, ls in usable.items() if not set(ls) & thin}
        allowed = [k for k in allowed if k not in thin]

    ids = make_ids(sequence, s_keys)
    words_out = []
    for i, k in enumerate(sequence):
        info = p.lex["lemmas"].get(k, {})
        word, pos = k.split("#")[0].split("|")[0], (k.split("|")[1] if "|" in k else "pron")
        g = glosses[k]
        pos = g["pos"] or pos
        entry = {"id": ids[k], "gr": word, "de": g["de"], "pos": pos, "order": i}
        if pos == "noun" and info.get("gender"):
            entry["gender"] = info["gender"]
        if info.get("forms"):
            entry["forms"] = info["forms"]
        if pos == "verb" and info.get("once") and info["once"] != word:
            entry["stems"] = {"ongoing": word, "once": info["once"]}
        if g["group"]:
            entry["group"] = g["group"]
        if g["note"]:
            entry["note"] = g["note"]
        words_out.append(entry)
    # Akzent-Paare (πότε/ποτέ) automatisch in eine Gruppe
    by_fold = defaultdict(list)
    for e in words_out:
        by_fold[fold(e["gr"])].append(e)
    for same in by_fold.values():
        if len(same) > 1:
            for e in same:
                e.setdefault("group", f"gleich-{fold(same[0]['gr'])}")

    sentences_out = []
    for sid in sorted(unlocked, key=lambda s: (sequence.index(unlocked[s]) if unlocked[s] else -1, len(usable[s]))):
        gr, de = texts[sid]
        sentences_out.append({"id": sid, "gr": gr, "de": de, "lemmas": [ids[l] for l in usable[sid]]})

    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "words.json").write_text(json_lines(words_out), encoding="utf8")
    (OUT / "sentences.json").write_text(json_lines(sentences_out), encoding="utf8")
    missing = [k for k in ranked if k not in glosses and k not in s_keys]
    print(f"{len(words_out)} neue Wörter, {len(sentences_out)} Sätze → {OUT}")
    print(f"{len(missing)} häufige Wörter ohne deutsche Bedeutung (siehe candidates)")


LATIN = dict(zip("αβγδεζηθικλμνξοπρσςτυφχψω", "a v g d e z i th i k l m n x o p r s s t y f ch ps o".split()))


def latin(word: str) -> str:
    """Einfache Umschrift für IDs (wie die Starter-IDs: kafes, nero …)."""
    f = fold(word)
    for a, b in (("ου", "ou"), ("αυ", "av"), ("ευ", "ev"), ("αι", "ai"), ("ει", "ei"), ("οι", "oi"), ("μπ", "mp"), ("ντ", "nt"), ("γκ", "gk")):
        f = f.replace(a, b)
    return "".join(LATIN.get(c, c) for c in f)


def json_lines(items: list[dict]) -> str:
    """Ein Eintrag pro Zeile: klein und gut zu vergleichen (git diff)."""
    return "[\n" + ",\n".join(json.dumps(x, ensure_ascii=False, separators=(",", ":")) for x in items) + "\n]\n"


def make_ids(sequence: list[str], starter: dict[str, str]) -> dict[str, str]:
    ids = dict(starter)
    used = set(ids.values())
    for k in sequence:
        word, _, pos = k.replace("#", "|").partition("|")
        cand = latin(word)
        if cand in used:
            cand = f"{cand}_{pos}"
        n = 2
        while cand in used:
            cand, n = f"{latin(word)}_{pos}{n}", n + 1
        ids[k] = cand
        used.add(cand)
    return ids


if __name__ == "__main__":
    run(sys.argv[1] if len(sys.argv) > 1 else "export")
