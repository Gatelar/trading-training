# -*- coding: utf-8 -*-
"""
Rendu PDF du parcours de formation TapeSense.

Lit les fichiers de contenu balises (contenu/*.txt) et produit un PDF mis en page.
Usage : python render_formation.py
"""

import glob
import os
import re

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import cm, mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    KeepTogether,
    PageBreak,
    PageTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)
from reportlab.platypus.tableofcontents import TableOfContents

HERE = os.path.dirname(os.path.abspath(__file__))

# Valeurs par defaut : parcours Debutant. Surchargeables en ligne de commande
# (--src / --out / --pied) pour produire un autre parcours avec EXACTEMENT la
# meme mise en page. Aucun style ci-dessous ne depend de ces valeurs.
CONTENU = os.path.join(HERE, "contenu")
SORTIE = os.path.join(HERE, "TapeSense_Parcours_Debutant.pdf")
PIED = "TapeSense — Parcours Débutant"
COLOPHON = ("Contenu pédagogique · Aucun conseil en investissement<br/>"
            "Intégralité du parcours en simulation, sans capital réel")

# Les rares libelles que la mise en page fournit elle-meme, quand la source
# ne les porte pas. Tout le reste vient des fichiers .txt : c'est pourquoi
# cette table est si courte. Choix par --langue.
LIBELLES = {
    "fr": {"exercice": "EXERCICE", "couv": "Parcours|Débutant",
           "case": "Cas chiffré", "err": "L'erreur classique",
           "key": "À retenir", "warn": "Avertissement",
           "reponses": "Réponses", "vrai": "Vrai", "faux": "Faux",
           "milliers": " ", "decimal": ",",
           "deux_points": " : ", "devise_avant": False,
           "correles": "Corr\u00e9lations", "classement": "Classement",
           "actif": "Actif", "sens": "Sens", "risque": "Risque",
           "avec": "avec", "autres": "toutes les autres paires",
           "passe": "passe \u00e0", "tes_groupes": "Tes groupes",
           "groupes": "Groupes", "pirecas": "Pire cas = risque par trade \u00d7 nombre de trades",
           "releve": "Relev\u00e9", "brute": "Esp\u00e9rance brute", "cout": "Co\u00fbt",
           "trades": "Trades", "et": "Erreur-type", "decision": "D\u00e9cision",
           "tranche": "grandeur qui tranche", "net": "nette",
           "n": "N°", "date": "Date", "session": "Session", "moyenne": "R moyen",
           "ecart_type": "Écart-type", "journal_meme": "Le journal est celui de l'étape précédente.",
           "criteres": "Critères de segmentation", "conclusions": "Conclusions possibles",
           "tous": "Tous les trades", "ecart_ets": "écart", "erreurs_types": "erreurs-types",
           "entree_dem": "Entrée demandée", "entree_obt": "Entrée obtenue",
           "sortie_dem": "Sortie demandée", "sortie_obt": "Sortie obtenue",
           "r_simule": "R simulé", "cout_r": "Coût (R)", "serie": "Série",
           "sain_q": "Quel système est sain : 1, 2, ou « je ne peux pas savoir » ?",
           "seuil": "Seuil (R moyen de la fenêtre sous lequel le critère se déclenche)",
           "fenetre": "Fenêtre (trades)", "type_fenetre": "Type de fenêtre (glissante ou disjointe)",
           "action": "Action", "tolerance": "Taux de fausse alarme accepté",
           "releve_serie": "Relevé de 240 trades (R)", "verifs_possibles": "Vérifications possibles avec cette fiche",
           "possibles": "Possibles", "export_brut": "Export brut", "champs_registre": "Champs du registre",
           "mesures": "Jeux de mesures", "ligne": "Ligne", "tous_criteres": "Quel que soit le critère"},
    "en": {"exercice": "EXERCISE", "couv": "Track|Beginner",
           "case": "Worked example", "err": "The classic mistake",
           "key": "Key points", "warn": "Warning",
           "reponses": "Answers", "vrai": "True", "faux": "False",
           "milliers": ",", "decimal": ".",
           "deux_points": ": ", "devise_avant": True,
           "correles": "Correlations", "classement": "Ranking",
           "actif": "Asset", "sens": "Side", "risque": "Risk",
           "avec": "with", "autres": "every other pair",
           "passe": "moves to", "tes_groupes": "Your groups",
           "groupes": "Groups", "pirecas": "Worst case = risk per trade \u00d7 number of trades",
           "releve": "Record", "brute": "Gross expectancy", "cout": "Cost",
           "trades": "Trades", "et": "Standard error", "decision": "Decision",
           "tranche": "figure that settles it", "net": "net",
           "n": "No.", "date": "Date", "session": "Session", "moyenne": "Average R",
           "ecart_type": "Standard deviation", "journal_meme": "The journal is the one from the previous step.",
           "criteres": "Segmentation criteria", "conclusions": "Possible conclusions",
           "tous": "All trades", "ecart_ets": "gap", "erreurs_types": "standard errors",
           "entree_dem": "Entry requested", "entree_obt": "Entry obtained",
           "sortie_dem": "Exit requested", "sortie_obt": "Exit obtained",
           "r_simule": "Simulated R", "cout_r": "Cost (R)", "serie": "Series",
           "sain_q": "Which system is healthy: 1, 2, or \u201cI cannot know\u201d?",
           "seuil": "Threshold (window average R below which the criterion triggers)",
           "fenetre": "Window (trades)", "type_fenetre": "Window type (rolling or disjoint)",
           "action": "Action", "tolerance": "False-alarm rate accepted",
           "releve_serie": "Record of 240 trades (R)", "verifs_possibles": "Checks possible with this sheet",
           "possibles": "Possible", "export_brut": "Raw export", "champs_registre": "Register fields",
           "mesures": "Measurement sets", "ligne": "Line", "tous_criteres": "Whatever the criterion"},
}
L = LIBELLES["fr"]

# --------------------------------------------------------------------------
# Polices
# --------------------------------------------------------------------------

FONTS = "C:/Windows/Fonts"


def _register():
    paires = [
        ("Body", "georgia.ttf", "georgiab.ttf", "georgiai.ttf", "georgiaz.ttf"),
        ("Sans", "segoeui.ttf", "segoeuib.ttf", "segoeuii.ttf", "segoeuiz.ttf"),
    ]
    for nom, reg, gras, ital, gras_ital in paires:
        pdfmetrics.registerFont(TTFont(nom, os.path.join(FONTS, reg)))
        pdfmetrics.registerFont(TTFont(nom + "-B", os.path.join(FONTS, gras)))
        pdfmetrics.registerFont(TTFont(nom + "-I", os.path.join(FONTS, ital)))
        pdfmetrics.registerFont(TTFont(nom + "-BI", os.path.join(FONTS, gras_ital)))
        pdfmetrics.registerFontFamily(
            nom, normal=nom, bold=nom + "-B", italic=nom + "-I", boldItalic=nom + "-BI"
        )


