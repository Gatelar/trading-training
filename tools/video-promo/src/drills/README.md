# 3-Second Drills — template vidéo 9:16

Une vidéo = un fichier JSON dans `scenarios/`. Il est enregistré tout seul comme composition `Drill-<id>` (1080×1920, 60 fps).

```powershell
npm run drills:sfx                        # (re)génère les 4 sons dans public/drills/sfx/ (Python + numpy)
npm run drills:check                      # valide tous les JSON, affiche l'issue réelle de chaque trade
npm run drills:render                     # rend tout dans out/drills/<id>.mp4
npm run drills:render -- btcusd-panic-short   # rend seulement ces id
npm run studio                            # aperçu (dossier « Drills »)
```

## Timeline (20,15 s par défaut)

| Scène | Défaut | Contenu |
|---|---|---|
| `hook` | 3,4 s | Hook en haut à gauche, graphique jusqu'au point de décision, zone future hachurée avec `?`, chrono `3` → `2` → `1` (0,8 s chacun) juste au-dessus des boutons |
| `decision` | 3,0 s | Le bouton du choix piège s'allume dès la fin du `1`, puis lignes ENTRY / SL / TP et zones, ratio risque/rendement |
| `reveal` | 5,0 s | La zone hachurée glisse vers la droite, le prix se dessine en direct, P/L ouvert en R, puis résultat `-1.0R` / `+2.5R` |
| `debrief` | 5,25 s | Carte à 2 blocs : WHAT HAPPENED, THE RULE |
| `outro` | 3,5 s | TapeSense + barre, sous-titre, CTA « Try it free » + `LINK IN BIO`, disclaimer |

## Sons (mixés dans le MP4)

| Son | Fichier | Moment |
|---|---|---|
| Tick sec | `tick.wav` | apparition de `3`, `2`, `1` |
| Clic mécanique | `click.wav` | le bouton choisi s'illumine |
| Ding grave | `win.wav` | le prix touche le TP |
| Choc mat | `loss.wav` | le prix touche le SL |
| Tapis « cockpit » | `ambient.wav` | toute la vidéo : drone 55 + 82,5 Hz et bruit rose sous 200 Hz, RMS −30 dBFS, fondu d'entrée 0,4 s et de sortie 0,6 s |

Les fichiers sont synthétisés par `make_drill_sfx.py` (Python 3 + numpy) et ne sont pas versionnés : `npm run drills:render` les génère s'il en manque un. Pour le Studio, lance `npm run drills:sfx` une fois. Remotion les place sur la timeline de chaque scénario : rien à caler à la main.

Chaque scène peut être réglée via `timing` (en secondes). Le total doit rester entre 18 et 21 s, sinon le rendu refuse le scénario. Le chrono se cale toujours sur la fin du `hook`.

## Format

```jsonc
{
  "id": "xauusd-breakout-chase",          // lettres, chiffres, tirets : nom du MP4
  "ticker": "XAU/USD",
  "timeframe": "M15",
  "hook": { "lines": ["Gold just broke out.", "*Long or short?*"] },   // 1 à 3 lignes, *accent*
  "candles": {
    "open": 2621.0,                        // ouverture de la 1re bougie
    "history": [2622.1, 2621.4, ...],      // ≥ 8 bougies, visibles avant la décision
    "future":  [2638.9, ..., [2634.1, 2634.5, 2631.2, 2631.9]]  // cachées jusqu'au reveal
  },
  "trade": { "direction": "long", "sl": 2633.0, "tp": 2650.5 },   // entry = dernière clôture si absent
  "expectedOutcome": "sl",                 // garde-fou : erreur si les bougies disent autre chose
  "debrief": {
    "happened": "...",                     // une phrase courte, 110 caractères maximum
    "rule": "..."                          // la règle à retenir, 90 caractères maximum
  },
  "labels": { "pick": "THE PATIENT PICK" },  // facultatif, voir DEFAULT_LABELS dans model.ts
  "outro": { "cta": "Try it free" },          // facultatif : title, subtitle, cta, ctaNote, disclaimer
  "timing": { "reveal": 5.5, "debrief": 3.5 } // facultatif
}
```

### Bougies

- **Nombre seul** = clôture. L'ouverture reprend la clôture précédente, les mèches sont générées (toujours les mêmes à chaque rendu, selon `candles.seed` ou l'`id`).
- **`[open, high, low, close]`** = bougie exacte, pour dessiner une mèche précise (rejet, chasse au stop…).
- Une mèche **générée** ne touche jamais le SL ni le TP. Le trade se clôt sur une clôture au-delà d'un niveau, ou sur une bougie explicite dont la mèche l'atteint.
- Trajet du prix dans une bougie : haussière O → L → H → C, baissière O → H → L → C. Le même trajet sert à l'animation et à décider quel niveau est touché en premier : l'image et le résultat ne peuvent pas se contredire.
- Le reveal s'arrête sur la bougie qui touche le niveau. Les bougies suivantes sont ignorées.
- Le bouton allumé correspond à `trade.direction`. Le résultat vaut `+RR` si le TP est touché, `-1.0R` si c'est le SL.
