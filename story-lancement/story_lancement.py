"""Story « Épisode 1 : j'ouvre mon atelier » : animation 9 s en code, à partir des images fournies.

Usage :
  python3 story_lancement.py preparer   # recalage, masques, superpositions, planche de contrôle
  python3 story_lancement.py rendre     # vidéo complète + image à 8,0 s
"""
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

# =====================================================================================
# CONSTANTES : tout ce qui se règle est ici
# =====================================================================================
ICI = Path(__file__).parent
IMAGES = {  # ordre chronologique
    1: ICI / 'images/1-lever.jpg',       # lever du jour
    2: ICI / 'images/2-scene.png',       # scène d'origine (pleine lumière), posée sur le fond #18130E
    3: ICI / 'images/3-regard.jpg',      # regard caméra
    4: ICI / 'images/4-signature.jpg',   # signature, tablette dorée
}
FLYER = ICI / 'images/5-flyer.jpg'
LOGO = ICI / 'images/logo-wordmark.png'  # wordmark Auré'Visuals (alpha)
POLICES = ICI / 'fonts'
SORTIE = ICI / 'story_lancement_anime.mp4'

W, H, FPS, DUREE = 1080, 1920, 30, 9.0
FOND = (0x18, 0x13, 0x0E)
OR, OR_FONCE, CREME, GRIS = (0xF7, 0xC8, 0x3B), (0xCE, 0x9C, 0x03), (0xEE, 0xE9, 0xE5), (0xB9, 0xAE, 0xA2)

# Flyer (1072x2000) -> vidéo (1080x1920) : échelle + décalage. Décalage vertical -25 px
# pour que la dernière ligne reste au-dessus de y=1670 (zone sûre).
F_ECHELLE = 0.96
F_DX = (W - 1072 * F_ECHELLE) / 2
F_DY = -25

# Temps (s)
T_OUVERTURE = 0.6
T_IMG1_FIN_FONDU = 1.0
T_LEVER_FIN = 2.4
# Mouvements du personnage : images intermédiaires calculées par flux optique (image a -> image b, début, fin)
MORPHS = [(1, 2, 1.45, 2.25),          # la tête se lève quand la lumière l'atteint
          (2, 3, 2.75, 3.25),          # le sourire s'élargit
          (3, 4, 3.55, 4.15)]          # retour au dessin, la tablette s'allume
T_DECOR = (2.4, 4.4)                  # le décor glisse de l'image 2 à l'image 4 (écart très faible)
T_PULSE = (4.15, 4.95)                # pulsation de la lueur de la tablette
# Caméra 3D : léger recul + recentrage, le personnage (plus loin) bouge moins que la paillote -> parallaxe
CAM_T = (0.6, 7.4)                    # la caméra s'arrête sur la composition exacte du flyer
CAM_ZOOM, CAM_DX, CAM_DY = 0.12, -60, 20  # zoom et décalages au départ (px)
CAM_LACET, CAM_TANGAGE = 8.0, 3.0     # angles de départ (°) : vue de côté et d'un peu plus haut, puis de face
CAM_FOCALE = 1400                     # px ; plus petit = perspective plus marquée
CAM_CENTRE = (540, 470)
PARALLAXE = 0.6                       # part du déplacement appliquée au personnage (plus loin que la paillote)
RESPIRATION = (0.004, 2.6)            # amplitude (échelle verticale) et période (s)
T_LOGO = (4.0, 6.4)
T_BLOC1, T_BLOC2, T_TEXTE_DUREE, TEXTE_MONTEE = 6.4, 6.9, 0.4, 20
T_REFLET, T_REFLET_DUREE = 7.5, 0.7
T_BOUCLE = (8.5, 8.9)  # fondu final, terminé avant la dernière image

# Feuillages des poteaux : composantes vertes retenues dans l'image (x0, y0, x1, y1), pivot en haut ou en bas
FEUILLAGES = [
    ((270, 665, 410, 842), 'haut'),   # vigne poteau gauche, sous le toit
    ((1196, 668, 1328, 863), 'haut'),  # vigne poteau droit, sous le toit
    ((254, 1056, 374, 1288), 'bas'),  # vigne poteau gauche, au-dessus de l'hibiscus
    ((1219, 1111, 1330, 1285), 'bas'),  # vigne poteau droit
]
FEUILLE_ANGLE, FEUILLE_PERIODE, FEUILLE_DEBUT = 1.5, 2.4, 1.0