_register()

# --------------------------------------------------------------------------
# Palette
# --------------------------------------------------------------------------

ENCRE = colors.HexColor("#16202B")
TEXTE = colors.HexColor("#22303F")
GRIS = colors.HexColor("#6B7A89")
GRIS_CLAIR = colors.HexColor("#D9E0E6")

BLEU = colors.HexColor("#2C5D8F")
BLEU_FOND = colors.HexColor("#F2F6FA")
ROUGE = colors.HexColor("#A63A2B")
ROUGE_FOND = colors.HexColor("#FCF4F2")
VERT = colors.HexColor("#2E6B4F")
VERT_FOND = colors.HexColor("#F1F7F3")
OCRE = colors.HexColor("#8A6A2F")
OCRE_FOND = colors.HexColor("#FAF6EE")

PAGE_W, PAGE_H = A4
MARGE_G = 2.4 * cm
MARGE_D = 2.2 * cm
MARGE_H = 2.2 * cm
MARGE_B = 2.2 * cm
LARGEUR = PAGE_W - MARGE_G - MARGE_D

# --------------------------------------------------------------------------
# Styles
# --------------------------------------------------------------------------

S = {}

S["corps"] = ParagraphStyle(
    "corps", fontName="Body", fontSize=10.2, leading=16.4, textColor=TEXTE,
    alignment=TA_JUSTIFY, spaceAfter=7,
)
S["corps_boite"] = ParagraphStyle(
    "corps_boite", parent=S["corps"], fontSize=9.7, leading=15.2, spaceAfter=5,
    alignment=TA_LEFT,
)
S["accroche"] = ParagraphStyle(
    "accroche", fontName="Body-I", fontSize=11.2, leading=18, textColor=ENCRE,
    alignment=TA_LEFT, spaceAfter=4,
)
S["module_kicker"] = ParagraphStyle(
    "module_kicker", fontName="Sans-B", fontSize=9, leading=12, textColor=BLEU,
    spaceAfter=6,
)
S["module_titre"] = ParagraphStyle(
    "module_titre", fontName="Sans-B", fontSize=23, leading=27, textColor=ENCRE,
    spaceAfter=5,
)
S["titre_hors_toc"] = ParagraphStyle(
    "titre_hors_toc", fontName="Sans-B", fontSize=23, leading=27, textColor=ENCRE,
    spaceAfter=5,
)
S["module_meta"] = ParagraphStyle(
    "module_meta", fontName="Sans", fontSize=9.5, leading=14, textColor=GRIS,
    spaceAfter=2,
)
S["module_objectif"] = ParagraphStyle(
    "module_objectif", fontName="Body-I", fontSize=11, leading=17, textColor=BLEU,
    spaceBefore=10, spaceAfter=2,
)
S["chapitre"] = ParagraphStyle(
    "chapitre", fontName="Sans-B", fontSize=13.4, leading=18, textColor=ENCRE,
    spaceBefore=20, spaceAfter=8, keepWithNext=1,
)
S["sous_titre"] = ParagraphStyle(
    "sous_titre", fontName="Sans-B", fontSize=10.4, leading=15, textColor=BLEU,
    spaceBefore=12, spaceAfter=5, keepWithNext=1,
)
S["etiquette"] = ParagraphStyle(
    "etiquette", fontName="Sans-B", fontSize=8.2, leading=11, spaceAfter=5,
)
S["liste"] = ParagraphStyle(
    "liste", parent=S["corps"], leftIndent=13, bulletIndent=2, spaceAfter=4,
    alignment=TA_LEFT,
)
S["liste_boite"] = ParagraphStyle(
    "liste_boite", parent=S["corps_boite"], leftIndent=13, bulletIndent=2, spaceAfter=3,
)
S["cellule"] = ParagraphStyle(
    "cellule", fontName="Body", fontSize=9.3, leading=13.4, textColor=TEXTE,
)
S["cellule_tete"] = ParagraphStyle(
    "cellule_tete", fontName="Sans-B", fontSize=8.8, leading=12.6, textColor=ENCRE,
)
S["note"] = ParagraphStyle(
    "note", fontName="Sans", fontSize=8.8, leading=13.6, textColor=GRIS,
    spaceBefore=4, spaceAfter=8,
)
S["titre_doc"] = ParagraphStyle(
    "titre_doc", fontName="Sans-B", fontSize=34, leading=39, textColor=ENCRE,
    alignment=TA_LEFT, spaceAfter=10,
)
S["sous_titre_doc"] = ParagraphStyle(
    "sous_titre_doc", fontName="Body-I", fontSize=14.5, leading=22, textColor=BLEU,
    spaceAfter=6,
)
S["colophon"] = ParagraphStyle(
    "colophon", fontName="Sans", fontSize=9, leading=15, textColor=GRIS,
)
S["glossaire"] = ParagraphStyle(
    "glossaire", parent=S["corps"], alignment=TA_LEFT, spaceAfter=6, leftIndent=0,
)

S["toc0"] = ParagraphStyle(
    "toc0", fontName="Sans-B", fontSize=10.6, leading=16, textColor=ENCRE,
    spaceBefore=11,
)
S["toc1"] = ParagraphStyle(
    "toc1", fontName="Body", fontSize=9.6, leading=14.4, textColor=TEXTE,
    leftIndent=16,
)

# --------------------------------------------------------------------------
# Mise en forme en ligne
# --------------------------------------------------------------------------


NBSP = " "


def typo_fr(txt):
    """Espaces insecables : guillemets, ponctuation double, milliers, devises."""
    txt = txt.replace("« ", "«" + NBSP).replace(" »", NBSP + "»")
    txt = re.sub(r" ([:;?!%‰])", NBSP + r"\1", txt)
    txt = re.sub(r"(\d) (\d{3})", r"\1" + NBSP + r"\2", txt)
    txt = re.sub(r"(\d) ([€$])", r"\1" + NBSP + r"\2", txt)
    return txt


def inline(txt):
    txt = typo_fr(txt)
    txt = txt.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    txt = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", txt)
    txt = re.sub(r"(?<!\*)\*([^*]+?)\*(?!\*)", r"<i>\1</i>", txt)
    txt = re.sub(r"__(.+?)__", r'<font color="#2C5D8F"><b>\1</b></font>', txt)
    return txt


