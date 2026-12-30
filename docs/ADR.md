# Journal des décisions (ADR)

## ADR-001 — Une seule appli, trois façons de l'ouvrir (15/12/2026)

**Décision** : un seul code web, livré en APK Android (sans Play Store), en PWA sur le PC de la maison et dans
une plaque « Anglais » de Clara. Dans Clara, l'appli s'ouvre en plein écran en mode enfant ; le micro de Clara
passe en « ne pas déranger » et la sortie demande le code parent (Clara voit les mails, l'agenda, les caméras).
Clara lit les progrès sans pouvoir les modifier.

**Alternatives rejetées**
- Plaque dans Clara seulement : rejeté, les enfants auraient accès à Clara et l'appli ne marcherait pas sans elle ni sur le téléphone.
- Appli native Android (Kotlin) : rejeté, deux codes à maintenir pour le PC et le téléphone.
- Play Store : rejeté par Mario (payant, inutile pour un usage familial).

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-002 — Next.js en export statique (15/12/2026)

**Décision** : `output: "export"` dans next.config.ts. L'APK embarque les pages ; aucune logique serveur Node.
La logique côté serveur passe par la base (règles RLS, fonctions SQL).

**Alternatives rejetées**
- Next.js avec serveur (routes API) : impossible à embarquer dans l'APK, et le téléphone dépendrait d'un serveur allumé.
- Vite + React sans Next.js : possible, mais le cahier des charges demande Next.js, et Mario le connaît.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-003 — APK construit par GitHub Actions, clé de test commune (15/12/2026)

**Décision** : à chaque envoi sur `main`, `.github/workflows/apk.yml` construit l'APK et le publie dans une
Release « Version de test N ». L'APK de test est signé avec `android/cles/test.keystore` (mot de passe public
« android »), gardée dans le dépôt privé : la même clé partout, donc chaque version s'installe par-dessus la
précédente. Avant l'usage réel par les enfants, une clé définitive de Mario remplacera la clé de test : son
fichier et ses mots de passe iront dans les secrets GitHub (MLEW_KEYSTORE_FILE, MLEW_KEYSTORE_PASSWORD,
MLEW_KEY_ALIAS, MLEW_KEY_PASSWORD), saisis par Mario lui-même.

**Alternatives rejetées**
- Android Studio sur les PC de Mario : plusieurs gigaoctets à installer sur deux PC ; utile seulement pour déboguer du code Android natif.
- Clé de debug générée par le runner à chaque construction : chaque APK aurait une clé différente, aucune mise à jour ne s'installerait par-dessus.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-004 — Base Supabase en région Europe (15/12/2026)

**Décision** : Supabase gratuit, région Europe (validé par Mario). Le téléphone sort de la maison : la base doit
être joignable de partout. Données minimales (prénom ou pseudo, année de naissance, progrès). Le projet sera
créé en phase 3.

**Alternatives rejetées**
- PostgreSQL sur le Windows Server de Mario : il faudrait l'ouvrir sur Internet ou passer par un VPN.

**Limites connues** : projet gratuit mis en pause après une semaine sans activité ; pas de sauvegarde automatique (export hebdomadaire prévu).

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-005 — Compagnons : dessins originaux uniquement

**Décision** : les compagnons (chat, chien, lapin, licorne, loup, poisson, abeille, papillon, tortue × rose, violet, vert, bleu, jaune) sont des dessins SVG faits pour l'appli (`src/composants/Compagnon.tsx`).

**Alternatives écartées** : personnages existants demandés (« Mini », « Elsa ») — ce sont des personnages protégés de Disney ; images trouvées sur Internet — droits inconnus.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-006 — Choix du compagnon enregistré sur l'appareil, en attendant Supabase

**Décision** : chaque enfant choisit son compagnon dans l'appli ; le choix est enregistré sur l'appareil (localStorage, `src/donnees/stockage.ts`) et l'accueil se met à jour tout de suite (évènement `mlew-compagnon`). Les deux profils (Alessia, Eléanor) sont fixés dans `src/donnees/enfants.ts`.

**Pourquoi** : Mario veut que ses filles choisissent elles-mêmes, sans attendre la phase 3 (base de données). Aucun compte ni réseau n'est nécessaire.

**Limite connue** : le choix fait sur le téléphone n'apparaît pas sur le PC tant que Supabase n'est pas branché (phase 3). Désinstaller l'APK efface le choix.

**Évolution prévue** : en phase 3, `stockage.ts` envoie aussi le choix vers Supabase ; les écrans ne changent pas. `enfants.ts` disparaît au profit de l'espace parent.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-007 — Version 0.3 « fonctionnelle » : tout sur l'appareil, voix du téléphone, images emoji

**Décision** (15/12/2026, demande de Mario : « je veux que l'app soit fonctionnelle pour ce soir ») :
- parcours complet sans serveur : accueil → rituel du jour → carte des îles → leçon (découverte + jeu « Listen and find ») → bravo ; révision « Play again » ; espace parent ;
- progrès, compagnon et réglages enregistrés sur l'appareil (`src/donnees/stockage.ts`, ADR-006) ;
- voix : plugin `@capacitor-community/text-to-speech` dans l'APK (la WebView Android n'a pas speechSynthesis), speechSynthesis sur PC ;
- images : emoji du système + dessins SVG (couleurs, chiffres, compagnons), `src/contenus/images.ts` ;
- version PC : zip publié avec chaque version (site statique + `Lancer-My-Little-English-World.cmd`, serveur local port 3333).

**Alternatives écartées pour ce soir** : Supabase (demande la création du projet par Mario, prévu phase 3) ; fichiers audio Piper (phase 4) ; illustrations dessinées (trop longues à produire pour 148 mots).

**Conséquences** : progrès séparés entre téléphone et PC jusqu'à Supabase ; la qualité de la voix dépend du moteur installé sur le téléphone.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-008 — Partage entre appareils : code famille + Supabase, sans compte

**Décision** (15/12/2026, demande de Mario : « il faut partager la progression ») :
- un « code famille » (24 caractères aléatoires) créé dans l'espace parent du premier appareil, tapé sur les autres ;
- base Supabase en Europe : une table `mlew_familles` FERMÉE (RLS sans règle), accessible seulement par
  `mlew_lire(code)` et `mlew_ecrire(code, données)` ; la base ne garde que l'empreinte SHA-256 du code
  (`supabase/migrations/001_partage_famille.sql`) ;
- synchronisation à l'ouverture, au retour sur l'appli, et 3 s après chaque changement ; fusion sans perte
  (`src/donnees/fusion.ts`) : plus récent pour compagnon/réglages, meilleur score et union pour les progrès ;
- appel direct de l'API REST (fetch) : pas de bibliothèque supabase-js à embarquer.

