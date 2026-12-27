"""
essai_voix_italien.py — Essai de qualité des voix italiennes de Piper (ADR-041), à refaire avant tout changement de voix.

CE QU'IL FAIT : pour chaque modèle donné, il fait dire 30 mots isolés (vocabulaire d'enfant) et 6 phrases, puis les
fait réécouter par un logiciel de reconnaissance vocale (Whisper « small », langue « it »). Il compte les textes
reconnus et écrit un fichier d'écoute « Voix <modèle>.mp3 » (12 mots puis les 6 phrases) pour l'oreille de Mario.
POURQUOI DES MOTS ISOLÉS : c'est le cas difficile (une demi-seconde de son) et c'est ce que l'appli dit le plus.
USAGE :
  pip install piper-tts faster-whisper soundfile scipy
  télécharge les modèles (.onnx et .onnx.json) de https://huggingface.co/rhasspy/piper-voices (dossier it/it_IT) dans D
  python3 scripts/voix/essai_voix_italien.py it_IT-serena-medium it_IT-paola-medium …
RÉSULTATS DU 27/12/2026 : voir docs/ADR.md, ADR-041.
PIÈGE : « mamma » est souvent écrit « mama » par Whisper ; ce n'est pas une faute de la voix.
"""
import json, os, re, subprocess, sys, unicodedata, difflib
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from piper import PiperVoice
from piper.config import SynthesisConfig
from faster_whisper import WhisperModel
D = os.environ.get("VOIX_IT", "/tmp/piper-it")  # dossier des modèles Piper italiens
MOTS="ciao,grazie,sì,no,rosso,blu,verde,giallo,uno,due,tre,gatto,cane,mela,pane,latte,acqua,mamma,papà,casa,sole,luna,mano,occhio,libro,scuola,gelato,formaggio,farfalla,buongiorno".split(",")
PHRASES=["Ciao! Come ti chiami?","Mi chiamo Lily. E tu?","Il gatto è sul tavolo.","Mi piace il gelato al cioccolato.","Ascolta e tocca il disegno giusto.","Bravissima! Continua così!"]
def norm(t):
    t=unicodedata.normalize("NFD",t.lower()); t="".join(c for c in t if unicodedata.category(c)!="Mn")
    t=re.sub(r"\b(1|uno)\b","uno",t); t=t.replace("2","due").replace("3","tre")
    return re.sub(r"[^a-z ]","",t).strip()
def nettoyer(a,sr):
    n=max(1,int(sr*0.01)); e=np.sqrt(np.convolve(a**2,np.ones(n)/n,"same")); act=np.where(e>0.008)[0]
    if len(act): m=int(sr*0.06); a=a[max(0,act[0]-m):min(len(a),act[-1]+m)]
    return (a/(float(np.max(np.abs(a))) or 1.0)*0.84).astype("float32")
w=WhisperModel("small",device="cpu",compute_type="int8")
res={}
for nom in sys.argv[1:]:
    v=PiperVoice.load(f"{D}/{nom}.onnx"); sr=v.config.sample_rate
    def dire(t,lent):
        tt=t if t[-1] in ".!?" else t+"."
        tt=tt[0].upper()+tt[1:]
        return nettoyer(np.concatenate([c.audio_float_array for c in v.synthesize(tt,SynthesisConfig(length_scale=lent))]),sr)
    ok=0; rates=[]; morceaux=[]
    for m in MOTS:
        a=dire(m,1.22)
        s=resample_poly(np.concatenate([np.zeros(sr//3,dtype="float32"),a,np.zeros(sr//3,dtype="float32")]),16000,sr).astype("float32")
        seg,_=w.transcribe(s,language="it",beam_size=2,without_timestamps=True,condition_on_previous_text=False)
        ent=" ".join(x.text.strip() for x in seg)
        if norm(ent)==norm(m) or norm(ent).replace(" ","")==norm(m).replace(" ",""): ok+=1
        else: rates.append((m,ent))
        if m in ("ciao","grazie","rosso","gatto","mela","mamma","gelato","farfalla","buongiorno","sì","tre","acqua"): morceaux+= [a,np.zeros(int(sr*0.45),dtype="float32")]
    okp=0
    for p in PHRASES:
        a=dire(p,1.1)
        s=resample_poly(a,16000,sr).astype("float32")
        seg,_=w.transcribe(s,language="it",beam_size=2,without_timestamps=True,condition_on_previous_text=False)
        ent=" ".join(x.text.strip() for x in seg)
        r=difflib.SequenceMatcher(None,norm(p),norm(ent)).ratio()
        if r>=0.9: okp+=1
        else: rates.append((p,ent))
        morceaux+=[a,np.zeros(int(sr*0.6),dtype="float32")]
    sf.write(f"/tmp/{nom}.wav",np.concatenate(morceaux),sr)
    court=nom.replace("it_IT-","")
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",f"/tmp/{nom}.wav","-ac","1","-ar","22050","-codec:a","libmp3lame","-b:a","64k",f"/tmp/Voix {court}.mp3"],check=True)
    res[nom]={"mots":f"{ok}/30","phrases":f"{okp}/6","rates":rates}
    print(nom,res[nom],flush=True)
json.dump(res,open("/tmp/resultats.json","w"),ensure_ascii=False,indent=1)