def boite(label, lignes, bordure, fond, couleur_label, style_txt=None,
          style_liste=None):
    """Encadre a filet lateral, capable de se couper entre deux pages."""
    style_txt = style_txt or S["corps_boite"]
    style_liste = style_liste or S["liste_boite"]
    lignes_table = []
    if label:
        st = ParagraphStyle("lbl", parent=S["etiquette"], textColor=couleur_label)
        lignes_table.append([Paragraph(inline(label.upper()), st)])
    for ligne in lignes:
        if ligne.startswith("- "):
            lignes_table.append(
                [Paragraph(inline(ligne[2:]), style_liste, bulletText="\u2022")]
            )
        else:
            lignes_table.append([Paragraph(inline(ligne), style_txt)])
    t = Table(lignes_table, colWidths=[LARGEUR])
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), fond),
        ("LINEBEFORE", (0, 0), (0, -1), 2.4, bordure),
        ("LEFTPADDING", (0, 0), (-1, -1), 11),
        ("RIGHTPADDING", (0, 0), (-1, -1), 11),
        ("TOPPADDING", (0, 0), (-1, -1), 1),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 1),
        ("TOPPADDING", (0, 0), (0, 0), 9),
        ("BOTTOMPADDING", (0, -1), (-1, -1), 9),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ]))
    return t


def tableau(entetes, lignes, parts=None):
    data = [[Paragraph(inline(c), S["cellule_tete"]) for c in entetes]]
    for l in lignes:
        data.append([Paragraph(inline(c), S["cellule"]) for c in l])
    n = len(entetes)
    if parts:
        total = float(sum(parts))
        widths = [LARGEUR * p / total for p in parts]
    elif n == 2:
        widths = [LARGEUR * 0.5, LARGEUR * 0.5]
    elif n == 3:
        widths = [LARGEUR * 0.34, LARGEUR * 0.33, LARGEUR * 0.33]
    else:
        widths = [LARGEUR / n] * n
    t = Table(data, colWidths=widths, repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#EDF1F5")),
        ("LINEBELOW", (0, 0), (-1, 0), 0.9, BLEU),
        ("LINEBELOW", (0, 1), (-1, -2), 0.4, GRIS_CLAIR),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ]))
    return t


class Filet(Table):
    pass


def filet(couleur=GRIS_CLAIR, epaisseur=0.8, avant=6, apres=10, largeur=None):
    t = Table([[""]], colWidths=[largeur or LARGEUR], rowHeights=[0.1],
              hAlign="LEFT")
    t.setStyle(TableStyle([
        ("LINEABOVE", (0, 0), (-1, 0), epaisseur, couleur),
        ("TOPPADDING", (0, 0), (-1, -1), avant),
        ("BOTTOMPADDING", (0, 0), (-1, -1), apres),
    ]))
    return t


# --------------------------------------------------------------------------
# Analyse du contenu balise
# --------------------------------------------------------------------------


# --------------------------------------------------------------------------
# Exercices
# --------------------------------------------------------------------------
# Le meme balisage sert au site, qui en fait un exercice interactif, et au PDF,
# qui en fait un exercice de papier : enonce d'abord, reponses ensuite, jamais
# la correction collee sous la question. Voir apprendre/exercice.js.


def chiffre(t):
    """Une valeur canonique de source — chiffres nus, point decimal, pas de
    separateur de milliers — remise dans la typographie de la langue."""
    if not re.match(r"^-?\d+(\.\d+)?$", t):
        return t
    entier, _, decimales = t.partition(".")
    signe, entier = ("-", entier[1:]) if entier.startswith("-") else ("", entier)
    paquets = []
    while len(entier) > 3:
        paquets.insert(0, entier[-3:])
        entier = entier[:-3]
    paquets.insert(0, entier)
    sortie = signe + L["milliers"].join(paquets)
    return sortie + L["decimal"] + decimales if decimales else sortie


def unite(valeur, suffixe):
    """Colle une unite a un nombre selon l'usage de la langue : « 50 € » et
    « 5 % » en francais, "$50" et "5%" en anglais."""
    if not suffixe:
        return valeur
    if L["devise_avant"]:
        if suffixe in "€$£":
            return suffixe + valeur
        return valeur + suffixe if suffixe == "%" else valeur + " " + suffixe
    return valeur + " " + suffixe


