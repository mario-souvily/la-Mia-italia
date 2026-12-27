"""
generer_voix.py — Fabrique les VOIX ENREGISTRÉES de l'appli (public/voix/*.mp3) et leur table
(src/contenus/voix-enregistrees.json), à partir de la liste produite par scripts/voix/textes.ts (ADR-031).

POURQUOI : la synthèse vocale du téléphone change d'un appareil à l'autre et sonne parfois comme un robot. Mario ne
veut pas enregistrer les mots lui-même. On génère donc UNE FOIS, sur l'ordinateur, tous les mots et toutes les
phrases avec une voix de synthèse neuronale libre, puis on embarque les fichiers : même voix partout, hors ligne.

VOIX (ADR-041, choix de Mario du 27/12/2026) : Piper, modèle « it_IT-serena-medium » (italien, UNE SEULE voix de femme),
entraîné sur le jeu de données committa/serena-synthetic-it-27h, licence CC BY 4.0 → il faut CRÉDITER (page Crédits).
  - Lily, Max et tout le reste ont la même voix : le modèle n'a qu'une locutrice. Les entrées « m » (Max) gardent leur
    clé « m|texte » dans la table (le code de l'appli les demande ainsi), mais c'est la même voix.
CHOIX DU MODÈLE (essais du 27/12/2026, 30 mots isolés + 6 phrases, scripts/voix/essai_voix_italien.py) : serena-medium
28/30 et 6/6 ; serena-high 26/30 ; paola 17/30 ; Kokoro if_sara 13/30 ; riccardo 12/30 ; Kokoro im_nicola 10/30.
NE CHANGE PAS de voix sans refaire ces essais.

CONTRÔLE DE CHAQUE FICHIER (« générer puis vérifier ») : chaque enregistrement est réécouté par un logiciel de
reconnaissance vocale (Whisper). S'il n'entend pas le bon texte, on refait une prise (jusqu'à 5, avec de légères
variations). Les textes jamais reconnus sont listés dans scripts/voix/rapport.json avec ce qui a été entendu : un
mot isolé d'une demi-seconde est difficile à reconnaître même dit par une personne, donc « non reconnu » ne veut pas
dire « faux » ; ces fichiers sont gardés (meilleure prise) et signalés.

USAGE (à refaire après tout changement d'un texte italien ; ne refait que ce qui manque, `--tout` refait tout) :
  pip install piper-tts faster-whisper soundfile scipy
  npx tsx scripts/voix/textes.ts > /tmp/textes-voix.json
  python3 scripts/voix/generer_voix.py <dossier contenant it_IT-serena-medium.onnx et .onnx.json> /tmp/textes-voix.json
FICHIERS : mp3 mono 22 kHz 48 kb/s, silences coupés, volume normalisé ; nom = empreinte du texte (12 caractères).
"""
import difflib, hashlib, json, os, re, subprocess, sys, tempfile
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from piper import PiperVoice
from piper.config import SynthesisConfig
from faster_whisper import WhisperModel

RACINE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SORTIE = os.path.join(RACINE, "public", "voix")
TABLE = os.path.join(RACINE, "src", "contenus", "voix-enregistrees.json")
RAPPORT = os.path.join(RACINE, "scripts", "voix", "rapport.json")
import unicodedata
MODELE = "it_IT-serena-medium"
PRISES = 5

NOMBRES = "zero uno due tre quattro cinque sei sette otto nove dieci undici dodici tredici quattordici quindici sedici diciassette diciotto diciannove venti".split()
# Ce que la reconnaissance vocale peut écrire pour un mot juste (consonnes doubles, homophones, mots étrangers).
EQUIVALENTS = {"mama": "mamma", "papa": "papà", "the": "tè", "te": "tè", "si": "sì", "yoyo": "yo yo", "wurstel": "würstel", "taxi": "taxi", "bebe": "bebè", "bè": "bebè", "ok": "okay"}
# Nom italien des lettres, tel que Whisper peut l'écrire.
LETTRES = {"a": "a ah ha", "b": "b bi", "c": "c ci", "d": "d di", "e": "e eh è", "f": "f effe", "g": "g gi", "h": "h acca", "i": "i", "j": "j i lunga gei jay",
           "k": "k kappa cappa", "l": "l elle", "m": "m emme", "n": "n enne", "o": "o oh ho", "p": "p pi", "q": "q cu qu", "r": "r erre", "s": "s esse", "t": "t ti",
           "u": "u", "v": "v vu vi", "w": "w doppia vu vu doppia", "x": "x ics", "y": "y ipsilon", "z": "z zeta"}