# Personnage (coordonnées image 1599x2000)
PERSO_ZONE = (560, 722, 1030, 1240)   # tête, buste, bras
TABLETTE_ZONE = (585, 1205, 905, 1285)
PERSO_FLOU = 12
COMPTOIR_BAS_Y = 1595                 # ancrage de la respiration
ECRAN_ZONE = (600, 1210, 880, 1268)   # écran de la tablette (lueur)
PULSE = 0.10

# Lever de soleil
SOLEIL_XY = (796, 268)                # centre du soleil dans l'image 1
HALO_COULEUR = (255, 176, 80)
HALO_FORCE = 0.55
HALO_MONTEE = 90                      # px (image) dont le halo monte
TOIT_Y, COMPTOIR_Y = 290, 1600        # l'éclairage descend du toit vers le comptoir

# Fondu radial de la scène (coordonnées vidéo)
FONDU_CENTRE = (540, 450)
FONDU_RAYONS = (520, 470, 360)        # horizontal, vers le haut, vers le bas (le bas s'efface avant le logo)
FONDU_DOUX = (0.55, 1.0)              # début / fin du dégradé (fraction des rayons)

# Logo : position dans le flyer (origine de l'image du logo) et échelle, mesurées par corrélation
LOGO_FLYER_XY = (132.3, 706.2)
LOGO_FLYER_ECHELLE = 0.94
LOGO_BORD = 40                        # px, bord doux du masque d'écriture
LOGO_DERNIERE_LETTRE = 0.86           # part de la largeur où commence le dernier « s »
LOGO_RALENTI = 0.70                   # part du temps passée avant la dernière lettre

# Textes : (texte, police, couleur, boîte d'encre dans le flyer x0, y0, x1, y1, bloc)
TEXTES = [
    ('Épisode 1 : j’ouvre mon atelier', 'Inter-Italic.otf', (0xD2, 0xB6, 0x72), (316, 996, 757, 1034), 1),
    ('Graphiste freelance', 'Inter-Bold.otf', (255, 255, 255), (94, 1064, 978, 1154), 1),
    ('Hôtels, restaurants et activités touristiques en Guadeloupe', 'montserrat-latin-400-normal.woff2', GRIS, (202, 1185, 871, 1207), 1),
    ('Reels et vidéos', 'Inter-SemiBold.otf', (255, 255, 255), (192, 1254, 393, 1276), 2),
    ('À partir de vos images', 'montserrat-latin-400-normal.woff2', GRIS, (191, 1305, 391, 1326), 2),
    ('Visuels et carrousels', 'Inter-SemiBold.otf', (255, 255, 255), (657, 1254, 938, 1276), 2),
    ('Pour vos réseaux, chaque mois', 'montserrat-latin-400-normal.woff2', GRIS, (659, 1308, 934, 1325), 2),
    ('Affiches et menus', 'Inter-SemiBold.otf', (255, 255, 255), (191, 1395, 434, 1417), 2),
    ('Prêts à imprimer', 'montserrat-latin-400-normal.woff2', GRIS, (192, 1448, 342, 1466), 2),
    ('Trois langues', 'Inter-SemiBold.otf', (255, 255, 255), (658, 1395, 836, 1422), 2),
    ('Français, English, Español', 'montserrat-latin-400-normal.woff2', GRIS, (659, 1448, 887, 1467), 2),
    ('Des visuels qui donnent envie de venir.', 'Inter-Italic.otf', (255, 255, 255), (272, 1726, 797, 1755), 2),
]
ICONES = [(91, 1253, 175, 1341), (557, 1253, 642, 1341), (91, 1393, 175, 1482), (557, 1393, 642, 1482)]  # bloc 2
ICONE_COULEUR = (0xCA, 0xAF, 0x6E)

PLANCHE_TEMPS = [0.0, 1.0, 2.0, 3.0, 4.5, 6.0, 7.5, 8.8]
# =====================================================================================