def lire_exo(tete, corps):
    champs = lambda l: [c.strip() for c in l.split("|")]
    t = champs(tete)
    ex = {"type": (t[0] or "vraifaux").lower(),
          "titre": t[1] if len(t) > 1 else "",
          "consigne": "", "questions": [], "fixe": None,
          "colonnes": [], "rangs": [], "actifs": [], "blocs": [], "croises": [],
          "legendes": [], "positions": [], "lots": [], "items": [],
          "defaut": "", "apres": [], "bascule": None, "etat": "", "groupes": [],
          "fixes": [], "doc": None, "exemple": None, "redacs": [], "calcul": "",
          "decisions": [], "grandeurs": [], "releves": [],
          "pourquoi": "", "jtitre": "", "journal": [], "segments": [], "conclusions": [],
          "repcrit": [], "libre": None, "pip": None, "prix": [], "seqs": [], "sain": "",
          "revele": "", "serie": [], "actions": [], "verifs": [], "fiches": [], "bilan": "",
          "champreg": [], "colexp": [], "regq": "", "mesures": [], "lignes5": []}
    # Le dernier bloc qui accepte des puces : une option de QCM, une ligne du
    # document de reference ou du palier d'exemple.
    conteneur = None
    for ligne in corps:
        # Une option de QCM appartient au dernier item declare. « > » marque la
        # bonne : meme convention que le balisage lu par apprendre/exercice.js.
        if ligne.startswith("- ") and conteneur is not None and "lignes" in conteneur:
            conteneur["lignes"].append(ligne[2:])
            continue
        if ligne.startswith("- ") and conteneur is not None and conteneur.get("type") == "qcm":
            o = champs(ligne[2:])
            juste = o[0].startswith(">")
            conteneur["options"].append(
                {"texte": (o[0][1:] if juste else o[0]).strip(), "juste": juste,
                 "note": " | ".join(o[1:])})
            continue
        m = re.match(r"^([A-Z]+):\s?(.*)$", ligne)
        if not m:
            continue
        c = champs(m.group(2))
        if m.group(1) == "CONSIGNE":
            ex["consigne"] = m.group(2)
        elif m.group(1) == "Q":
            ex["questions"].append({"texte": c[0],
                                    "vrai": c[1].lower() == "vrai" if len(c) > 1 else False,
                                    "note": " | ".join(c[2:])})
        elif m.group(1) == "FIXE":
            ex["fixes"].append(c)
            ex["fixe"] = ex["fixes"][0]
        elif m.group(1) == "COL":
            ex["colonnes"].append({"label": c[0],
                                   "suffixe": c[2] if len(c) > 2 else ""})
        elif m.group(1) == "ROW":
            ex["rangs"].append(c)
        elif m.group(1) == "ACTIFS":
            ex["actifs"] = c
        elif m.group(1) == "BLOC":
            ex["blocs"].append({"categorie": c[0], "actifs": c[1:]})
        elif m.group(1) == "CROISE":
            ex["croises"].append({"categorie": c[0], "actif": c[1], "avec": c[2:]})
        elif m.group(1) == "LEGENDE":
            ex["legendes"].append({"categorie": c[0], "seuil": c[1] if len(c) > 1 else "",
                                   "effet": c[2] if len(c) > 2 else ""})
        elif m.group(1) == "POS":
            ex["positions"].append(c)
        elif m.group(1) == "LOT":
            ex["lots"].append(c)
        elif m.group(1) == "CHAMP":
            ex["items"].append({"type": "champ", "label": c[0],
                                "vise": c[1] if len(c) > 1 else "",
                                "suffixe": c[3] if len(c) > 3 else "",
                                "note": " | ".join(c[4:])})
        elif m.group(1) == "QCM":
            ex["items"].append({"type": "qcm", "question": m.group(2), "options": []})
            conteneur = ex["items"][-1]
        elif m.group(1) == "DOC":
            ex["doc"] = {"titre": m.group(2), "lignes": []}
            conteneur = ex["doc"]
        elif m.group(1) == "EXEMPLE":
            ex["exemple"] = {"titre": m.group(2), "lignes": []}
            conteneur = ex["exemple"]
        elif m.group(1) == "REDAC":
            ex["redacs"].append(c[0])
        elif m.group(1) == "CALCUL":
            ex["calcul"] = c[0]
        elif m.group(1) == "DECISIONS":
            ex["decisions"] = c
        elif m.group(1) == "GRANDEURS":
            ex["grandeurs"] = c
        elif m.group(1) == "RELEVE":
            ex["releves"].append(c)
        elif m.group(1) == "DEFAUT":
            ex["defaut"] = c[0]
        elif m.group(1) == "APRES":
            ex["apres"].append({"categorie": c[0], "a": c[1], "b": c[2]})
        elif m.group(1) == "BASCULE":
            ex["bascule"] = c
        elif m.group(1) == "ETAT":
            ex["etat"] = c[0]
        elif m.group(1) == "GROUPE":
            ex["groupes"].append({"nom": c[0], "actifs": c[1:]})
        elif m.group(1) == "POURQUOI":
            ex["pourquoi"] = m.group(2)
        elif m.group(1) == "JOURNAL":
            ex["jtitre"] = m.group(2)
        elif m.group(1) == "TRADE":
            ex["journal"].append(c)
        elif m.group(1) == "SEGMENT":
            ex["segments"].append(c)
        elif m.group(1) == "CONCLUSIONS":
            ex["conclusions"] = c
        elif m.group(1) == "REPONSE":
            ex["repcrit"].append(c)
        elif m.group(1) == "LIBRE":
            ex["libre"] = c
        elif m.group(1) == "PIP":
            ex["pip"] = c
        elif m.group(1) == "PRIX":
            ex["prix"].append(c)
        elif m.group(1) == "SEQ":
            ex["seqs"].append(c)
        elif m.group(1) == "SAIN":
            ex["sain"] = c[0]
        elif m.group(1) == "REVELE":
            ex["revele"] = m.group(2)
        elif m.group(1) == "SERIE":
            ex["serie"] = c
        elif m.group(1) == "ACTIONS":
            ex["actions"] = c
        elif m.group(1) == "VERIF":
            ex["verifs"].append(m.group(2))
        elif m.group(1) == "FICHE":
            fiche = {"titre": c[0], "masque": c[1], "note": " | ".join(c[2:]), "lignes": []}
            ex["fiches"].append(fiche)
            conteneur = fiche
        elif m.group(1) == "BILAN":
            ex["bilan"] = m.group(2)
        elif m.group(1) == "CHAMPREG":
            ex["champreg"].append(c)
        elif m.group(1) == "COLONNE":
            ex["colexp"].append(c)
        elif m.group(1) == "REGQ":
            ex["regq"] = m.group(2)
        elif m.group(1) == "MESURES":
            ex["mesures"].append(c)
        elif m.group(1) == "LIGNE":
            ex["lignes5"].append(m.group(2))
    return ex


def etiquette_cat(ex, categorie):
    """Le mot-cle du balisage rendu lisible par la legende de la source."""
    for lg in ex["legendes"]:
        if lg["categorie"] == categorie:
            return lg["seuil"] or categorie
    return categorie


# --------------------------------------------------------------------------
# Lot 1 : journal, execution, sequences, critere, fiches, registre, decision
# --------------------------------------------------------------------------
# Sur papier, pas de calculatrice ni de glisser-deposer : les donnees sont
# imprimees, le lecteur calcule et ecrit, et les chiffres de la correction sont
# recalcules ici a partir des memes lignes de source que l'ecran.


def _nf(x, d=2, signe=False):
    s = ("%." + str(d) + "f") % abs(x)
    s = s.replace(".", L["decimal"])
    nul = float(s.replace(L["decimal"], ".")) == 0
    if x < 0 and not nul:
        return "\u2212" + s
    return ("+" + s) if (signe and not nul) else s


def _r_court(v):
    t = _nf(v, 2, True)
    return t.rstrip("0").rstrip(L["decimal"]) if L["decimal"] in t else t


def _stats(v):
    n = len(v)
    m = sum(v) / n
    s = (sum((x - m) ** 2 for x in v) / (n - 1)) ** 0.5 if n > 1 else 0.0
    return n, m, s, (s / n ** 0.5 if n > 1 else 0.0)


def _ligne_stats(label, v):
    n, m, s, se = _stats(v)
    return "- **%s**%s%d %s, %s %s, %s %s, %s %s" % (
        label, L["deux_points"], n, L["trades"].lower(), L["moyenne"], unite(_nf(m, 2, True), "R"),
        L["ecart_type"].lower(), unite(_nf(s, 2), "R"), L["et"].lower(), unite(_nf(se, 2), "R"))


_DERNIER_JOURNAL = [None]
_COL_JOURNAL = {"sens": 3, "actif": 2, "session": 4}


def _px(t):
    return ("%.4f" % float(t)).replace(".", L["decimal"])


