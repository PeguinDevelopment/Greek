"""Text-Hilfen für Griechisch: Zerlegen in Wörter (wie src/domain/text.ts), Vergleichsform, Akzentprüfung."""
import re
import unicodedata

# gleiche Satzzeichen-Regel wie tokenize() in der App
PUNCT = re.compile(r'^([«"„(]*)(.*?)([.,;:!?»"“)…·]*)$')
APOSTROPHES = "'΄’`´"
GREEK_WORD = re.compile(r"^[\u0370-\u03ff\u1f00-\u1fff]+’?$")

# verkürzte Formen vor Vokal → volle Form (für die Zuordnung zur Grundform)
ELISION = {"σ’": "σε", "μ’": "με", "τ’": "το", "απ’": "από", "ν’": "να", "θ’": "θα", "κι": "και", "γι’": "για", "π’": "που"}


def normalize(sentence: str) -> str:
    """Einheitliche Apostrophe und Leerzeichen, griechisches Fragezeichen."""
    s = unicodedata.normalize("NFC", sentence.strip())
    for a in APOSTROPHES:
        s = s.replace(a, "’")
    s = s.replace("?", ";").replace(";", ";")  # U+037E → ;
    s = re.sub(r"\s+", " ", s)
    s = s.replace(" ,", ",").replace(" .", ".")
    return s


def tokenize(sentence: str) -> list[tuple[str, str, str]]:
    out = []
    for raw in sentence.split(" "):
        if not raw:
            continue
        m = PUNCT.match(raw)
        out.append((m.group(1), m.group(2), m.group(3)) if m else ("", raw, ""))
    return out


def lower(word: str) -> str:
    w = word.lower()
    return w[:-1] + "ς" if w.endswith("σ") else w


def fold(s: str) -> str:
    base = "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")
    return base.lower().replace("ς", "σ")


def vowel_groups(word: str) -> int:
    return len(re.findall(r"[αεηιουω]+", fold(word)))


def has_accent(word: str) -> bool:
    return any(c in "\u0301\u0344" for c in unicodedata.normalize("NFD", word))


def accent_ok(word: str) -> bool:
    """Mehrsilbige Wörter brauchen einen Akzent (wie der Inhaltstest der App)."""
    return vowel_groups(word) < 2 or has_accent(word)