DOSSIER_MASQUES, DOSSIER_CONTROLE = ICI / 'masks', ICI / 'controle'
FOND_F = np.array(FOND, np.float32)


def lisse(x):  # courbe d'accélération douce (ease in-out)
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def charger(p):
    return cv2.cvtColor(cv2.imread(str(p)), cv2.COLOR_BGR2RGB).astype(np.float32)


def recaler(src, ref):
    """Transformation de similitude src -> ref par points SIFT (robuste aux changements de lumière)."""
    sift = cv2.SIFT_create(4000)
    clahe = cv2.createCLAHE(3, (8, 8))
    ka, da = sift.detectAndCompute(clahe.apply(cv2.cvtColor(src.astype(np.uint8), cv2.COLOR_RGB2GRAY)), None)
    kb, db = sift.detectAndCompute(clahe.apply(cv2.cvtColor(ref.astype(np.uint8), cv2.COLOR_RGB2GRAY)), None)
    m = [a for a, b in cv2.BFMatcher().knnMatch(da, db, k=2) if a.distance < 0.75 * b.distance]
    pa = np.float32([ka[x.queryIdx].pt for x in m])
    pb = np.float32([kb[x.trainIdx].pt for x in m])
    M, inl = cv2.estimateAffinePartial2D(pa, pb, ransacReprojThreshold=2.0, maxIters=5000)
    return M, int(inl.sum())


def compose(a, b):  # a puis b (matrices 2x3)
    A, B = np.vstack([a, [0, 0, 1]]), np.vstack([b, [0, 0, 1]])
    return (B @ A)[:2]


def vers_video(img, M, interp=cv2.INTER_LANCZOS4, fond=FOND):
    return cv2.warpAffine(img, M, (W, H), flags=interp, borderMode=cv2.BORDER_CONSTANT, borderValue=fond)


def flyer_vers_video(x, y):
    return x * F_ECHELLE + F_DX, y * F_ECHELLE + F_DY


