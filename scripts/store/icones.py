"""
icones.py — Fabrique l'icône de l'appli (toutes les tailles Android), l'écran de démarrage et l'icône 512 px de la
fiche Google Play.

ICÔNE « CIAO » (ADR-048, choisie par Mario le 28/12/2026 parmi douze propositions) : le mot « Ciao » en blanc sur un
fond vert en dégradé, souligné d'un trait vert clair, blanc, rouge. Plus de licorne sur l'icône (Mario : « les petits
cochons roses sur l'icône, ça ne va pas du tout »). La licorne reste un compagnon DANS l'appli.
AVANT (ADR-046, jusqu'au 28/12/2026) : la licorne sur le drapeau italien.

Lancer : `python3 scripts/store/icones.py` (besoin de Pillow seulement).
POLICE : store/sources/Poppins-BoldItalic.ttf (licence SIL OFL, libre d'emploi) — rangée dans le dépôt pour que le
script donne le même résultat sur toute machine. Elle ne sert qu'à dessiner l'icône, elle n'est pas dans l'appli.
ICÔNE ADAPTATIVE : le premier plan (ic_launcher_foreground.png) est un carré de 108 dp dont Android ne montre que
le centre (66 %) : le mot doit tenir dans ce centre (d'où `part` plus petit pour le premier plan). Le fond est le
dessin drawable/ic_launcher_background.xml (vert uni), écrit ici.
NE CHANGE PAS le nom des fichiers : le manifeste et Capacitor les référencent.
"""
import os
from PIL import Image, ImageDraw, ImageFont

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RES = os.path.join(RACINE, "android", "app", "src", "main", "res")
POLICE = os.path.join(RACINE, "store", "sources", "Poppins-BoldItalic.ttf")
VERT_HAUT, VERT_BAS = (0, 146, 70), (0, 110, 60)  # dégradé du fond, en diagonale
VERT_UNI = "#008541"  # fond de l'icône adaptative (Android ne sait pas faire simplement le dégradé en PNG ici)
VERT_CLAIR, BLANC, ROUGE = (120, 220, 160, 255), (255, 255, 255, 255), (206, 43, 55, 255)


def fond(l: int, h: int) -> Image.Image:
    """Rectangle au dégradé vert en diagonale. Dessiné petit puis agrandi : rapide, et un dégradé le supporte."""
    p = Image.new("RGB", (64, 64))
    px = p.load()
    for y in range(64):
        for x in range(64):
            t = (x + y) / 126
            px[x, y] = tuple(int(VERT_HAUT[i] + (VERT_BAS[i] - VERT_HAUT[i]) * t) for i in range(3))
    return p.resize((l, h), Image.BILINEAR).convert("RGBA")


def ciao(im: Image.Image, part: float) -> Image.Image:
    """Pose « Ciao » et son trait tricolore au centre de `im`, le mot occupant `part` de la largeur du plus petit côté."""
    l, h = im.size
    c = min(l, h)
    d = ImageDraw.Draw(im)
    police = ImageFont.truetype(POLICE, 100)
    taille = int(100 * c * part / d.textlength("Ciao", font=police))
    police = ImageFont.truetype(POLICE, taille)
    d.text((l // 2, h // 2 - int(taille * 0.18)), "Ciao", font=police, fill=BLANC, anchor="mm")
    lt, et, y = int(c * part * 0.68), max(2, int(taille * 0.12)), h // 2 + int(taille * 0.62)
    x0 = (l - lt) // 2
    d.rounded_rectangle((x0, y, x0 + lt, y + et), et // 2, fill=BLANC)
    d.rounded_rectangle((x0, y, x0 + lt // 3, y + et), et // 2, fill=VERT_CLAIR)
    d.rounded_rectangle((x0 + lt - lt // 3, y, x0 + lt, y + et), et // 2, fill=ROUGE)
    return im


def carre(cote: int, part: float, transparent: bool = False) -> Image.Image:
    return ciao(Image.new("RGBA", (cote, cote), (0, 0, 0, 0)) if transparent else fond(cote, cote), part)


def masque(cote: int, rayon: int) -> Image.Image:
    m = Image.new("L", (cote, cote), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, cote - 1, cote - 1), rayon, fill=255)
    return m


def main() -> None:
    for densite, base in {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}.items():
        d = os.path.join(RES, f"mipmap-{densite}")
        grand = carre(base * 4, 0.62)  # dessiné 4 fois plus grand puis réduit : bords nets
        rond = grand.copy(); rond.putalpha(masque(base * 4, base * 2))
        arrondi = grand.copy(); arrondi.putalpha(masque(base * 4, int(base * 4 * 0.22)))
        arrondi.resize((base, base), Image.LANCZOS).save(os.path.join(d, "ic_launcher.png"))
        rond.resize((base, base), Image.LANCZOS).save(os.path.join(d, "ic_launcher_round.png"))
        avant = int(base * 108 / 48)
        carre(avant * 4, 0.44, True).resize((avant, avant), Image.LANCZOS).save(os.path.join(d, "ic_launcher_foreground.png"))
    # Fond de l'icône adaptative : vert uni.
    with open(os.path.join(RES, "drawable", "ic_launcher_background.xml"), "w", encoding="utf-8") as f:
        f.write('<?xml version="1.0" encoding="utf-8"?>\n<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">\n'
                f'    <path android:fillColor="{VERT_UNI}" android:pathData="M0,0h108v108h-108z" />\n</vector>\n')
    for nom in ("ic_launcher.xml", "ic_launcher_round.xml"):
        with open(os.path.join(RES, "mipmap-anydpi-v26", nom), "w", encoding="utf-8") as f:
            f.write('<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n    <background android:drawable="@drawable/ic_launcher_background"/>\n    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n</adaptive-icon>\n')
    # Écrans de démarrage : mêmes tailles que les fichiers existants, même fond vert, « Ciao » au centre.
    for dossier in sorted(os.listdir(RES)):
        chemin = os.path.join(RES, dossier, "splash.png")
        if not os.path.exists(chemin):
            continue
        l, h = Image.open(chemin).size
        ciao(fond(l, h), 0.42).convert("RGB").save(chemin)
    carre(1024, 0.62).resize((512, 512), Image.LANCZOS).convert("RGB").save(os.path.join(RACINE, "store", "icone-512.png"))
    print("icônes, écrans de démarrage et store/icone-512.png écrits")


if __name__ == "__main__":
    main()
