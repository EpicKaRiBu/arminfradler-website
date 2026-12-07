"""Vorlesestimme für Flöckchens Sternenkarte über Armins OpenAI-API (gpt-4o-mini-tts).

  python projekte/privat-sternenkarte/stimme.py            # zeigt nur den Plan
  python projekte/privat-sternenkarte/stimme.py --los      # erzeugt fehlende MP3s

Liest texte.json, schreibt app/audio/<key>.mp3 und app/audio/index.json. Vorhandene Dateien werden übersprungen.
Schlüssel wie bei ki_bild.py (OPENAI_API_KEY). Kosten: rund 11.000 Zeichen, deutlich unter 1 Euro.
"""
import json
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(HIER.parent.parent / "werkzeuge"))
from ki_bild import schluessel  # noqa: E402

MODELL = "gpt-4o-mini-tts"
STIMME = "marin"
ANWEISUNG = ("Sprich Deutsch mit warmer, ruhiger Vorlesestimme für ein fünfjähriges Kind am Abend, wie eine liebevolle "
             "Erzählerin aus Österreich, ohne Dialekt. Langsam und deutlich, mit kleinen Pausen. Figuren leicht verstellt: "
             "der Mond verschnupft und näselnd, der Bär tief und brummig, das Eichhörnchen flink und hoch, die Eule weise, "
             "die Bienenkönigin verschlafen. Geräuschwörter wie Hatschi, Blubb, Chrrr spielerisch. Einzelne Wörter oder Zahlen "
             "klar und freundlich, wie beim Lesenlernen. Kein Englisch-Akzent.")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    texte = json.loads((HIER / "texte.json").read_text(encoding="utf-8"))
    ziel = HIER / "app" / "audio"
    ziel.mkdir(parents=True, exist_ok=True)
    offen = [t for t in texte if not (ziel / f"{t['key']}.mp3").exists()]
    print(f"{len(texte)} Texte, {len(offen)} zu erzeugen, {sum(len(t['text']) for t in offen)} Zeichen")
    if "--los" in sys.argv:
        for i, t in enumerate(offen, 1):
            daten = json.dumps({"model": MODELL, "voice": STIMME, "input": t["text"], "instructions": ANWEISUNG,
                                "response_format": "mp3"}).encode()
            for versuch in range(3):
                try:
                    req = urllib.request.Request("https://api.openai.com/v1/audio/speech", data=daten, method="POST",
                                                 headers={"Authorization": f"Bearer {schluessel()}", "Content-Type": "application/json"})
                    with urllib.request.urlopen(req, timeout=120) as r:
                        (ziel / f"{t['key']}.mp3").write_bytes(r.read())
                    break
                except urllib.error.HTTPError as e:
                    print("Fehler", e.code, e.read().decode(errors="replace")[:300])
                    if e.code in (401, 403, 429) and versuch == 2:
                        sys.exit(1)
                    time.sleep(3)
            print(f"{i}/{len(offen)} {t['text'][:50]!r}")
    vorhanden = {t["key"]: f"{t['key']}.mp3" for t in texte if (ziel / f"{t['key']}.mp3").exists()}
    (ziel / "index.json").write_text(json.dumps(vorhanden), encoding="utf-8")
    print("index.json:", len(vorhanden), "Aufnahmen")


if __name__ == "__main__":
    main()
