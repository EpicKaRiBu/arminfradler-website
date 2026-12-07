"""Papier-Figuren für die Laternen-Funde: EIN Bild (Sprite-Blatt 6x4) mit Armins ki_bild.py, Stilvorlage eule.webp.

  python geschichten/sternenkarte/werkzeug/figuren.py P:\\Kreativ-Werkstatt          # nur zeigen (trocken)
  python geschichten/sternenkarte/werkzeug/figuren.py P:\\Kreativ-Werkstatt --los    # erzeugen (final, 1536x1024)

Ergebnis: werkzeug/figuren-roh.png. Ausschneiden und Freistellen macht die Cloud-Seite.
"""
import subprocess, sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
DINGE = ["a small grey mouse peeking out", "a red knitted Christmas stocking with a white cuff", "a white snow hare sitting",
         "a small brown owl", "a red fly agaric mushroom with snow on its cap", "a single hazelnut", "a young roe deer standing",
         "a hedgehog curled up sleepily", "a red ladybug", "a round blue fish", "a small green frog asleep",
         "a glowing violet ice crystal cluster", "a little penguin", "a small bat hanging upside down", "an old golden key",
         "a snail with a spiral shell", "a golden eagle perched", "a small red picture book", "a red fox curled up asleep",
         "a little wind-up tin robot toy", "a brown teddy bear", "a small golden bell", "a star-shaped gingerbread cookie",
         "a red knitted mitten"]
MOTIV = ("A sprite sheet of 24 small separate characters and objects for a children's picture book game, in exactly the same art "
         "style as the reference image: soft layered paper-cut look, warm golden rim light, gentle painted paper textures, cute "
         "rounded shapes, friendly faces with big eyes. Arrange them in a strict grid of 6 columns and 4 rows, each item centered "
         "in its own cell with generous empty space around it, nothing touching or overlapping, no text, no labels, no numbers, "
         "no grid lines, no ground shadows, no snow ground. Background: one perfectly flat, uniform pure magenta color (#FF00FF) "
         "everywhere, no gradient, no texture, no vignette. Items from left to right, top to bottom: "
         + "; ".join(f"{i + 1} {d}" for i, d in enumerate(DINGE)) + ".")

def main():
    werk = Path(sys.argv[1]) / "werkzeuge" / "ki_bild.py"
    vorlage = HIER.parent / "spiel" / "bilder" / "eule.webp"
    cmd = [sys.executable, str(werk), str(HIER / "figuren-roh.png"), MOTIV, "--final", "--groesse", "1536x1024", "--bild", str(vorlage)]
    if "--los" not in sys.argv:
        cmd.append("--trocken")
    subprocess.run(cmd, check=True)

if __name__ == "__main__":
    main()