def exo_lot1(ex, out, reponses):
    sep = L["deux_points"]
    t = ex["type"]

    if t == "journal" and ex["journal"]:
        if _DERNIER_JOURNAL[0] == ex["journal"]:
            out.append(Paragraph(inline("*%s*" % L["journal_meme"]), S["corps"]))
        else:
            _DERNIER_JOURNAL[0] = ex["journal"]
            if ex["jtitre"]:
                out.append(Paragraph(inline("**%s**" % ex["jtitre"]), S["corps"]))
            entetes = [L["n"], L["date"], L["actif"], L["sens"], L["session"], "R"]
            lignes = [[l[0], l[1], l[2], l[3], l[4], _r_court(float(l[5]))] for l in ex["journal"]]
            out += [Spacer(1, 4), tableau(entetes, lignes, [8, 14, 20, 18, 18, 12]), Spacer(1, 8)]
        tous = [float(l[5]) for l in ex["journal"]]
        if ex["segments"]:
            out.append(Paragraph(inline("**%s**%s%s" % (L["criteres"], sep, " \u00b7 ".join(
                "%s (%s / %s)" % (g[1], g[2], g[3]) for g in ex["segments"]))), S["corps"]))
            out.append(Paragraph(inline("**%s**%s%s" % (L["conclusions"], sep,
                                                         " \u00b7 ".join(ex["conclusions"]))), S["corps"]))
            for g in ex["segments"]:
                col = _COL_JOURNAL.get(g[0], 3)
                a = [float(l[5]) for l in ex["journal"] if l[col] == g[2]]
                b = [float(l[5]) for l in ex["journal"] if l[col] != g[2]]
                reponses.append(_ligne_stats(g[2], a))
                reponses.append(_ligne_stats(g[3], b))
                den = (_stats(a)[3] ** 2 + _stats(b)[3] ** 2) ** 0.5
                reponses.append("- **%s**%s%s %s" % (g[1], sep, _nf(abs(_stats(a)[1] - _stats(b)[1]) / den, 1),
                                                     L["erreurs_types"]))
            for rep in ex["repcrit"]:
                if rep[0] == "*":
                    nom = L["tous_criteres"] + sep + " / ".join(
                        ex["conclusions"][int(i) - 1] for i in rep[1].split(","))
                else:
                    nom = rep[0]
                    for g in ex["segments"]:
                        if g[0] == rep[0]:
                            nom = g[1] + sep + ex["conclusions"][int(rep[1].split(",")[0]) - 1]
                reponses.append("**%s** \u2014 %s" % (nom, " | ".join(rep[2:])))
        else:
            reponses.append(_ligne_stats(L["tous"], tous))
        if ex["libre"]:
            out.append(Paragraph(inline("%s%s%s" % (ex["libre"][0], sep, "\u2026" * 16)), S["corps"]))

    if t == "execution" and ex["prix"]:
        pip, stop = float(ex["pip"][0]), float(ex["pip"][1])
        deg = ex["etat"] == "degradee"
        entetes = ["#", L["sens"], L["entree_dem"]] + ([L["entree_obt"]] if deg else []) + \
            [L["sortie_dem"]] + ([L["sortie_obt"]] if deg else []) + [L["cout_r"] if deg else L["r_simule"]]
        lignes = []
        for p in ex["prix"]:
            s_ = -1 if p[1] == "short" else 1
            ed, eo, sd_, so = float(p[2]), float(p[3]), float(p[4]), float(p[5])
            adv_e = round(s_ * (eo - ed) / pip)
            adv_s = round(s_ * (sd_ - so) / pip)
            r_sim = round(s_ * (sd_ - ed) / (pip * stop), 2)
            if deg:
                lignes.append([p[0], p[1], _px(p[2]), _px(p[3]), _px(p[4]), _px(p[5]),
                               _nf((adv_e + adv_s) / stop, 2)])
            else:
                lignes.append([p[0], p[1], _px(p[2]), _px(p[4]), _nf(r_sim, 2, True)])
        parts = [6, 10, 16, 16, 16, 16, 14] if deg else [8, 14, 24, 24, 20]
        out += [Spacer(1, 4), tableau(entetes, lignes, parts), Spacer(1, 8)]

    if t == "sequences" and ex["seqs"]:
        for sq in ex["seqs"]:
            vals = [float(x) for x in sq[1:]]
            out.append(Paragraph(inline("**%s**" % sq[0]), S["corps"]))
            for k in range(0, len(vals), 10):
                out.append(Paragraph(inline(" \u00b7 ".join(_r_court(v) for v in vals[k:k + 10])), S["corps"]))
        out.append(Paragraph(inline("%s" % L["sain_q"]), S["corps"]))
        reponses.append(ex["revele"])

    if t == "critere" and ex["serie"]:
        for k, lab in enumerate([L["seuil"], L["fenetre"], L["type_fenetre"], L["action"], L["tolerance"]]):
            out.append(Paragraph(inline("%s%s%s" % (lab, sep, "\u2026" * 8)), S["corps"]))
        if ex["actions"]:
            out.append(Paragraph(inline("*%s*" % " \u00b7 ".join(ex["actions"])), S["corps"]))
        out.append(Paragraph(inline("**%s**" % L["releve_serie"]), S["corps"]))
        vals = [float(x) for x in ex["serie"]]
        for k in range(0, len(vals), 20):
            out.append(Paragraph(inline(" \u00b7 ".join(_r_court(v) for v in vals[k:k + 20])), S["corps"]))
        if ex["pourquoi"]:
            reponses.append(ex["pourquoi"])
        if ex["revele"]:
            reponses.append(ex["revele"])

    if t == "fiches" and ex["fiches"]:
        for fi in ex["fiches"]:
            out += [Spacer(1, 4), boite(fi["titre"], ["- " + l for l in fi["lignes"]], BLEU, BLEU_FOND, BLEU)]
            out.append(Paragraph(inline("**%s**" % L["verifs_possibles"]), S["corps"]))
            for v in ex["verifs"]:
                out.append(Paragraph(inline("[   ]  " + v), S["corps"]))
            oui = [v for k, v in enumerate(ex["verifs"]) if fi["masque"][k] == "1"]
            reponses.append("**%s**%s%s \u2014 %s" % (fi["titre"], sep, " \u00b7 ".join(oui) or "\u2014", fi["note"]))
        if ex["bilan"]:
            reponses.append(ex["bilan"])

    if t == "registre" and ex["champreg"]:
        out.append(Paragraph(inline("**%s**" % L["export_brut"]), S["corps"]))
        for col in ex["colexp"]:
            out.append(Paragraph(inline("**%s**%s%s" % (col[0], sep, " \u00b7 ".join(x for x in col[1:] if x))), S["corps"]))
        out.append(Paragraph(inline("**%s**" % L["champs_registre"]), S["corps"]))
        for k, ch in enumerate(ex["champreg"], 1):
            out.append(Paragraph(inline("%d. %s%s%s" % (k, ch[0], sep, "\u2026" * 10)), S["corps"]))
            reponses.append("%d. **%s**%s%s" % (k, ch[0], sep, ch[1]))
        if ex["regq"]:
            out.append(Paragraph(inline("%s%s%s" % (ex["regq"], sep, "\u2026" * 14)), S["corps"]))
        if ex["pourquoi"]:
            reponses.append(ex["pourquoi"])
        if ex["revele"]:
            reponses.append(ex["revele"])

    if t == "decision" and ex["mesures"]:
        entetes = [L["mesures"], L["brute"], L["cout"], L["trades"], L["et"]]
        lignes = []
        for mz in ex["mesures"]:
            brute, cout, n, disp = float(mz[1]), float(mz[2]), float(mz[3]), float(mz[4])
            se = disp / n ** 0.5
            lignes.append([mz[0], unite(_nf(brute, 2, True), "R"), unite(_nf(cout, 2), "R"),
                           chiffre(mz[3]), unite(_nf(se, 2), "R")])
            reponses.append("- **%s**%s%s %s \u00b1 %s" % (
                mz[0], sep, L["net"].lower(), unite(_nf(brute - cout, 2, True), "R"), unite(_nf(se, 2), "R")))
        out += [Spacer(1, 4), tableau(entetes, lignes, [24, 20, 16, 16, 24]), Spacer(1, 8)]
        for k, lab in enumerate(ex["lignes5"], 1):
            out.append(Paragraph(inline("%d. %s%s%s" % (k, lab, sep, "\u2026" * 8)), S["corps"]))
        if ex["revele"]:
            reponses.append(ex["revele"])


