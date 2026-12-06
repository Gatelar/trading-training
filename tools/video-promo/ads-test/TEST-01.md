# Test d'ads n°1 — TapeSense

Statut : les trois vidéos sont montées dans Remotion (`src/Root.tsx`). Aucune pub n'est lancée. Higgsfield n'était pas branché : aucun plan généré par IA, les vidéos sont 100 % Remotion.

## Ce qu'on teste

Le **hook (les 3 premières secondes)**. Le corps de la vidéo, le CTA et les mentions légales sont identiques sur les trois variantes.

A (contrôle) n'a pas d'amorce : son texte tombe seul à 1,9 s, comme dans la vidéo d'origine. B et C affichent une amorce dès 0,2 s puis le slam à 1,9 s. Comparer A à B ou C mélange donc les mots et la mise en scène. **A2** reprend les mots de A avec la mise en scène de B et C, pour séparer les deux effets :

- A2 contre B et C : même mise en scène, seuls les mots changent.
- A contre A2 : mêmes mots, seule la mise en scène change.

Format : vertical 9:16, 1080x1920, 18 s (540 images à 30 i/s). Cible : francophone, débutant en trading, qui apprend seul.

## Sources utilisées

| Élément | Source |
|---|---|
| Promesse produit « Le marché ne t'attendra pas. Prépare-toi avant d'y entrer. » | `index.html`, hero |
| Offre : plan Découverte 0 €/mois, 3 exercices par jour ; plan payant 9,99 €/mois | `abonnement/abonnement.html` |
| Vidéo existante, fond vert/noir, graphique au futur masqué, `+2.4R` | `tools/video-promo/out/tapesense-promo-9x16.mp4` |
| Ton « pédagogie, zéro vente de signaux » | vault du radar : 166 notes publiées, `signal_vs_hype` bloquant (rejette signaux payants, prop firms, parrainages) |

Le vault parle de macro (courbe des taux, carry trade, VIX, Fed). Il confirme le ton qui passe auprès de l'audience cible (explicatif, sans hype). Il ne contient pas de données de performance publicitaire : aucun hook n'est « prouvé » par lui.

## Les trois variantes

| | Amorce (0,2 s → 1,9 s) | Slam (1,9 s → 2,9 s) | Rendu |
|---|---|---|---|
| **A — contrôle** | aucune | « Le marché / ne t'attendra **pas.** » | `out/ads-test-01/A-controle.mp4` |
| **A2 — contrôle avec amorce** | « Le marché » | « ne t'attendra / **pas.** » | `out/ads-test-01/A2-controle-amorce.mp4` |
| **B — défi** | « Ce graphique / monte ou casse ? » | « Tu as / **3 secondes.** » | `out/ads-test-01/B-defi.mp4` |
| **C — anti-signaux** | « Personne ne t'apprend / à lire un graphique. » | « On te vend / **des signaux.** » (en rouge) | `out/ads-test-01/C-anti-signaux.mp4` |

B s'appuie sur le futur masqué par le « ? », déjà présent dans le montage. C ne nomme aucun concurrent.

## Corps commun (identique A/B/C)

1. Le graphique avance, le futur est masqué.
2. Boutons LONG / SHORT, le doigt choisit.
3. Reveal : le prix touche le TP, `+2.4R` précédé de « SIMULATION · TAKE-PROFIT ATTEINT ».
4. Les trois niveaux (Débutant, Intermédiaire, Expérimenté).
5. Fin : logo, puis bouton « Essaie gratuitement » (3 exercices par jour · 0 €), puis disclaimer.

## Garde-fous de conformité (intégrés au montage)

- Mention permanente en haut à droite, toute la vidéo : « SIMULATION · AUCUN GAIN RÉEL ».
- L'en-tête du graphique disait « SCÉNARIO RÉEL » dans la version d'origine : remplacé par « SCÉNARIO SIMULÉ ».
- Disclaimer de fin, de 15,4 s à 18 s : « Le trading comporte un risque de perte en capital. TapeSense est un outil de formation. »
- Aucune promesse de gain.

À faire hors vidéo :
- La landing doit afficher la même mention de risque, sinon la plateforme peut refuser la pub.
- Déclarer la catégorie financière demandée par la plateforme avant publication (règle propre à chaque régie, à vérifier dans son back-office).
- Le disclaimer fait 24 px sur 1080 de large : lisible mais petit. À revoir sur un vrai téléphone, et contre les zones masquées par l'interface de la plateforme.

## Prompts Higgsfield (non exécutés)

L'IA ne sert qu'aux plans d'ambiance. L'interface de TapeSense reste en Remotion ou en capture d'écran : une interface générée par IA serait fausse.

- **B-roll 1 (ouverture de B)** : « Close-up, young person at a dark desk at night, face lit by a green-and-white candlestick chart on a monitor, shallow depth of field, slow push-in, 9:16, no text, no logos. »
- **B-roll 2 (ouverture de C)** : « Phone screen full of noisy social-media trading signals scrolling fast, hand swipes them away revealing a clean chart, cool blue tones, 9:16, no readable text, no brands. »
- **Transition** : « Fast whip pan from a dark room to a bright chart glowing green, cinematic, 9:16. »

Limite : le rendu des prompts n'a jamais été vu. À valider visuellement avant de les monter.

## Plan de mesure

- Une campagne, un ensemble de pubs, trois créas, budget et audience identiques, répartition égale.
- Événement de conversion : **inscription au plan gratuit**.
- Indicateurs, dans l'ordre de lecture : taux de vues à 3 s, CTR sur le lien, coût par inscription.
- Règle de décision, relative au contrôle A (pas de seuil absolu inventé) : couper une variante si elle fait nettement moins bien que A sur le taux à 3 s **et** sur le coût par inscription une fois chaque créa à volume comparable ; garder la meilleure et tester de nouveaux hooks contre elle.
- Budget et durée : à fixer par vous. Je n'ai aucune donnée de compte publicitaire.

## À produire

| Élément | Statut |
|---|---|
| Compositions `AdA-Controle`, `AdA2-ControleAmorce`, `AdB-Defi`, `AdC-AntiSignaux` | écrites (`src/Root.tsx`) |
| Mentions « Simulation », CTA gratuit, disclaimer | intégrés aux trois |
| Bande-son | régénérée pour 18 s (`python make_audio.py`), ding ajouté au CTA |
| Rendus | `npm run render:a`, `render:a2`, `render:b`, `render:c` → `out/ads-test-01/` |
| Ancienne vidéo (15 s, sans mentions) | intacte : `out/tapesense-promo-9x16.mp4` |