# ------------------------------------------------------------------ préparation
def preparer_scenes():
    DOSSIER_MASQUES.mkdir(exist_ok=True)
    DOSSIER_CONTROLE.mkdir(exist_ok=True)
    if not IMAGES[2].exists():
        # provisoire tant que l'image 2 n'est pas fournie
        print(f'ATTENTION : {IMAGES[2].name} absente, image 4 utilisée à la place.')
        IMAGES[2] = IMAGES[4]
    imgs = {k: charger(p) for k, p in IMAGES.items()}
    ref = imgs[2]
    hauteur, largeur = ref.shape[:2]
    for k in (1, 3, 4):
        M, n = recaler(imgs[k], ref)
        print(f'recalage image {k} -> 2 : {n} points, décalage ({M[0, 2]:.2f}, {M[1, 2]:.2f}) px, '
              f'échelle {np.hypot(M[0, 0], M[1, 0]):.4f}')
        imgs[k] = cv2.warpAffine(imgs[k], M, (largeur, hauteur), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
        sup = (imgs[k] * 0.5 + ref * 0.5).astype(np.uint8)
        Image.fromarray(sup).resize((largeur // 2, hauteur // 2)).save(DOSSIER_CONTROLE / f'superposition_{k}_sur_2.jpg', quality=90)

    # image -> flyer -> vidéo
    flyer = charger(FLYER)
    M_flyer, n = recaler(ref, flyer)
    print(f'scène -> flyer : {n} points, échelle {np.hypot(M_flyer[0, 0], M_flyer[1, 0]):.4f}, '
          f'décalage ({M_flyer[0, 2]:.1f}, {M_flyer[1, 2]:.1f})')
    M = compose(M_flyer, np.float32([[F_ECHELLE, 0, F_DX], [0, F_ECHELLE, F_DY]]))

    # masques (coordonnées image), enregistrés en PNG
    hsv = cv2.cvtColor(ref.astype(np.uint8), cv2.COLOR_RGB2HSV)
    vert = cv2.morphologyEx(cv2.inRange(hsv, (35, 60, 50), (90, 255, 255)), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    n_comp, lab = cv2.connectedComponents(vert)
    feuillages = []
    masque_feuillage = np.zeros((hauteur, largeur), np.uint8)
    for (x0, y0, x1, y1), pivot in FEUILLAGES:
        ids = np.unique(lab[y0:y1, x0:x1])
        m = np.isin(lab, ids[ids > 0]).astype(np.uint8) * 255
        m[:y0], m[y1:], m[:, :x0], m[:, x1:] = 0, 0, 0, 0
        m = cv2.dilate(m, np.ones((3, 3), np.uint8))
        ys, xs = np.where(m > 0)
        py = ys.min() if pivot == 'haut' else ys.max()
        px = xs[ys == py].mean()
        feuillages.append((m, (px, py)))
        masque_feuillage |= m
    cv2.imwrite(str(DOSSIER_MASQUES / 'feuillages.png'), masque_feuillage)

    # silhouette de toutes les poses (sauf l'image 1, dont le fond est éclairé par le soleil)
    gris = np.max([cv2.cvtColor(imgs[k].astype(np.uint8), cv2.COLOR_RGB2GRAY) for k in (2, 3, 4)], 0)
    perso = np.zeros((hauteur, largeur), np.uint8)
    x0, y0, x1, y1 = PERSO_ZONE
    perso[y0:y1, x0:x1] = (gris[y0:y1, x0:x1] > 45) * 255
    x0, y0, x1, y1 = TABLETTE_ZONE
    perso[y0:y1, x0:x1] = 255
    perso = cv2.morphologyEx(perso, cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
    n_c, lab_p, st, _ = cv2.connectedComponentsWithStats(perso)
    perso = ((lab_p == 1 + np.argmax(st[1:, 4])) * 255).astype(np.uint8)  # plus grande zone
    contours, _ = cv2.findContours(perso, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    perso = cv2.drawContours(np.zeros_like(perso), contours, -1, 255, -1)  # trous bouchés
    perso = cv2.dilate(perso, np.ones((7, 7), np.uint8))
    perso = cv2.GaussianBlur(perso, (0, 0), PERSO_FLOU / 2)
    cv2.imwrite(str(DOSSIER_MASQUES / 'personnage.png'), perso)

    ecran = np.zeros((hauteur, largeur), np.uint8)
    x0, y0, x1, y1 = ECRAN_ZONE
    hsv4 = cv2.cvtColor(imgs[4].astype(np.uint8), cv2.COLOR_RGB2HSV)
    ecran[y0:y1, x0:x1] = cv2.inRange(hsv4[y0:y1, x0:x1], (15, 50, 170), (40, 255, 255))
    ecran = cv2.GaussianBlur(ecran, (0, 0), 3)
    cv2.imwrite(str(DOSSIER_MASQUES / 'lueur_tablette.png'), ecran)

    # sous-couche : feuillages effacés (bouchage) pour pouvoir les faire bouger sans fantôme
    trou = cv2.dilate(masque_feuillage, np.ones((9, 9), np.uint8)) | cv2.dilate((perso > 10).astype(np.uint8) * 255, np.ones((15, 15), np.uint8))
    scenes, dessous = {}, {}
    for k, img in imgs.items():
        u8 = img.astype(np.uint8)
        scenes[k] = vers_video(img, M)
        dessous[k] = vers_video(cv2.inpaint(u8, trou, 7, cv2.INPAINT_TELEA).astype(np.float32), M)

    s = np.hypot(M[0, 0], M[1, 0])
    a_video = lambda m: vers_video(m.astype(np.float32) / 255, M, cv2.INTER_LINEAR, 0)
    feuilles_v = []
    for m, (px, py) in feuillages:
        mv = a_video(cv2.GaussianBlur(m, (0, 0), 1))
        ys, xs = np.where(mv > 0.01)
        boite = (max(xs.min() - 30, 0), max(ys.min() - 30, 0), min(xs.max() + 31, W), min(ys.max() + 31, H))
        pv = M @ np.array([px, py, 1])
        feuilles_v.append((mv, boite, (pv[0], pv[1])))
    geo = {
        'perso': a_video(perso)[..., None],
        'ecran': a_video(ecran)[..., None],
        'feuilles': feuilles_v,
        'ancre_y': (M @ np.array([0, COMPTOIR_BAS_Y, 1]))[1],
        'soleil': M @ np.array([*SOLEIL_XY, 1]),
        'toit_y': (M @ np.array([0, TOIT_Y, 1]))[1],
        'comptoir_y': (M @ np.array([0, COMPTOIR_Y, 1]))[1],
        'echelle': s,
    }
    # flux optique entre poses, dans la zone du personnage
    ys, xs = np.where(geo['perso'][..., 0] > 0.01)
    b = (xs.min() - 20, ys.min() - 20, xs.max() + 21, ys.max() + 21)
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    gr = lambda k: cv2.cvtColor(scenes[k][b[1]:b[3], b[0]:b[2]].astype(np.uint8), cv2.COLOR_RGB2GRAY)
    geo['flux'] = {(a, c): (dis.calc(gr(a), gr(c), None), dis.calc(gr(c), gr(a), None)) for a, c, _, _ in MORPHS}
    geo['boite_perso'] = b
    return scenes, dessous, geo, flyer


def fondu_radial():
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    ry = np.where(y < FONDU_CENTRE[1], FONDU_RAYONS[1], FONDU_RAYONS[2])
    d = np.hypot((x - FONDU_CENTRE[0]) / FONDU_RAYONS[0], (y - FONDU_CENTRE[1]) / ry)
    return (1 - lisse((d - FONDU_DOUX[0]) / (FONDU_DOUX[1] - FONDU_DOUX[0])))[..., None]


def calque_texte(texte, police, couleur, boite):
    """Texte rendu à 4x puis réduit : largeur d'encre = celle du flyer, coin haut-gauche à sa place."""
    x0, y0, x1, y1 = boite
    cible = (x1 - x0) * F_ECHELLE * 4
    largeur = lambda n: (lambda b: b[2] - b[0])(ImageFont.truetype(str(POLICES / police), n).getbbox(texte))
    n0 = round(100 * cible / largeur(100))
    taille = min(range(n0 - 3, n0 + 4), key=lambda n: abs(largeur(n) - cible))
    f = ImageFont.truetype(str(POLICES / police), taille)
    bx = f.getbbox(texte)
    im = Image.new('L', (bx[2] - bx[0] + 8, bx[3] - bx[1] + 8), 0)
    ImageDraw.Draw(im).text((4 - bx[0], 4 - bx[1]), texte, font=f, fill=255)
    gx, gy = flyer_vers_video(x0, y0)
    a = np.zeros((H * 4, W * 4), np.uint8)
    ox, oy = int(round(gx * 4)) - 4, int(round(gy * 4)) - 4
    a[oy:oy + im.height, ox:ox + im.width] = np.asarray(im)
    a = cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    hauteur_obtenue = (bx[3] - bx[1]) / 4 / F_ECHELLE
    return a[..., None], np.array(couleur, np.float32), hauteur_obtenue


def calques_flyer(flyer):
    textes = {1: [], 2: []}
    print('textes : hauteur d\'encre obtenue / flyer')
    for t, police, coul, boite, bloc in TEXTES:
        a, c, h = calque_texte(t, police, coul, boite)
        textes[bloc].append((a, c))
        print(f'  {t[:34]:<34} {h:5.1f} / {boite[3] - boite[1]}')
    # icônes : découpées dans le flyer, fond retiré
    fond_flyer = np.median(flyer[1550:1650, 50:1000].reshape(-1, 3), 0)
    for x0, y0, x1, y1 in ICONES:
        c = flyer[y0:y1, x0:x1]
        a = np.clip((c - fond_flyer).max(2) / (np.array(ICONE_COULEUR) - fond_flyer).max(), 0, 1)
        gx, gy = flyer_vers_video(x0, y0)
        Mi = np.float32([[F_ECHELLE, 0, gx], [0, F_ECHELLE, gy]])
        textes[2].append((cv2.warpAffine(a, Mi, (W, H), flags=cv2.INTER_AREA)[..., None], np.array(ICONE_COULEUR, np.float32)))
    # logo : alpha du wordmark, couleur relevée ligne par ligne sur le logo du flyer
    alpha = np.asarray(Image.open(LOGO))[..., 3].astype(np.float32) / 255
    Mf = np.float32([[LOGO_FLYER_ECHELLE, 0, LOGO_FLYER_XY[0]], [0, LOGO_FLYER_ECHELLE, LOGO_FLYER_XY[1]]])
    a_flyer = cv2.warpAffine(alpha, Mf, (flyer.shape[1], flyer.shape[0]), flags=cv2.INTER_AREA)
    couleur = np.zeros((flyer.shape[0], 3), np.float32)
    lignes = np.where((a_flyer > 0.9).sum(1) > 3)[0]
    for y in lignes:
        couleur[y] = np.median(flyer[y][a_flyer[y] > 0.9], 0)
    for y in range(flyer.shape[0]):  # lignes sans logo : valeur la plus proche
        if not (a_flyer[y] > 0.9).sum() > 3:
            couleur[y] = couleur[lignes[np.argmin(np.abs(lignes - y))]]
    couleur = cv2.GaussianBlur(couleur[:, None, :], (1, 0), 4)[:, 0, :]
    Mv = compose(Mf, np.float32([[F_ECHELLE, 0, F_DX], [0, F_ECHELLE, F_DY]]))
    logo_a = cv2.warpAffine(alpha, Mv, (W, H), flags=cv2.INTER_AREA)[..., None]
    yv = (np.arange(H) - F_DY) / F_ECHELLE
    logo_c = np.repeat(couleur[np.clip(yv.astype(int), 0, flyer.shape[0] - 1)][:, None, :], W, 1)
    xs = np.where(logo_a[..., 0].max(0) > 0.05)[0]
    return textes, (logo_a, logo_c, xs.min(), xs.max())


# ------------------------------------------------------------------ image t
class Story:
    def __init__(self):
        self.scenes, self.dessous, self.geo, flyer = preparer_scenes()
        self.radial = fondu_radial()
        self.textes, self.logo = calques_flyer(flyer)
        yy = np.arange(H, dtype=np.float32)
        self.y_norm = np.clip((yy - self.geo['toit_y']) / (self.geo['comptoir_y'] - self.geo['toit_y']), 0, 1)[:, None, None]
        self.yy, self.xx = np.mgrid[0:H, 0:W].astype(np.float32)

    def scene_animee(self, k, t):
        """Scène k avec les feuillages des poteaux qui se balancent."""
        out = self.dessous[k].copy()
        amp = FEUILLE_ANGLE * lisse((t - FEUILLE_DEBUT) / 1.0)
        for i, (m, (x0, y0, x1, y1), (px, py)) in enumerate(self.geo['feuilles']):
            ang = amp * np.sin(2 * np.pi * (t - FEUILLE_DEBUT) / FEUILLE_PERIODE + i * 0.9)
            R = cv2.getRotationMatrix2D((px - x0, py - y0), ang, 1)
            src = self.scenes[k][y0:y1, x0:x1]
            a = m[y0:y1, x0:x1, None]
            pm = cv2.warpAffine(src * a, R, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR)
            am = cv2.warpAffine(a, R, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR)[..., None]
            out[y0:y1, x0:x1] = out[y0:y1, x0:x1] * (1 - am) + pm
        return out

    def morph(self, a, b, u):
        """Image intermédiaire entre les poses a et b (u de 0 à 1), par déformation selon le flux optique."""
        u = np.float32(u)
        x0, y0, x1, y1 = self.geo['boite_perso']
        f_ab, f_ba = self.geo['flux'][(a, b)]
        gy, gx = np.mgrid[0:y1 - y0, 0:x1 - x0].astype(np.float32)
        A = cv2.remap(self.scenes[a][y0:y1, x0:x1], gx + u * f_ba[..., 0], gy + u * f_ba[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        B = cv2.remap(self.scenes[b][y0:y1, x0:x1], gx + (1 - u) * f_ab[..., 0], gy + (1 - u) * f_ab[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        out = self.scenes[a].copy()
        out[y0:y1, x0:x1] = A * (1 - u) + B * u
        return out

    def pose(self, t):
        k = MORPHS[0][0]
        for a, b, t0, t1 in MORPHS:
            if t < t0:
                break
            if t < t1:
                return self.morph(a, b, lisse((t - t0) / (t1 - t0)))
            k = b
        return self.scenes[k]

    def camera(self, t, part):
        """Homographie caméra : rotation (identique pour tous les plans) + déplacement (pondéré par la profondeur)."""
        e = 1 - lisse((t - CAM_T[0]) / (CAM_T[1] - CAM_T[0]))
        cx, cy = CAM_CENTRE
        K = np.array([[CAM_FOCALE, 0, cx], [0, CAM_FOCALE, cy], [0, 0, 1]])
        a, b = np.radians(CAM_LACET * e), np.radians(CAM_TANGAGE * e)
        Ry = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
        Rx = np.array([[1, 0, 0], [0, np.cos(b), -np.sin(b)], [0, np.sin(b), np.cos(b)]])
        z, dx, dy = 1 + CAM_ZOOM * e * part, CAM_DX * e * part, CAM_DY * e * part
        A = np.array([[z, 0, cx - z * cx + dx], [0, z, cy - z * cy + dy], [0, 0, 1]])
        return A @ K @ Ry @ Rx @ np.linalg.inv(K)

    def scene(self, t):
        # décor (sans personnage) : lever de soleil puis glissement lent 2 -> 4
        if t < T_IMG1_FIN_FONDU:
            decor, op = self.scene_animee(1, t), lisse((t - T_OUVERTURE) / (T_IMG1_FIN_FONDU - T_OUVERTURE))
        elif t < T_LEVER_FIN:
            u = lisse((t - T_IMG1_FIN_FONDU) / (T_LEVER_FIN - T_IMG1_FIN_FONDU))
            p = np.clip((u * 1.5 - self.y_norm) / 0.5, 0, 1)  # le toit s'éclaire d'abord
            p = p * p * (3 - 2 * p)
            decor, op = self.scene_animee(1, t) * (1 - p) + self.scene_animee(2, t) * p, 1.0
        else:
            w = lisse((t - T_DECOR[0]) / (T_DECOR[1] - T_DECOR[0]))
            decor, op = self.scene_animee(2, t) * (1 - w) + self.scene_animee(4, t) * w, 1.0
        # personnage : pose animée + respiration, sur son propre plan (parallaxe)
        Mc = self.camera(t, PARALLAXE)
        sy = 1 + RESPIRATION[0] * np.sin(2 * np.pi * t / RESPIRATION[1])
        ya = self.geo['ancre_y']
        Mc = Mc @ np.array([[1, 0, 0], [0, sy, (1 - sy) * ya], [0, 0, 1]])
        pose = cv2.warpPerspective(self.pose(t), Mc, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        m = cv2.warpPerspective(self.geo['perso'], Mc, (W, H), flags=cv2.INTER_LINEAR)[..., None]
        decor = cv2.warpPerspective(decor, self.camera(t, 1.0), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=FOND)
        img = decor * (1 - m) + pose * m
        if T_IMG1_FIN_FONDU <= t < T_LEVER_FIN:
            # halo chaud derrière le toit : monte, grandit, puis se fond dans la lumière de l'image 2
            sx, syh = self.geo['soleil']
            syh -= HALO_MONTEE * self.geo['echelle'] * u
            rr = (180 + 260 * u) * self.geo['echelle'] / 0.64
            halo = np.exp(-(((self.xx - sx) ** 2 + (self.yy - syh) ** 2) / (rr * rr)))[..., None]
            img = img + (np.array(HALO_COULEUR, np.float32) - img) * halo * HALO_FORCE * np.sin(np.pi * u) * 0.5
        if T_PULSE[0] <= t < T_PULSE[1]:
            v = (t - T_PULSE[0]) / (T_PULSE[1] - T_PULSE[0])
            e = cv2.warpPerspective(self.geo['ecran'], Mc, (W, H))[..., None]
            img = img * (1 + e * PULSE * np.sin(np.pi * v) ** 2 * np.sin(2 * np.pi * (t - T_PULSE[0])))
        return img, op

    def logo_visible(self, t):
        a, c, x0, x1 = self.logo
        if t < T_LOGO[0]:
            return None
        s = np.clip((t - T_LOGO[0]) / (T_LOGO[1] - T_LOGO[0]), 0, 1)
        q = LOGO_DERNIERE_LETTRE
        if s < LOGO_RALENTI:  # vitesse régulière jusqu'à la dernière lettre
            avance = q * s / LOGO_RALENTI
        else:  # léger ralenti sur la dernière lettre
            v = (s - LOGO_RALENTI) / (1 - LOGO_RALENTI)
            avance = q + (1 - q) * (1 - (1 - v) ** 2)
        xr = x0 - LOGO_BORD + (x1 - x0 + 2 * LOGO_BORD) * avance
        rev = np.clip((xr - np.arange(W, dtype=np.float32)) / LOGO_BORD, 0, 1)[None, :, None]
        coul = c
        if T_REFLET <= t <= T_REFLET + T_REFLET_DUREE:  # reflet diagonal, une fois
            v = (t - T_REFLET) / T_REFLET_DUREE
            pos = (x0 - 200) + (x1 - x0 + 400) * lisse(v)
            bande = np.exp(-(((self.xx + (self.yy - 800) * 0.6) - pos) / 35) ** 2)[..., None]
            coul = c + (255 - c) * bande * 0.75
        return a * rev, coul

    def image(self, t):
        out = np.broadcast_to(FOND_F, (H, W, 3)).copy()
        if t >= T_OUVERTURE:
            sc, op = self.scene(t)
            out = out + (sc - FOND_F) * self.radial * op
        lg = self.logo_visible(t)
        if lg is not None:
            a, c = lg
            out = out * (1 - a) + c * a
        for bloc, t0 in ((1, T_BLOC1), (2, T_BLOC2)):
            if t < t0:
                continue
            k = lisse((t - t0) / T_TEXTE_DUREE)
            Mt = np.float32([[1, 0, 0], [0, 1, TEXTE_MONTEE * (1 - k)]])  # montée au sous-pixel
            for a, c in self.textes[bloc]:
                a = cv2.warpAffine(a, Mt, (W, H), flags=cv2.INTER_LINEAR)[..., None] * k
                out = out * (1 - a) + c * a
        if t >= T_BOUCLE[0]:
            f = lisse((t - T_BOUCLE[0]) / (T_BOUCLE[1] - T_BOUCLE[0]))
            out = out * (1 - f) + FOND_F * f
        return np.clip(out, 0, 255).astype(np.uint8)


def planche(story):
    vignettes = []
    for t in PLANCHE_TEMPS:
        im = Image.fromarray(story.image(t)).resize((W // 3, H // 3), Image.LANCZOS)
        ImageDraw.Draw(im).text((10, 10), f'{t:.1f} s', fill=(255, 255, 255))
        vignettes.append(im)
    p = Image.new('RGB', (4 * (W // 3) + 30, 2 * (H // 3) + 10), (255, 255, 255))
    for i, v in enumerate(vignettes):
        p.paste(v, ((i % 4) * (W // 3 + 10), (i // 4) * (H // 3 + 10)))
    p.save(DOSSIER_CONTROLE / 'planche_8_images.jpg', quality=92)
    Image.fromarray(story.image(8.0)).save(DOSSIER_CONTROLE / 'image_8s.png')


def rendre(story):
    n = int(round(DUREE * FPS))
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                           '-r', str(FPS), '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18',
                           '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(SORTIE)], stdin=subprocess.PIPE)
    for i in range(n):
        ff.stdin.write(story.image(i / FPS).tobytes())
    ff.stdin.close()
    assert ff.wait() == 0
    Image.fromarray(story.image(8.0)).save(ICI / 'image_8s.png')


if __name__ == '__main__':
    s = Story()
    # vérifications : première et dernière image = fond uni
    assert (s.image(0.0) == np.array(FOND, np.uint8)).all()
    assert (s.image((DUREE * FPS - 1) / FPS) == np.array(FOND, np.uint8)).all()
    planche(s)
    if sys.argv[1:] == ['rendre']:
        rendre(s)