def exercice_papier(tete, corps):
    """Un bloc EXO en flowables : enonce a faire, puis reponses encadrees."""
    ex = lire_exo(tete, corps)
    out = [Spacer(1, 10)]
    if ex["titre"]:
        out.append(Paragraph(inline(ex["titre"].upper()), ParagraphStyle(
            "exotitre", parent=S["sous_titre"], textColor=ENCRE, fontSize=9.6,
            spaceBefore=0, spaceAfter=4)))
    if ex["consigne"]:
        out.append(Paragraph(inline(ex["consigne"]), S["corps"]))

    reponses = []

    # Redaction : le document de reference, puis les lignes a ecrire. Il n'y a
    # pas de bonne reponse a un texte libre ; il y a un exemple a comparer.
    if ex["doc"]:
        out += [Spacer(1, 4), boite(ex["doc"]["titre"], ["- " + l for l in ex["doc"]["lignes"]],
                                    BLEU, BLEU_FOND, BLEU), Spacer(1, 8)]
    for r in ex["redacs"]:
        out.append(Paragraph(inline("%s%s%s" % (r, L["deux_points"], "\u2026" * 14)), S["corps"]))

    # Des donnees qu'on ne discute pas : sur papier, une ligne chacune.
    if ex["fixes"] and not ex["rangs"]:
        for f in ex["fixes"]:
            out.append(Paragraph(inline("**%s%s%s**%s" % (
                f[0], L["deux_points"], f[1] if len(f) > 1 else "",
                " (%s)" % f[2] if len(f) > 2 and f[2] else "")), S["corps"]))
    if ex["calcul"] == "pirecas":
        out.append(Paragraph(inline("*%s*" % L["pirecas"]), S["corps"]))

    exo_lot1(ex, out, reponses)

    # Les releves : l'erreur-type est calculee pour le lecteur, comme a l'ecran.
    if ex["releves"]:
        entetes = [L["releve"], L["brute"], L["cout"], L["trades"], L["et"], L["decision"]]
        lignes = []
        for r in ex["releves"]:
            brute, cout, n, disp = float(r[1]), float(r[2]), float(r[3]), float(r[4])
            et = "%.2f" % round(disp / n ** 0.5, 2)
            lignes.append([r[0], ("+" if brute > 0 else "") + unite(chiffre(r[1]), "R"),
                           unite(chiffre(r[2]), "R"), chiffre(r[3]), unite(chiffre(et), "R"), ""])
            decision = ex["decisions"][int(r[5]) - 1] if ex["decisions"] else ""
            acceptees = [ex["grandeurs"][int(g) - 1] for g in r[6].split(",") if g.strip()]
            reponses.append("**%s**%s%s — %s%s%s. %s" % (
                r[0], L["deux_points"], decision, L["tranche"], L["deux_points"],
                " / ".join(a.lower() for a in acceptees), " | ".join(r[7:])))
        out += [Spacer(1, 4), tableau(entetes, lignes, [16, 18, 13, 12, 17, 24]), Spacer(1, 10)]

    # La matrice de correlation se lit en grille a l'ecran, en groupes sur le
    # papier : c'est sous cette forme que la source la declare, et une grille de
    # symboles en noir et blanc ne dit rien de plus qu'une phrase.
    if ex["actifs"]:
        lignes = []
        for bl in ex["blocs"]:
            lignes.append("- **%s**%s%s" % (etiquette_cat(ex, bl["categorie"]),
                                            L["deux_points"], ", ".join(bl["actifs"])))
        for cr in ex["croises"]:
            lignes.append("- **%s**%s%s %s %s" % (
                etiquette_cat(ex, cr["categorie"]), L["deux_points"],
                cr["actif"], L["avec"], ", ".join(cr["avec"])))
        # Tout couple non declare est de la categorie par defaut. Le dire en
        # une ligne, plutot que de lister des actifs « avec tout le reste » :
        # c'etait faux des qu'il y avait deux blocs.
        defaut = ex["defaut"] or "faible"
        effet = [lg["effet"] for lg in ex["legendes"] if lg["categorie"] == defaut and lg["effet"]]
        lignes.append("- **%s**%s%s%s" % (
            etiquette_cat(ex, defaut), " (%s)" % effet[0] if effet else "",
            L["deux_points"], L["autres"]))
        # Le second etat de la matrice : sur papier, pas de bouton — on ecrit
        # ce qui a change, couple par couple.
        if ex["apres"]:
            titre = ex["bascule"][1] if ex["bascule"] and len(ex["bascule"]) > 1 else ""
            for ap in ex["apres"]:
                lignes.append("**%s**%s%s – %s %s **%s**" % (
                    titre, L["deux_points"], ap["a"], ap["b"], L["passe"],
                    etiquette_cat(ex, ap["categorie"])))
        out += [Spacer(1, 4), boite(L["correles"], lignes, BLEU, BLEU_FOND, BLEU),
                Spacer(1, 10)]

    if ex["positions"]:
        entetes = [L["actif"], L["sens"], L["risque"]]
        lignes = [[p[0] + (" (%s)" % p[3] if len(p) > 3 and p[3] else ""),
                   p[1] if len(p) > 1 else "",
                   unite(chiffre(p[2]), "%") if len(p) > 2 else ""]
                  for p in ex["positions"]]
        out += [Spacer(1, 4), tableau(entetes, lignes, [40, 30, 30]), Spacer(1, 10)]

    if ex["groupes"]:
        out.append(Paragraph(inline("%s%s%s" % (
            L["tes_groupes"], L["deux_points"], "\u2026" * 12)), S["corps"]))
        reponses.append("**%s**" % L["groupes"])
        for gr in ex["groupes"]:
            reponses.append("- **%s**%s%s" % (gr["nom"], L["deux_points"],
                                             ", ".join(gr["actifs"])))

    if ex["lots"]:
        for lot in ex["lots"]:
            out.append(Paragraph(inline("**%s** — %s" % (lot[0], lot[1])), S["liste"],
                                 bulletText="\u2022"))
        classement = sorted(ex["lots"], key=lambda l: -float(l[2] or 0))
        reponses.append("**%s**%s%s" % (
            L["classement"], L["deux_points"],
            "  >  ".join("%s (%s)" % (l[0], unite(chiffre(l[2]), "%")) for l in classement)))
        for lot in classement:
            if len(lot) > 3 and lot[3]:
                reponses.append("- %s — %s" % (lot[0], lot[3]))

    for it in ex["items"]:
        if it["type"] == "qcm":
            out.append(Paragraph(inline(it["question"]), S["corps"]))
            for i, o in enumerate(it["options"]):
                out.append(Paragraph(inline(o["texte"]), S["liste"],
                                     bulletText="%s." % chr(97 + i)))
            juste = [(i, o) for i, o in enumerate(it["options"]) if o["juste"]]
            for i, o in juste:
                reponses.append("**%s.** %s — %s" % (chr(97 + i), o["texte"], o["note"]))
        else:
            out.append(Paragraph(
                inline("%s%s%s" % (it["label"], L["deux_points"], "\u2026\u2026\u2026\u2026")),
                S["corps"]))
            reponses.append("**%s**%s%s" % (
                it["label"], L["deux_points"],
                unite(chiffre(it["vise"]), it["suffixe"])
                + ((" — " + it["note"]) if it["note"] else "")))

    if ex["questions"]:
        for i, q in enumerate(ex["questions"], 1):
            out.append(Paragraph(inline(q["texte"]), S["liste"],
                                 bulletText="%d." % i))
            mot = L["vrai"] if q["vrai"] else L["faux"]
            reponses.append("%d. **%s** — %s" % (i, mot, q["note"]))
    elif ex["rangs"]:
        if ex["fixe"]:
            out.append(Paragraph(inline("**%s%s%s**%s" % (
                ex["fixe"][0], L["deux_points"], ex["fixe"][1],
                " (%s)" % ex["fixe"][2] if len(ex["fixe"]) > 2 else "")), S["corps"]))
        entetes = [c["label"] for c in ex["colonnes"]]
        vides = [[r[0]] + [""] * (len(entetes) - 1) for r in ex["rangs"]]
        out += [Spacer(1, 4), tableau(entetes, vides), Spacer(1, 8)]
        for r in ex["rangs"]:
            valeurs = [unite(chiffre(v), ex["colonnes"][j + 1]["suffixe"])
                       for j, v in enumerate(r[1:])]
            reponses.append("**%s** — %s" % (r[0], ", ".join(valeurs)))

    if reponses:
        out += [Spacer(1, 6),
                boite(L["reponses"], reponses, VERT, VERT_FOND, VERT),
                Spacer(1, 12)]
    if ex["exemple"]:
        out += [Spacer(1, 6),
                boite(ex["exemple"]["titre"], ["- " + l for l in ex["exemple"]["lignes"]],
                      VERT, VERT_FOND, VERT),
                Spacer(1, 12)]
    return out


