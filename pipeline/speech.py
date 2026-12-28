"""Aufnahmen für alle griechischen Texte der App mit Azure Speech (neuronale Stimmen Athina und Nestoras).

Vorher:  npm run speech-texts        → pipeline/build/speech-texts.json (alle Texte, die die App vorliest)
Aufruf:  python pipeline/speech.py   → public/audio/<schlüssel>-<f|m>.mp3 und src/content/generated/audio.json
         python pipeline/speech.py --test   (nur prüfen, ob Schlüssel und Region stimmen)

Zugangsdaten stehen in pipeline/.env (AZURE_SPEECH_KEY, AZURE_SPEECH_REGION) und bleiben auf dem PC.
Schon vorhandene Dateien werden übersprungen: Das Skript kann jederzeit abgebrochen und neu gestartet werden.
Texte mit einer Stimme bekommen abwechselnd Athina oder Nestoras (fest nach Schlüssel), damit man beide oft hört.
"""
import json
import sys
import time
import unicodedata
import urllib.error
import urllib.request
from pathlib import Path
from xml.sax.saxutils import escape

HERE = Path(__file__).parent
ROOT = HERE.parent
AUDIO = ROOT / "public" / "audio"
MANIFEST = ROOT / "src" / "content" / "generated" / "audio.json"
TEXTS = HERE / "build" / "speech-texts.json"

VOICES = {"f": "el-GR-AthinaNeural", "m": "el-GR-NestorasNeural"}
FORMAT = "audio-24khz-48kbitrate-mono-mp3"


def speech_text(text: str) -> str:
    return " ".join(unicodedata.normalize("NFC", text).split())


def speech_key(text: str) -> str:
    """FNV-1a (32 Bit) über die UTF-8-Bytes, wie speechKey in src/domain/text.ts."""
    h = 0x811C9DC5
    for b in speech_text(text).encode("utf8"):
        h = ((h ^ b) * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


def load_env() -> tuple[str, str]:
    env = {}
    for line in (HERE / ".env").read_text(encoding="utf8").splitlines():
        if "=" in line and not line.lstrip().startswith("#"):
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip()
    key, region = env.get("AZURE_SPEECH_KEY", ""), env.get("AZURE_SPEECH_REGION", "")
    if not key or "EINFÜGEN" in key or not region:
        sys.exit("Bitte AZURE_SPEECH_KEY und AZURE_SPEECH_REGION in pipeline/.env eintragen.")
    return key, region


def synthesize(key: str, region: str, text: str, voice: str) -> bytes:
    ssml = f"<speak version='1.0' xml:lang='el-GR'><voice name='{voice}'>{escape(text)}</voice></speak>"
    req = urllib.request.Request(
        f"https://{region}.tts.speech.microsoft.com/cognitiveservices/v1",
        data=ssml.encode("utf8"),
        headers={
            "Ocp-Apim-Subscription-Key": key,
            "Content-Type": "application/ssml+xml",
            "X-Microsoft-OutputFormat": FORMAT,
            "User-Agent": "learngreek-pipeline",
        },
    )
    for attempt in range(8):
        try:
            with urllib.request.urlopen(req, timeout=60) as res:
                return res.read()
        except urllib.error.HTTPError as e:
            if e.code == 429 or e.code >= 500:
                # Gratis-Tarif: begrenzte Anfragen pro Minute → warten und erneut versuchen
                time.sleep(int(e.headers.get("Retry-After") or 0) or min(60, 5 * 2**attempt))
                continue
            raise SystemExit(f"Azure meldet {e.code}: {e.read()[:300]!r}")
        except (urllib.error.URLError, TimeoutError):
            time.sleep(5 * (attempt + 1))
    raise SystemExit("Azure antwortet nicht. Später erneut starten; Fertiges bleibt erhalten.")


def wanted() -> dict[str, tuple[str, list[str]]]:
    """Schlüssel → (Text, Stimmen)."""
    if not TEXTS.exists():
        sys.exit("Zuerst `npm run speech-texts` ausführen.")
    out: dict[str, tuple[str, list[str]]] = {}
    for item in json.loads(TEXTS.read_text(encoding="utf8")):
        k = speech_key(item["text"])
        if k in out and out[k][0] != speech_text(item["text"]):
            sys.exit(f"Schlüssel-Kollision: {out[k][0]!r} und {item['text']!r}")
        one = "f" if int(k, 16) % 2 == 0 else "m"
        out[k] = (speech_text(item["text"]), ["f", "m"] if item["voices"] == "both" else [one])
    return out


def write_manifest(keys: set[str]) -> None:
    """Welche Aufnahmen es gibt: Schlüssel → "f", "m" oder "fm". Nur für Texte, die die App noch verwendet."""
    have: dict[str, str] = {}
    for f in sorted(AUDIO.glob("*.mp3")):
        k, _, v = f.stem.partition("-")
        if k in keys:
            have[k] = "".join(sorted(have.get(k, "") + v))
    MANIFEST.write_text(json.dumps(have, separators=(",", ":"), sort_keys=True) + "\n", encoding="utf8")
    print(f"{len(have)} Texte mit Aufnahme → {MANIFEST.relative_to(ROOT)}")


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")  # Windows-Konsole: sonst scheitern Umlaute und Pfeile
    key, region = load_env()
    if "--test" in sys.argv:
        data = synthesize(key, region, "Γεια σου! Τι κάνεις;", VOICES["f"])
        print(f"Schlüssel ok: {len(data)} Bytes Testaufnahme")
        return
    AUDIO.mkdir(parents=True, exist_ok=True)
    jobs = [(k, t, v) for k, (t, vs) in wanted().items() for v in vs if not (AUDIO / f"{k}-{v}.mp3").exists()]
    chars = sum(len(t) for _, t, _ in jobs)
    print(f"{len(jobs)} Aufnahmen fehlen ({chars} Zeichen)")
    start = time.time()
    try:
        for i, (k, text, v) in enumerate(jobs, 1):
            (AUDIO / f"{k}-{v}.mp3").write_bytes(synthesize(key, region, text, VOICES[v]))
            if i % 50 == 0 or i == len(jobs):
                rate = i / (time.time() - start)
                print(f"  {i}/{len(jobs)} · noch ca. {(len(jobs) - i) / rate / 60:.0f} min", flush=True)
    finally:
        write_manifest(set(wanted()))


if __name__ == "__main__":
    main()
