"""Lädt die Rohdaten für die Inhalts-Pipeline nach pipeline/raw/ (nicht im Git).

Quellen und Lizenzen (siehe KONZEPT.md, Abschnitt 9):
- FrequencyWords (hermitdave), OpenSubtitles 2018, Griechisch: Häufigkeit gesprochener Sprache (CC BY-SA 4.0)
- Tatoeba: griechische Sätze mit deutscher Übersetzung (CC BY 2.0 FR)
- Wiktionary via kaikki.org: Grundformen, Beugungsformen, Genus (CC BY-SA 4.0)

Aufruf: python pipeline/fetch.py
"""
from pathlib import Path
import urllib.request

RAW = Path(__file__).parent / "raw"

SOURCES = {
    "el_50k.txt": "https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/el/el_50k.txt",
    "ell_sentences.tsv.bz2": "https://downloads.tatoeba.org/exports/per_language/ell/ell_sentences.tsv.bz2",
    "deu_sentences.tsv.bz2": "https://downloads.tatoeba.org/exports/per_language/deu/deu_sentences.tsv.bz2",
    "ell-deu_links.tsv.bz2": "https://downloads.tatoeba.org/exports/per_language/ell/ell-deu_links.tsv.bz2",
    "en-wikt-el.jsonl": "https://kaikki.org/dictionary/Greek/kaikki.org-dictionary-Greek.jsonl",
}


def main() -> None:
    RAW.mkdir(exist_ok=True)
    for name, url in SOURCES.items():
        target = RAW / name
        if target.exists():
            print(f"vorhanden: {name}")
            continue
        print(f"lade {name} …")
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (content pipeline)"})
        with urllib.request.urlopen(req) as res, open(target, "wb") as out:
            while chunk := res.read(1 << 20):
                out.write(chunk)
    print("fertig")


if __name__ == "__main__":
    main()
