"""Konjugationstabellen für alle Verben des Wortschatzes, aus Wiktionary (kaikki.org, englische Ausgabe).

Aufruf:  python pipeline/verbs.py   → src/content/generated/verbs.json

Je Verb: Gruppe (A: γράφω, B1: αγαπάω, B2: μπορώ, P: -ομαι), Formen pro Zeit und eine Markierung „!“ vor jeder
Form, die nicht nach dem Muster der Gruppe gebildet wird (unregelmäßig). Formen, die Wiktionary als selten,
veraltet oder umgangssprachlich führt, werden übergangen.
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

from build import json_lines, starter_words
from greek import fold

HERE = Path(__file__).parent
ROOT = HERE.parent
RAW = HERE / "raw" / "en-wikt-el.jsonl"
OUT = ROOT / "src" / "content" / "generated" / "verbs.json"
GENERATED_WORDS = ROOT / "src" / "content" / "generated" / "words.json"

SKIP_TAGS = {"rare", "archaic", "dated", "informal", "obsolete", "dialectal", "poetic", "formal"}
PERSONS = [("first-person", "singular"), ("second-person", "singular"), ("third-person", "singular"),
           ("first-person", "plural"), ("second-person", "plural"), ("third-person", "plural")]

# Zeit → Merkmale in Wiktionary (ohne active/passive)
SLOTS = {
    "present": {"imperfective", "indicative", "present"},
    "imperfect": {"imperfect", "imperfective", "indicative"},
    "aorist": {"indicative", "past", "perfective"},
    "futCont": {"future", "imperfective"},
    "futSimple": {"future", "indicative", "perfective"},
    "dependent": {"dependent", "perfective"},
}
IMPERATIVE = {"impPerf": {"imperative", "perfective"}, "impCont": {"imperative", "imperfective"}}

# Grundform im Wortschatz → Eintrag in Wiktionary, falls dort nur ein Verweis steht
ALIASES = {"αγαπώ": "αγαπάω", "μιλώ": "μιλάω", "ρωτώ": "ρωτάω", "πεινώ": "πεινάω", "ξεχνώ": "ξεχνάω",
           "περνώ": "περνάω", "κρατώ": "κρατάω", "ζω": "ζω", "πηγαίνω": "πηγαίνω"}

# Sehr häufige Verben ohne vollständige Tabelle in Wiktionary, von Hand („!“ = unregelmäßig)
_ = "!"
MANUAL = {
    "είμαι": {
        "group": "P",
        "present": [_ + f for f in ("είμαι", "είσαι", "είναι", "είμαστε", "είστε", "είναι")],
        "imperfect": [_ + f for f in ("ήμουν", "ήσουν", "ήταν", "ήμασταν", "ήσασταν", "ήταν")],
        "aorist": [""] * 6,
        "futCont": [_ + "θα " + f for f in ("είμαι", "είσαι", "είναι", "είμαστε", "είστε", "είναι")],
        "futSimple": [""] * 6,
        "subj": [_ + "να " + f for f in ("είμαι", "είσαι", "είναι", "είμαστε", "είστε", "είναι")],
        "impPerf": ["", ""],
        "impCont": ["", ""],
    },
    "πάω": {
        "group": "B1",
        "present": ["πάω", "πας", "πάει", "πάμε", "πάτε", "πάνε"],
        "imperfect": [_ + f for f in ("πήγαινα", "πήγαινες", "πήγαινε", "πηγαίναμε", "πηγαίνατε", "πήγαιναν")],
        "aorist": [_ + f for f in ("πήγα", "πήγες", "πήγε", "πήγαμε", "πήγατε", "πήγαν")],
        "futCont": [_ + "θα " + f for f in ("πηγαίνω", "πηγαίνεις", "πηγαίνει", "πηγαίνουμε", "πηγαίνετε", "πηγαίνουν")],
        "futSimple": ["θα " + f for f in ("πάω", "πας", "πάει", "πάμε", "πάτε", "πάνε")],
        "subj": ["να " + f for f in ("πάω", "πας", "πάει", "πάμε", "πάτε", "πάνε")],
        "impPerf": ["", ""],
        "impCont": [_ + "πήγαινε", _ + "πηγαίνετε"],
        "participle": "πηγαίνοντας",
    },
}

ENDINGS = {
    "A": ["ω", "εις", "ει", "ουμε", "ετε", "ουν"],
    "B1": ["αω", "ας", "αει", "αμε", "ατε", "ανε"],
    "B2": ["ω", "εις", "ει", "ουμε", "ειτε", "ουν"],
    "P": ["ομαι", "εσαι", "εται", "ομαστε", "εστε", "ονται"],
}
ALT_ENDINGS = {"B1": ["ω", "ας", "α", "ουμε", "ατε", "ουν"], "P": ["αμαι", "ασαι", "αται", "ομαστε", "αστε", "ουνται"]}
PAST = ["α", "ες", "ε", "αμε", "ατε", "αν"]
IMPERFECT_B = ["ουσα", "ουσες", "ουσε", "ουσαμε", "ουσατε", "ουσαν"]
IMPERFECT_P = ["ομουν", "οσουν", "οταν", "ομασταν", "οσασταν", "ονταν"]
PASSIVE_PAST = ["ηκα", "ηκες", "ηκε", "ηκαμε", "ηκατε", "ηκαν"]


def nfc(s: str) -> str:
    return unicodedata.normalize("NFC", s)


def clean(form: str) -> str:
    """Anmerkungen aus Wiktionary entfernen: „κάνω (κάμνω →)“ → „κάνω“, „θέλουν²“ → „θέλουν“."""
    form = re.sub(r"\s*\(.*$", "", nfc(form))
    return re.sub(r"[¹²³⁴]", "", form).strip()


def vocabulary_verbs() -> list[dict]:
    """Alle Verben aus Starter- und Pipeline-Wortschatz (Reihenfolge wie in der App)."""
    out = [w for w in starter_words() if w["pos"] == "verb"]
    for w in json.loads(GENERATED_WORDS.read_text(encoding="utf8")):
        if w["pos"] == "verb":
            out.append({"id": w["id"], "gr": w["gr"], "pos": "verb"})
    return out


def lemma_of(gr: str) -> str:
    """„πηγαίνω / πάω“ → „πηγαίνω“; Leerzeichen und Klammern weg."""
    return nfc(re.split(r"[ /(]", gr.strip())[0])


def read_tables(lemmas: set[str]) -> dict[str, list[dict]]:
    tables: dict[str, list[dict]] = {}
    with RAW.open(encoding="utf8") as f:
        for line in f:
            if '"pos": "verb"' not in line:
                continue
            d = json.loads(line)
            w = nfc(d.get("word", ""))
            if w in lemmas and w not in tables and len(d.get("forms", [])) > 12:
                tables[w] = d["forms"]
    return tables


def pick(forms: list[dict], voice: str, want: set[str], person: tuple[str, str] | None) -> str | None:
    for x in forms:
        tags = set(x.get("tags", []))
        if tags & SKIP_TAGS or voice not in tags or not want <= tags:
            continue
        if "future" not in want and "future" in tags:
            continue
        if "dependent" not in want and "dependent" in tags:
            continue
        if person and not set(person) <= tags:
            continue
        form = clean(x.get("form", ""))
        if form and form != "-" and not form.startswith(("‑", "[")):
            return form
    return None


def group_of(lemma: str, second: str | None) -> str:
    f, s = fold(lemma), fold(second or "")
    if f.endswith("μαι"):
        return "P"
    if f.endswith("ω") and s.endswith(fold("εις")) and lemma.endswith("ώ"):
        return "B2"
    if s.endswith(fold("ας")):
        return "B1"
    return "A"


def stem(form: str, endings: list[str]) -> str | None:
    f = fold(form)
    for e in sorted(map(fold, endings), key=len, reverse=True):
        if f.endswith(e):
            return f[: len(f) - len(e)]
    return None


def regular_row(row: list[str | None], st: str | None, endings: list[list[str]], augment: bool = False) -> list[bool]:
    """Pro Person: passt die Form zu Stamm + Endung (eine der Endungsreihen), optional mit Augment ε-?"""
    out = []
    for i, form in enumerate(row):
        if not form or st is None:
            out.append(True)
            continue
        f = fold(form.replace("θα ", "").replace("να ", ""))
        ok = any(f == st + fold(e[i]) or (augment and f == "ε" + st + fold(e[i])) for e in endings)
        out.append(ok)
    return out


def analyse(lemma: str, forms: list[dict]) -> dict | None:
    voice = "passive" if fold(lemma).endswith("μαι") else "active"
    t: dict[str, list[str | None]] = {k: [pick(forms, voice, v, p) for p in PERSONS] for k, v in SLOTS.items()}
    if not all(t["present"][:3]):
        return None
    imp = {k: [pick(forms, voice, v, ("second-person", "singular")), pick(forms, voice, v, ("second-person", "plural"))]
           for k, v in IMPERATIVE.items()}
    participle = pick(forms, voice, {"participle", "present"}, None) if voice == "active" else None

    group = group_of(lemma, t["present"][1])
    endings = [ENDINGS[group]] + ([ALT_ENDINGS[group]] if group in ALT_ENDINGS else [])
    pst = stem(t["present"][0] or lemma, [e[0] for e in endings])
    dep = t["dependent"]
    dep_endings = [ENDINGS["A"], ENDINGS["B2"]]
    dst = stem(dep[0] or "", [ENDINGS["A"][0]]) if dep[0] else None

    irr: dict[str, list[bool]] = {}
    irr["present"] = [not ok for ok in regular_row(t["present"], pst, endings)]
    # einmaliger Stamm: unregelmäßig, wenn er nicht mit dem Präsensstamm beginnt (λέω → πω, βλέπω → δω)
    dep_irregular_stem = bool(dst is not None and pst and not dst.startswith(pst[: max(1, min(len(pst) - 1, 3))]))
    irr["dependent"] = [dep_irregular_stem or not ok for ok in regular_row(dep, dst, dep_endings)]
    if group == "P":
        irr["imperfect"] = [not ok for ok in regular_row(t["imperfect"], pst, [IMPERFECT_P])]
        pdst = stem(dep[0] or "", ["ω"]) if dep[0] else None
        irr["aorist"] = [not ok for ok in regular_row(t["aorist"], pdst, [PASSIVE_PAST])]
    else:
        imp_endings = [PAST] if group == "A" else [IMPERFECT_B, PAST]
        irr["imperfect"] = [not ok for ok in regular_row(t["imperfect"], pst, imp_endings, augment=True)]
        irr["aorist"] = [dep_irregular_stem or not ok for ok in regular_row(t["aorist"], dst, [PAST], augment=True)]
    irr["futCont"] = irr["present"]
    irr["futSimple"] = irr["dependent"]

    def imp_irr(row: list[str | None], st: str | None) -> list[bool]:
        out = []
        for i, form in enumerate(row):
            if not form or st is None:
                out.append(False)
                continue
            f = fold(form)
            sg = {fold(st + e) for e in ("ε", "α", "ου", "ησου")}
            pl = {fold(st + e) for e in ("τε", "ετε", "ατε", "ειτε", "ειστε", "ηστε")}
            out.append(f not in (sg if i == 0 else pl))
        return out

    irr["impPerf"] = imp_irr(imp["impPerf"], dst)
    irr["impCont"] = imp_irr(imp["impCont"], pst)

    def mark(row: list[str | None], flags: list[bool], prefix: str = "") -> list[str]:
        return [("!" if bad else "") + prefix + f if f else "" for f, bad in zip(row, flags)]

    out = {
        "group": group,
        "present": mark(t["present"], irr["present"]),
        "imperfect": mark(t["imperfect"], irr["imperfect"]),
        "aorist": mark(t["aorist"], irr["aorist"]),
        "futCont": mark(t["futCont"], irr["futCont"]),
        "futSimple": mark(t["futSimple"], irr["futSimple"]),
        "subj": mark(dep, irr["dependent"], "να "),
        "impPerf": mark(imp["impPerf"], irr["impPerf"]),
        "impCont": mark(imp["impCont"], irr["impCont"]),
    }
    if participle:
        out["participle"] = participle
    # Zukunft: Wiktionary schreibt „θα γράφω“; fehlt sie, aus Präsens bzw. einmaliger Form bilden
    for k, base in (("futCont", t["present"]), ("futSimple", dep)):
        out[k] = mark([f or (f"θα {b}" if b else None) for f, b in zip(t[k], base)], irr[k])
    return out


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    verbs = vocabulary_verbs()
    lemmas = {lemma_of(v["gr"]) for v in verbs}
    lemmas |= {ALIASES[x] for x in lemmas if x in ALIASES}
    tables = read_tables(lemmas)
    out, missing = [], []
    for v in verbs:
        lemma = lemma_of(v["gr"])
        forms = tables.get(lemma) or tables.get(ALIASES.get(lemma, ""))
        res = MANUAL.get(lemma) or (analyse(lemma, forms) if forms else None)
        if not res:
            missing.append(v["gr"])
            continue
        out.append({"id": v["id"], **res})
    OUT.write_text(json_lines(out), encoding="utf8")
    irregular = sum(any(f.startswith("!") for k, row in x.items() if isinstance(row, list) for f in row) for x in out)
    print(f"{len(out)} Verben ({irregular} mit unregelmäßigen Formen) → {OUT.relative_to(ROOT)}")
    if missing:
        print(f"Ohne Tabelle ({len(missing)}): {', '.join(missing)}")


if __name__ == "__main__":
    main()