**Alternatives écartées** : comptes Supabase Auth avec e-mail (donnée personnelle de plus, mot de passe à gérer
par des enfants) ; accès direct à la table avec RLS par code (le code circulerait en clair dans les filtres
d'URL et les journaux) ; base sur le Windows Server de Mario (à ouvrir sur Internet).

**Limites connues** : compteurs de réponses fusionnés par maximum (pas exactement la somme) ; quiconque a le
code voit les progrès (prénoms + progrès seulement).

**État au 15/12/2026** : code prêt et testé avec une base simulée ; `config-partage.ts` vide tant que le projet
Supabase n'est pas créé (création à faire valider par Mario).

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-009 — Images réalistes 3D (Fluent Emoji 3D, Microsoft, MIT) et 20 catégories

**Décision** (15/12/2026, demandes de Mario : catégories d'aliments, « de vraies images » pour fruits, légumes, couverts, objets) :
- vocabulaire porté à 202 mots en 20 îles : fruits, légumes, aliments, goûter et boissons, à table (couverts et repas), vêtements, transports ajoutés ;
- chaque mot a une image 3D réaliste fabriquée par `scripts/images/generer_images.py` depuis les Fluent Emoji 3D (MIT, licence copiée dans `public/images/mots/`) ; webp 256 px, 1,4 Mo en tout, embarqué dans l'APK (marche hors ligne) ;
- couleurs et chiffres restent dessinés (tache de couleur, chiffre + points à compter).

**Alternatives écartées** : photos (Unsplash, Pexels, Wikimedia) — pas téléchargeables depuis l'environnement de construction, licences et styles hétérogènes, fonds chargés qui gênent un enfant de 4 ans ; jeu de données Fruits-360 (photos réelles) — ne couvre que fruits et légumes, styles mélangés avec le reste ; emoji du système — rendu différent selon le téléphone.

**Évolution possible** : remplacer une image par une photo = déposer un fichier dans `public/images/mots/` sous le même nom.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-010 — Famille jusqu'à 4 enfants, prénoms saisis par le parent (21/12/2026)

**Décision** : l'appli exportée en HTML statique génère les écrans pour 4 « emplacements » fixes
(`alessia`, `eleanor`, `enfant3`, `enfant4`, dans `src/donnees/enfants.ts`). Le parent choisit dans l'espace parent
quels emplacements sont utilisés et leur prénom (ajouter, renommer, retirer). La liste est enregistrée sur
l'appareil (`mlew.famille`, `stockage.ts`) et partagée entre appareils : le plus récent gagne (`fusion.ts`).
Sans liste enregistrée : Alessia et Eléanor. Seul le prénom est demandé.

**Alternatives écartées** : routes dynamiques (impossibles en export statique : chaque adresse doit exister au
build) ; adresse avec paramètre `?enfant=` (casse la navigation et les liens de l'APK) ; liste fixe en dur dans
le code (le parent ne pourrait pas ajouter d'enfant sans nouvelle version).

**Conséquences** : le compagnon et le niveau par défaut d'Alessia/Eléanor ne valent que pour leur prénom d'origine ;
un nouvel enfant reçoit chat rose et niveau « petit ». Ajouter ou retirer un enfant remet ses progrès à zéro
(remise à zéro datée) pour que le partage ne ramène pas d'anciens progrès dans un emplacement réutilisé.
Au moins un enfant reste toujours.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-019 — Contes lus par de vraies voix (LibriVox) à la place des histoires écrites par nous (21/12/2026) [les deux contes de départ ont été remplacés par l'ADR-021]

**Décision** (demande de Mario : « les histoires et les chansons sont nulles, il me faut de vraies histoires et de
vraies chansons, des sources qui existent déjà ») :
- les 4 histoires écrites pour l'appli (carotte, boîte, pingouin, Nounours) sont RETIRÉES (elles restent dans l'historique git, ADR-015/018) ;
- elles sont remplacées par des CONTES enregistrés par des lecteurs humains, tirés de **LibriVox** (recordings dédiés au
  domaine public, textes du domaine public). Fichiers : `public/audio/histoires/*.mp3` ; données : `src/contenus/contes-audio.ts` ;
  lecteur : `LecteurConte` dans `src/composants/Histoires.tsx` (balise `<audio>`, la page suit le temps de lecture).
- sources actuelles : « The Story of the Three Little Pigs » (L. Leslie Brooke), lue par Rachel, LibriVox *Children's Short Works Vol. 006* ;
  « The Three Billy Goats Gruff » (conte norvégien traduit par Dasent), lu par Patty Cunningham, *Children's Short Works Vol. 002*.
  API du catalogue : `https://librivox.org/api/feed/audiobooks?format=json&extended=1&title=^...` (sans clé ; mettre un délai entre les requêtes ;
  se lancer avec `curl`, pas avec urllib, qui reçoit un 403).
- fabrication d'un fichier : télécharger le mp3 d'archive.org, couper l'introduction/la fin du lecteur avec `ffmpeg -ss … -to …`
  (mono, 22 kHz, 40 kb/s : ~1 Mo par conte), transcrire avec faster-whisper (`base.en`, horodatage mot à mot) pour trouver les
  secondes de début de chaque page, corriger le texte à la main.

**Alternatives écartées** : synthèse vocale du téléphone (ne sait pas raconter ni chanter, c'est ce que Mario a rejeté) ;
enregistrer les voix nous-mêmes (« pas viable », Mario) ; Storynory (voix de comédiens excellentes, mais licence payante pour une appli) ;
IA générative de voix (Kokoro, Apache 2.0, serait possible pour lire du texte mais pas pour chanter) ; Spotify ou YouTube (liens externes interdits côté enfant).

**Limites connues** : l'anglais de ces contes est celui du XIXe siècle (« burn », « gobble ») : ce n'est pas du vocabulaire de leçon, c'est de
l'écoute et de l'imprégnation ; une version d'enfants (4 ans) plus simple reste à chercher. Les contes parlent d'un loup mangeur de cochons et d'un
troll chassé par un bouc : à valider par Mario. Les minutages viennent d'une transcription automatique : refaire tous les `debut` si on change un fichier.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-020 — Chansons : enregistrements chantés LibriVox à la place des comptines « jouées » par la synthèse vocale (21/12/2026)

**Décision** : les 3 anciennes comptines (Twinkle, Baa baa black sheep, One two buckle my shoe), dites par la synthèse vocale avec un air de
quelques notes, sont RETIRÉES. Elles sont remplacées par 4 chansons CHANTÉES par Carol Stripling (LibriVox, recueil *The Baby's Songbook*, d'après
Walter Crane, 1877-1889 : textes et airs du domaine public ; enregistrement dédié au domaine public) : Baa baa black sheep, Hot cross buns,
Hickory dickory dock, Here we go round the mulberry bush. Source : https://librivox.org/the-babys-songbook-by-walter-crane/ (archive.org :
`babys_songbook_1102_librivox`, fichiers `babyssongbook_NN_crane_64kb.mp3` n° 02, 06, 07, 09). Même mécanique que les contes (ADR-019) :
`contes-audio.ts`, `LecteurConte` ; l'écran de fin dit « Sung by … ».
Fabrication : annonce du lecteur coupée (`ffmpeg -ss … -t …`, mono, 22 kHz, 40 kb/s, fondu en entrée/sortie) ; minutages par faster-whisper `small.en`
SANS `vad_filter` (le modèle `base.en` rate le chant) ; le texte affiché est celui de l'enregistrement.

**Alternatives écartées** : Wikimedia Commons (fichiers CC0/CC BY-SA, mais limite de débit 429 sur les téléchargements, qualité et nature « chantée »
non vérifiées, attribution à gérer) ; enregistrements de 1889-1890 (qualité trop mauvaise) ; Oranges and lemons (même recueil, mais finit par « chop off your head ») ;
synthèse vocale (ne sait pas chanter).

**Limites connues** : une seule voix de chanteuse, accompagnement au piano, style 1900 (pas des chansons « modernes » avec gestes) ; Twinkle Twinkle et
les chansons de comptage manquent encore (un Twinkle CC0 existe sur Commons : « Twinkle Twinkle Little Star - sung with full lyrics.ogg »). Les mots de
Hot cross buns ont été restitués à partir du chant (les répétitions sont celles de l'enregistrement).

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-021 — Histoires pour tout-petits : contes de Beatrix Potter (LibriVox) à la place des trois cochons et des trois boucs (21/12/2026)

**Décision** (demande de Mario : « il faut des histoires prévues pour leur âge », puis « 15 à 20 histoires ») :
- *The Three Little Pigs* et *The Three Billy Goats Gruff* (ADR-019) sont RETIRÉS : loup qui mange, troll jeté à l'eau, trop dur pour des enfants de 4 et 6 ans.
- Ils sont remplacés par 11 contes de **Beatrix Potter** (1902-1913, domaine public), enregistrement LibriVox *Peter Rabbit and Other Tales*
  (https://librivox.org/peter-rabbit-and-other-tales-by-beatrix-potter/ ; archive.org `thetaleofpeterrabbitandothers_2008_librivox`, fichiers
  `peterrabbitandothertales_NN_potter_64kb.mp3`) : Pierre Lapin (01), Tom le chaton (02), Benjamin Lapin (04), Mme Tiggy-Winkle (07), Les deux vilaines
  souris (08), La souris de la ville et de la campagne (09), Jeremy la grenouille (10), Mme Tittlemouse (11), Miss Moppet (12), Ginger et Pickles (14),
  Timmy Tiptoes (15). Lecteurs : Julian Pratley, Valentina Vocelli, Jenn Broda, Rina Salmon, Nan Dodge, Adrian Stephens, Bianca Mattison-Amos, Ree Evans, MichaelMaggs.
- ÉCARTÉS après lecture de la transcription : *Squirrel Nutkin* (le hibou veut l'écorcher), *Fierce Bad Rabbit* (un chasseur tire au fusil), *Flopsy Bunnies*
  (« je vais les écorcher »), *Jemima Puddle-Duck* (le renard veut la manger), *Mr Tod* (trop long et dur). *Tailor of Gloucester* (23 min, gentil, conte de Noël) et
  *Pie and Patty Pan* (18 min) sont possibles mais longs : à ajouter si Mario le veut.
- Fabrication : même chaîne qu'ADR-019 (ffmpeg mono 22 kHz **28 kb/s**, `small.en`), script de génération gardé hors du dépôt (voir PIEGES.md). Total audio : environ 15 Mo.
- **À valider par Mario** : *Pierre Lapin* dit que le papa de Peter « a été mis dans une tarte » ; *Benjamin Lapin* finit par une fessée avec une badine. Si c'est trop, retire l'entrée dans `contes-audio.ts` et le mp3.

**Règle pour tout contenu futur** : lis la transcription AVANT d'ajouter un conte. Aucune violence (animal mangé ou écorché, arme, enfant qui souffre).

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

**Mise à jour du 26/12/2026** : *Pierre Lapin* retiré sur décision de Mario avant la sortie publique (le père « mis en tourte »). Les chansons de Noël aux paroles chrétiennes sont gardées (même décision). *Benjamin Lapin* retiré le même jour (fessée à la fin). Il reste 9 histoires enregistrées.

## ADR-022 — Fin de jeu qui encourage : feu d'artifice, ballons, messages (21/12/2026)

**Décision** (demande de Mario) : `Bravo.tsx` montre un message selon les étoiles. 3 étoiles = feu d'artifice + ballons qui éclatent + « Bravo, continue comme ça, c'est super ! » ;
2 étoiles = feu d'artifice plus court + « C'est bien ! Continue, tu progresses de plus en plus ! » ; 1 étoile = PAS de feu d'artifice, des petits cœurs et
« Ne te décourage pas ! À chaque essai, tu apprends. Tu vas y arriver ! ». La voix dit la même phrase (français puis anglais). Animation : `Celebration.tsx` (canvas, sans fichier ni bibliothèque), son « pop » WebAudio (`sonPop`).
**Alternatives écartées** : bibliothèque de confettis (poids, licence) ; images ou vidéos (poids de l'APK).
**Règle** : jamais de message qui culpabilise, même à 1 étoile. L'animation respecte « moins de mouvement » de l'appareil.
**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-023 — Mise à jour de l'APK : bouton « Chercher une mise à jour » dans l'espace parent (21/12/2026)

**Décision** : l'espace parent affiche la version installée (`test-NN`, numéro de build GitHub Actions, écrit dans le code à la construction) et un bouton qui ouvre
la page « Releases » du dépôt dans le navigateur du téléphone. Le parent compare les numéros, télécharge le dernier `.apk` et l'installe par-dessus (un appui). `versionCode` Android = numéro de build.
**Alternatives écartées** : (1) installation automatique : Android l'interdit sans appui de l'adulte ; (2) détection automatique « mise à jour disponible » : le dépôt est PRIVÉ, il faudrait mettre une clé GitHub dans l'appli (interdit : jamais de clé dans l'appli ni le dépôt) ;
(3) Google Play en test interne : seule vraie mise à jour automatique, mais compte développeur payant (environ 25 €, une fois) et passage par Google : à reprendre si Mario le décide.
**Pour avoir la détection automatique un jour** : il faut un fichier de version PUBLIC (autre dépôt public, ou rendre le dépôt public) que l'appli pourrait lire sans clé ; décision de Mario (le dépôt contient les prénoms par défaut des enfants).
**Mise à jour du 21/12/2026 (Mario : « l'APK est à moi, c'est mon repo »)** : détection automatique ajoutée sur DEMANDE de Mario. Une clé GitHub « fine-grained », limitée à ce dépôt, droit
« Contents : lecture seule », est enregistrée par Mario comme SECRET du dépôt (`MLEW_LECTURE_TOKEN`, jamais dans le code ni dans le chat). Le workflow la glisse dans l'APK SEULEMENT (les zips PC et Clara sont reconstruits sans elle).
Risque accepté : quelqu'un qui récupère l'APK peut en extraire la clé et LIRE le dépôt (aucune écriture possible). Sans le secret, l'appli garde le simple bouton. Si le dépôt devient public ou si Google Play est utilisé, supprime la clé.
Le téléchargement de l'APK reste un appui du parent (Android l'impose).
**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-024 — 12 chansons de plus : « The Baby's Opera » chanté par Jenn Broda (21/12/2026)

**Décision** (demande de Mario : « il n'y a pas assez de musique ») : ajout de 12 chansons CHANTÉES par Jenn Broda (LibriVox, recueil *The Baby's Opera* de Walter Crane, domaine public ;
https://librivox.org/the-babys-opera-by-walter-crane/ ; archive.org `thebabysopera_2103_librivox`, fichiers `babysopera_NN_crane_64kb.mp3`) : Girls and boys (01), I saw three ships (08), Little Jack Horner (17),
The jolly miller (19), Little Bo-Peep (21), There was a lady loved a swine (24), Over the hills and far away (25), I had a little nut tree (27), Jack and Jill (33), Dance a baby diddy (34), Old King Cole (36), Hey diddle diddle (37).
Avec les 4 chansons de l'ADR-020 : 16 chansons. Fabrication : annonce de la chanteuse coupée, mono 22 kHz 40 kb/s, ffmpeg.
**Écartées (violence)** : Oranges and Lemons (« chop off your head »), Three Blind Mice, Ding Dong Bell, Cock Robin, Three Children, Tom the Piper's Son, Ye Frog's Wooing, Hush-a-by Baby (le bébé tombe), Song of Sixpence (nez pincé).
**Limite connue** : les pages sont minutées en répartissant le temps selon la longueur des paroles (Bo-Peep : relevé à la main) ; un décalage d'1 à 2 secondes est possible. Les paroles sont les paroles traditionnelles ; l'enregistrement peut en varier d'un mot.
Manque encore : Twinkle Twinkle (le fichier libre de Wikimedia Commons est inaccessible depuis ici : erreur 429).
**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-011 — Consignes en français d'abord, puis en anglais au fil des îles

**Décision** (15/12/2026, validée par Mario) : les mots à apprendre restent en anglais, avec image et traduction française dite ; les consignes (« Écoute le mot, et touche le bon dessin »…) sont dites en français tant que l'enfant a terminé moins de 3 îles, en français puis en anglais de 3 à 7 îles, en anglais seul à partir de 8 (`src/metier/consignes.ts`). Une ligne en français s'affiche sous les titres anglais tant que le mode n'est pas « anglais ».

**Alternatives écartées** : tout en anglais (des enfants de 4-6 ans qui ne lisent pas ne comprendraient pas ce qu'on attend d'elles) ; tout traduit en permanence (elles n'apprendraient jamais les petites phrases de classe).

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-012 — Vérifier la prononciation au micro (« Say it! »)

**Décision** (15/12/2026, demande de Mario : savoir si sa fille prononce bien) : dans la découverte, un bouton micro « Say it! » écoute l'enfant et compare ce qui est reconnu au mot attendu (`src/metier/ecoute.ts`, `src/metier/prononciation.ts`, `src/composants/DireLeMot.tsx`).
- reconnaissance : plugin @capacitor-community/speech-recognition dans l'APK (service du téléphone), SpeechRecognition du navigateur sur PC ;
- verdict INDULGENT (5 propositions, homophones, 70 % de ressemblance pour un mot, 60 % des mots pour une phrase) ; jamais bloquant : au 3e essai raté, « on continue » ;
- aucun son conservé : seulement réussi / pas réussi par mot (`progres.oral`), visible dans l'espace parent ; désactivable dans l'espace parent.

**Alternatives écartées** : enregistrer la voix et la rejouer (stockage de voix d'enfant, sans verdict) ; modèle de reconnaissance embarqué (Whisper : APK beaucoup plus lourd, lent sur téléphone) ; notation phonétique fine (les services grand public ne donnent pas de score de prononciation fiable pour des voix d'enfants).

**Limites** : la reconnaissance vocale comprend mal les jeunes enfants ; la voix peut être envoyée au service de reconnaissance (Google) pour transcription — indiqué dans l'espace parent.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-013 — Ordre du plus simple au plus difficile, leçons de 4 mots au plus, images parlantes

**Décision** (15/12/2026, retour de Mario après la première leçon d'Alessia : « good morning, good night, c'est trop compliqué pour commencer » ; « merci avec des fleurs, un enfant de 3 ans ne peut pas associer ») :
- 25 îles réordonnées : Hello! (Hello, Bye-bye, Yes, No, Thank you) → couleurs (primaires d'abord) → chiffres → animaux → fruits → famille… → les phrases (« What's your name? ») en dernier ; « Good morning / Good night » passent dans « Day and night », « Please / Sorry / You're welcome / Goodbye » dans une île « Magic words » plus loin ;
- leçons de 4 mots au plus (66 leçons) ;
- chaque image doit MONTRER le mot à un enfant de 3-4 ans : planche de contrôle de toutes les images revue ; corrigées : Thank you = cadeau + sourire, Please = mains tendues + biscuit, Hello = sourire + main qui salue, Bye-bye = main + porte, milk = vache + verre ; mots impossibles à montrer remplacés (tummy → teeth, table → sofa, towel → television) ; mots qui se ressemblent en image (mummy / sister) jamais dans la même leçon.

**Règle** : avant d'ajouter un mot, vérifie que son image se comprend SANS le mot écrit ; sinon, choisis un autre mot.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-014 — Alignement sur ce qui marche pour les 3-7 ans (recherche du 15/12/2026)

**Sources** : recommandations « Les langues vivantes étrangères à l'école maternelle » (BO n° 22 du 29/05/2019) ; revue systématique Thieme et al. (Univ. d'Amsterdam, 2021) sur les programmes de langue étrangère en petite enfance ; revue Vrček et al. 2024 (TPR, musique, jeu) ; travaux sur le rappel espacé chez les enfants d'âge préscolaire (Leonard, Karpicke, Gordon) ; étude NBER/IZA 2025 sur le sous-titrage.

**Décisions** :
- oral d'abord, aucune lecture exigée ; séances courtes (4 mots, pause proposée après 3 leçons dans la journée, jamais imposée) ;
- rappel espacé : des mots anciens reviennent dans chaque jeu (1 petit / 2 grand) ; « Play again » ;
- micro : 3 essais, puis « on passe au suivant, on y reviendra plus tard » → le mot REVIENT à la fin de la leçon (une fois), puis dans les leçons suivantes (2 mots « à redire » au plus) tant qu'il n'a jamais été réussi ;
- geste : pour les actions, émotions et le corps, « Fais le geste en disant le mot » ;
- bienveillance : jamais de blocage ni de « faux », français gardé comme appui (les règles « langue étrangère seulement » nuisent à la motivation).

**Non couvert par l'appli (limites assumées)** : chansons, comptines, histoires, interaction avec un adulte ; exposition massive à l'anglais (dessins animés en VO), principal facteur des pays qui réussissent.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-015 — Histoires et comptines

**Décision** (15/12/2026, demande de Mario après la recherche ADR-014) : écran « Stories and songs » (bouton sur la carte) avec 3 histoires originales « sandwich » (français + mots anglais appris, micro à chaque page) et 3 comptines anglaises du domaine public (Twinkle twinkle 1806, Baa baa black sheep 1744, One two buckle my shoe 1805), dites ligne par ligne, l'air joué en notes avant chaque ligne (`src/contenus/histoires.ts`, `src/composants/Histoires.tsx`).

**Alternatives écartées** : chansons enregistrées (aucun enregistrement libre téléchargeable depuis l'environnement de construction ; les chansons récentes sont protégées) ; faire « chanter » la synthèse vocale (elle ne sait pas).

**Limite** : les comptines sont DITES, pas chantées. Évolution possible : déposer de vrais enregistrements libres ou faits maison dans `public/` et les jouer à la place de la voix.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-016 — Dans Clara : la même appli, servie sous /anglais, en mode enfant

**Décision** (15/12/2026) : Clara sert une copie de l'export statique construite avec `NEXT_PUBLIC_BASE=/anglais` (`npm run build:clara`), rangée dans `clara/web/public/anglais/`, et l'ouvre plein écran dans un cadre (voir ADR-074 de Clara). Chaque version publie aussi `my-little-english-world-clara-N.zip` : pour mettre à jour, remplace le contenu de `clara/web/public/anglais/` puis `npm run build` dans Clara.

**Alternatives écartées** : réécrire l'appli en plaque React dans Clara (deux codes à maintenir) ; pointer Clara vers une adresse en ligne (pas encore d'hébergement, et dépendance à Internet).

**Conséquence** : Clara (http://localhost:8787) est un « appareil » de plus : ses progrès sont séparés tant que le partage n'est pas branché.

**NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-017 — Micro « Say it! » retiré ; voix dite en phrases regroupées (17/12/2026)

**Décision.** Le bouton micro « Say it! » et toute la vérification de prononciation sont retirés (composant
`DireLeMot`, `metier/ecoute.ts`, `metier/prononciation.ts`, plugin `@capacitor-community/speech-recognition`,
réglage parent « Vérifier la prononciation »). L'enfant entend le mot et le répète à voix haute, sans être
jugé. Dans `voix.ts`, `direSuite` regroupe les morceaux voisins de même langue en une seule phrase
(`regrouper`), et la hauteur de voix (pitch) reste à 1.

**Pourquoi.** Essai réel de Mario le 17/12/2026 : la reconnaissance vocale du téléphone le comprend, lui,
mais répond presque toujours « je n'ai pas bien compris » à ses filles (4 et 6 ans). Les moteurs de
reconnaissance sont entraînés sur des voix d'adultes : voix aiguës, mots courts, enfant qui tarde à parler.
Un enfant corrigé à tort se décourage, ce qui va contre le but (ADR-014). Le bouton répondait aussi mal au
toucher. La voix était saccadée : chaque morceau était un appel séparé au moteur Android, qui rechargeait
sa voix à chaque changement.

**Rejeté.**
- *Écoute automatique sans bouton.* Même moteur, même échec sur les voix d'enfants.
- *Seuil de tolérance plus bas.* Le moteur ne renvoie souvent AUCUN texte : il n'y a rien à comparer.
- *Moteur dédié aux enfants.* Payant ou hors ligne lourd ; à rouvrir seulement si un moteur gratuit fiable
  pour les voix d'enfants existe.

Remplace l'ADR-012 et la partie « mot raté au micro qui revient plus tard » de l'ADR-014 (le rappel espacé
dans les jeux reste). Le champ `oral` des progrès est gardé, obsolète, pour lire les anciennes données.

NE PAS REVENIR SUR CE CHOIX sans validation humaine.

## ADR-018 — Histoires refaites et lecture continue (17/12/2026)

**Décision.** Le lecteur d'histoires lit tout d'une traite, comme un livre audio : chaque page s'affiche
pendant qu'on l'entend, puis la suivante arrive seule. Boutons : Pause / Play et recommencer. Après une page
qui a une phrase à répéter (`dire`), un silence de 2,6 s et « À toi ! Répète ! » laissent l'enfant la redire.
Les histoires sont réécrites en vraies histoires : un héros, un problème, une phrase anglaise répétée
plusieurs fois, une chute (La très grosse carotte — conte populaire russe du domaine public ; Qui est dans
la boîte ? ; Le pingouin qui avait froid ; Où est Nounours ?). Les comptines jouent l'air entier UNE fois
au début, puis les paroles sont dites d'une traite, deux fois (« encore une fois, avec moi »).

**Pourquoi.** Retour de Mario du 17/12/2026 : les histoires étaient « nulles » (une page = un mot, sans
récit) et il fallait toucher « Next » à chaque bout de phrase. Un enfant de 3-7 ans écoute une histoire sans
manipuler ; ce qui fait retenir, c'est la répétition d'une même petite phrase dans un récit qui l'amuse.
Les bips d'air avant chaque ligne de comptine coupaient le rythme.

**Rejeté.**
- *Garder « Next » à chaque page.* C'est ce qui rendait la lecture pénible.
- *Faire chanter la voix du téléphone.* Elle ne sait pas chanter ; de vrais enregistrements viendront avec
  les voix enregistrées (phase 4).

NE PAS REVENIR SUR CE CHOIX sans validation humaine.

## ADR-025 — Chansons de Noël (21/12/2026, demande de Mario : « des petites musiques de Noël, comme des comptines de Noël »)
- **Décision** : 7 chansons de Noël en anglais, enregistrées par des volontaires LibriVox (domaine public) : Jingle Bells (Ryan Deramos), Deck the Halls (Kara Schallenberg), O Christmas Tree (Ryan Deramos), Silent Night (Katherine Eastman), Joy to the World (famille Kunkel), Ding Dong Merrily on High (Sunshine Paul), Away in a Manger (Emily et Megan Conkle). Sources : « Christmas Carol Collection 2009 » (archive.org `carol_collection_0912`) et « 2010 » (`christmas_carols_2010_librivox`). Fichiers dans `public/audio/histoires/`, sorte « comptine », mêmes réglages que ADR-020 (mono, 22 kHz, 40 kb/s, fondu de fin).
- **Choix de contenu** : seulement le début de chaque chanson (1 à 2 couplets) pour rester court. Plusieurs paroles sont religieuses (Silent Night, Away in a Manger, Joy to the World, Ding Dong) : ce sont les chants de Noël traditionnels ; Mario peut les retirer. Écartés : Hark the Herald, It Came Upon the Midnight Clear, The Holly and the Ivy (paroles denses ou plus sombres).
- **Rejeté** : chansons récentes ou sous droits (Mariah Carey, etc.) ; synthèse vocale du téléphone (jugée « nulle »).
- **Minutages** : lignes de paroles recalées à la main sur la transcription Whisper (`small.en`) ; Jingle Bells, Joy to the World et Away in a Manger ont des lignes estimées (±1 s).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-026 — Navigation commune : voix coupée, retour Android, boutons « précédent », fluidité (25/12/2026, demande de Mario)
- **Problèmes signalés** : (1) en changeant d'enfant, l'ancien prénom était encore prononcé quelques secondes ; (2) « il y a Next mais pas précédent », impossible de revenir en arrière ; (3) l'appli doit être plus fluide.
- **Décision** :
  - `src/composants/Navigation.tsx`, monté UNE fois dans `layout.tsx` : coupe la voix (`arreter()`) à chaque changement d'écran et quand l'appli passe en arrière-plan ; branche la touche/le geste « retour » d'Android (plugin `@capacitor/app`) sur l'écran parent (`parentDe`) ; préchauffe la voix au démarrage.
  - Leçon (`EcranLecon`) : bouton rond orange « ← » à gauche de « Next » (grisé au premier mot) ; il remplace le petit lien « Revoir le mot d'avant ».
  - Jeu (`JeuEcoute`) : bouton « ← Back » (question précédente ; sur la première question, retour aux mots via `onRetour`). Les minuteries du jeu sont annulées quand on quitte l'écran.
  - Histoires et chansons (`LecteurConte`) : ⏮ = page précédente, ⏭ = page suivante (avant : ⏮ = recommencer ; la première barre de progression permet toujours de recommencer).
  - Fluidité : fondu de 0,18 s à l'arrivée de chaque écran (`main` dans `globals.css`), `touch-action: manipulation`, images de l'île préchargées à l'ouverture d'une leçon.
- **Rejeté** : arrêter la voix dans chaque écran (un oubli = le bug revient) ; `history.back()` pour le retour Android (les boutons « retour » empilent des pages, l'enfant tournerait en rond).
- **Limite** : la fluidité et le retour Android ne sont vérifiables que sur un vrai téléphone ; testés ici dans Chrome seulement (voix coupée, boutons précédent).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-027 — Mini-jeux, compagnon qui grandit, album, mots de la famille, jeu à deux, bilan du parent (25/12/2026, demande de Mario)
- **Demande** : « je veux tout » : memory, glisser le mot sur l'image, intrus, vrai ou faux ; compagnon qui grandit avec accessoires et maison ; album d'autocollants ; mots de la famille avec photo ; mode deux joueurs ; bilan hebdomadaire du parent. « Sans bug, je veux que tu vérifies. »
- **Décisions**
  - **Écrans** (tous exportés en statique, par enfant) : `/jeux/[enfant]/` (menu, `MenuJeux`), `/jeux/[enfant]/[jeu]/` (`EcranJeu` : memory, glisser, intrus, vraifaux), `/maison/[enfant]/`, `/album/[enfant]/`, `/mesmots/[enfant]/`, `/duo/`. La carte a quatre tuiles : Stories, Games, My house, Stickers. La révision « Listen and find » est rangée dans Games. L'accueil a « Play together! » s'il y a au moins 2 enfants.
  - **Mini-jeux** (`metier/jeux.ts`, composants `Jeu*.tsx`) : on joue avec les mots DÉJÀ APPRIS (au moins 4) ; niveau « petit » = moins de cartes. Chaque partie donne 1 à 3 étoiles « bonus ». Vrai ou faux et glisser enregistrent les réponses mot par mot ; memory et intrus non (ils ne testent pas un mot précis). L'intrus vient toujours d'une autre FAMILLE de catégories (un chiffre parmi des couleurs, jamais une vache parmi des chats).
  - **Étoiles = monnaie** (`metier/recompenses.ts`) : total gagné = étoiles des leçons + bonus. Le compagnon grandit avec le TOTAL (6 âges, de Baby à Champion) ; le solde à dépenser = total − prix des cadeaux. 8 accessoires (un par endroit : tête, cou, main) et 12 meubles ; chaque cadeau dit son mot anglais.
  - **Données** : tout est rangé DANS les progrès de l'enfant (`bonus`, `achats`, `tenue`, `journal`) : une remise à zéro efface aussi la maison, et le partage les fusionne (`fusion.ts` : bonus = maximum, achats = union, tenue = la plus récente, journal = union par jour).
  - **Album** : calculé à partir des progrès (rien d'enregistré) ; autocollant « brillant » si le mot a été réussi 3 fois.
  - **Mots de la famille** : ajoutés par le parent (mot anglais, français, photo réduite à 320 px), 24 au plus, clé `mlew.mesmots`. **Les photos restent sur l'appareil : elles ne partent JAMAIS au partage** (règle « données minimales sur les enfants »).
  - **Jeu à deux** (`Duo.tsx`) : 5 questions chacun, en alternance, chacun avec SES mots et SON niveau ; pas de perdant (écran « Great team! »), étoiles bonus pour les deux.
  - **Bilan du parent** (`metier/bilan.ts`, `SectionBilan.tsx`) : 7 derniers jours, d'après le journal (rempli à partir de cette version) ; trois phrases à dire à la maison, un modèle par catégorie.
- **Rejeté** : glisser-déposer HTML5 (ne marche pas au doigt sur Android) → événements « pointer », avec la façon « toucher le mot puis le dessin » en secours ; article devant chaque mot dans les phrases et le vrai ou faux (« a milk » serait faux) → formulations sans article ; photos de famille dans le partage (vie privée) ; classement entre les deux enfants (rivalité, décourageant pour la petite) ; remboursement d'un cadeau (complexe, inutile).
- **Vérifié** : `npx tsx tests/recompenses.test.ts` (règles, fusion, 1 600 parties tirées au hasard, phrases de tous les mots) et `node tests/robot-nouveautes.mjs` (un robot joue chaque jeu dans Chrome, souris ET doigt simulé, achète, ajoute des photos, joue à deux ; aucune erreur JavaScript). **Non vérifié** : sur un vrai téléphone (choix d'une photo dans la galerie Android, glisser au doigt réel, voix).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-028 — Édition publique pour Google Play (25/12/2026, décision de Mario : « je vais la publier »)
- **Contexte** : Mario prend un compte développeur Google et veut publier l'appli. Elle vise des enfants : règles « Familles » de Google Play, RGPD, COPPA. Annule le rejet du Play Store de l'ADR-001.
- **Décision** : DEUX ÉDITIONS à partir du même code (`src/metier/edition.ts`).
  - **Famille** (défaut) : APK de test, PC, Clara ; inchangée (prénoms de départ, bouton de mise à jour GitHub).
  - **Publique** (`NEXT_PUBLIC_EDITION=play`) : n'appelle AUCUN serveur ; pas de partage ni de mise à jour hors Play ; famille de départ vide et écran `Bienvenue.tsx` ; clés d'enfants `enfant1…4` ; identifiant Android `com.mariosouvily.mylittleenglishworld` (les deux éditions cohabitent sur un téléphone).
  - Dans les deux : politique de confidentialité (`/confidentialite/`), crédits (`/credits/`), « Effacer toutes les données » (`effacerTout`).
  - Construction : `.github/workflows/play.yml` (manuel) → `.aab` signé avec la clé de Mario (secrets) ; une étape échoue si une adresse de serveur ou une clé se trouve dans l'export.
  - Marche à suivre et déclarations : `docs/GOOGLE-PLAY.md` ; textes de la fiche : `store/`.
- **Pourquoi « aucun serveur »** : c'est ce qui rend vraies les déclarations « aucune donnée collectée » et évite à Mario d'être responsable de traitement de données d'enfants inconnus.
- **Rejeté** : publier l'édition famille telle quelle (prénoms des filles de Mario, lien GitHub privé, clé de lecture dans l'APK) ; garder le partage Supabase dans l'appli publique (données d'enfants sur un serveur : consentement parental vérifiable, sécurité, déclarations) ; statistiques d'usage (interdites sans SDK certifié, inutiles).
- **Non vérifié** : la revue de Google elle-même ; l'installation du `.aab` sur un téléphone ; les déclarations de la console (texte d'aide lu le 25/12/2026).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-029 — Refonte des images (25/12/2026, choix de Mario sur deux pages de comparaison : « 1B 2C 3B 4B 5B », puis « 6D 7A 8A »)
- **Décisions**
  - **1B — dessins nets** : les images des mots passent des Fluent Emoji « 3D » (256 px, floues sur téléphone) aux Fluent Emoji « Color » (vectoriel), converties en 512 px par `scripts/images/generer_images.py`. FAIT.
  - **2C — pastille** : chaque image de mot est posée dans un rond blanc cerclé de la couleur de son île (`ImageMot.tsx`). FAIT.
  - **4B — pièce illustrée** : la maison du compagnon a un papier peint, une plinthe, un parquet et un tapis (`Maison.tsx`, dessin original). FAIT.
  - **3B — compagnons redessinés** avec un corps et une expression ; **5B** — taches de peinture pour les couleurs, petites scènes jouées par le compagnon pour les phrases. À FAIRE.
  - **6D / 7A — vraies photos** pour tout ce qui se photographie (environ 160 mots : animaux, nourriture, vêtements, objets, maison, transports, météo, corps) : détourées dans la pastille quand la découpe est propre, carrées sinon. **8A** — émotions et famille restent en dessin (pas de visage d'inconnu dans une appli publique pour enfants). À FAIRE : il faut une source de photos libres interrogeable (clé Pexels de Mario, rangée en secret GitHub).
- **Rejeté** : dessin au trait OpenMoji (licence à citer, style moins chaleureux) ; aplats ; photos de personnes ; photos avec marque visible.
- **Règles pour les photos à venir** : licence qui autorise la diffusion publique sans redevance ; aucun visage ; aucune marque ou logo ; une ligne dans `CREDITS` ; chaque photo REGARDÉE avant d'être gardée.
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-030 — Chasse au trésor, mot du jour, histoires personnalisées, défis, diplômes, mode voiture (25/12/2026, idées 1, 2, 3, 4, 6, 7 retenues par Mario)
- **Décisions**
  - **Chasse au trésor du jour** (`metier/chasse.ts`, `Chasse.tsx`, `/chasse/[enfant]/`) : trois missions par jour à faire en vrai dans la maison, tirées des mots appris (sinon des couleurs), validées par un parent ; 1 étoile par mission, 2 de plus pour les trois. Tirage fixé par la date et la clé de l'enfant.
  - **Mot du jour** (`metier/motDuJour.ts`) : dans l'écran « Today » ET dans un widget Android (`MotDuJourWidget.java`). Même règle des deux côtés : numéro du jour local modulo la longueur de `public/mot-du-jour.json` (écrit par `scripts/mot-du-jour.ts`).
  - **Histoires personnalisées** (`contenus/histoires-perso.ts`) : 5 histoires originales de 6 pages dont l'enfant et son compagnon sont les héros, dites par la synthèse vocale (seule capable de dire le prénom). Français sans genre.
  - **Défis de la semaine** (`metier/defis.ts`, `Defis.tsx`) : jouer 4 jours, finir 3 leçons, réussir 15 mots ; calculés sur ce qui est déjà enregistré ; une médaille par semaine réussie (+5 étoiles) ; 1, 2, 3 médailles débloquent trois cadeaux rares de la maison (`RARES`).
  - **Diplômes** (`Diplome.tsx`) : un par île terminée, au prénom de l'enfant ; bouton « Imprimer » sur PC, capture d'écran sur téléphone.
  - **Mode voiture** (`Voiture.tsx`) : 8 mots (français, anglais, silence, anglais) puis une chanson enregistrée, en boucle ; un seul gros bouton.
  - **Compagnons version 2, scènes, taches de peinture** (ADR-029, 3B et 5B) : faits dans le même lot (`Compagnon.tsx`, `Scene.tsx`, `ImageMot.tsx`).
  - **Icône, écran de démarrage, bannière** : l'appli avait encore l'icône par défaut de Capacitor ; refaits avec la licorne (`scripts/store/icones.py`, `captures.mjs`).
  - **Photos** : étape 1 prête (`scripts/images/photos/candidats.py`, workflow « Photos candidates ») ; elle attend la clé Pexels de Mario.
- **Rejeté** : notifications de rappel (demande une permission, pousse à revenir : contraire à l'esprit de l'appli) ; classement ou série de jours à ne pas casser ; impression depuis Android (aucun moyen sans module natif de plus) ; texte dans la bulle des scènes (deux phrases seraient la même image pour un enfant qui ne lit pas).
- **Vérifié** : `tests/recompenses.test.ts` (26 800 contrôles), `tests/robot-nouveautes.mjs` (96), `tests/robot-public.mjs` (11), construction de l'APK et du `.aab`. **Non vérifié** : le widget sur un vrai téléphone (il compile, mais personne ne l'a vu affiché) ; le mode voiture écran éteint ; la voix.
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-031 — Une vraie voix anglaise, enregistrée dans l'appli (26/12/2026, demande de Mario : « je n'ai pas envie d'enregistrer moi-même mes mots »)

- **Décision** : tous les textes ANGLAIS que l'appli dit (mots, phrases, consignes, dialogues, histoires, jeux : 842 textes) sont des **fichiers son fabriqués d'avance** et embarqués (`public/voix/*.mp3`, table `src/contenus/voix-enregistrees.json`). `src/metier/voix.ts` joue le fichier ; la synthèse du téléphone ne sert plus que de **secours** (prénom de l'enfant, mots de la famille, histoires personnalisées, texte modifié sans refaire les voix) et pour la **langue de la famille** (français, espagnol).
- **Voix choisie** : Piper (logiciel libre, MIT), modèle `en_GB-aru-medium` (anglais britannique, 12 locuteurs, corpus ARU de l'université de Liverpool, **CC BY 4.0** : crédit obligatoire, fait dans la page Crédits). Voix principale : locutrice n° 6 ; Max, dans les dialogues : locuteur n° 3.
- **Contrôle** : « générer puis vérifier ». Chaque fichier est réécouté par un logiciel de reconnaissance vocale (Whisper) ; s'il n'entend pas le bon texte, on refait une prise (5 au plus), puis on essaie les autres voix du même modèle. Les textes jamais reconnus sont gardés (meilleure prise) et listés dans `scripts/voix/rapport.json` ; ceux dits par une voix de secours dans `scripts/voix/autres-voix.json`. `tests/parcours.test.ts` échoue si un texte n'a pas son fichier.
- **Alternatives écartées** (essais du 26/12/2026 sur 30 mots isolés, voir l'en-tête de `scripts/voix/generer_voix.py`) :
  - *API de synthèse « gratuites » en ligne* (voix du navigateur Edge, Google Traduction) : ce ne sont pas des API ouvertes ; leurs conditions n'autorisent pas à redistribuer les sons dans une appli publiée sur Google Play. Les offres gratuites officielles (Google Cloud, Azure, ElevenLabs) demandent un compte et une clé que seul Mario peut créer, et leurs conditions de redistribution varient.
  - *Kokoro* (Apache 2.0) : excellente sur les phrases, mais bruits parasites au début des mots courts (18/30 reconnus).
  - *Piper cori, ljspeech, vctk* : 18 à 21 sur 30. *Piper alba* : 28/30 mais accent écossais. *Piper kristin* : 27/30 mais américaine (le vocabulaire de l'appli est britannique : mummy, biscuit, trousers).
  - *Enregistrements humains libres* (Wiktionnaire, Lingua Libre) : un locuteur différent par mot, pas de phrases, sites inaccessibles depuis l'atelier.
- **Limites dites à Mario** : c'est une voix de synthèse (naturelle, mais pas une comédienne) ; personne ne l'a écoutée à l'oreille avant lui ; quelques mots sont dits par une voix voisine ; l'accent est celui du nord de l'Angleterre.
- **Poids** : environ 10 Mo de sons (les 9 contes de 1900 retirés en pesaient à peu près autant).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.** Ne change ni de moteur ni de locuteur sans refaire les essais.

## ADR-032 — Le parcours remis dans l'ordre de l'apprentissage, en quatre niveaux (26/12/2026, demande de Mario : « tu as retourné l'application dans le mauvais sens »)

- **Décision** : quatre niveaux qui se suivent (`src/contenus/parcours.ts`) : 1. « My first words » (un mot, une image) ; 2. « My little sentences » ; 3. « Let's talk! » (dialogues) ; 4. « Read and write » (6-8 ans) ; plus des **îles de saison** toujours ouvertes (Halloween, Noël, Pâques, plage), mises en avant pendant leurs mois.
- **Niveau 1, nouvel ordre** : saluer, couleurs, chiffres, **formes**, **alphabet**, famille, animaux, corps, **jours de la semaine**, fruits… puis **école**, **métiers**, **nombres de 11 à 20**. Six îles ajoutées (71 mots). L'alphabet s'apprend comme dans les abécédaires anglais : « A is for apple ».
- **Niveau 2** : 62 groupes de mots et phrases en 8 îles (a red apple, three cats, big/small, I like…, I can…, I'm…, I see…, Where is it?), avec des images composées par `scripts/images/generer_images.py` (côte à côte, en grille pour compter, « sur / sous / dans »).
- **Ouverture** : dans un niveau, une leçon s'ouvre quand la précédente a une étoile ; un niveau s'ouvre quand la **moitié** du précédent est faite ; le niveau 4 quand l'île ABC est finie ; **le parent peut tout ouvrir** (case « Ouvrir tous les niveaux » de la fiche de l'enfant). Une leçon déjà réussie reste toujours ouverte.
- **Conséquence pour Alessia et Eléanor** : leurs étoiles sont gardées (les identifiants des leçons n'ont pas changé) ; la carte les envoie d'abord vers les îles nouvelles du début (formes, alphabet, jours).
- **« Les sons »** : ils sont travaillés DANS les mots (île « ABC », puis « First sounds » : quelle est la première lettre ?). Écarté : faire dire les sons isolés (« b », « s ») par la voix enregistrée ; une voix de synthèse les déforme et on ne peut pas le contrôler à l'oreille.
- **Alternatives écartées** : tout ouvrir d'emblée (un enfant de 4 ans se perd) ; un seul fil de 158 étapes (un enfant de 7 ans attendrait des mois avant d'écrire) ; refaire les identifiants des leçons (les progrès enregistrés seraient perdus).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-033 — Parler, lire, écrire : dialogues, micro, niveau 4 (26/12/2026)

- **Dialogues** (`src/contenus/dialogues.ts`, `ActiviteDialogue.tsx`) : 14 dialogues entre Lily la chatte et Max le chien (personnages inventés), deux voix, puis « À toi » : l'enfant touche une réponse pour l'écouter, puis valide. Questions personnelles (« Do you like chocolate? ») : toutes les réponses sont justes.
- **« Je m'enregistre et je m'écoute »** (`Enregistreur.tsx`) : micro dans chaque leçon et chaque dialogue ; l'enfant entend le modèle puis sa voix. L'enregistrement reste en mémoire, 4 secondes au plus, jamais conservé ni envoyé ; aucune note, aucune reconnaissance vocale. Permission Android `RECORD_AUDIO` ajoutée ; politique de confidentialité mise à jour (26/12/2026).
- **Niveau 4** (`ActivitesLecture.tsx`, `ActiviteTracer.tsx`) : premiers sons (première lettre d'un mot entendu), tracer les lettres et les chiffres au doigt, épeler (lettres dans l'ordre), lire (mot écrit → dessin, sans le son), construire une phrase (mots dans l'ordre).
- **Tracé** : vérifié par recouvrement de la forme de la lettre (62 % couverts, 45 % au plus hors de la lettre ; seuils assouplis après deux effacements). **Limite connue** : ni le sens ni l'ordre des traits ne sont vérifiés (pas de données de tracé) ; le parent montre le geste. Lettres d'imprimerie, pas l'écriture cursive de l'école française.
- **Écarté** : la reconnaissance vocale pour noter la prononciation (peu fiable avec des voix d'enfants, et elle enverrait la voix de l'enfant à un service) ; l'écriture au clavier (pas adaptée à 6 ans).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-034 — Simon says, bingo, puzzle, coloriage, karaoké (26/12/2026, « la totalité »)

- **Décision** : quatre jeux ajoutés au menu (`JeuxPlus.tsx`, `src/contenus/jeux-plus.ts`), chacun donne des étoiles pour la maison. Coloriage : **16 dessins**, au choix de l'enfant (6 le 26/12, 10 ajoutés le 27/12 à la demande de Mario : « il faudrait compléter encore ») ; jamais de zone à colorier en blanc. Simon says et le coloriage se jouent même sans mots appris. Le karaoké (refusé le 25/12, demandé le 26/12) : dans le lecteur de chansons, les mots de la ligne s'allument au fil de la musique.
- **Limites connues** : Simon says fait confiance à l'enfant (l'appli ne le voit pas) ; le karaoké connaît le début de chaque LIGNE, pas de chaque mot : les mots s'allument à vitesse régulière.
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-035 — Pour les parents : tutoriel, sauvegarde, fiches à imprimer, espagnol (26/12/2026)

- **Tutoriel** (`Tutoriel.tsx`) : six écrans au premier lancement, à revoir depuis l'espace parent.
- **Sauvegarde et transfert sans serveur** (`sauvegarde.ts`, `SectionSauvegarde.tsx`) : un code de texte à copier ou à envoyer, à coller sur l'autre appareil ; restaurer FUSIONNE (rien n'est perdu). Sans les photos des mots de la famille. Un code de l'édition famille est lisible par l'édition publique.
- **Fiches à imprimer** (`Fiches.tsx`, `/imprimer/`) : cartes de mots par île, six coloriages avec leurs consignes, lignes d'écriture. Sur Android, impression par un **plugin maison** (`ImprimerPlugin.java`, service d'impression d'Android, « Enregistrer en PDF ») : ceci REVIENT sur le refus de l'ADR-030 (« impression depuis Android »), à la demande de Mario.
- **Espagnol** (`langue.ts`, réglage « Langue de la famille », aussi sur l'écran de bienvenue) : consignes, traduction de chaque mot (396 traductions), dialogues, histoires, tutoriel, et **tous les écrans**, espace parent compris (terminé le 27/12/2026). Les textes des écrans passent par `tr("texte français")` (`useTr.ts`) et la table `src/contenus/traductions-es.ts` (189 textes) ; un test relève tout texte sans traduction. **Limites connues** : les deux pages légales (confidentialité, crédits), la section « Mise à jour de l'appli » (édition famille seulement), le mot du jour de l'accueil et du widget, et les étiquettes pour lecteurs d'écran restent en français. La traduction n'a pas été relue par une personne hispanophone. Italien et allemand comme langues de consigne : écartés par Mario.
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-036 — Des histoires d'aujourd'hui à la place des contes de 1900 (26/12/2026, demande de Mario : « beaucoup trop compliquées »)

- **Décision** : les 9 contes de Beatrix Potter (LibriVox) sont retirés (fichiers supprimés, `contes-audio.ts` ne garde que les 23 chansons). À la place : **15 histoires écrites pour l'appli** (`histoires-simples.ts`), en lectures graduées : 6 pages, une ou deux phrases courtes par page (12 mots au plus), au présent, avec les mots des îles ; héros : Lily et Max ; chaque page est enregistrée (ADR-031) et traduite (français, espagnol). Avec les 5 histoires personnalisées : 20 histoires.
- **Pourquoi pas des histoires « trouvées »** : la règle du projet n'autorise que le domaine public (donc ancien) ou des textes écrits pour l'appli ; les albums récents sont protégés. Écrire les histoires permet aussi de n'employer que des mots que l'enfant apprend.
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.** Ne remets pas les contes sans l'accord de Mario.

## ADR-037 — Tous les écrans : téléphones et tablettes (26/12/2026, « obligatoire »)

- **Décision** : l'appli reste dessinée pour un téléphone (colonne de 520 px) et **tout est agrandi d'un même facteur** sur les écrans plus grands (`zoom` sur `html`, seuils sur la largeur ET la hauteur dans `globals.css`) ; légère réduction sous 350 px de large.
- **Vérifié par robot** : 22 écrans sur 7 tailles (320×568 à 1024×1366, paysage compris) : aucun élément ne dépasse en largeur.
- **Alternative écartée** : une mise en page différente par taille d'écran (22 écrans à refaire et à tester séparément, pour un gain faible : les contenus sont des images et de gros boutons).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

### Vérifications du 26/12/2026 (ADR-031 à ADR-037)

- **Vérifié** : `tests/parcours.test.ts` (2 434 contrôles : contenus, traductions, images, ouverture des niveaux, dialogues, histoires, jeux, sauvegarde, un enregistrement par texte) ; `tests/recompenses.test.ts` (27 126) ; `tests/robot-parcours.mjs` (258 : joue à chaque activité et à chaque jeu, bonne et mauvaise réponse, tracé accepté et gribouillage refusé, transfert entre deux appareils, espagnol, 22 écrans × 7 tailles d'appareil, aucune erreur JavaScript) ; `tests/robot-nouveautes.mjs` (96) ; `tests/robot-public.mjs` (13). Voix : 842 fichiers, 839 reconnus par le contrôle automatique.
- **Non vérifié** (impossible sans téléphone ni oreille) : la qualité de la voix à l'écoute ; le micro sur Android (permission, enregistrement) ; l'impression sur Android (plugin compilé, jamais lancé) ; le tracé au doigt sur un vrai écran ; l'affichage sur une vraie tablette ; les trois mots non reconnus (`ball`, `owl`, `tea`).

### Compléments du 27/12/2026

- Espagnol terminé pour tous les écrans (ADR-035), 10 coloriages ajoutés et choix du dessin (ADR-034), captures de la fiche Google Play refaites (`store/captures/`, 10 images), boutons de la leçon resserrés pour les écrans de 360 px.
- **Vérifié** : `tests/parcours.test.ts` (2 733), `tests/robot-parcours.mjs` (290, dont l'espace parent et 16 écrans en espagnol), `tests/robot-nouveautes.mjs` (96), `tests/robot-public.mjs` (13). Voix : 897 fichiers, 894 reconnus.
- **Retour de Mario (27/12)** : la voix lui convient (« plutôt bien ») ; il a essayé l'appli, mais pas encore l'impression ni le tracé.
- **Reste à Mario** (il le fera « à la toute fin ») : clé Pexels, compte Google Play, clé de signature, mise en ligne de la politique de confidentialité, test fermé.

---

# Appli d'italien (à partir du 27/12/2026)

Les ADR-001 à ADR-037 ci-dessus viennent de l'appli d'anglais *My Little English World* (version test-32), dont ce
dépôt est une copie. Ils restent valables ici (moteur, espace parent, éditions, tests) sauf mention contraire
ci-dessous. Quand ils disent « anglais », lis « la langue apprise ».

## ADR-038 — Une appli d'italien séparée, par copie du dépôt d'anglais (27/12/2026, décisions de Mario)

- **Décision** : l'appli d'italien est une appli à part, dans un dépôt à part, créée en copiant le dépôt de l'appli
  d'anglais (test-32). Les deux applis évoluent ensuite chacune de leur côté.
- **Public** : les filles de Mario, Mario lui-même (section adulte, à concevoir : cours complet depuis le niveau
  débutant, leçons de 5 à 10 minutes par jour) et une sortie publique sur Google Play.
- **Consignes** : en français seulement (fait le 28/12/2026, voir ADR-045).
- **Alternatives écartées par Mario** : une seule appli avec deux langues ; deux applis avec un moteur commun.
- **Conséquence** : une correction du moteur faite dans une appli doit être reportée à la main dans l'autre.
- **Nom** : « La mia Italia » (choisi par Mario le 27/12/2026, voir ADR-040).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-039 — La langue apprise s'écrit « it » dans le code (27/12/2026)

- **Décision** : tout ce qui s'appelait `en` pour « la langue apprise » s'appelle `it` : champ `it` des mots, des
  dialogues, des histoires et des consignes ; `titreIt` ; code de langue `"it"` (voix.ts, `CODES.it = "it-IT"`) ;
  mode de consigne `"it"` ; `SEUIL_ITALIEN` ; attribut `data-it` (robots de test) ; clé `it` de
  `public/mot-du-jour.json` (lue par `MotDuJourWidget.java`) ; champ `italien` de `contes-audio.ts`.
  1 095 lignes dans 63 fichiers, renommage mécanique contrôlé par le compilateur TypeScript.
- **Alternatives écartées** : garder `en` avec de l'italien dedans (piège permanent pour le suivant) ; un nom neutre
  (`cible`) : `data-cible` existe déjà dans `JeuEcoute` avec un autre sens, et le dépôt n'a qu'une langue apprise.
- **État juste après ce renommage** (dépassé depuis l'ADR-042, qui a traduit les contenus) : seul le NOM avait changé. Les contenus rangés dans `it` sont ENCORE EN ANGLAIS
  (mots, phrases, dialogues, histoires, chansons, textes anglais écrits en dur dans les écrans), et les fichiers de
  `public/voix/` sont la voix anglaise. L'appli fonctionne, mais elle enseigne encore l'anglais.
- **Vérifié le 27/12/2026** (dans l'atelier, Chrome) : `tsc` (seule erreur, déjà présente avant : `LayoutProps` de
  `layout.tsx`), `tests/fusion.test.ts`, `tests/parcours.test.ts` (2 732), `tests/recompenses.test.ts` (27 126),
  construction des deux éditions, `robot-parcours.mjs` (290), `robot-nouveautes.mjs` (96), `robot-public.mjs` (13).
- **Non vérifié** : `tests/partage-deux-appareils.py` (non lancé), la construction de l'APK (widget Java modifié :
  `getString("it")`), tout essai sur téléphone.
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-040 — Identité de l'appli : « La mia Italia » (27/12/2026, nom choisi par Mario)

- **Décision**
  - Nom affiché partout : **La mia Italia** (écrans, diplôme, Android, lanceur PC, fiche du Store, fichiers des versions `la-mia-italia-…`).
  - Dépôt : `mario-souvily/la-mia-italia` (privé). Le bouton de mise à jour de l'édition famille pointe sur ses Releases.
  - Android : code Java et `namespace` `com.mariosouvily.lamiaitalia`. Identifiant installé : **famille** `com.mariosouvily.lamiaitalia.famille`, **publique** `com.mariosouvily.lamiaitalia` (`MLEW_APP_ID` dans `play.yml`). Les deux éditions cohabitent sur un téléphone, et aucune ne remplace l'appli d'anglais.
  - Stockage de l'appareil : préfixe `lmi.` (avant : `mlew.`) et événements `lmi-…`.
  - Version PC : port **3334** (l'appli d'anglais garde 3333). Clara : servie sous `/italien`.
- **Pourquoi changer l'identifiant, le préfixe et le port** : avec les valeurs de l'appli d'anglais, l'APK d'italien se serait installé PAR-DESSUS l'appli d'anglais (même identifiant, même clé de test), et sur le PC ou dans Clara les deux applis auraient lu et écrit les mêmes progrès (même adresse, mêmes clés de stockage).
- **Gardé tel quel, volontairement** : les noms des secrets GitHub (`MLEW_KEYSTORE_FILE`, `MLEW_LECTURE_TOKEN`…) et des fonctions de la base (`mlew_lire`, `mlew_ecrire`, table `mlew_familles`) : ce sont des noms techniques, et la base de partage n'est pas branchée (`config-partage.ts` vide).
- **Alternatives écartées** : garder l'identifiant de l'appli d'anglais (elle serait écrasée) ; renommer aussi les secrets (rien à y gagner, et la documentation Google Play les cite).
- **Non vérifié** : la disponibilité du nom « La mia Italia » sur Google Play ; la construction Android après le déplacement du dossier Java (elle se vérifie par le workflow GitHub) ; l'icône et les captures du Store, qui sont encore celles de l'appli d'anglais ; les textes de `store/` et de `docs/GOOGLE-PLAY.md`, où seul le nom a été remplacé.
- **L'identifiant public devient définitif à la première publication sur Google Play** : il peut encore changer d'ici là, plus après.
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-041 — Voix italienne : Serena seule, pour tout (essais du 27/12/2026, choix de Mario après écoute)

- **Décision de Mario (27/12/2026, après écoute des fichiers d'essai)** : UNE SEULE voix, **Piper `it_IT-serena-medium`** (voix de femme), pour tout : mots, phrases, histoires, et les deux personnages des dialogues (Lily et Max). Pas de Kokoro, pas de voix d'homme. Rien n'est encore fabriqué : `public/voix/` contient toujours la voix anglaise, et il n'y a pas de textes italiens à dire.
- **Conséquence à traiter dans les dialogues** : Lily et Max ont la même voix. L'écran doit montrer qui parle (il le fait déjà : bulle et personnage). Si cela ne suffit pas à l'usage, rends la voix de Max un peu plus grave à la fabrication (même modèle, son retouché) : n'ajoute pas un second moteur.
- **Essais** (mêmes règles que l'ADR-031 : 30 mots isolés et 6 phrases, réécoutés par Whisper « small » en italien ; script `scripts/voix/essai_voix_italien.py`) :

  | Voix | Mots reconnus | Phrases reconnues | Licence |
  |---|---|---|---|
  | Piper serena-medium (femme) | 28/30 | 6/6 | CC BY 4.0 (crédit obligatoire) |
  | Piper serena-high (femme) | 26/30 | 4/6 | CC BY 4.0 |
  | Piper paola-medium (femme) | 17/30 | 5/6 | CC0 |
  | Kokoro if_sara (femme) | 13/30 | 6/6 | Apache 2.0 |
  | Piper riccardo-x_low (homme) | 12/30 | 4/6 | jeu de données M-AILABS (conditions non relues) |
  | Kokoro im_nicola (homme) | 10/30 | 5/6 | Apache 2.0 |

  Les deux « ratés » de serena-medium : « pane » (entendu « bene ») et « mamma » (écrit « mama » : bien dit).
- **Licence de Serena, lue le 27/12/2026** : modèle publié dans `rhasspy/piper-voices` ; entraîné sur le jeu de données `committa/serena-synthetic-it-27h`, **CC BY 4.0**. C'est une voix **synthétique** (fabriquée avec Qwen3-TTS à partir d'un extrait de référence lui-même synthétique, d'après sa fiche), pas la voix d'une comédienne. La diffusion dans une appli publique est permise avec un crédit dans la page Crédits (PAS ENCORE AJOUTÉ : la page cite encore la voix anglaise).
- **Alternatives écartées** : paola (libre de tout crédit, mais 17/30 sur les mots isolés) ; serena-high (deux fois plus lourde à faire tourner et moins bien reconnue) ; riccardo pour Max (qualité « x_low », 12/30, licence à relire) ; une seule voix pour Lily et Max (on ne saurait plus qui parle).
- **Limites** : personne n'a écouté ces voix à l'oreille avant Mario ; la reconnaissance vocale ne juge ni l'accent ni le naturel ; il n'existe aucune voix d'homme italienne de bonne qualité sur les mots isolés, donc Max ne doit dire QUE des phrases ; Kokoro n'a été essayé que par `kokoro-onnx` (fichiers pris sur `huggingface.co/fastrtc/kokoro-onnx`).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.** Ne change ni de moteur ni de voix sans refaire les essais.

## ADR-042 — Contenus en italien, et clé d'image stable `img` (27/12/2026)

- **Décision 1 — les contenus sont en italien** : mots et phrases des niveaux 1 et 2 et des îles de saison (`contenus/*.json`, 396 entrées), noms des îles et des niveaux, 14 dialogues, 15 histoires, 5 histoires personnalisées, ordres de « Simone dice », 16 coloriages, consignes, félicitations, textes des écrans, phrases du bilan et de la chasse au trésor. Les explications pour le parent restent en français.
- **Décision 2 — une clé d'image qui ne se traduit pas** : chaque mot des JSON a deux champs : `it` (le mot italien : affiché, dit, écrit, compté dans les progrès) et `img` (l'ANCIEN MOT ANGLAIS : « cat », « a red apple »). `img` sert à retrouver l'image (`images.ts`, `images-3d.ts`, fichiers `public/images/mots/`) et à désigner un mot dans le code : `parcours.ts` (`m("cat", "animaux")`), images des dialogues et des histoires (`["ball", "objets"]`), couleurs du coloriage (`"blue"`), clés des compagnons (`cat`, `pink`).
  - **Pourquoi** : les 329 images, leurs noms de fichiers et une dizaine de tables étaient rangés par mot anglais. Avec `img`, on a traduit 396 mots sans refaire une image ni renommer un fichier.
  - `imageDe(mot, catégorie)` accepte le mot italien OU la clé (`cleImage()` dans `images.ts`).
- **Alphabet** : 21 lettres italiennes (« A come ape. », « B come banana. »…), puis les 5 lettres étrangères J, K, W, X, Y (« J come jeans. », « X è in taxi. »). Chaque exemple réutilise l'image d'un mot du vocabulaire quand il existe ; 4 images nouvelles (hotel, isola, würstel, taxi) faites avec `scripts/images/generer_images.py`.
- **Niveau 4 refait pour l'italien** (`parcours.ts`) : premiers sons (pas de H, pas de « sc / gn / gl »), mots à épeler de 3 à 7 lettres sans accent, phrases à remettre en ordre d'au moins 3 mots.
- **Italien sans genre** : l'appli ne connaît ni le genre des mots ni celui de l'enfant. Les phrases fabriquées (`bilan.ts`, `chasse.ts`) n'ont PAS d'article devant le mot ; les histoires personnalisées disent « è felice », « ha sonno ». Les compagnons, eux, ont leur article et leur genre (`compagnons.ts`) : « il gatto rosa », « l'ape gialla ».
- **Mots choisis, à relire par une personne qui parle italien** : « bebè », « zuppa », « vasca », « maestra », « macchina », « maglietta », « patatine », « tombola » (pour le bingo), « Simone dice », « Ciao! » partout pour « Hello! » (même au magasin). AUCUN ITALOPHONE N'A RELU CES TEXTES.
- **Alternatives écartées** : renommer les 329 fichiers d'images et toutes les tables en italien (long, risqué, sans gain pour l'enfant) ; garder les mots anglais comme identifiants cachés sans le dire (piège pour le suivant : d'où ce champ nommé et documenté).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.** Ne traduis jamais un champ `img`.

## ADR-043 — Les chansons anglaises sont retirées ; l'appli d'italien n'a pas de chansons (27 et 28/12/2026)

- **Décision** : les 23 comptines anglaises (LibriVox) et leurs fichiers (`public/audio/histoires/`, 3,8 Mo) sont retirés. `contes-audio.ts` exporte une liste vide ; la partie « Canzoni » de l'écran des histoires ne s'affiche que s'il y a des chansons ; le mode voiture ne dit que des mots.
- **Pourquoi** : une appli d'italien ne peut pas faire chanter en anglais. Trouver des comptines italiennes dont le texte ET l'enregistrement sont libres demande une recherche et une écoute qui ne sont pas faites.
- **Décision de Mario du 28/12/2026 : PAS de chansons dans l'appli d'italien.** Ne cherche pas de comptines italiennes. L'écran des histoires s'appelle « Le storie ».
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine** : ne remets pas les chansons anglaises.

## ADR-044 — « Il mio italiano » : le cours d'italien de l'adulte (28/12/2026, demande de Mario)

- **Demande de Mario** : une section pour lui, adulte, débutant complet : un cours COMPLET d'italien (plaisir, voyage, famille, travail : c'est la langue de ses origines), 5 à 10 minutes par jour, avec vocabulaire, grammaire et conjugaison, écoute et conversation.
- **Décision**
  - Une section à part, `/adulte/`, ouverte depuis l'ESPACE PARENT (derrière la barrière). Aucun lien depuis l'espace enfant. Présente dans les deux éditions (famille et publique) : un parent de l'édition publique peut apprendre aussi.
  - Une leçon = 4 temps : **Ascolta** (dialogue), **Parole** (vocabulaire), **Grammatica** (un point, expliqué en français, avec un tableau), **Esercizi** (choix, phrase à trou, mots à remettre en ordre, compréhension à l'oreille), puis un bilan.
  - Les contenus sont dans `src/contenus/adulte.ts` ; les écrans dans `Adulte.tsx` (accueil) et `LeconAdulte.tsx` ; les progrès dans `stockage.ts` (clé `lmi.adulte`).
  - Score = exercices réussis du premier coup. Un exercice raté revient une fois à la fin. On peut ouvrir n'importe quelle leçon.
  - Voix : Serena, comme pour les enfants (ADR-041). Tous les textes italiens entendus sont enregistrés.
- **ÉTAT AU 28/12/2026 — À LIRE** : le **niveau A1 est complet : 24 leçons** (saluer, se présenter, prononciation, articles, au café, avoir, nombres et prix, verbes en -are, -ere et -ire, négation et questions, famille et possessifs, « c'è / ci sono », jours et date, l'heure, « andare » et les prépositions de lieu, « fare / stare / dare », « volere / potere / dovere », prépositions articulées, « mi piace », au restaurant, verbes réfléchis, adjectifs, demander son chemin et impératif, passato prossimo). Depuis le 28/12/2026 au soir, le cours compte **60 leçons** : le **niveau A2 en entier** (24 leçons : imparfait, passé composé ou imparfait, pronoms directs, indirects et combinés, futur, comparatif, conditionnel, « ci » et « ne », démonstratifs, santé, « stare » + gérondif, relatifs, réfléchis au passé, impératif, accord du participe, « si » impersonnel, travail, téléphone, pannes, indéfinis, adverbes, « fa / da / tra / per », hypothèse simple) et la **première moitié du niveau B1** (12 leçons : subjonctif présent et ses emplois, plus-que-parfait, conditionnel passé, hypothèse irréelle, relatifs « chi / il quale / il cui », passif, discours indirect, connecteurs, registre professionnel, donner son avis, passé simple). Puis la **seconde moitié du B1** (12 leçons : subjonctif passé, concordance au passé, hypothèse dans le passé, gérondif, futur antérieur, verbes à particules, « fare » + infinitif, comparatifs irréguliers, verbes et prépositions, réclamation, origines, expressions) : **72 leçons** en tout. Puis la **première moitié du B2** (12 leçons : conjonctions au subjonctif, « si » impersonnel et passivant, « come se », suffixes, langue des journaux, argumenter, entretien d'embauche, passé simple conjugué, participe et gérondif composés, « da » + infinitif, dislocation, proverbes) : **84 leçons** en tout. Enfin la **seconde moitié du B2** (concordance des temps, hypothèse sans « se », auxiliaires difficiles, faux amis, italien familier, régions, état civil, logement et banque, sentiments, recettes, lettre à la famille, degrés de certitude) et le **C1 en entier** (24 leçons : subjonctif de style, infinitif nom, connecteurs soutenus, formation des mots, langue administrative, registres, verbes à particules, collocations, ironie, italien littéraire, émigration, italien du Sud, institutions, économie, informatique, négociation, prise de parole, orthographe, accent et doubles consonnes, verbes jumeaux, tournures orales, usages, conversation, bilan). **Le cours est complet le 28/12/2026 : 120 leçons, 24 par niveau, du A1 au C1.** Ce qui reste vrai : aucun italophone n'a relu ; il n'y a ni exercice à dire au micro ni exercice à écrire au clavier ; la progression de l'adulte n'est ni sauvegardée ni partagée entre appareils. Leçon c1-12 (italien du Sud) : la voix de Serena lit les tournures régionales avec l'accent standard, c'est dit dans la leçon ; n'y ajoute pas de dialecte, elle le lirait mal. Pour en ajouter : écris-les dans `contenus/adulte.ts` sur le même modèle, ajoute le niveau au type `Niveau` et à `NIVEAUX_ADULTE`, puis relance les voix.
- **AUCUN ITALOPHONE N'A RELU CE COURS.** Il a été écrit par l'assistant. Avant de s'y fier, le faire relire.
- **Pas fait** : exercices où l'on PARLE (micro) ou où l'on ÉCRIT au clavier ; les progrès de l'adulte ne sont ni dans le partage entre appareils ni dans la sauvegarde par code.
- **Alternatives écartées** : une appli séparée pour l'adulte (Mario la veut dans cette appli) ; un accès depuis l'accueil des enfants (un enfant y entrerait) ; fabriquer les exercices au hasard (tests instables, et l'affichage du build et celui du navigateur différeraient).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-045 — Consignes en français seulement : l'espagnol est éteint (28/12/2026, décision de Mario)

- **Décision** : dans l'appli d'italien, les consignes, les traductions et les écrans sont en FRANÇAIS seulement. Le choix « Français / Español » a disparu de l'écran de bienvenue et de l'espace parent. `lireReglagesCommuns()` rend toujours `langue: "fr"` : un ancien réglage « es » est ignoré.
- **Ce qui est resté dans le code, volontairement** : tout le mécanisme hérité de l'appli d'anglais (ADR-035) : `useTr()`, `metier/langue.ts`, `contenus/traductions-es.ts`, les champs `es` des contenus, les tests qui vérifient ces traductions. Il n'est plus jamais activé.
  - **Pourquoi ne pas l'avoir supprimé** : il touche plus de 100 fichiers (chaque texte d'écran passe par `tr()`). Le supprimer ne change rien pour l'enfant et fait courir le risque de casser un écran. Le rallumer un jour (par exemple pour une famille italienne ou espagnole) tient en une ligne de `stockage.ts` et deux boutons.
  - **Conséquence pour toi** : quand tu ajoutes un texte français passé à `tr("…")`, le test demande toujours sa traduction dans `traductions-es.ts`. Ajoute-la, ou écris le texte sans `tr()` (comme dans le cours de l'adulte).
- **Alternative écartée** : supprimer tout l'espagnol (voir ci-dessus).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-046 — Icône : la licorne sur le drapeau italien (28/12/2026) — REMPLACÉ le soir même par ADR-048

- **Décision** : l'icône de l'appli garde la licorne, sur un fond aux trois bandes du drapeau italien (vert, blanc, rouge). Fait par `scripts/store/icones.py` : icônes Android de toutes les tailles, fond de l'icône adaptative (`drawable/ic_launcher_background.xml`) et `store/icone-512.png`. L'écran de démarrage garde le fond ciel.
- **Pourquoi** : l'appli d'anglais a la même licorne sur fond ciel. Avec les deux applis sur le même téléphone, on ne pouvait pas les distinguer.
- **Aussi refaites le 28/12/2026** : la bannière et les 10 captures du Store (`scripts/store/captures.mjs`, à relancer après tout changement visible).
- **Alternative écartée** : un autre animal (la licorne est le compagnon par défaut et le visage des deux applis).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-048 — Icône « Ciao » sur fond vert (28/12/2026, choix de Mario)

- **Demande de Mario** : « les petits cochons roses sur l'icône, ça ne va pas du tout ». Douze propositions lui ont été montrées (deux planches de six) ; il a rejeté la première planche en entier et choisi la proposition K de la seconde.
- **Décision** : l'icône est le mot « Ciao » en blanc (Poppins gras italique) sur un fond vert en dégradé, souligné d'un trait vert clair, blanc, rouge. Même dessin pour l'écran de démarrage et pour `store/icone-512.png`. Tout est fait par `scripts/store/icones.py`.
- **Icône adaptative** : fond vert uni `#008541` (`drawable/ic_launcher_background.xml` et la couleur de `values/`), premier plan transparent avec le mot.
- **Police** : `store/sources/Poppins-BoldItalic.ttf`, licence SIL OFL. Elle sert à dessiner l'icône, elle n'est pas embarquée dans l'appli.
- **Ce qui ne change pas** : la licorne reste un compagnon dans l'appli et sur la bannière du Store.
- **Alternatives écartées par Mario** : bulle « Ciao! », glace, cœur tricolore, chat, pizza, arc-en-ciel, scooter, monument, spaghetti, citron, livre.
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-047 — Cours de l'adulte : ce qui est raté revient à la leçon suivante (28/12/2026, demande de Mario)

- **Demande de Mario** : « si un exercice a été raté, qu'il revienne sur la leçon d'après, pour rattraper et revoir les points importants ».
- **Décision**
  - Un exercice raté du premier coup est noté « à revoir » sur l'appareil (`lmi.adulte`, champ `aRevoir`, clé « idLeçon#rang »).
  - Il revient d'abord une fois à la fin de la leçon en cours (comme avant).
  - Au début des exercices de la leçon SUIVANTE (n'importe laquelle), jusqu'à 5 exercices à revoir passent EN PREMIER, avec un encadré : la leçon d'origine et le rappel de sa règle de grammaire.
  - Réussi : il sort de la liste. Raté de nouveau : il y reste et reviendra à la leçon d'après. Les révisions ne comptent pas dans le score de la leçon.
  - L'accueil du cours affiche le nombre d'exercices à revoir. La liste est plafonnée à 60.
- **Où** : `stockage.ts` (`enregistrerLeconAdulte`), `contenus/adulte.ts` (`revisionsPour`), `LeconAdulte.tsx` (file des exercices), `Adulte.tsx`.
- **Limite connue** : la clé contient le RANG de l'exercice. Si tu insères ou retires un exercice au milieu d'une leçon déjà publiée, les anciennes clés de cette leçon désignent un autre exercice. Ajoute plutôt à la fin.
- **Alternatives écartées** : une révision espacée avec des dates (plus fine, mais Mario a demandé « la leçon d'après ») ; refaire toute la leçon ratée (décourageant à 5-10 minutes par jour).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-049 — Les progrès de l'adulte entrent dans la sauvegarde et le partage (30/12/2026, demande de Mario)

- **Problème** : les progrès du cours de l'adulte (clé `lmi.adulte`) restaient sur l'appareil. Changer de téléphone, c'était tout perdre.
- **Décision** : l'instantané (`stockage.ts` → `Instantane.adulte`) les transporte. Ils voyagent donc par le code de sauvegarde (`sauvegarde.ts`) ET par le partage entre appareils (`partage.ts`), sans rien changer à ces deux mécanismes.
- **Fusion** (`fusion.ts` → `fusionnerAdulte`) : leçons et bilans = le meilleur score ; nombre de fois = le plus grand ; jours = l'union ; fiche d'un mot = celle dont le retour est le plus lointain ; exercices à revoir et niveau de départ = ceux du côté modifié le plus récemment (`maj`).
- **Compatibilité** : le champ est optionnel et la version de l'instantané reste 1. Une vieille appli ignore le champ ; un vieil instantané (sans le champ) ne touche pas aux progrès de l'adulte de l'appareil qui le reçoit.
- **Vie privée** : ces progrès ne contiennent aucun nom ni aucune donnée personnelle (identifiants de leçons, mots du cours, scores, jours).
- **Ce qui ne voyage PAS** : le réglage du rappel quotidien (`lmi.rappel`), propre à chaque téléphone (ADR-052).
- **Alternatives écartées** : un second code de sauvegarde pour l'adulte (deux gestes au lieu d'un) ; additionner les « fois » (chaque synchronisation compterait double).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-050 — Cours de l'adulte : écrire, parler, écouter lentement, réviser les mots (30/12/2026, demande de Mario)

- **Problème** : tous les exercices se faisaient en touchant une réponse. On ne tapait jamais un mot, on ne disait jamais une phrase, et le vocabulaire du A1 n'était plus jamais revu une fois au B2.
- **Trois exercices actifs à la fin de CHAQUE leçon**, fabriqués par `exercicesDe()` à partir de textes déjà enregistrés (aucune voix nouvelle) :
  - `ecris` : on lit le français, on tape le mot italien (le premier mot « tapable » du vocabulaire à partir du rang 1) ;
  - `dictee` : on entend la réplique la plus courte du dialogue, on la tape ;
  - `parle` : on dit une réplique, on s'enregistre, on entend le modèle puis sa voix, et on se juge soi-même.
- **Correction de la saisie** (`comparerSaisie`) : majuscules, ponctuation, espaces et apostrophes pardonnés. Sans les accents, c'est compté JUSTE mais la bonne écriture est montrée : un clavier français rend « è » et « ò » pénibles, et bloquer là-dessus découragerait. Six touches d'accents sont sous le champ.
- **Parler : pas de reconnaissance vocale, pas de note automatique.** L'appli ne sait pas juger une prononciation de façon fiable hors ligne, et un faux « bravo » serait pire que rien. L'adulte compare et dit lui-même « Je l'ai bien dit » ou « À retravailler » (ce dernier met l'exercice dans la liste à revoir). L'enregistrement reste en mémoire (même composant `Enregistreur` que l'enfant, ADR-033).
- **Bouton « tortue »** : redit une phrase à 70 % de sa vitesse (`voix.ts` → `VITESSE_LENTE`), dans le dialogue, les exercices d'écoute, la dictée, l'exercice à dire et la révision des mots.
- **Révision espacée des mots, « Le mie parole »** (`ParoleAdulte.tsx`, `/adulte/parole/`) : les mots des leçons faites reviennent après 1, 2, 4, 8, 16 puis 32 jours tant qu'on les sait ; un mot pas su retombe au début. 15 mots par séance. On se juge soi-même (carte : français → italien). État : `ProgresAdulte.mots`, une fiche courte `[boîte, jour de retour]` par mot.
- **Durée** : une leçon passe de 12 à 15 exercices environ. C'est la limite haute des « 5 à 10 minutes » de Mario : n'ajoute PAS d'autre exercice fabriqué sans retirer autre chose.
- **Les clés des exercices à revoir restent valables** : les trois exercices sont ajoutés À LA FIN de la liste (voir ADR-047).
- **Alternatives écartées** : la reconnaissance vocale du téléphone (demande Internet sur beaucoup d'appareils, résultats inégaux, et l'appli promet de ne rien envoyer) ; exiger les accents exacts ; une dictée de la première réplique (souvent trop longue à taper sur un téléphone).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-051 — Cours de l'adulte : bilan de niveau, test de départ, mémo (30/12/2026, demande de Mario)

- **Bilan de fin de niveau** (`BilanAdulte.tsx`, `/adulte/bilan-a1/` … `bilan-c1/`) : 20 questions fixes, une par leçon (`questionsBilan`), sans seconde chance. 80 % (`SEUIL_BILAN`) = niveau validé. Le meilleur score est gardé (`ProgresAdulte.bilans`) ; les questions ratées rejoignent les exercices à revoir.
- **Le bilan ne verrouille rien** : toutes les leçons restent ouvertes, validé ou pas. Un adulte choisit (règle de l'ADR-044).
- **Test de départ** (`/adulte/test/`) : 5 questions par niveau, du A1 au C1 (`questionsDepart`) ; il s'arrête au premier niveau où l'on a moins de 4 bonnes réponses sur 5. Ce niveau devient `ProgresAdulte.depart` et « la leçon du jour » part de là (`leconSuivante`). Il n'est proposé sur l'accueil que tant qu'aucune leçon n'est faite ; l'adresse reste ouverte.
- **Le test de départ ne marque aucune leçon comme faite** et n'ajoute rien aux exercices à revoir : on ne révise pas ce qu'on n'a pas appris, et les mots des niveaux sautés n'entrent pas dans la révision espacée.
- **Mémo** (`MemoAdulte.tsx`, `/adulte/memo/`) : recherche d'un mot dans tout le vocabulaire (italien ou français, sans accents), et la grammaire des 120 leçons, repliée par niveau. Tout le cours est consultable, même les leçons pas encore faites.
- **Une seule route** : ces écrans sont servis par `/adulte/[lecon]` avec des noms réservés (`parole`, `memo`, `test`, `bilan-…`), pour ne pas multiplier les dossiers.
- **Alternatives écartées** : des questions tirées au hasard (tests instables, et deux passages ne se comparent plus) ; obliger à valider un niveau pour ouvrir le suivant ; un test de départ adaptatif question par question (plus fin, mais 25 questions fixes suffisent pour choisir entre cinq niveaux).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**

## ADR-052 — Rappel quotidien du cours de l'adulte (30/12/2026, demande de Mario)

- **Décision** : une notification locale, chaque jour à l'heure choisie (de 6 h à 22 h 30, par demi-heure), activée par l'adulte sur l'accueil de son cours. Plugin `@capacitor/local-notifications` (même version majeure que Capacitor : 9). Code : `metier/rappel.ts`.
- **Local** : programmée par le téléphone. Aucun serveur, aucun compte, aucun jeton de notification. Rien ne sort de l'appareil.
- **Jamais pour un enfant** : le réglage est derrière la barrière des parents ; le texte s'adresse à l'adulte et ne nomme aucun enfant.
- **Permission** : `POST_NOTIFICATIONS` (Android 13+), demandée au moment où l'on coche la case. Refusée : la case se décoche et l'écran explique où l'autoriser.
- **Hors de l'APK** (PC, navigateur, version Clara) : indisponible, et l'écran le dit.
- **Limites connues, acceptées** : le rappel part même si la leçon du jour est faite ; Android peut le retarder de quelques minutes (pas de permission « alarmes exactes ») ; à réactiver après une réinstallation ; le réglage n'est ni sauvegardé ni partagé.
- **NON VÉRIFIÉ SUR UN VRAI TÉLÉPHONE au 30/12/2026** : le code compile et le build passe, mais la notification elle-même n'a été vue sur aucun appareil. Premier essai à faire : cocher la case, choisir l'heure suivante, attendre.
- **Alternatives écartées** : des notifications envoyées par un serveur (compte, jeton, données qui sortent) ; un rappel « intelligent » qui se tait si la leçon est faite (il faudrait un service en arrière-plan).
- **NE PAS REVENIR SUR CE CHOIX sans validation humaine.**
