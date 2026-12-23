---
name: montage-serie-episode
description: "Auré'Visuals : monte une vidéo verticale dans le style « série épisode » d'Aurélie (ex. « Survivre à la Rentrée – Épisode 3 », routine, organisation, motivation) : voix off, sous-titres serif blancs un mot à la fois, cartes jaune pastel avec un mot seul, titre d'épisode calligraphié, captures d'écran et notes en insert. À utiliser pour « monte l'épisode », « vidéo série », « vidéo motivation / organisation / routine »."
---

# Style « Série épisode »

L'esthétique douce et posée d'Aurélie : une voix off qui raconte, des plans de vie quotidienne propres, et un mot à l'écran à la fois. C'est son style le plus reconnaissable.

## Quand le choisir
Vidéo d'une série numérotée, conseils, routine, organisation, motivation, « une journée avec moi » calme. Durée 40 à 75 s.

## Matière à prendre (dossiers du tri)
Surtout `03 B-roll atelier` (mains, livres, post-it, stylo, café, eau versée), `04 Ecran` (ordinateur, Notion, commentaires), `08 Repas`, `06 Exterieur` (palmiers, ciel, pluie à la vitre), un peu de `02 Selfie en mouvement` et de `01 Face camera` (masque, verre d'eau, regard caméra). Peu de visages, beaucoup de gestes.

## Structure
1. **0–2 s, accroche** : premier plan fort + premier mot, ou carte jaune avec le mot clé (« objectif »).
2. **Titre d'épisode** vers 2–4 s, posé sur un b-roll, 1,5 s : « Survivre » en bâton gras blanc, « à la » petit, « Rentrée » en grande calligraphie or (Great Vibes), « Épisode N » petit dessous.
3. **Corps** : la voix off déroule, un plan par mot ou groupe de 2–3 mots.
4. **Inserts** tous les 8–12 s : carte note (fond crème, titre rose « Jour 3 – Reset », liste), capture d'écran (commentaire, plan Notion) encadrée d'or `#F3C60D`, ou plan en bandeau 16:9 au centre sur fond noir.
5. **Fin** : dernier mot sur un plan calme, puis carte logo Instagram + @aurelieeagp sur noir, 1,5 s.

## Rythme
- Une coupe toutes les **0,8 à 1,5 s** (environ 45 à 80 coupes par minute), toujours sur un mot de la voix.
- Pas de transition animée entre plans : coupe franche. Les cartes jaunes servent de respiration (0,4–0,6 s).

## Sous-titres
- **Un seul mot** à l'écran, en minuscules, tel qu'il est dit (« j'suis », « qu'aujourd'hui »).
- Police serif type **Playfair Display** regular, blanc `#FFFFFF`, ombre douce (0 2px 6px noir 60 %).
- Taille ≈ 6 % de la largeur (≈ 64 px en 1080), centré horizontalement, à **58–60 % de la hauteur**.
- **Mots-clés** (verbes d'action, chiffres, objectifs, émotions) : or `#F7C83C`, 1,3× plus gros, au moins 1 mot sur 6 et au plus 1 sur 3.
- Rester entre y = 250 et y = 1670 (zone sûre).

## Cartes jaunes
- Fond pastel **`#EEE0AB`** (variante plus jaune `#F5E08C`), plein écran, 0,4–0,6 s.
- Un mot seul, centré à 50 % : Playfair **or foncé `#C9A227`**, parfois en italique (« et », « objectif »), ou **bordeaux `#8E1B1F`** gras pour un mot fort (« envie »).

## Image
Couleurs naturelles légèrement chaudes, pas de filtre marqué. Recadrer en 9:16 sans bandes, sauf insert bandeau volontaire.

## Son
Voix off au premier plan. Musique douce sous la voix (-18 à -22 dB), à choisir par Aurélie dans l'appli au moment de publier si aucune n'est fournie. Ne jamais inventer de paroles.

## Fabrication
Voir « Fabrication commune » ci-dessous.

## Fabrication commune (les 3 styles)
- **Sortie** : MP4 1080×1920, 30 i/s, H.264 `yuv420p`, CRF 18, AAC 160 kb/s.
- **Plans** : partir du dossier `Tri/` et de son `Index des plans` (skill `aurevisuals-tri-rushes`) ; utiliser le « meilleur moment » de chaque plan.
- **Mots et timing** : il faut le texte de la voix off avec le temps de chaque mot. Si une transcription avec horodatage par mot est possible (Whisper local), l'utiliser. Sinon, demander à Aurélie le texte de sa voix off, détecter les silences (`silencedetect`) pour placer les phrases et répartir les mots dans chaque phrase. Ne jamais inventer le texte.
- **Outil** : un projet Remotion (React) avec les polices en paquets npm `@fontsource/playfair-display`, `@fontsource/great-vibes`, `@fontsource/montserrat` (les polices Google en ligne peuvent être bloquées). Une composition 1080×1920 qui enchaîne les plans (`OffthreadVideo` avec `startFrom`), pose le mot courant et les cartes. Rendu avec `--muted` seulement s'il n'y a pas de son voulu.
- **Vérifier avant d'envoyer** : planche de 8 images à des moments répartis, durée et format avec `ffprobe`, aucun texte hors zone sûre, aucune image noire non voulue.
- Envoyer la vidéo dans `Tri/Montages/` sur le Drive (ou à Aurélie directement), avec un compte rendu court : durée, plans utilisés, ce qui manquait.
