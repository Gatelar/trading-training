// ============ SCÉNARIO DE DÉMO EMBARQUÉ (exercice gratuit, sans réseau) ============
// Donnée 100 % locale : aucun appel externe. Sert de premier exercice (drill.html)
// et de repli automatique du simulateur quand l'API de marché échoue ou dépasse le délai.
// Les bougies sont un scénario ILLUSTRATIF écrit à la main, pas une cotation réelle :
// l'interface l'indique (illustrative: true). Le contenu est du JSON pur (guillemets
// doubles, pas de logique) ; il est posé sur window pour se charger sans fetch.
//
// bougies : [open, high, low, close]. history = visible avant la décision,
// future = cachée jusqu'au reveal. Entrée = clôture de la dernière bougie de history.
// 1R = 8.00 ; TP = 2R. Issue vérifiée à la génération, mèches comprises, même règle
// que simulateRiskOutcome (stop d'abord si les deux niveaux sont touchés) :
// achat -> SL touché (-1.0R, 3e bougie future), vente -> TP touché (+2.0R, 7e bougie future).
// Si tu modifies les bougies ou les niveaux, revérifie ces deux issues et les textes.
window.TT_DEMO_SCENARIO = {
  "id": "gold-breakout-spike",
  "version": 1,
  "ticker": "XAU/USD",
  "timeframe": "M15",
  "illustrative": true,
  "decision": {
    "resistance": 2642.00,
    "entry": 2649.00,
    "long": { "sl": 2641.00, "tp": 2665.00 },
    "short": { "sl": 2657.00, "tp": 2633.00 }
  },
  "text": {
    "hook": {
      "en": [
        "Gold just broke above resistance.",
        "Long or short?"
      ],
      "fr": [
        "L'or vient de casser la résistance.",
        "Achat ou vente ?"
      ]
    },
    "context": {
      "en": "Price kept stalling under 2,642 for hours. The last candle just closed above it, at 2,649.",
      "fr": "Le prix butait sous 2 642 depuis des heures. La dernière bougie vient de clôturer au-dessus, à 2 649."
    },
    "happened": {
      "en": "The breakout spiked, then fell back under the old ceiling and kept sliding.",
      "fr": "La cassure a fait un pic, puis le prix est retombé sous l'ancien plafond et a continué de glisser."
    },
    "rule": {
      "en": "One spike is not a confirmed breakout. Wait for a close above the level, then a retest that holds.",
      "fr": "Un pic n'est pas une cassure confirmée. Attends une clôture au-dessus du niveau, puis un retest qui tient."
    },
    "longNote": {
      "en": "You bought the spike. It is the most common entry in this setup, and the one that gets stopped out when the break fails.",
      "fr": "Tu as acheté le pic. C'est l'entrée la plus courante sur ce setup, et celle qui se fait stopper quand la cassure échoue."
    },
    "shortNote": {
      "en": "You faded the spike and the break failed. One drill proves nothing: had the breakout held, this same trade would have lost 1R.",
      "fr": "Tu as pris le pic à contre-sens et la cassure a échoué. Un exercice ne prouve rien : si la cassure avait tenu, ce même trade aurait perdu 1R."
    }
  },
  "history": [
    [2628.60, 2631.45, 2627.44, 2630.25],
    [2630.25, 2632.14, 2629.72, 2630.54],
    [2630.54, 2634.45, 2629.18, 2633.91],
    [2633.91, 2635.65, 2632.21, 2635.07],
    [2635.07, 2636.22, 2633.86, 2635.42],
    [2635.42, 2639.48, 2634.77, 2637.64],
    [2637.64, 2639.19, 2637.06, 2638.52],
    [2638.52, 2640.34, 2635.76, 2637.48],
    [2637.48, 2638.98, 2635.19, 2637.05],
    [2637.05, 2637.85, 2636.34, 2637.19],
    [2637.19, 2638.57, 2635.74, 2637.41],
    [2637.41, 2639.34, 2633.69, 2634.41],
    [2634.41, 2635.27, 2633.20, 2634.29],
    [2634.29, 2635.72, 2631.15, 2632.38],
    [2632.38, 2634.33, 2630.40, 2631.64],
    [2631.64, 2632.70, 2628.01, 2628.80],
    [2628.80, 2629.62, 2626.83, 2627.91],
    [2627.91, 2629.60, 2626.24, 2627.78],
    [2627.78, 2629.11, 2625.89, 2626.75],
    [2626.75, 2628.02, 2623.41, 2625.06],
    [2625.06, 2626.44, 2623.10, 2623.81],
    [2623.81, 2625.81, 2622.46, 2623.97],
    [2623.97, 2625.04, 2621.30, 2622.91],
    [2622.91, 2623.52, 2621.38, 2622.96],
    [2622.96, 2626.74, 2621.68, 2625.64],
    [2625.64, 2627.01, 2623.33, 2624.50],
    [2624.50, 2628.17, 2622.95, 2627.12],
    [2627.12, 2628.98, 2625.23, 2627.12],
    [2627.12, 2631.11, 2625.78, 2630.11],
    [2630.11, 2632.19, 2628.48, 2630.94],
    [2630.94, 2632.98, 2629.90, 2631.68],
    [2631.68, 2636.97, 2630.46, 2635.81],
    [2635.81, 2637.83, 2634.32, 2636.56],
    [2636.56, 2637.93, 2635.72, 2636.45],
    [2636.45, 2638.90, 2634.49, 2638.32],
    [2638.32, 2641.37, 2637.01, 2640.55],
    [2640.55, 2641.48, 2637.42, 2638.24],
    [2638.24, 2638.83, 2637.34, 2637.96],
    [2637.96, 2639.60, 2637.18, 2637.85],
    [2637.85, 2638.72, 2635.91, 2636.66],
    [2636.66, 2641.36, 2633.50, 2634.89],
    [2634.89, 2636.45, 2633.03, 2635.46],
    [2635.46, 2639.21, 2634.77, 2637.47],
    [2637.47, 2641.56, 2636.50, 2638.35],
    [2638.35, 2640.66, 2637.00, 2639.43],
    [2639.43, 2640.36, 2637.60, 2638.47],
    [2638.47, 2640.02, 2636.51, 2639.48],
    [2639.48, 2641.35, 2637.59, 2639.03],
    [2639.03, 2640.92, 2636.84, 2638.61],
    [2638.61, 2639.50, 2636.45, 2637.90],
    [2637.90, 2641.49, 2635.04, 2636.65],
    [2636.65, 2638.30, 2633.48, 2635.04],
    [2635.04, 2636.79, 2634.13, 2635.51],
    [2635.51, 2649.90, 2635.01, 2649.00]
  ],
  "future": [
    [2649.00, 2652.40, 2643.50, 2644.20],
    [2644.20, 2645.11, 2642.01, 2642.60],
    [2642.60, 2643.68, 2639.69, 2640.10],
    [2640.10, 2640.97, 2637.99, 2638.40],
    [2638.40, 2638.80, 2635.97, 2636.90],
    [2636.90, 2637.78, 2634.62, 2635.20],
    [2635.20, 2636.22, 2632.11, 2633.10],
    [2633.10, 2633.47, 2630.69, 2631.80],
    [2631.80, 2633.46, 2630.74, 2632.90],
    [2632.90, 2633.55, 2630.07, 2630.40],
    [2630.40, 2631.51, 2628.17, 2629.10],
    [2629.10, 2631.27, 2628.75, 2630.30],
    [2630.30, 2630.67, 2627.65, 2628.20],
    [2628.20, 2628.69, 2625.91, 2627.00],
    [2627.00, 2628.86, 2626.44, 2628.10],
    [2628.10, 2628.99, 2625.88, 2626.40],
    [2626.40, 2627.80, 2625.81, 2627.50],
    [2627.50, 2628.39, 2625.41, 2625.90],
    [2625.90, 2627.61, 2624.80, 2626.80],
    [2626.80, 2627.87, 2624.45, 2625.20]
  ]
};