def sans_accent(t: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", t) if unicodedata.category(c) != "Mn")


def normaliser(t: str) -> str:
    t = sans_accent(t.lower().replace("’", "'").replace("-", " ").replace("'", " "))
    t = re.sub(r"\d+", lambda m: NOMBRES[int(m.group())] if int(m.group()) < len(NOMBRES) else m.group(), t)
    t = re.sub(r"[^a-z0-9 ]", "", t)
    mots = [sans_accent(EQUIVALENTS.get(m, m)) for m in t.split()]
    return " ".join(mots)


def reconnu(attendu: str, entendu: str) -> float:
    """1.0 = le texte entendu est le bon ; sinon un score de ressemblance entre 0 et 1."""
    a, e = normaliser(attendu), normaliser(entendu)
    if len(attendu.strip()) == 1 and attendu.strip().isalpha():
        return 1.0 if re.sub(r"[^a-zè ]", "", entendu.lower()).strip() in LETTRES[attendu.strip().lower()].split() else 0.0
    if a == e or a.replace(" ", "") == e.replace(" ", ""):
        return 1.0
    return difflib.SequenceMatcher(None, a, e).ratio()


def pour_la_voix(texte: str) -> str:
    """Le texte donné au moteur : sans « … », et un point final pour qu'un mot isolé soit dit comme une phrase finie."""
    t = texte.replace("…", "").strip()
    if len(t) > 1 and t[-1] not in ".!?":
        t += "."
    return t[0].upper() + t[1:] if len(t) > 1 else t


def nettoyer(a: np.ndarray, sr: int) -> np.ndarray:
    """Coupe les silences du début et de la fin (en gardant 60 ms) et met le volume au même niveau partout."""
    n = max(1, int(sr * 0.01))
    energie = np.sqrt(np.convolve(a ** 2, np.ones(n) / n, "same"))
    actif = np.where(energie > 0.008)[0]
    if len(actif):
        marge = int(sr * 0.06)
        a = a[max(0, actif[0] - marge): min(len(a), actif[-1] + marge)]
    crete = float(np.max(np.abs(a))) or 1.0
    return (a / crete * 0.84).astype("float32")


def main(dossier: str, liste: str) -> None:
    textes = json.load(open(liste, encoding="utf-8"))
    table = {} if "--tout" in sys.argv or not os.path.exists(TABLE) else json.load(open(TABLE, encoding="utf-8"))
    rapport = {} if "--tout" in sys.argv or not os.path.exists(RAPPORT) else json.load(open(RAPPORT, encoding="utf-8"))
    os.makedirs(SORTIE, exist_ok=True)
    voix = PiperVoice.load(os.path.join(dossier, MODELE + ".onnx"))
    sr = voix.config.sample_rate
    fin = WhisperModel("small", device="cpu", compute_type="int8")  # modèles multilingues : « small.en » ne comprend que l'anglais
    rapide = WhisperModel("base", device="cpu", compute_type="int8")

    def ecouter(a: np.ndarray, attendu: str) -> tuple[float, str]:
        """Réécoute en deux temps : le petit modèle (rapide) d'abord ; s'il n'entend pas le bon texte, le grand tranche."""
        silence = np.zeros(sr // 3, dtype="float32")
        son = resample_poly(np.concatenate([silence, a, silence]), 16000, sr).astype("float32")
        meilleur = (-1.0, "")
        for modele in (rapide, fin):
            seg, _ = modele.transcribe(son, language="it", beam_size=2, without_timestamps=True, condition_on_previous_text=False)
            entendu = " ".join(x.text.strip() for x in seg)
            score = reconnu(attendu, entendu)
            if score > meilleur[0]:
                meilleur = (score, entendu)
            if score >= 1.0:
                break
        return meilleur

    voulues = set()
    faits = 0
    for n, e in enumerate(textes):
        texte, qui, sorte = e["texte"], e["voix"], e["sorte"]
        cle = texte if qui == "f" else f"{qui}|{texte}"
        voulues.add(cle)
        if cle in table and os.path.exists(os.path.join(SORTIE, table[cle] + ".mp3")):
            continue
        court = len(texte.split()) <= 3
        lenteur = 1.22 if sorte == "mot" else 1.12 if sorte == "phrase" else 1.08  # plus lent pour un mot seul
        meilleur = (-1.0, None, "")
        seuil = 1.0 if court else 0.9
        # Une seule voix (ADR-041) : pas de voix de secours. On refait seulement des prises, avec de légères variations.
        for prise in range(PRISES if court else 3):
            cfg = SynthesisConfig(length_scale=lenteur + 0.04 * (prise % 3), noise_scale=0.45 + 0.08 * prise, noise_w_scale=0.6 + 0.08 * prise)
            a = nettoyer(np.concatenate([c.audio_float_array for c in voix.synthesize(pour_la_voix(texte), cfg)]), sr)
            score, entendu = ecouter(a, texte)
            if score > meilleur[0]:
                meilleur = (score, a, entendu)
            if score >= seuil:
                break
        score, a, entendu = meilleur
        nom = hashlib.sha1(cle.encode("utf-8")).hexdigest()[:12]
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
            sf.write(tmp.name, a, sr)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp.name, "-ac", "1", "-ar", "22050", "-codec:a", "libmp3lame", "-b:a", "48k", os.path.join(SORTIE, nom + ".mp3")], check=True)
        os.unlink(tmp.name)
        table[cle] = nom
        if score >= seuil:
            rapport.pop(cle, None)
        else:
            rapport[cle] = {"entendu": entendu, "score": round(score, 2)}
        faits += 1
        if faits % 20 == 0:
            json.dump(table, open(TABLE, "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
            json.dump(rapport, open(RAPPORT, "w", encoding="utf-8"), ensure_ascii=False, indent=1, sort_keys=True)
            print(f"{n + 1}/{len(textes)} · {len(rapport)} à réécouter", flush=True)
    # Ménage : les textes qui ne sont plus dits par l'appli perdent leur fichier.
    for cle in [c for c in table if c not in voulues]:
        f = os.path.join(SORTIE, table.pop(cle) + ".mp3")
        if os.path.exists(f):
            os.unlink(f)
        rapport.pop(cle, None)
    json.dump(table, open(TABLE, "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
    json.dump(rapport, open(RAPPORT, "w", encoding="utf-8"), ensure_ascii=False, indent=1, sort_keys=True)
    print(f"FINI : {len(table)} enregistrements, {faits} nouveaux, {len(rapport)} non reconnus (scripts/voix/rapport.json)")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