def lire_blocs(chemin):
    with open(chemin, encoding="utf-8") as f:
        brut = f.read()
    blocs = []
    for morceau in re.split(r"\n\s*\n", brut):
        morceau = morceau.strip("\n")
        if not morceau.strip():
            continue
        lignes = [l.rstrip() for l in morceau.split("\n")]
        m = re.match(r"^([A-Z0-9_]+):\s?(.*)$", lignes[0])
        if not m:
            blocs.append(("P", "", lignes))
            continue
        tag, reste = m.group(1), m.group(2)
        # Pour ces balises, la fin de la premiere ligne est un titre / une
        # etiquette : elle ne doit pas etre reprise dans le corps du bloc.
        entete = {"MOD", "SEC", "SECX", "H2", "H3", "EX", "EXF", "EXO", "COUV",
                  "CASE", "ERR", "KEY", "WARN", "CARD", "TABLE"}
        corps = lignes[1:] if tag in entete else (
            ([reste] if reste.strip() else []) + lignes[1:])
        blocs.append((tag, reste, [l for l in corps if l.strip()]))
    return blocs


def construire(blocs, story):
    for tag, tete, corps in blocs:
        if tag == "PB":
            story.append(PageBreak())

        elif tag == "COUV":
            titre = (tete or L["couv"]).replace("|", "<br/>")
            story.append(Spacer(1, 4.6 * cm))
            story.append(Paragraph("TAPESENSE", S["module_kicker"]))
            story.append(Paragraph(titre, S["titre_doc"]))
            story.append(filet(BLEU, 2.2, 10, 14, LARGEUR * 0.28))
            for l in corps:
                story.append(Paragraph(inline(l), S["sous_titre_doc"]))
            story.append(Spacer(1, 8.2 * cm))
            story.append(filet(GRIS_CLAIR, 0.8, 0, 8))
            story.append(Paragraph(COLOPHON, S["colophon"]))

        elif tag in ("SEC", "SECX"):
            story.append(PageBreak())
            st = S["module_titre"] if tag == "SEC" else S["titre_hors_toc"]
            story.append(Paragraph(inline(tete), st))
            story.append(filet(BLEU, 2.2, 8, 16, LARGEUR * 0.16))

        elif tag == "MOD":
            num, titre, meta, court = [x.strip() for x in tete.split("|")]
            story.append(PageBreak())
            story.append(Spacer(1, 0.5 * cm))
            story.append(Paragraph("MODULE %s" % num, S["module_kicker"]))
            p = Paragraph(inline(titre), S["module_titre"])
            p._toc = "Module %s — %s · %s" % (num, titre, court)
            story.append(p)
            story.append(Paragraph(inline(meta), S["module_meta"]))
            story.append(filet(BLEU, 2.2, 12, 4, LARGEUR * 0.16))
            for l in corps:
                story.append(Paragraph(inline(l), S["module_objectif"]))
            story.append(Spacer(1, 8))

        elif tag == "H2":
            story.append(Paragraph(inline(tete), S["chapitre"]))

        elif tag == "H3":
            story.append(Paragraph(inline(tete), S["sous_titre"]))

        elif tag == "HOOK":
            t = Table([[Paragraph(inline(" ".join(corps)), S["accroche"])]],
                      colWidths=[LARGEUR])
            t.setStyle(TableStyle([
                ("LINEBEFORE", (0, 0), (0, -1), 2.4, GRIS_CLAIR),
                ("LEFTPADDING", (0, 0), (-1, -1), 13),
                ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                ("TOPPADDING", (0, 0), (-1, -1), 2),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 12),
            ]))
            story.append(t)

        elif tag == "P":
            story.append(Paragraph(inline(" ".join(corps)), S["corps"]))

        elif tag == "NOTE":
            story.append(Paragraph(inline(" ".join(corps)), S["note"]))

        elif tag == "UL":
            for l in corps:
                story.append(Paragraph(inline(l.lstrip("- ")), S["liste"],
                                       bulletText="\u2022"))
            story.append(Spacer(1, 5))

        elif tag == "OL":
            for i, l in enumerate(corps, 1):
                story.append(Paragraph(inline(l.lstrip("- ")), S["liste"],
                                       bulletText="%d." % i))
            story.append(Spacer(1, 5))

        elif tag == "GLOSS":
            for l in corps:
                terme, definition = l.split("::", 1)
                story.append(Paragraph(
                    "<b>%s</b> — %s" % (inline(terme.strip()),
                                        inline(definition.strip())),
                    S["glossaire"]))

        elif tag == "CASE":
            story.append(Spacer(1, 4))
            story.append(boite(tete or L["case"], corps, BLEU, BLEU_FOND, BLEU))
            story.append(Spacer(1, 10))

        elif tag == "ERR":
            story.append(Spacer(1, 2))
            story.append(boite(tete or L["err"], corps, ROUGE,
                               ROUGE_FOND, ROUGE))
            story.append(Spacer(1, 10))

        elif tag == "KEY":
            story.append(Spacer(1, 2))
            story.append(KeepTogether(
                boite(tete or L["key"], corps, VERT, VERT_FOND, VERT)))
            story.append(Spacer(1, 12))

        elif tag == "WARN":
            story.append(Spacer(1, 2))
            story.append(boite(tete or L["warn"], corps, ROUGE, ROUGE_FOND,
                               ROUGE))
            story.append(Spacer(1, 12))

        elif tag == "CARD":
            story.append(Spacer(1, 2))
            story.append(KeepTogether(
                boite(tete, corps, OCRE, OCRE_FOND, OCRE)))
            story.append(Spacer(1, 10))

        elif tag == "EX":
            story.append(Spacer(1, 8))
            story.append(filet(ENCRE, 1.6, 6, 10))
            story.append(Paragraph(L["exercice"], S["module_kicker"]))
            story.append(Paragraph(inline(tete), ParagraphStyle(
                "extitre", parent=S["chapitre"], spaceBefore=0, fontSize=15,
                leading=20)))

        elif tag == "EXO":
            story.extend(exercice_papier(tete, corps))

        elif tag == "EXF":
            st = ParagraphStyle("exf", parent=S["sous_titre"], textColor=ENCRE,
                                fontSize=9.6, spaceBefore=11, spaceAfter=4)
            story.append(Paragraph(inline(tete.upper()), st))
            for l in corps:
                if l.startswith("- "):
                    story.append(Paragraph(inline(l[2:]), S["liste"],
                                           bulletText="\u2022"))
                else:
                    story.append(Paragraph(inline(l), S["corps"]))

        elif tag == "TABLE":
            parts = None
            if "||" in tete:
                spec, tete = tete.split("||", 1)
                parts = [float(x) for x in spec.split(",")]
            entetes = [c.strip() for c in tete.split("|")]
            lignes = [[c.strip() for c in l.split("|")] for l in corps]
            story.append(Spacer(1, 4))
            story.append(tableau(entetes, lignes, parts))
            story.append(Spacer(1, 12))

        elif tag == "RULE":
            story.append(filet(GRIS_CLAIR, 0.8, 8, 12))

        elif tag == "TOC":
            toc = TableOfContents()
            toc.levelStyles = [S["toc0"], S["toc1"]]
            toc.dotsMinLevel = 0
            story.append(toc)

        else:
            raise ValueError("Balise inconnue : %s" % tag)


