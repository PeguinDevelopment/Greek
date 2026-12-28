"""Wörterbuch aus Wiktionary (kaikki.org, englische Ausgabe): Form → Grundformen, und Angaben je Grundform.

Ergebnis wird in pipeline/build/lexicon.json zwischengespeichert, weil das Lesen der 220-MB-Datei dauert.
"""
import json
from dataclasses import asdict, dataclass, field
from pathlib import Path

from greek import fold, lower

RAW = Path(__file__).parent / "raw" / "en-wikt-el.jsonl"
CACHE = Path(__file__).parent / "build" / "lexicon.json"

POS_MAP = {
    "noun": "noun", "verb": "verb", "adj": "adj", "adv": "adv", "pron": "pron", "prep": "prep", "conj": "conj",
    "intj": "interj", "num": "num", "article": "art", "det": "pron", "particle": "part", "phrase": "phrase",
}
GENDERS = {"m": "m", "f": "f", "n": "n"}


@dataclass
class Lemma:
    word: str
    pos: str
    gender: str | None = None
    glosses: list[str] = field(default_factory=list)
    # wenige, für die Wortansicht nützliche Formen
    forms: dict[str, str] = field(default_factory=dict)
    once: str | None = None  # einmalige (perfektive) Form bei Verben


def _gender(entry: dict) -> str | None:
    for t in entry.get("head_templates", []):
        args = t.get("args", {})
        g = args.get("g") or (args.get("1") if t.get("name") == "el-noun" else None)
        if g and g[:1] in GENDERS:
            return GENDERS[g[:1]]
    tags = {tag for s in entry.get("senses", []) for tag in s.get("tags", [])}
    for tag, g in (("masculine", "m"), ("feminine", "f"), ("neuter", "n")):
        if tag in tags:
            return g
    return None


def _pick_forms(pos: str, forms: list[dict]) -> tuple[dict[str, str], str | None]:
    def find(*need: str, avoid: tuple[str, ...] = ("passive", "rare", "archaic")) -> str | None:
        for f in forms:
            tags = set(f.get("tags", []))
            if set(need) <= tags and not tags & set(avoid) and f.get("source"):
                return f["form"]
        return None

    out: dict[str, str] = {}
    once = None
    if pos == "noun":
        if g := find("genitive", "singular"):
            out["Genitiv"] = g
        if p := find("nominative", "plural"):
            out["Mehrzahl"] = p
    elif pos == "verb":
        if f := find("active", "imperfective", "present", "second-person", "singular"):
            out["du"] = f
        if f := find("active", "imperfective", "present", "third-person", "singular"):
            out["er/sie"] = f
        once = find("active", "dependent", "first-person", "perfective", "singular")
        if f := find("active", "first-person", "past", "perfective", "singular") or find("active", "first-person", "simple-past", "singular"):
            out["Vergangenheit"] = f
    elif pos == "adj":
        for tag, label in (("feminine", "f"), ("neuter", "n")):
            if f := find(tag, "nominative", "singular"):
                out[label] = f
    return out, once


def _plausible(form: str, lemma: str) -> bool:
    """Formen aus Tabellen enthalten manchmal Endungen (ας, ε) oder ganz andere Wörter (εγώ in der Tabelle von τα).
    Echte Formen beginnen wie die Grundform, höchstens mit Augment (έπαιρνα ← παίρνω)."""
    f, l = fold(form), fold(lemma)
    if " " in form or not f or (len(f) < 3 and len(l) >= 3):
        return False
    return f[0] == l[0] or f[1:2] == l[0] or (f[0] in "εη" and l[0] in "αεοιυη")


def build() -> dict:
    lemmas: dict[str, dict] = {}
    form_map: dict[str, set[str]] = {}

    def add_form(form: str, lemma_key: str) -> None:
        form_map.setdefault(lower(form), set()).add(lemma_key)

    with open(RAW, encoding="utf8") as f:
        for line in f:
            e = json.loads(line)
            pos = POS_MAP.get(e.get("pos", ""))
            if not pos:
                continue  # Namen, Vorsilben, Symbole …
            word = e["word"]
            senses = e.get("senses", [])
            real = [s for s in senses if "form_of" not in s and "alt_of" not in s and s.get("glosses")]
            for s in senses:
                for target in s.get("form_of", []) + s.get("alt_of", []):
                    add_form(word, f"{target['word']}|{pos}")
            if not real:
                continue
            key = f"{word}|{pos}"
            forms, once = _pick_forms(pos, e.get("forms", []))
            prev = lemmas.get(key)
            glosses = [g for s in real for g in s["glosses"][-1:]][:4]
            if prev:
                prev["glosses"] = (prev["glosses"] + glosses)[:4]
            else:
                lemmas[key] = asdict(Lemma(word, pos, _gender(e) if pos == "noun" else None, glosses, forms, once))
            add_form(word, key)
            for fo in e.get("forms", []):
                tags = set(fo.get("tags", []))
                if tags & {"table-tags", "inflection-template", "romanization"} or not _plausible(fo["form"], word):
                    continue
                if fo.get("source") or tags & {"feminine", "neuter", "plural", "past"}:
                    add_form(fo["form"], key)
    # nur Verweise auf existierende Grundformen behalten
    clean = {form: sorted(k for k in keys if k in lemmas) for form, keys in form_map.items()}
    return {"lemmas": lemmas, "forms": {f: k for f, k in clean.items() if k}}


def load() -> dict:
    if CACHE.exists() and CACHE.stat().st_mtime > RAW.stat().st_mtime:
        return json.loads(CACHE.read_text(encoding="utf8"))
    data = build()
    CACHE.parent.mkdir(exist_ok=True)
    CACHE.write_text(json.dumps(data, ensure_ascii=False), encoding="utf8")
    return data


if __name__ == "__main__":
    import sys

    lex = load()
    print(len(lex["lemmas"]), "Grundformen,", len(lex["forms"]), "Formen")
    for w in sys.argv[1:]:
        print(w, "→", lex["forms"].get(lower(w)))
