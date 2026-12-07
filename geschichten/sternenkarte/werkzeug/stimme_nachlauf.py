"""Nachlauf Vorlesestimme (Überarbeitung Dez 2026): erzeugt nur die Sätze aus texte-neu.json.

  python geschichten/sternenkarte/werkzeug/stimme_nachlauf.py P:\\Kreativ-Werkstatt          # Plan
  python geschichten/sternenkarte/werkzeug/stimme_nachlauf.py P:\\Kreativ-Werkstatt --los    # erzeugen

Schreibt spiel/audio/<key>.mp3 (vorhandene werden übersprungen). index.json baut die Cloud-Seite.
Stimme und Anweisung wie stimme.py (gpt-4o-mini-tts, marin).
"""
import json, sys, time, urllib.error, urllib.request
from pathlib import Path

HIER = Path(__file__).resolve().parent
sys.path.insert(0, str(Path(sys.argv[1]) / "werkzeuge"))
from ki_bild import schluessel  # noqa: E402

MODELL, STIMME = "gpt-4o-mini-tts", "marin"
ANWEISUNG = ("Sprich Deutsch mit warmer, ruhiger Vorlesestimme für ein fünfjähriges Kind am Abend, wie eine liebevolle "
             "Erzählerin aus Österreich, ohne Dialekt. Langsam und deutlich, mit kleinen Pausen. Figuren leicht verstellt: "
             "der Mond verschnupft und näselnd, der Bär tief und brummig, das Eichhörnchen flink und hoch, die Eule weise, "
             "die Bienenkönigin verschlafen. Geräuschwörter wie Hatschi, Blubb, Chrrr spielerisch. Einzelne Wörter oder Zahlen "
             "klar und freundlich, wie beim Lesenlernen. Einzelne Silben oder Laute (wie Mmm, Sss, Ho, Nig) genau so kurz "
             "sprechen, wie sie geschrieben sind, als Laut, nicht buchstabiert. Kein Englisch-Akzent.")

def main():
    sys.stdout.reconfigure(encoding="utf-8")
    texte = json.loads((HIER / "texte-neu.json").read_text(encoding="utf-8"))
    ziel = HIER.parent / "spiel" / "audio"
    offen = [t for t in texte if not (ziel / f"{t['key']}.mp3").exists()]
    print(f"{len(texte)} Texte, {len(offen)} zu erzeugen, {sum(len(t['text']) for t in offen)} Zeichen")
    if "--los" not in sys.argv:
        return
    for i, t in enumerate(offen, 1):
        daten = json.dumps({"model": MODELL, "voice": STIMME, "input": t["text"], "instructions": ANWEISUNG, "response_format": "mp3"}).encode()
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
            except Exception as e:  # Netz
                print("Netzfehler", e); time.sleep(3)
        print(f"{i}/{len(offen)} {t['text'][:50]!r}")

if __name__ == "__main__":
    main()