# --------------------------------------------------------------------------
# Gabarit
# --------------------------------------------------------------------------


class Doc(BaseDocTemplate):
    def afterFlowable(self, flowable):
        if not isinstance(flowable, Paragraph):
            return
        nom = flowable.style.name
        txt = flowable.getPlainText()
        if nom == "module_titre" and self.page > 1:
            self.notify("TOCEntry", (0, getattr(flowable, "_toc", txt), self.page))
        elif nom == "chapitre":
            self.notify("TOCEntry", (1, txt, self.page))


def pied(canvas, doc):
    canvas.saveState()
    if doc.page > 1:
        canvas.setStrokeColor(GRIS_CLAIR)
        canvas.setLineWidth(0.6)
        canvas.line(MARGE_G, MARGE_B - 12, PAGE_W - MARGE_D, MARGE_B - 12)
        canvas.setFont("Sans", 8)
        canvas.setFillColor(GRIS)
        canvas.drawString(MARGE_G, MARGE_B - 24, PIED)
        canvas.drawRightString(PAGE_W - MARGE_D, MARGE_B - 24, str(doc.page))
    canvas.restoreState()


def main():
    global PIED, COLOPHON, L
    import argparse
    ap = argparse.ArgumentParser(description="Rendu PDF d'un parcours TapeSense.")
    ap.add_argument("--src", default=CONTENU, help="dossier des fichiers .txt")
    ap.add_argument("--out", default=SORTIE, help="chemin du PDF produit")
    ap.add_argument("--pied", default=PIED, help="texte du pied de page")
    ap.add_argument("--colophon", default=None,
                    help="colophon de couverture ; <br/> pour un retour a la ligne")
    ap.add_argument("--langue", default="fr", choices=sorted(LIBELLES),
                    help="langue des rares libelles fournis par la mise en page")
    a = ap.parse_args()
    L = LIBELLES[a.langue]
    PIED = a.pied
    if a.colophon:
        COLOPHON = a.colophon
    src, sortie = a.src, a.out

    fichiers = sorted(glob.glob(os.path.join(src, "*.txt")))
    if not fichiers:
        raise SystemExit("Aucun fichier de contenu dans %s" % CONTENU)

    story = []
    for f in fichiers:
        construire(lire_blocs(f), story)

    doc = Doc(sortie, pagesize=A4,
              leftMargin=MARGE_G, rightMargin=MARGE_D,
              topMargin=MARGE_H, bottomMargin=MARGE_B,
              title=PIED,
              author="TapeSense", subject=PIED)
    frame = Frame(MARGE_G, MARGE_B, LARGEUR, PAGE_H - MARGE_H - MARGE_B,
                  id="corps", leftPadding=0, rightPadding=0,
                  topPadding=0, bottomPadding=0)
    doc.addPageTemplates([PageTemplate(id="std", frames=[frame], onPage=pied)])
    doc.multiBuild(story)

    mots = 0
    for f in fichiers:
        with open(f, encoding="utf-8") as fh:
            mots += len(re.findall(r"[A-Za-zÀ-ÿ'’]+", fh.read()))
    print("PDF : %s" % sortie)
    print("Mots (approx.) : %d" % mots)


if __name__ == "__main__":
    main()
