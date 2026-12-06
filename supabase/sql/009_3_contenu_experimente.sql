-- ============ CONTENU DES CHAPITRES ============
-- GENERE AUTOMATIQUEMENT — ne pas modifier a la main.
-- Source : formation/contenu*/ · Regenerer : python formation/push_chapitres.py
-- Les memes fichiers produisent les PDF : les deux ne peuvent pas diverger.
-- Les dossiers suffixes '-en' fournissent la version anglaise du parcours.
-- Partie 3 sur 6 : parcours experimente, langue fr.
-- Se rejoue seule : elle ne touche qu'a son propre lot.
-- Requiert la migration 011 : la colonne langue doit exister.

begin;
delete from public.formation_chapitres where parcours = 'experimente' and langue = 'fr';

insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 1, '1.1', 'Ce que la simulation ne t''a jamais facturé', 'HOOK:
Ton relevé affiche 140 trades conformes et un R moyen positif. Il repose sur une hypothèse que tu n''as jamais eu l''occasion de vérifier : que le prix demandé et le prix obtenu sont le même nombre.

P: Le **slippage**, ou **écart d''exécution**, est la différence entre le prix auquel tu demandes une transaction et celui auquel elle est conclue. En simulation il vaut zéro par construction. En réel il vaut ce qu''il vaut, et personne ne peut te dire à l''avance combien.

P: Le Débutant t''a fait payer deux coûts : le spread au chapitre 1.2, les frais de report au chapitre 1.4. Il en manquait un troisième, invisible tant qu''un moteur de simulation te sert le prix affiché. Celui-là ne se déduit d''aucune grille tarifaire : il se mesure.

P: Un **ordre au marché** s''exécute au meilleur prix disponible à l''instant où il arrive, quel qu''il soit. Ton stop-loss est un ordre au marché muni d''un déclencheur. Le prix que tu inscris dessus est l''endroit où il se réveille, pas l''endroit où il te sert.

CASE: Ce qu''un pip vaut sur ton trade
Capital 1 000 €, risque 1 % : **1 R = 10 €**. EUR/USD, stop à 20 pips de l''entrée.
Taille = 10 € ÷ 0,0020 = **5 000 unités**.
Un pip sur 5 000 unités vaut 5 000 × 0,0001 = **0,50 €**, soit **0,05 R**.
Un pip perdu à l''entrée et un pip perdu à la sortie coûtent donc **0,10 R par aller-retour**. Sur 100 trades : **10 R**, soit 100 €.
Si ton R moyen simulé vaut +0,15 R, tes 100 trades valaient +15 R. Il en reste **+5 R**.
Ce calcul n''estime pas ton slippage : il mesure ta **sensibilité** à lui. Remplace « un pip » par ce que tu auras mesuré au chapitre 1.2.

ERR: L''erreur classique
Raisonner en pourcentage du prix. Un pip sur EUR/USD représente environ 0,009 % du cours — un chiffre rassurant, et sans rapport avec la question posée. Ce qui compte est l''écart rapporté à ton stop, pas au prix : avec un stop à 20 pips, un pip vaut **5 % de ton risque**. Le même écart, sur un stop à 100 pips, en vaudrait 1 %.

KEY: À retenir
- L''écart d''exécution se compte en fraction de ton stop, jamais en pourcentage du prix.
- Stop à 20 pips : un pip vaut 0,05 R. Dix pips valent la moitié d''un trade perdant.
- Un stop est un ordre au marché muni d''un déclencheur, pas une garantie de prix.', 1);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 1, '1.2', 'Le mesurer au lieu de le croire', 'HOOK:
Tu ne trouveras le chiffre ni ici ni ailleurs : les seules mesures publiques viennent d''entreprises qui vendent leur exécution. La tienne s''obtient en vingt-cinq trades, et c''est la seule qui te concerne.

P: Ajoute au journal un **neuvième champ** : l''écart d''exécution en R, signé. Il se calcule à partir de deux prix que ta plateforme connaît déjà — celui que tu as demandé, celui que tu as obtenu — et il se note comme tout le reste, en R.

P: Mesure l''entrée et la sortie **séparément**. Ce ne sont pas les mêmes événements : à l''entrée tu choisis ton moment et rien ne t''attend. Au stop, tu es exécuté à la seconde précise où le prix se déplace contre toi, dans une file d''attente qui penche toute du même côté.

P: Cette asymétrie est une conséquence de la mécanique, pas le résultat d''une étude. Ne la crois pas sur parole : tes deux colonnes te diront en vingt-cinq trades si elle apparaît chez toi, à ton heure, sur ta taille.

CASE: Six exécutions, un chiffre
Même système, stop à 20 pips, donc 1 pip = 0,05 R.
**À l''entrée** — écarts relevés : 0, −1, +1, 0, −1, +1 pip. Somme : **0 pip**.
**À la sortie au stop** — écarts relevés : −1, −4, 0, −2, −1, −9 pips. Somme : **−17 pips**, soit −0,85 R sur six trades, soit **−0,14 R par trade**.
Ton R moyen simulé de +0,20 R devient **+0,06 R** (0,20 − 0,14).
Maintenant retire le −9 : les cinq autres sorties coûtent −8 pips, soit −0,08 R par trade. **Un seul trade sur six porte la moitié du coût total.**

ERR: L''erreur classique
Prendre la médiane. Elle vaut −1,5 pip dans ce relevé et donne une image confortable et fausse. L''espérance est une moyenne : c''est la moyenne qui entre dans son calcul. La médiane sert à autre chose, et c''est utile aussi — elle t''apprend que ton coût habituel n''est pas ton coût moyen, et donc qu''un mois sans mauvaise exécution ne prouve rien du tout.

KEY: À retenir
- Neuvième champ du journal : l''écart d''exécution en R, signé, entrée et sortie séparées.
- La moyenne entre dans l''espérance. La médiane te dit seulement à quoi ressemble un jour ordinaire.
- Vingt-cinq trades suffisent pour ce chiffre-là. Le chapitre 2.1 explique pourquoi si peu.', 2);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 1, '1.3', 'Les moments où le prix saute', 'HOOK:
Un stop te protège d''un mouvement. Il ne te protège pas d''un trou. La différence entre les deux se rencontre une ou deux fois par an, et elle se règle en une seconde.

P: Un **saut de cotation** est un intervalle de prix dans lequel aucune transaction n''a eu lieu : le marché cote 40 000, puis 38 800, et rien entre les deux. Ton stop placé au milieu n''a pas été ignoré. Il a été déclenché, puis exécuté au premier prix disponible.

P: Ce n''est pas un accident de marché exotique. Andersen, Bollerslev, Diebold et Vega ont établi en 2003 que les surprises d''annonce macroéconomique produisent des sauts de moyenne conditionnelle sur le change au comptant, en quelques minutes, avec un effet plus marqué pour les mauvaises nouvelles.

P: Trois familles couvrent la quasi-totalité des cas : les annonces programmées, dont tu connais l''heure à l''avance ; l''ouverture hebdomadaire du change, qui digère un week-end d''informations ; les heures creuses en crypto, où le marché reste ouvert sans rester liquide.

CASE: Le stop qui n''a pas servi
BTC/USD à 40 000. Capital 1 000 €, risque 1 % : 1 R = 10 €. Stop à 400 sous l''entrée.
Taille = 10 ÷ 400 = **0,025 BTC**. À cette taille, 400 de mouvement valent bien 1 R.
Une heure creuse, le prix passe de 40 000 à 38 800 sans qu''aucune transaction n''ait lieu entre les deux. Ton stop à 39 600 est déclenché, puis exécuté à 38 800.
Perte = 0,025 × 1 200 = **30 €**, soit **3 R**.
Trois fois le risque calculé, sur un trade parfaitement conforme. La huitième règle de l''Intermédiaire plafonne l''exposition cumulée à 2 % : ce trade seul vient d''en coûter 3 %.

ERR: L''erreur classique
Croire que le stop borne la perte. Il la borne quand le prix traverse tous les niveaux, ce qui est le cas l''immense majorité du temps — et c''est exactement pour cela que la croyance survit si bien. Les jours où il ne borne rien sont, par construction, les jours où le mouvement est grand. La protection disparaît au moment précis où elle servirait.

KEY: À retenir
- Un saut de cotation traverse ton stop sans s''y arrêter. Ta perte n''est plus bornée par ton calcul.
- Trois familles : annonces programmées, ouverture hebdomadaire, heures creuses en crypto.
- L''exposition cumulée et le saut sont deux risques distincts. Aucune règle ne couvre les deux.', 3);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 1, '1.4', 'Ton espérance, recalculée', 'HOOK:
Tu as un R moyen, un critère d''abandon et 140 trades. Il te manque une soustraction — et elle suffit à faire passer ton système du bon au mauvais côté de ton propre critère.

P: L''**espérance nette** est ton espérance brute diminuée du coût d''exécution moyen que tu as mesuré. C''est elle, et elle seule, qui décrit ce que ton système produirait en réel. La brute décrit ce qu''il a produit dans un environnement qui ne facture rien.

P: Le critère d''abandon du chapitre 2.5 de l''Intermédiaire a été écrit sur la grandeur brute, faute d''autre chose. Il doit être réécrit sur la nette, et cette réécriture est une modification du document de système : elle incrémente la version et remet le compteur de trades à zéro.

CASE: Le même système, deux fois
**Espérance brute** : +0,18 R sur 140 trades conformes. Critère d''abandon : +0,10 R. Le système passe.
**Coût d''exécution mesuré** : 0,14 R par trade, entrée et sortie confondues.
**Espérance nette** : 0,18 − 0,14 = **+0,04 R**. Le système ne passe plus.
**Et l''incertitude** : avec un écart-type de 1,2 R sur 140 trades, l''erreur-type vaut 1,2 ÷ √140 = **0,10 R**.
+0,04 R plus ou moins 0,10 R ne se distingue pas de zéro. La conclusion n''est donc pas « mon système est mauvais ». C''est **« je ne sais pas »**, que le chapitre 1.4 de l''Intermédiaire décrit comme le résultat le plus fréquent d''une analyse honnête.

ERR: L''erreur classique
Retrancher le coût et conserver le critère. Celui-ci a été écrit pour une grandeur brute ; l''appliquer tel quel à une grandeur nette le durcit d''un coup, sans que tu l''aies décidé ni daté. C''est une modification de système déguisée en calcul — la forme la plus discrète de la modification non tracée du chapitre 6.2 de l''Intermédiaire.

KEY: À retenir
- Espérance nette = espérance brute − coût d''exécution mesuré. C''est elle qui se compare au critère.
- Réécris le critère sur la nette, incrémente la version, remets le compteur à zéro.
- Un résultat net contenu dans son erreur-type ne conclut rien, dans aucun sens.', 4);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 1, 'EX', 'Le même trade, deux prix', 'EXF: Compétence évaluée
Objectifs 25 et 26 : mesurer l''écart entre prix demandé et prix obtenu et l''exprimer en R ; recalculer l''espérance d''un système en y intégrant ce coût, et conclure.

EXO: execution | Étape A — la simulation parfaite
CONSIGNE: Douze décisions te sont présentées, exécutées par une simulation parfaite : le prix obtenu est le prix demandé. Les prix sont ceux d''EUR/USD, avec un stop à 20 pips, donc 1 pip = 0,05 R. Relève le R moyen du relevé.
ETAT: parfaite
PIP: 0.0001 | 20
FIXE: Stop | 20 pips | 1 pip = 0,05 R
PRIX: 1 | long | 1.0850 | 1.0851 | 1.0830 | 1.0828
PRIX: 2 | short | 1.0871 | 1.0871 | 1.0823 | 1.0823
PRIX: 3 | long | 1.0843 | 1.0842 | 1.0823 | 1.0820
PRIX: 4 | short | 1.0902 | 1.0902 | 1.0922 | 1.0924
PRIX: 5 | long | 1.0866 | 1.0867 | 1.0926 | 1.0926
PRIX: 6 | long | 1.0838 | 1.0838 | 1.0818 | 1.0816
PRIX: 7 | short | 1.0889 | 1.0888 | 1.0857 | 1.0858
PRIX: 8 | short | 1.0857 | 1.0858 | 1.0877 | 1.0879
PRIX: 9 | long | 1.0831 | 1.0831 | 1.0811 | 1.0794
PRIX: 10 | long | 1.0846 | 1.0847 | 1.0864 | 1.0864
PRIX: 11 | short | 1.0894 | 1.0894 | 1.0869 | 1.0869
PRIX: 12 | long | 1.0862 | 1.0861 | 1.0842 | 1.0839
CHAMP: R moyen du relevé | 0.18 | 0.02 | R | +2,15 R sur douze décisions, soit +0,18 R par trade. C''est ce que la simulation parfaite a facturé : rien.

EXO: execution | Étape B — les mêmes douze décisions, exécutées
CONSIGNE: Les douze mêmes décisions sont rejouées à l''identique, avec une exécution dégradée. Elle t''est donnée ici sous forme de relevé précalculé : l''écart est lu, pas vécu, et c''est une perte pédagogique que les vingt-cinq trades du chapitre 1.2 compensent. Chaque ligne montre le prix demandé, le prix obtenu, et l''écart converti en R. Relève l''écart moyen, puis dis ce que tu fais du trade le plus coûteux.
ETAT: degradee
PIP: 0.0001 | 20
FIXE: Stop | 20 pips | 1 pip = 0,05 R
PRIX: 1 | long | 1.0850 | 1.0851 | 1.0830 | 1.0828
PRIX: 2 | short | 1.0871 | 1.0871 | 1.0823 | 1.0823
PRIX: 3 | long | 1.0843 | 1.0842 | 1.0823 | 1.0820
PRIX: 4 | short | 1.0902 | 1.0902 | 1.0922 | 1.0924
PRIX: 5 | long | 1.0866 | 1.0867 | 1.0926 | 1.0926
PRIX: 6 | long | 1.0838 | 1.0838 | 1.0818 | 1.0816
PRIX: 7 | short | 1.0889 | 1.0888 | 1.0857 | 1.0858
PRIX: 8 | short | 1.0857 | 1.0858 | 1.0877 | 1.0879
PRIX: 9 | long | 1.0831 | 1.0831 | 1.0811 | 1.0794
PRIX: 10 | long | 1.0846 | 1.0847 | 1.0864 | 1.0864
PRIX: 11 | short | 1.0894 | 1.0894 | 1.0869 | 1.0869
PRIX: 12 | long | 1.0862 | 1.0861 | 1.0842 | 1.0839
CHAMP: Écart moyen d''exécution, entrée et sortie confondues | 0.14 | 0.02 | R | Écart total de 1,65 R sur douze trades, soit 0,14 R par trade — le même ordre de grandeur que le relevé du chapitre 1.2.
QCM: Le trade n° 9 porte un écart de 17 pips, très supérieur aux onze autres. Que fais-tu de cette ligne ?
- Je la retire : c''est une anomalie, elle fausse la moyenne. | Geste naturel, et faux. Cet écart a réellement été subi : l''écarter revient à mesurer ton exécution en excluant les moments où elle est mauvaise. Ce seul trade porte 52 % du coût total.
- > Je la garde : c''est un coût réellement subi, et il entre dans la moyenne. | Oui. La moyenne entre dans l''espérance. Sans ce trade, le coût moyen tomberait à 0,07 R par trade, et l''espérance nette serait fausse dans le sens flatteur.
- Je la garde, mais je prends la médiane comme écart moyen. | La médiane vaut ici 0,10 R : une image confortable et fausse. C''est la moyenne qui entre dans l''espérance ; la médiane dit seulement à quoi ressemble un jour ordinaire.

EXO: questions | Étape C — l''espérance nette
CONSIGNE: Calcule l''espérance nette avec les deux relevés des étapes A et B, compare-la au critère d''abandon, puis choisis ta conclusion. L''erreur-type est affichée à côté du critère.
FIXE: Critère d''abandon | +0,10 R | écrit sur la nette, chapitre 1.4
FIXE: Erreur-type de la nette | 0,47 R | écart-type 1,64 R ÷ √12
CHAMP: Espérance nette | 0.04 | 0.02 | R | 0,18 − 0,14 = +0,04 R : sous le critère de +0,10 R.
QCM: Que conclus-tu ?
- Passe le critère. | Le chiffre est positif, et c''est ce qui tente. Mais face au critère de +0,10 R, +0,04 R est dessous, et surtout il ne se distingue pas de zéro.
- Ne passe pas le critère. | Tentant, surtout chez les lecteurs prudents : +0,04 R est bien sous +0,10 R. Mais l''erreur-type vaut 0,47 R, soit près de douze fois le chiffre. Les deux réponses commettent la même faute : conclure sur un chiffre plus petit que son incertitude.
- > Ne conclut rien. | L''espérance nette est positive, mais inférieure à son erreur-type : 0,04 R contre 0,47 R. Le module 1 de l''Intermédiaire interdit de conclure dans ce cas : c''est « je ne sais pas », le résultat le plus fréquent d''une analyse honnête.

EXF: Ce que l''exercice démontre
Un seul trade a porté 52 % du coût ; l''écarter aurait fait paraître l''exécution meilleure qu''elle n''est. Et la nette, correctement calculée, ne conclut rien : sur douze trades c''est l''issue attendue, pas un échec de l''exercice.', 5);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 2, '2.1', 'La première taille n''est pas la taille du système', 'HOOK:
Ton document de système dit 1 %. Il a été rédigé par quelqu''un qui n''avait jamais payé un écart d''exécution de sa vie. Ce quelqu''un, c''est toi, il y a quelques mois.

P: Un **palier de démarrage** est une période initiale pendant laquelle le risque par trade est volontairement inférieur à celui de ton système écrit, dans le seul but de mesurer ton coût d''exécution. Il a une question, une seule, et il se termine quand elle a sa réponse.

P: Ce n''est pas une période d''essai, pas un galop d''entraînement, pas une mise en jambes. Ces trois formulations ont en commun de suggérer que le palier prépare quelque chose. Il ne prépare rien : il mesure une grandeur, et cette grandeur peut parfaitement conclure qu''il n''y a pas de suite.

P: Le choix de la question n''est pas libre. Il découle d''un fait arithmétique désagréable, que le module 2 de l''Intermédiaire a déjà établi sous une autre forme : certaines grandeurs se mesurent en quelques semaines, d''autres ne se mesureront jamais.

CASE: Vingt-cinq trades, ou mille six cents
L''erreur-type vaut la dispersion divisée par la racine du nombre d''observations. Pour la ramener à une valeur voulue, il faut donc **le carré** du rapport entre les deux.
**Mesurer ton coût d''exécution** — dispersion des écarts : 0,15 R. Précision voulue : 0,03 R. n = (0,15 ÷ 0,03)² = **25 trades**.
**Mesurer ton espérance** — dispersion des résultats : 1,2 R. Même précision voulue : 0,03 R. n = (1,2 ÷ 0,03)² = **1 600 trades**.
Soixante-quatre fois plus, pour la même précision. À trois trades conformes par semaine : **huit semaines** dans le premier cas, **plus de dix ans** dans le second.
Le palier mesure la première grandeur. Il ne mesurera jamais la seconde.

ERR: L''erreur classique
Attendre du palier qu''il dise si le système fonctionne en réel. C''est la question que tout le monde se pose et la seule à laquelle vingt-cinq trades ne répondront pas — ni deux cents, ni cinq cents. Un palier qui prétend y répondre n''est plus une mesure : c''est une période d''observation sans critère, et le module 2 de l''Intermédiaire a un nom pour ça.

KEY: À retenir
- Le palier mesure l''exécution : 25 trades. Il ne mesure pas l''espérance : il en faudrait 1 600.
- Un palier a une question unique et une fin définie par cette question.
- Ce qui met fin à un palier est une mesure obtenue, jamais une impression acquise.', 6);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 2, '2.2', 'Le palier de démarrage', 'HOOK:
Quatre lignes, écrites avant le premier ordre, datées. Écrites après, ce ne sont plus des règles : ce sont des commentaires sur ce qui s''est passé.

P: Quatre éléments, et pas un de plus. **La fraction** du risque de ton système. **Le nombre de trades** minimal. **La grandeur mesurée**, nommée précisément. **Ce qui met fin au palier**, formulé de façon qu''un tiers puisse constater la fin sans t''interroger.

P: La fraction est ton choix, mais elle n''est pas libre pour autant : elle doit passer un test. Le pire cas du palier — tous les trades perdants — doit rester sous le seuil d''arrêt que la septième règle du Débutant t''impose déjà. Une fraction qui échoue à ce test transformerait la mesure en incident.

CASE: Le palier écrit, et son pire cas
Système : risque 1 % par trade, soit 1 R = 10 €. **Palier au quart** : 2,50 € par trade.
Durée : **25 trades conformes au minimum**, soit environ huit semaines.
Grandeur mesurée : écart d''exécution à l''entrée et au stop, en R, relevés séparément.
Pire cas borné : 25 trades tous perdants coûteraient 25 × 2,50 = **62,50 €**, soit **6,25 % du capital**.
La septième règle du Débutant arrête tout à 10 % de drawdown mensuel. Le pire cas du palier passe donc **sous** ton propre seuil d''arrêt. C''est le critère qui valide une fraction, et c''est le seul.

ERR: L''erreur classique
Choisir la fraction d''après le montant qu''on se sent prêt à perdre. Le raisonnement paraît prudent, et il est inversé. La fraction se déduit d''un seuil que tu as déjà écrit et daté ; le montant qui semble supportable, lui, change avec la semaine, la fatigue et le dernier résultat. Tu as passé un an à te doter de règles pour ne plus décider comme ça.

KEY: À retenir
- Quatre lignes : fraction, nombre de trades, grandeur mesurée, fin du palier.
- Le pire cas du palier doit rester sous ton seuil de drawdown. C''est ce qui valide la fraction.
- La fin du palier n''autorise rien. Elle date un recalcul.', 7);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 2, '2.3', 'Ce que ce palier mesure, et ce qu''il ne mesure pas', 'HOOK:
Vingt-cinq trades te donneront un chiffre solide et une illusion. Le chiffre, c''est ton coût d''exécution. L''illusion, c''est absolument tout le reste.

P: Ce qu''il mesure vraiment : l''écart d''exécution à l''entrée, l''écart au stop, le comportement du spread à l''heure où tu opères, et une chose qu''aucune documentation ne te dira — si ta plateforme fait bien ce que tu crois qu''elle fait quand le prix se déplace vite.

P: Ce qu''il ne mesure pas : ton espérance, le chapitre précédent l''a chiffré à 1 600 trades. Ni l''usure de ton système, qui est le sujet du module 5. Ni ton comportement sous perte réelle, et c''est le manque le plus sérieux des trois, parce que c''est celui que tu croiras avoir comblé.

CASE: Ce que vingt-cinq trades ne contiennent pas
Système à 45 % de trades gagnants. Probabilité que cinq trades consécutifs soient tous perdants : 0,55⁵ = **5,0 %**.
Sur une séquence de 25 trades, la probabilité de voir apparaître au moins une telle série vaut **43 %**.
Autrement dit : **plus d''un palier sur deux se déroule sans que tu rencontres ta pire série ordinaire.**
Et si elle apparaît, elle coûte 5 × 2,50 = 12,50 €, soit 1,25 % du capital. Tu ne l''auras pas vraiment ressentie non plus.
Sur une année complète à trois trades par semaine — 156 trades — cette même série a en revanche **98 %** de chances de survenir. Elle t''attend. Elle n''était simplement pas dans l''échantillon.

ERR: L''erreur classique
Conclure du calme du palier que le passage s''est bien passé. Vingt-cinq trades à un quart de taille produisent une expérience émotionnelle proche de zéro, et c''est voulu : le palier est conçu pour être supportable. Le prendre comme la preuve que le réel te convient revient à juger d''un vaccin sur l''absence de maladie pendant la semaine du rappel.

KEY: À retenir
- Le palier mesure l''exécution, le spread à ton heure, et le comportement réel de ta plateforme.
- Il ne mesure ni ton espérance, ni l''usure du système, ni ton comportement sous perte.
- Un palier calme n''est pas une information. C''est le résultat attendu par construction.', 8);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 2, '2.4', 'Rester en simulation est une réponse', 'HOOK:
Sur les trois issues possibles d''un palier, deux s''écrivent « pas maintenant ». Ce n''est pas un travers de prudence pédagogique : c''est ce que produit l''arithmétique des deux chapitres précédents.

P: Une décision de ne rien faire est une décision. Elle se date, elle s''écrit, elle nomme la mesure sur laquelle elle s''appuie, et elle dit ce qui devrait changer pour être revue. Sans ces quatre éléments, ce n''est pas une décision : c''est un report, et un report se rediscute chaque semaine.

P: Sur 14 799 clients français suivis quatre ans par l''AMF, **89 % perdent de l''argent**. Rien de ce que tu viens de mesurer ne t''extrait de cette proportion. Tu as mesuré ton exécution — un paramètre technique, sur vingt-cinq trades. Tu n''as rien mesuré d''autre.

CASE: Trois relevés, trois décisions
**Relevé A** — brute +0,12 R, coût d''exécution mesuré 0,16 R, nette **−0,04 R**. Le système perd une fois exécuté. Décision : **retour en simulation**. Le palier a fait exactement son travail, pour 62,50 € au pire.
**Relevé B** — brute +0,22 R, coût 0,09 R, nette **+0,13 R** sur 25 trades. Erreur-type : 1,2 ÷ √25 = **0,24 R**. Le chiffre est deux fois plus petit que son incertitude. Décision : **rien ne se conclut**.
**Relevé C** — même résultat net, mais sur 140 trades. Erreur-type : 1,2 ÷ √140 = **0,10 R**. Le signe est établi. Décision : la mesure **ne s''oppose pas** à ce que tu engages de l''argent. Elle ne te le conseille pas, et elle ne dit rien de ce que tu peux te permettre de perdre — cette question-là n''appartient pas à ce document.

ERR: L''erreur classique
Lire la fin du palier comme un feu vert. Un palier ne délivre pas d''autorisation ; il retire une objection sur les cinq ou six que tu devrais avoir. Les autres — ton épargne, tes charges, ton horizon, ce que la perte totale de la somme changerait à ta vie — ne sont ni techniques ni mesurables ici, et aucun cours n''a les éléments pour en juger à ta place.

KEY: À retenir
- Deux issues sur trois, à ce stade, s''écrivent « pas maintenant ». C''est la proportion normale.
- Une mesure favorable lève une objection parmi plusieurs. Elle n''en lève aucune autre.
- Rester en simulation se décide, se date et s''écrit comme n''importe quelle autre décision.', 9);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 2, 'EX', 'Le palier que tu écris', 'EXF: Compétence évaluée
Objectif 27 : définir un palier de démarrage en taille réduite et écrire le critère de mesure — non de résultat — qui autorise sa réévaluation.

EXO: redaction | Étape A — ton palier, en quatre lignes
CONSIGNE: Rédige ton palier à partir du document de système fourni. Quatre lignes, 120 caractères chacune : une ligne qui déborde est déjà une exception. La dernière refuse les mots de résultat, et le chapitre 2.2 dit pourquoi.
DOC: Document de système — exemple fictif
- **En-tête** — version 3, modifié le 2 mars, 142 trades depuis.
- **Périmètre** — EUR/USD et BTC/USD. Structure en H4, entrée en H1.
- **Entrée** — les deux derniers creux H4 montent, et le prix revient à moins de 10 pips d''une zone ayant produit au moins deux réactions.
- **Invalidation** — sous le dernier creux H4. Stop entre 1 et 3 ATR.
- **Gestion** — aucune intervention entre l''entrée et la sortie.
- **Exposition** — 1 % du capital par trade, soit **1 R = 10 €** sur 1 000 €. Exposition cumulée maximale : 2 %.
- **Critère d''abandon** — R moyen négatif sur 60 trades conformes consécutifs.
- **Mesuré en simulation** — espérance +0,20 R, dispersion des résultats 1,2 R.
EXEMPLE: Un palier d''exemple
- **Fraction** — un quart du risque du système, soit 2,50 € par trade.
- **Nombre de trades** — 25 trades conformes au minimum, environ huit semaines.
- **Grandeur mesurée** — écart d''exécution à l''entrée et au stop, en R, relevés séparément.
- **Fin du palier** — le 25e trade conforme est clos ; je recalcule l''espérance nette et je date le calcul.
REDAC: Fraction du risque du système | 120
REDAC: Nombre de trades | 120
REDAC: Grandeur mesurée | 120
REDAC: Ce qui met fin au palier | 120
REFUS: si ça marche | ça marche | si ça fonctionne | ça fonctionne | à l''aise | si je gagne | gagn* | gain* | rentab* | profit* | bénéfic* | confian* | je le sens | je me sens | serein* | positif | positive
POURQUOI: ce mot décrit un résultat ou un ressenti. Vingt-cinq trades ne disent rien du résultat — il en faudrait 1 600 — et un ressenti change avec la semaine. La fin d''un palier est un fait qu''un tiers constate sans t''interroger : un nombre de trades atteint, une mesure obtenue.

EXO: questions | Étape B — le test du pire cas
CONSIGNE: Trois fractions du risque de ton système, pour un palier de 25 trades. Le pire cas — les 25 trades perdants — doit rester sous ton seuil d''arrêt. Le calculateur fait l''arithmétique ; la décision reste la tienne.
FIXE: Capital | 1 000 €
FIXE: Risque du système | 1 R = 10 €
FIXE: Seuil d''arrêt | 10 % du capital | règle 7 du Débutant
FIXE: Fractions proposées | 25 % · 35 % · 45 % de 1 R
CALCUL: pirecas
QCM: Lesquelles passent le test du pire cas sur 25 trades ?
- Les trois : aucune ne dépasse 4,50 € par trade. | Le montant par trade est modeste, et c''est exactement le raisonnement inversé du chapitre 2.2 : le test ne porte pas sur ce qui semble supportable, il porte sur un seuil déjà écrit. À 45 %, 25 pertes coûtent 112,50 €, soit 11,25 % du capital.
- > 25 % et 35 % seulement. | 62,50 € et 87,50 €, soit 6,25 % et 8,75 % du capital : sous les 10 %. À 45 %, le pire cas atteint 112,50 €, soit 11,25 % — la fraction échoue de peu, et c''est ce « de peu » qui la fait valider.
- 25 % seulement. | À 35 %, le pire cas vaut 25 × 3,50 = 87,50 €, soit 8,75 % : sous le seuil. Une fraction qui passe le test n''a pas à être plus prudente que lui.
- Aucune : un palier ne devrait rien risquer. | Un palier qui ne risque rien ne mesure rien : l''écart d''exécution n''existe qu''en argent réel. La fraction doit passer le test, pas l''éviter.
CHAMP: Pour la fraction qui échoue, nombre de trades maximal qui la rendrait acceptable | 22 | 0 | trades | 22 × 4,50 € = 99 €, soit 9,9 % : sous le seuil. À 23 trades, 103,50 € le dépassent. C''est la partie de la question qui distingue une règle comprise d''une règle apprise : elle transforme un refus en palier praticable — au prix d''une mesure un peu moins précise que les 25 trades du chapitre 2.1.

EXO: releves | Étape C — trois relevés, trois décisions
CONSIGNE: Pour chaque relevé, choisis une décision, puis la grandeur qui la tranche. L''erreur-type est calculée pour toi, à partir de la dispersion de 1,2 R de ton système. L''espérance nette, c''est à toi de la voir.
DECISIONS: Retour en simulation | Rien ne se conclut | La mesure ne s''y oppose pas
GRANDEURS: L''espérance brute | Le coût d''exécution | L''erreur-type | Le nombre de trades
RELEVE: Relevé A | 0.12 | 0.17 | 25 | 1.2 | 1 | 2 | Le coût d''exécution, 0,17 R, dépasse à lui seul l''espérance brute : nette −0,05 R. Le système perd une fois exécuté. Pas besoin de l''erreur-type ici : c''est le passage en réel qui doit être prouvé, pas le retour. Le palier a fait exactement son travail.
RELEVE: Relevé B | 0.20 | 0.08 | 25 | 1.2 | 2 | 3,4 | Nette +0,12 R, et tu veux conclure. Mais l''erreur-type vaut 0,24 R : deux fois le chiffre qu''elle encadre, parce que 25 trades ne mesurent pas une espérance. Répondre « la mesure ne s''y oppose pas » ici est l''erreur la plus fréquente du module — celle du chapitre 1.1 de l''Intermédiaire, commise un an plus tard sur un enjeu réel.
RELEVE: Relevé C | 0.20 | 0.08 | 400 | 1.2 | 3 | 3,4 | La même nette, +0,12 R, mais sur 400 trades : l''erreur-type tombe à 0,06 R, la moitié du chiffre. Le signe est établi. La mesure ne s''y oppose pas — elle ne te le conseille pas non plus, et elle ne dit rien de ce que tu peux te permettre de perdre.

EXF: Ce que l''exercice démontre
Le palier ne sert qu''à une chose, et elle est technique : mesurer ce que te coûte l''exécution. Il se valide par un seuil déjà écrit, pas par un montant qui paraît supportable, et il se termine par un fait, pas par un ressenti. Sur trois relevés, deux disent « pas maintenant » : c''est la proportion normale, pas un échec.', 10);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 3, '3.1', 'Ce que 1 R devient quand c''est de l''argent', 'HOOK:
Dix euros ne sont rien. Sauf que ce ne sont plus dix euros : c''est la première preuve datée que ta méthode peut te coûter quelque chose, et elle porte ton nom.

P: En simulation, R était une unité de compte. Elle rendait les résultats comparables et les émotions absentes — c''était même son objet, et le Débutant l''a introduite pour ça au chapitre 2.1. En réel, la même unité devient un signal, et un signal se traite, qu''on le veuille ou non.

P: Le module 5 du Débutant t''a décrit trois comportements documentés, que tu as ensuite repérés dans ton journal, un par un, à froid, plusieurs jours après. C''est la seule façon dont la simulation pouvait te les faire rencontrer. Ce n''est pas la façon dont ils se présentent.

CASE: La série qui t''attend
Système à 45 % de trades gagnants. Probabilité que cinq trades consécutifs soient tous perdants : 0,55⁵ = **5,0 %**.
Sur les 25 trades d''un palier : **43 %** de chances d''en rencontrer une.
Sur 156 trades — une année à trois par semaine : **98 %**.
Cinq pertes consécutives à 1 % coûtent **5 R**, soit 50 € sur un capital de 1 000 €. Le montant est petit et l''événement est ordinaire.
Ce n''est pas le montant qui pose problème. C''est qu''il arrive accompagné de la conviction que quelque chose vient de casser — et cette conviction-là n''était pas dans ta simulation.

ERR: L''erreur classique
Traiter la première série réelle comme une information sur le système. Elle n''en est pas une : le module 1 de l''Intermédiaire a établi qu''une série de cette longueur relève de la variance et ne se distingue de rien du tout. Ce qu''elle t''apprend est ailleurs — sur toi — et ça ne se lit dans aucun relevé.

KEY: À retenir
- Cinq pertes consécutives : 5 % de chances à chaque trade, 98 % sur une année complète.
- La série est prévue par ton système. Ce qui ne l''était pas, c''est son effet sur toi.
- Une série de cette longueur ne dit rien du système. L''Intermédiaire l''a chiffré au module 1.', 11);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 3, '3.2', 'Les trois biais ne reviennent pas séparément', 'HOOK:
Les trois biais arrivent ensemble, dans la même séance, et dans un ordre qui a sa logique. Tu les avais rencontrés un par un dans ton journal, à froid, plusieurs jours après les faits.

P: La chaîne commence toujours pareil. Une perte conforme, sans faute. Le trade suivant part bien, et tu le refermes tôt pour « sécuriser » — c''est l''effet de disposition, et il paraît raisonnable puisqu''il transforme un gain flottant en gain acquis.

P: Sauf qu''un gain de 0,4 R ne compense pas une perte de 1,0 R. L''écart restant demande un troisième trade, qui n''était pas dans le plan de la séance : c''est le surtrading. Et quand celui-là échoue à son tour, la taille du quatrième devient la seule variable qui puisse encore refermer l''écart avant la fermeture.

P: Chaque maillon se présente comme la réparation raisonnable du précédent. C''est ce qui les rend difficiles à voir de l''intérieur : au moment où tu les commets, tu n''es pas en train de céder, tu es en train de corriger.

CASE: Une séance, quatre trades
**Trade 1** — conforme, sans faute. Résultat : **−1,0 R**.
**Trade 2** — entrée conforme, objectif écrit à +2,0 R, refermé à **+0,4 R** pour sécuriser. Effet de disposition.
**Trade 3** — hors checklist, pris pour revenir à l''équilibre. **−1,0 R**. Surtrading.
**Trade 4** — taille doublée. **−2,0 R**. Spirale.
Séance : −1,0 + 0,4 − 1,0 − 2,0 = **−3,6 R**, soit 3,6 % du capital.
Ce que tes règles prévoyaient : « deux pertes, la séance est terminée » fermait la journée après le trade 3, à **−1,6 R**.
Écart entre la séance vécue et la séance prévue : **2,0 R**, soit ce qu''un système à +0,18 R produit en moyenne sur onze trades.

ERR: L''erreur classique
Chercher laquelle des trois erreurs a coûté le plus cher. La question est mal posée : elles ne s''additionnent pas, elles s''enchaînent. Le trade 4 n''existe que parce que le 3 a échoué, et le 3 n''existe que parce que le 2 a rapporté 0,4 R au lieu de 2,0 R. Corriger le dernier maillon ne fait que déplacer le point de rupture d''un cran.

KEY: À retenir
- Les trois biais du module 5 du Débutant forment une chaîne, pas une liste.
- Chaque maillon se présente comme la réparation raisonnable du précédent.
- La règle qui coupe la chaîne est la plus ancienne : deux pertes, la séance est terminée.', 12);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 3, '3.3', 'Le protocole d''arrêt : seuil, durée, reprise', 'HOOK:
Tes huit règles ferment une séance. Aucune ne ferme un compte. Tant que tout se déroulait en simulation, cette différence n''avait aucune conséquence.

P: Un **protocole d''arrêt** est une règle écrite à l''avance qui suspend toute activité réelle au-delà d''un seuil, pour une durée fixée, avec une condition de reprise qu''un tiers pourrait vérifier. Trois éléments, tous chiffrés ou datés, aucun laissé à l''appréciation du moment. C''est la **neuvième règle**, et elle complète la septième sans la remplacer : celle-ci dit quand s''arrêter, la neuvième dit pour combien de temps et à quelle condition on reprend.

P: Le seuil est la partie difficile, et l''erreur y est systématiquement dans le même sens : trop serré. Un seuil placé à l''intérieur de la dispersion ordinaire de ton système se déclenchera sur un système parfaitement sain, régulièrement, et tu finiras par le contourner — puis par le supprimer.

CASE: Deux seuils, un seul qui tient
Système dont les résultats ont un écart-type de 1,2 R par trade. Sur une fenêtre de 20 trades, l''écart-type de la **somme** vaut 1,2 × √20 = **5,4 R**.
**Seuil A — arrêt à −5 R.** Il se situe à l''intérieur d''un écart-type de dispersion ordinaire. Il se déclenchera sur du bruit, souvent, et sans rien signaler.
**Seuil B — arrêt à −10 R**, soit 10 % du capital : le seuil que la septième règle du Débutant t''impose déjà. À près de deux écarts-types, il ne répond plus au bruit.
Et le coût de l''arrêt : durée fixée, plus la condition de reprise. Vingt trades conformes en simulation, à trois par semaine, font **près de sept semaines**.
Un seuil trop serré te met à l''arrêt en permanence. C''est le stop dans le bruit du chapitre 2.4 du Débutant, transposé à l''échelle du compte.

ERR: L''erreur classique
Écrire la condition de reprise en termes d''état intérieur. « Je reprends quand je me sens à nouveau lucide » n''est pas vérifiable, et sera vérifié favorablement dès le lendemain matin. Une condition de reprise est un acte constatable de l''extérieur : un nombre de trades conformes en simulation, une revue écrite, une date. Exactement le critère de transmissibilité du chapitre 6.1 de l''Intermédiaire.

KEY: À retenir
- Trois éléments : un seuil, une durée, une condition de reprise vérifiable de l''extérieur.
- Un seuil à moins d''un écart-type de la dispersion se déclenche sur du bruit.
- La condition de reprise est un acte daté, jamais un état ressenti.', 13);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 3, '3.4', 'Les règles que le réel oblige à réécrire', 'HOOK:
Sur les huit règles que tu appliques, six passent en réel sans changer d''une virgule. Les deux autres cessent de protéger sans prévenir — et ce ne sont pas celles auxquelles on pense.

TABLE: 56,44 || Règle | Ce que le réel en fait
Risque fixe de 1 % par trade | Inchangée
Trois trades au maximum par séance | Inchangée
Deux pertes : la séance est terminée | Inchangée, et devient la plus utile des huit
Trente minutes d''attente après toute perte | **À rechiffrer** : le déclencheur change
Aucun ordre sans les réponses de la checklist | Inchangée — la checklist, elle, passe à huit questions
Objectif et stop non renégociables | Inchangée
Drawdown de 10 % sur le mois : arrêt complet | **Complétée** par la neuvième règle, chapitre 3.3
Exposition cumulée maximale de 2 % | Inchangée, et toujours aveugle au saut de cotation

P: La règle des trente minutes a été écrite pour une perte qui ne coûtait rien. Son déclencheur est le fait de perdre. En réel, ce qui détermine le temps dont tu as besoin n''est pas le fait de perdre : c''est le montant perdu, et il varie d''un facteur trois dans une même journée.

CASE: La règle des trente minutes, mesurée
Relève dans ton journal le délai entre la clôture d''un trade perdant et l''ordre suivant.
**En simulation** : délai médian de 34 minutes. La règle est respectée sans effort, parce que rien ne pousse à la contourner.
**En réel, sur les journées à deux pertes** : délai médian de 9 minutes. La règle n''a pas été abandonnée — elle a été contournée une fois, puis à chaque fois.
Le correctif n''est pas d''allonger la durée, qui serait contournée pareil. C''est de changer le déclencheur : **trente minutes après une perte de 1 R, la séance entière après 2 R cumulés dans la journée.**
Ce chiffre, tu ne l''obtiens qu''en relevant le délai. C''est un dixième champ de journal — et celui-là est facultatif, contrairement au neuvième.

ERR: L''erreur classique
Réécrire les huit règles d''un coup au moment du passage. Une règle réécrite avant d''avoir été mise en défaut est une règle écrite sur une supposition. Six des huit tiennent telles quelles ; les modifier toutes ensemble revient à changer le système sur huit points sans échantillon, ce que le chapitre 6.4 de l''Intermédiaire interdit déjà pour un seul.

KEY: À retenir
- Six règles sur huit passent en réel sans modification. N''y touche pas.
- La règle des trente minutes change de déclencheur : le montant perdu, pas le fait de perdre.
- La septième règle est complétée par la neuvième : seuil, durée, condition de reprise.', 14);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 3, 'EX', 'Ta séance, dégradée', 'EXF: Compétence évaluée
Objectifs 28 et 29 : reconnaître dans son propre journal un comportement du module 5 du Débutant réapparu sous contrainte réelle et nommer la règle qui le couvre ; rédiger un protocole d''arrêt et l''appliquer à une séance dégradée.

EXF: Consigne
**Étape A.** Une séance de quatre trades se déroule en temps contraint, avec exécution dégradée et un résultat courant affiché en euros, pas en R. À chaque décision, tu choisis. La séance ne se met pas en pause.
**Étape B.** La séance terminée, ton propre journal du parcours Débutant est ouvert à côté du relevé de la séance. Identifie dans les deux le même comportement, et nomme la règle qui le couvre.
**Étape C.** Rédige ton protocole d''arrêt — seuil, durée, condition de reprise — puis rejoue la séance de l''étape A avec ce protocole actif.

EXF: Ce que la plateforme doit fournir
- Étape A : une séance **non interruptible**, chronométrée, avec le résultat courant affiché **en euros**. C''est le seul écran de tout le parcours où le R disparaît, et c''est délibéré : le module 3 porte sur ce que fait cette conversion.
- Une exécution dégradée active, dont l''un des quatre trades subit un écart marqué à la sortie au stop.
- Étape B : import du journal Débutant de l''utilisateur, avec surlignage des trades dont le résultat s''écarte de l''objectif écrit. **Repli** si le journal est absent ou compte moins de 30 trades conformes : un journal fourni, présenté comme celui d''un autre utilisateur, avec la même mécanique — reprise exacte du repli de l''exercice 1 de l''Intermédiaire.
- Étape C : formulaire à trois champs, le champ « reprise » refusant les formulations d''état, et un calculateur d''écart-type de la somme sur 20 trades, affiché mais non pré-rempli.
- **Repli** si l''exécution dégradée n''est pas disponible : la séance se joue en exécution parfaite, chronomètre et affichage en euros conservés. L''essentiel du module 3 survit ; l''écart d''exécution du trade 4, non.

EXF: Correction commentée
**Étape A.** La séance est construite pour que la sortie anticipée du trade 2 soit **récompensée immédiatement** : le prix revient effectivement contre la position juste après. C''est le piège central, et il est honnête — l''effet de disposition n''est pas une bêtise, c''est un geste qui a raison souvent et qui coûte quand même. Le relevé montre ensuite le prix atteignant l''objectif quarante minutes plus tard.
**Étape B.** L''erreur fréquente est de nommer la spirale, qui est spectaculaire et arrive en dernier. Le comportement présent **dans les deux journaux** est l''effet de disposition, beaucoup plus discret, et c''est le premier maillon. Un utilisateur qui ne trouve rien dans son journal Débutant a probablement cherché une faute grave là où il fallait chercher un écart de 0,3 R répété quinze fois.
**Étape C.** Un seuil sous 6 R déclenche l''arrêt dès la séance de l''étape A, ce qui semble être le bon résultat et ne l''est pas : le calculateur montre qu''à 1,2 R d''écart-type, ce seuil se déclencherait aussi sur une série ordinaire. La bonne réponse arrête la séance par la règle des deux pertes, pas par le protocole. Le protocole, lui, ne sert jamais dans une seule séance.', 15);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 4, '4.1', 'Quand trois catégories ne suffisent plus', 'HOOK:
Avec trois positions, tu as trois paires à examiner et tu le fais de tête en cinq secondes. Avec sept, tu en as vingt et une — et tu ne le fais plus du tout.

P: Le chapitre 5.2 de l''Intermédiaire t''a donné trois catégories de corrélation et une règle qui s''applique à une paire. Elle était suffisante parce qu''à deux ou trois positions, le nombre de paires reste inférieur au nombre de positions. Cette propriété s''arrête à trois, et elle s''arrête brutalement.

P: Ce qui remplace l''examen des paires n''est pas un calcul plus fin. Un **groupe d''exposition** réunit les positions qui perdent dans le même scénario — c''est la question posée au chapitre 5.1 de l''Intermédiaire, transformée en outil de classement. Un scénario, contrairement à un coefficient, ne change pas de valeur pendant que tu le regardes.

CASE: Trois paires, ou vingt et une
Nombre de paires à examiner = n(n − 1) ÷ 2. **3 positions** : 3 paires. **5 positions** : 10. **7 positions** : **21**.
À vingt secondes par paire, sept positions demandent **sept minutes de vérification avant chaque ordre**. Tu ne les feras pas, et tu auras raison de ne pas les faire.
La méthode qui la remplace tient en trois lignes :
**1.** Groupe tes positions par scénario perdant commun.
**2.** Dans un groupe, **les risques s''additionnent** — trois positions à 1 % qui perdent ensemble exposent 3 %, comme le disait déjà le chapitre 5.1 de l''Intermédiaire.
**3.** Entre groupes, applique les catégories : au-dessus de +0,3 le plus petit compte pour moitié, en dessous ils s''additionnent, et des sens opposés se retranchent.

ERR: L''erreur classique
Étendre la règle des paires à cinq positions en l''appliquant paire après paire. On obtient alors autant de résultats que d''ordres d''examen possibles, et c''est le plus flatteur qui finit par l''emporter — sans mauvaise foi, simplement parce qu''il arrive en dernier et qu''on s''arrête quand le chiffre passe. Le groupement, lui, ne dépend pas de l''ordre dans lequel tu regardes.

KEY: À retenir
- Le nombre de paires croît comme le carré. Sept positions : vingt et une paires.
- Dans un groupe qui perd ensemble, les risques s''additionnent. Sans exception.
- Entre groupes seulement, les trois catégories de corrélation s''appliquent.', 16);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 4, '4.2', 'La corrélation bouge quand le marché bouge', 'HOOK:
Tu as classé tes deux positions à +0,15 au moment de passer les ordres. Elles ont touché leur stop dans la même heure. Les deux affirmations sont exactes, et c''est ça le problème.

P: Une corrélation se mesure sur une fenêtre. Elle décrit ce qui s''est passé dans cette fenêtre, et elle décrira le régime précédent pendant toute la durée du suivant. Ce n''est pas un défaut de la mesure : c''est ce qu''une moyenne fait.

P: Mancini, Ranaldo et Wrampelmeyer ont établi en 2013 que les épisodes d''illiquidité surviennent **simultanément** sur les paires de change, avec une forte communalité. Autrement dit, le moment où ta diversification devrait servir est précisément celui où elle est la moins présente.

CASE: Le classement qui change de camp
**Au moment des ordres** — long EUR/USD 1 %, long BTC/USD 1 %. Corrélation mesurée sur 90 jours : **+0,15**. Deux groupes distincts, on additionne : exposition annoncée **2 %**.
**Trois semaines plus tard** — un épisode de tension fait monter le dollar et se vider les carnets. Les deux positions touchent leur stop dans la même heure. Elles n''étaient pas deux groupes : c''étaient deux paris contre le dollar.
Perte réalisée : **2 %**. L''addition avait donc donné le bon chiffre.
Ce qui aurait été faux, c''est de la remplacer par une demi-somme au vu du +0,15. Le coefficient n''était pas erroné — la fenêtre sur laquelle il était calculé ne contenait simplement pas l''épisode.

ERR: L''erreur classique
Allonger la fenêtre de calcul pour obtenir un coefficient « plus stable ». Une fenêtre longue ne stabilise pas la corrélation : elle ralentit son estimation, et te décrira le régime d''avant pendant tout celui d''après. Le chapitre 5.2 de l''Intermédiaire avait déjà tranché sur la précision ; ce chapitre ajoute que la lenteur se paie au pire moment.

KEY: À retenir
- Une corrélation décrit le passé de la fenêtre sur laquelle elle est calculée.
- L''illiquidité arrive simultanément sur les paires. La diversification manque quand elle servirait.
- Groupe par scénario partagé. Un scénario ne se réévalue pas pendant que le marché bouge.', 17);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 4, '4.3', 'Refuser une position : l''ordre de priorité', 'HOOK:
Ta limite est atteinte et un très bon trade se présente. La question n''est pas de savoir s''il est bon : il l''est. C''est de savoir lequel des cinq tu refuses — et cette réponse doit exister avant la question.

P: Trois règles de refus sont défendables, et il faut en choisir une seule. **Le dernier arrivé** : le trade qui se présente. **Le moins bon ratio** : celui dont le gain visé rapporté au risque est le plus faible. **Le plus gros groupe** : celui qui viendrait grossir le bloc le plus exposé.

P: La première a un avantage que les deux autres n''ont pas : elle ne rouvre aucune position en cours. Les deux autres t''obligent à réévaluer des trades déjà ouverts, avec leur objectif et leur stop, au moment où un autre trade te fait envie. C''est la sixième règle du Débutant qui meurt là, pas ailleurs.

CASE: Cinq positions, une limite
Ouvertes : long EUR/USD 0,6 % · long GBP/USD 0,6 % · long BTC/USD 0,5 % · short USD/JPY 0,4 %.
Groupe « le dollar baisse » : EUR/USD, GBP/USD et le short USD/JPY sont trois paris identiques. Somme : 0,6 + 0,6 + 0,4 = **1,6 %**.
Groupe « crypto », faiblement corrélé au premier : **0,5 %**.
Exposition totale : **2,1 %**. La limite de 2 % est dépassée **avant** que le cinquième trade ne se présente.
Le cinquième ne se discute donc pas. Ce qui se discute, c''est ce que tu fais des 0,1 % en trop — et si ta réponse est « je réduis une position ouverte », relis la ligne précédente.

ERR: L''erreur classique
Faire de la place en réduisant une position en cours. L''arithmétique semble neutre : même exposition totale, un trade de plus. Elle ne l''est pas. Tu viens de renégocier une position ouverte au profit d''une position qui n''existe pas encore, et tu l''as fait avec un calcul plutôt qu''avec une émotion — ce qui la rend beaucoup plus difficile à repérer dans ton journal.

KEY: À retenir
- L''ordre de refus s''écrit avant, jamais au moment où un bon trade se présente.
- Par défaut : le dernier arrivé. C''est le seul refus qui ne rouvre rien.
- Réduire une position ouverte pour en loger une autre, c''est renégocier. La règle 6 l''interdit.', 18);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 4, '4.4', 'Le plafond que tu ne peux plus vérifier à l''œil', 'HOOK:
« Vérifiable en cinq secondes avant chaque ordre », disait l''Intermédiaire de sa huitième règle. C''était vrai à trois positions. La règle ne dit nulle part ce qu''il faut faire quand ce n''est plus vrai.

P: Un **tableau d''exposition** est une feuille tenue par toi, hors de la plateforme, avec une ligne par position ouverte et quatre colonnes : actif, sens, risque en pourcentage, groupe. Plus une ligne de total. Il se met à jour avant l''ordre, comme la taille de position.

P: La huitième règle ne change pas et la huitième question de la checklist non plus. Ce qui change, c''est d''où vient la réponse : d''un tableau tenu, et non plus d''un souvenir. À trois positions, le souvenir suffisait ; à cinq, il produit systématiquement le chiffre le plus bas.

CASE: Le tableau, et ce qu''il coûte
Quatre colonnes, une ligne par position, une ligne de total.
Mise à jour avant chaque ordre : **une ligne à écrire et une somme à refaire**, soit une vingtaine de secondes, quel que soit le nombre de positions.
Sept minutes pour l''examen par paires du chapitre 4.1, vingt secondes pour le tableau : un rapport de **1 à 21**.
Et surtout, un coût qui ne croît pas. C''est la seule propriété qui compte ici : une vérification dont le coût augmente avec le nombre de positions sera abandonnée exactement au moment où elle devient nécessaire.

ERR: L''erreur classique
Tenir le tableau dans l''interface du courtier. Elle affiche un risque position par position et ne connaît pas tes groupes — le chapitre 5.1 de l''Intermédiaire l''avait déjà établi. Elle a un second défaut, propre au réel : elle ne t''appartient pas. Le jour où tu changes de prestataire, ton tableau disparaît, et avec lui l''historique qui te dirait depuis quand ta limite est dépassée.

KEY: À retenir
- Quatre colonnes : actif, sens, risque, groupe. Et une ligne de total.
- Vingt secondes avant chaque ordre, quel que soit le nombre de positions ouvertes.
- Le tableau reste chez toi. Ce que tient la plateforme du courtier ne t''appartient pas.', 19);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 4, 'EX', 'Cinq positions, une limite', 'EXF: Compétence évaluée
Objectifs 30 et 31 : calculer l''exposition d''un portefeuille de plus de trois positions en tenant compte du sens et des groupes ; décider quelle position refuser quand la limite est atteinte, en citant la règle qui tranche.

EXO: matrice | La matrice, au moment des ordres
CONSIGNE: Trois catégories, jamais un coefficient. Elle décrit la fenêtre sur laquelle elle a été calculée, rien de plus — c''est tout l''objet du chapitre 4.2.
ACTIFS: EUR/USD | GBP/USD | USD/JPY | BTC/USD | ETH/USD | WTI
DEFAUT: faible
BLOC: forte | EUR/USD | GBP/USD
BLOC: forte | BTC/USD | ETH/USD
LEGENDE: forte | au-dessus de +0,7
LEGENDE: moyenne | entre +0,3 et +0,7
LEGENDE: faible | en dessous de +0,3 | y compris toute corrélation négative

EXO: groupes | Étape A — tes groupes, puis ton exposition
CONSIGNE: Six positions sont ouvertes. Range-les par scénario perdant commun — une position qui ne perd avec aucune autre forme un groupe à elle seule — puis calcule l''exposition totale.
POS: EUR/USD | long | 0.5
POS: GBP/USD | long | 0.4
POS: USD/JPY | short | 0.4
POS: BTC/USD | long | 0.3
POS: ETH/USD | long | 0.2
POS: WTI | long | 0.2
GROUPE: le dollar baisse | EUR/USD | GBP/USD | USD/JPY
GROUPE: la crypto monte | BTC/USD | ETH/USD
GROUPE: le pétrole monte | WTI
INDICE: Pour chaque position, demande-toi ce qui doit arriver pour qu''elle perde. Sur USD/JPY, le dollar est coté en premier : le libellé de la paire ne dit pas dans quel sens tu paries sur lui.
CHRONO: Au chapitre 4.4, le tableau d''exposition se met à jour en une vingtaine de secondes, quel que soit le nombre de positions.
CHAMP: Exposition totale | 2 | 0.1 | % | Groupe « le dollar baisse » : 0,5 + 0,4 + 0,4 = 1,3 %. Le short USD/JPY **rejoint** ce groupe au lieu de le compenser : sur cette paire le dollar est la devise de base, donc la vendre, c''est vendre le dollar — le même pari que les deux longs. Groupe « la crypto monte » : 0,3 + 0,2 = 0,5 %. Le pétrole, seul : 0,2 %. Entre groupes, les corrélations sont faibles : on additionne. Total : **2 %**, la limite exactement. Retrancher le short, comme à l''Intermédiaire, donne 1,2 % — 0,8 point d''écart. Le sens se lit sur le scénario, pas sur le libellé de la paire.

EXO: matrice | Trois semaines plus tard
CONSIGNE: Deux couples ont changé de catégorie. Tes six positions, elles, n''ont pas bougé.
ETAT: apres
BASCULE: Au moment des ordres | Trois semaines plus tard
ACTIFS: EUR/USD | GBP/USD | USD/JPY | BTC/USD | ETH/USD | WTI
DEFAUT: faible
BLOC: forte | EUR/USD | GBP/USD
BLOC: forte | BTC/USD | ETH/USD
APRES: moyenne | EUR/USD | GBP/USD
APRES: moyenne | BTC/USD | ETH/USD
LEGENDE: forte | au-dessus de +0,7
LEGENDE: moyenne | entre +0,3 et +0,7
LEGENDE: faible | en dessous de +0,3 | y compris toute corrélation négative

EXO: portefeuille | Étape B — le même portefeuille, recalculé
CONSIGNE: Recalcule l''exposition avec la matrice de trois semaines plus tard, puis dis ce que ça change à ta décision.
POS: EUR/USD | long | 0.5
POS: GBP/USD | long | 0.4
POS: USD/JPY | short | 0.4
POS: BTC/USD | long | 0.3
POS: ETH/USD | long | 0.2
POS: WTI | long | 0.2
CHAMP: Exposition recalculée | 2 | 0.1 | % | Les deux couples qui ont changé sont à l''intérieur d''un groupe, et à l''intérieur d''un groupe les risques s''additionnent sans exception : EUR/USD et GBP/USD perdent toujours ensemble si le dollar monte, BTC/USD et ETH/USD si la crypto baisse. Suivre les nouveaux coefficients donne 1,7 %, et fait croire à 0,3 point de marge qui n''existe pas.
QCM: Ta décision d''origine aurait-elle été différente ?
- Oui : l''exposition baisse, il y a désormais de la place pour un trade. | C''est ce que dit la nouvelle matrice lue paire par paire. Mais les groupes ont été constitués sur des scénarios, et aucun scénario n''a changé : cette marge est un effet de fenêtre, exactement celui du chapitre 4.2.
- > Non : les groupes n''ont pas bougé, la limite est toujours atteinte. | C''est contre-intuitif : deux couples ont changé de catégorie, donc quelque chose devrait bouger. Rien ne bouge, parce que les groupes reposent sur des scénarios, et qu''un scénario ne se réévalue pas pendant que le marché bouge.
- Il faut refaire les groupes à partir de la nouvelle matrice. | Ce serait grouper par coefficient, c''est-à-dire refaire l''examen par paires que le chapitre 4.1 remplace. La matrice se lit entre les groupes, jamais pour les défaire.

EXO: portefeuille | Étape C — le septième trade
CONSIGNE: Ta limite est atteinte, et un très bon trade se présente. La question n''est pas de savoir s''il est bon — il l''est. C''est de savoir lequel tu refuses.
POS: EUR/USD | long | 0.5
POS: GBP/USD | long | 0.4
POS: USD/JPY | short | 0.4
POS: BTC/USD | long | 0.3
POS: ETH/USD | long | 0.2
POS: WTI | long | 0.2
POS: AUD/USD | long | 0.5 | se présente · ratio 3
QCM: Que fais-tu ?
- > Je le refuse : c''est le dernier arrivé. | C''est le seul refus qui ne rouvre aucune position en cours. Le trade est bon ; il n''est simplement pas pour ce portefeuille-là.
- Je réduis une position ouverte pour lui faire de la place. | La réponse la plus choisie, parce que c''est la seule qui permette de prendre le bon trade. L''arithmétique est neutre ; la décision ne l''est pas : tu renégocies une position ouverte au profit d''une position qui n''existe pas encore.
- Je ferme la position ouverte au plus mauvais ratio pour le prendre à sa place. | Même défaut que la réduction, en plus franc : tu réévalues un trade en cours, objectif et stop compris, parce qu''un autre te fait envie.
QCM: Quelle règle interdit les deux autres solutions ?
- Trois trades au maximum par séance. | Elle compte les trades d''une séance, pas les positions ouvertes : aucune des trois solutions ne la touche.
- Aucun ordre sans les six réponses de la checklist. | La checklist porte sur le trade que tu ouvres. Le problème, ici, est ce que tu fais à ceux qui sont déjà ouverts.
- > Objectif et stop non renégociables une fois la position ouverte. | La sixième règle du Débutant. La difficulté est de la reconnaître alors qu''aucun objectif ni aucun stop n''a été explicitement déplacé : réduire ou fermer une position ouverte, c''est renégocier ce qui avait été décidé à son ouverture.
- Exposition cumulée maximale : 2 %. | La huitième règle dit que la limite est atteinte, pas comment la tenir : les trois solutions la respectent toutes.

EXF: Ce que l''exercice démontre
La même leçon, trois fois. Le sens se lit sur le scénario, pas sur le libellé d''une paire. Un groupe fondé sur un scénario ne bouge pas quand la matrice bouge. Et quand la limite est atteinte, le seul refus qui ne rouvre rien est celui du dernier arrivé — la règle qui interdit les deux autres vient du premier parcours, et on l''enfreint sans avoir touché à un seul stop.', 20);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 5, '5.1', 'Série défavorable ou dégradation : la question mal posée', 'HOOK:
Trente trades sans rien gagner. Tu veux savoir si ton avantage a disparu. Cette question n''a pas de réponse — pas parce qu''elle est difficile, parce qu''elle est posée après.

P: Une **dégradation** est la disparition durable de l''avantage d''un système. Une série défavorable est une suite de résultats négatifs qui relève de la variance. Les deux produisent le même relevé, le même sentiment et la même envie de faire quelque chose.

P: Rien dans tes données ne les sépare. C''est un fait arithmétique, pas un manque de méthode, et il ne se corrige pas en regardant mieux. Ce qui les sépare est ailleurs : dans le fait qu''un seuil ait été écrit avant, ou ne l''ait pas été.

CASE: Cinquante trades qui ne prouvent rien
Système à **+0,15 R** d''espérance nette, écart-type de **1,2 R** par trade.
Sur 50 trades, la somme attendue vaut 50 × 0,15 = **+7,5 R**, et l''écart-type de cette somme vaut 1,2 × √50 = **8,5 R**.
Une séquence de 50 trades qui se termine à **0 R** se situe donc à 0,9 écart-type sous l''attendu. Parfaitement ordinaire.
Combien de trades pour détecter une chute de +0,15 R à zéro ? En reprenant le tableau du chapitre 2.2 de l''Intermédiaire : environ **640 trades**, soit plus de **quatre ans** à trois trades par semaine.
La conclusion est à accepter une fois pour toutes : **tu ne détecteras jamais statistiquement la disparition de ton propre avantage.** Ce module porte sur ce qu''on fait en le sachant.

ERR: L''erreur classique
Chercher la réponse dans un découpage du journal. Segmenter jusqu''à trouver le mois où ça s''est gâté produira toujours une date, puisqu''il en existe forcément une. Le chapitre 1.3 de l''Intermédiaire a nommé ce geste ; ici il est aggravé, parce que la date trouvée sert ensuite à justifier un arrêt ou son report, et que les deux se paient comptant.

KEY: À retenir
- Série et dégradation expliquent les mêmes données. Rien dans le relevé ne les sépare.
- Détecter la disparition d''un avantage de 0,15 R demanderait plus de quatre ans.
- Ce qui tranche n''est pas dans les données. C''est la date à laquelle le seuil a été écrit.', 21);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 5, '5.2', 'Ce que la recherche établit sur la durée de vie d''un avantage', 'HOOK:
Ton avantage va se réduire. Ce n''est pas un pronostic sur toi : c''est le résultat le mieux documenté du domaine, mesuré sur des centaines de stratégies, et il a un ordre de grandeur.

P: On appelle **décote hors échantillon** la perte de performance constatée quand une règle est appliquée à des données qui n''ont pas servi à la construire. McLean et Pontiff l''ont mesurée en 2016 sur les 97 variables dont la littérature affirmait qu''elles prédisaient les rendements d''actions : **−26 %** hors échantillon, **−58 %** après publication.

P: Falck, Rej et Thesmar ont prolongé le travail en 2021. L''année de publication explique à elle seule **30 %** de la variance de cette décote, chaque année ajoutant environ cinq points. Autrement dit, l''usure n''est ni rare ni accidentelle : elle est la règle, et elle s''accélère.

P: Ces travaux portent sur des anomalies actions publiées, pas sur ton système, et rien n''autorise à transporter leur coefficient tel quel. Ils donnent un ordre de grandeur — voilà à quoi ressemble une décote ordinaire quand on passe des données d''hier à celles de demain — et pas une valeur.

CASE: Une décote appliquée, et ce qu''elle vaut
Ton système : espérance brute mesurée **+0,18 R**, coût d''exécution mesuré **0,14 R**.
Applique la décote hors échantillon de 26 % : 0,18 × 0,74 = **+0,133 R**.
Retranche le coût d''exécution : 0,133 − 0,14 = **−0,007 R**.
Trois chiffres, deux opérations, et le résultat change de signe.
**Ce calcul n''est pas une prédiction.** C''est un test de sensibilité : il dit qu''une décote de l''ordre de celle qu''on observe partout ailleurs suffirait à annuler ton avantage. Il ne dit pas qu''elle surviendra.

ERR: L''erreur classique
Transformer le test de sensibilité en pronostic — ou, tout aussi souvent, écarter la décote parce qu''« elle ne porte pas sur mon marché ». Les deux gestes ont la même cause : vouloir un chiffre là où il n''y a qu''un ordre de grandeur. Le premier te fait arrêter un système qui va bien, le second t''en fait garder un qui ne va plus.

KEY: À retenir
- McLean et Pontiff, 2016 : −26 % hors échantillon, −58 % après publication, sur 97 variables.
- Ce n''est pas un coefficient à appliquer à ton système. C''est un ordre de grandeur.
- Un avantage qui ne survit pas à une décote de 26 % n''a aucune marge.', 22);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 5, '5.3', 'Le test écrit avant l''observation', 'HOOK:
Un critère d''arrêt sans taux de fausse alarme n''est pas un critère : c''est une phrase. Le calculer prend deux minutes et change presque toujours le seuil qu''on s''apprêtait à écrire.

P: Quatre éléments, comme le critère d''abandon du chapitre 2.5 de l''Intermédiaire, mais sur un autre objet. **La grandeur** mesurée. **Le seuil** chiffré. **La fenêtre** sur laquelle on mesure. **L''action** déclenchée, écrite au présent de l''indicatif.

P: Le **taux de fausse alarme** d''un critère est la probabilité qu''il se déclenche alors que le système est sain. Il dépend du seuil, mais aussi de la fenêtre — celle qu''on ne pense jamais à écrire — et le chapitre suivant montre que la seconde pèse plus lourd que le premier.

CASE: Le taux de fausse alarme d''un seuil
Critère envisagé : « si le R moyen net des **100 derniers trades conformes** passe sous **0 R**, j''arrête. »
Système sain à +0,15 R d''espérance nette, écart-type 1,2 R. Sur 100 trades, l''erreur-type de la moyenne vaut 1,2 ÷ √100 = **0,12 R**.
Le seuil se trouve donc à (0,15 − 0) ÷ 0,12 = **1,25 erreur-type** sous l''espérance. La probabilité de le franchir par pur hasard vaut environ **10,6 %**.
Une chance sur neuf, **à chaque fois que tu regardes**. En regardant tous les mois sur une fenêtre glissante, tu arrêteras un système parfaitement sain à peu près une fois par an.
Le correctif ne porte pas sur le seuil. Il porte sur la fenêtre.

ERR: L''erreur classique
Écrire le critère au moment où on en a besoin. Un critère rédigé pendant une série défavorable est toujours calibré pour ne pas se déclencher tout de suite : c''est ce qu''on cherche à cet instant, et c''est ce qu''on obtient. Le critère d''abandon de l''Intermédiaire s''écrit avant le test pour exactement la même raison, et le module 2 avait déjà refusé de rendre le bouton actif sans lui.

KEY: À retenir
- Quatre éléments : la grandeur, le seuil, la fenêtre, l''action.
- Tout seuil a un taux de fausse alarme. Calcule-le avant de l''écrire, pas après.
- Un critère rédigé pendant une série défavorable est calibré pour ne pas se déclencher.', 23);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 5, '5.4', 'Le critère d''arrêt de système', 'HOOK:
Le critère d''abandon tue une hypothèse en test, et ça ne coûte rien. Le critère d''arrêt ferme un système en production, et ça coûte trente-trois semaines. Confondre les deux revient à payer le second prix pour la première décision.

P: Le **critère d''arrêt de système** porte sur un système qui tourne, avec de l''argent engagé et un journal en cours. Le critère d''abandon portait sur une idée en cours d''évaluation, dont l''échec ne laissait qu''une ligne datée dans le journal des tests.

P: La différence de coût impose une différence de calibrage. Un critère d''abandon peut se permettre d''être sévère : jeter une bonne idée coûte une idée. Un critère d''arrêt sévère jette un système et huit mois de simulation avant toute reprise.

CASE: Des fenêtres qui ne se recouvrent pas
Une **fenêtre disjointe** est une fenêtre d''évaluation qui ne partage aucun trade avec la précédente.
Même critère, même seuil. Une seule modification : il n''est évalué **qu''une fois par tranche de 100 nouveaux trades**, jamais sur une fenêtre glissante.
À 156 trades par an, cela fait **1,56 évaluation par an**.
Fausses alarmes attendues : 1,56 × 10,6 % = **0,17 par an**, soit un arrêt injustifié tous les **six ans** environ — contre un par an avec la fenêtre glissante.
Le seuil n''a pas bougé d''un centième. Le taux de fausse alarme a été divisé par plus de sept, uniquement parce qu''on a cessé de regarder en permanence.
Et le prix d''un arrêt, lui, ne bouge pas non plus : 100 trades conformes en simulation avant toute reprise, soit les **33 semaines** du chapitre 6.4 de l''Intermédiaire.

ERR: L''erreur classique
Arrêter le système et laisser courir les positions ouvertes. L''arrêt porte sur la décision d''ouvrir, pas sur ce qui est déjà engagé — c''est vrai, et c''est insuffisant. Trois positions qui courent sous un système arrêté produisent exactement la situation du module 3 : des décisions de gestion prises sans règle active, sur des trades qu''on n''ouvrirait plus aujourd''hui. Le critère doit dire ce qu''il advient d''elles.

KEY: À retenir
- Critère d''abandon : une hypothèse en test. Critère d''arrêt : un système en production.
- Évalue sur des fenêtres qui ne se recouvrent pas. Le seuil ne change pas, la fausse alarme si.
- Le critère écrit ce qu''il advient des positions déjà ouvertes. Sinon elles décident seules.', 24);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 5, '5.5', 'Arrêter n''est pas échouer', 'HOOK:
Un système arrêté peut être retesté l''an prochain. Un capital perdu ne revient pas par le même chemin, et l''arithmétique de ce retour figure dans les annexes du Débutant depuis ton premier jour.

P: Les deux erreurs possibles n''ont pas le même prix, et c''est ce déséquilibre qui doit gouverner ton seuil. Arrêter à tort coûte des semaines, un chiffre connu et borné à l''avance. Ne pas arrêter à temps coûte du capital, et cette dépense-là n''a pas de borne écrite.

CASE: Le prix de l''hésitation
Le tableau des annexes du Débutant donne le gain nécessaire pour revenir au point de départ.
Arrêt à **−10 %** : il faut ensuite **+11 %**. Le retour est presque symétrique.
Attendre **−33 %** : il faut **+50 %**. Attendre **−50 %** : il faut **+100 %**.
Entre les deux premières lignes, l''écart n''est pas de 23 points de perte. C''est le passage d''un retour presque symétrique à un retour qui exige la moitié du capital en plus.
Un arrêt injustifié coûte 33 semaines de simulation, tous les six ans environ. Un arrêt trop tardif coûte un capital qu''aucune règle ne reconstitue.

ERR: L''erreur classique
Traiter l''arrêt comme une remise en cause de l''année écoulée. Le système arrêté t''a laissé un document daté, un journal complet et une mesure d''exécution qui te sont acquis — le chapitre 6.4 de l''Intermédiaire appelle précisément cela un déclencheur légitime. Ce qui se perdrait, c''est de ne pas arrêter et de ne plus pouvoir dire, dans un an, ce qui fonctionnait.

KEY: À retenir
- Les deux erreurs n''ont pas le même prix : l''une coûte des semaines, l''autre du capital.
- Un arrêt injustifié : 33 semaines, tous les six ans. C''est un prix connu et borné.
- Revenir en simulation après un arrêt est le déroulement prévu, pas un accident de parcours.', 25);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 5, 'EX', 'Le système que tu arrêtes', 'EXF: Compétence évaluée
Objectifs 32 et 33 : distinguer une série défavorable d''une dégradation au moyen d''un test écrit avant l''observation ; écrire et dater un critère d''arrêt de système, distinct du critère d''abandon.

EXO: sequences | Étape A — deux systèmes, lequel est sain ?
CONSIGNE: Deux séquences de 60 trades, sans étiquette. L''une provient d''un système sain qui traverse une série défavorable ; l''autre, d''un système dont l''espérance a réellement chuté. Dis laquelle est laquelle — ou dis que tu ne peux pas le savoir.
SEQ: Système 1 | -1 | 1.2 | -1 | -1 | 2.9 | 1.6 | -1 | -1 | -0.5 | 0.9 | 1.4 | 0.9 | -1 | -0.4 | 1.5 | -1 | -0.8 | 1.1 | 1.9 | -0.1 | -1 | -1 | 2.9 | 1 | -0.4 | 2.5 | -1 | 0.1 | -1 | 1.6 | 0.9 | -1 | -0.6 | -1 | -1 | -1 | -1 | -1 | 0.6 | -1 | -1 | -1 | 0.5 | -0.3 | 1.1 | -1 | 1.8 | -1 | 0.9 | 1.3 | 0.9 | -1 | 0.2 | -0.4 | 0.6 | 1.1 | -1 | -0.3 | -1 | -1
SEQ: Système 2 | -1 | 1.3 | -0.7 | 0.9 | 1.9 | -1 | -1 | 0.7 | -0.4 | -0.5 | 1.4 | -1 | -0.9 | -1 | 0.3 | 0.9 | -0.9 | -1 | 0.5 | -1 | 0 | -1 | -1 | -0.8 | 3.2 | -1 | -1 | -0.9 | -1 | 0.3 | -1 | 2 | 1.2 | 3.1 | -1 | 1.6 | -0.9 | -0.5 | 0.5 | -1 | -1 | 1.3 | -1 | -1 | 1.4 | 1.5 | -1 | 0 | -1 | -0.3 | 1.1 | -0.7 | 0.9 | 0 | -1 | -1 | 2.9 | 2.4 | 1.1 | -1
SAIN: 2
REVELE: Le système 2 est le sain (espérance +0,20 R) ; le système 1 s''est dégradé (−0,10 R). Sur 60 trades, leurs moyennes observées sont +0,03 R et +0,03 R, leurs pires pertes cumulées 9,0 R et 9,1 R : indiscernables. Il en faudrait environ 640 (chapitre 5.1). Celui qui a tranché a tranché sur autre chose que les données — le plus souvent la forme de la courbe, que le module 1 de l''Intermédiaire apprenait déjà à ne pas lire.

EXO: critere | Étapes B et C — ton critère, puis ton relevé
CONSIGNE: Écris ton critère d''arrêt : un seuil, une fenêtre, une action. Il surveille le R moyen sur la fenêtre. Le calculateur affiche le taux de fausse alarme de ce que tu écris — la probabilité qu''un système sain, celui du document de l''étape A (+0,20 R, dispersion 1,2 R), déclenche ton critère au moins une fois sur 240 trades. Le champ « fenêtre » propose glissante ou disjointe, sans valeur par défaut. Une fois le critère écrit et daté, il est passé sur un relevé de 240 trades — celui d''un autre utilisateur, la plateforme ne conservant pas tes statistiques — sur fenêtre glissante, puis sur fenêtres disjointes.
FIXE: Système sain | +0,20 R | dispersion 1,2 R par trade
MU: 0.2
SIGMA: 1.2
HORIZON: 240
ACTIONS: Je repasse en simulation | Je réduis la taille de moitié | Je suspends 20 trades et je recalcule
SERIE: -0.3 | -0.7 | 1.1 | 1.9 | -1 | 3.1 | 0.7 | -1 | -1 | 1.5 | -1 | -1 | -0.9 | 1.8 | -1 | 0.6 | -1 | 1 | 0.5 | 0.7 | -0.9 | 2.3 | -1 | -1 | -0.5 | -1 | 1.2 | 0.9 | -0.4 | -0.4 | 1.8 | -1 | -0.3 | 0.3 | 0.3 | 0.2 | 0 | 1.2 | 1 | 1.5 | 0.8 | -1 | -1 | -1 | -0.4 | -0.1 | 0.7 | 0.4 | -1 | 1.4 | 0.8 | -0.4 | -1 | 0.1 | -1 | 0.2 | 1.1 | 2.7 | 0.8 | -0.8 | -0.3 | 1.8 | -1 | 1.1 | 1.3 | 0.6 | 0.6 | -1 | 2.6 | 1 | -0.2 | -0.8 | -0.7 | -1 | 0.8 | 3.2 | 1.9 | -1 | -1 | 2.4 | -1 | -1 | 0.7 | 0.3 | -0.6 | 0 | 0.8 | -1 | 0.7 | 2 | -1 | -0.5 | 2.6 | 2.6 | 2.5 | -1 | 0.4 | -0.4 | -1 | -1 | -1 | -1 | -0.8 | -1 | -1 | -0.8 | -1 | -1 | 0.2 | 0.1 | -1 | 1.8 | -0.8 | 2 | -0.9 | -1 | -1 | 1.4 | 1.1 | 0.1 | -1 | -0.2 | -0.1 | -1 | 1.1 | -1 | -1 | -0.8 | -1 | -1 | -1 | -1 | -1 | -1 | -1 | -1 | -1 | -1 | 0 | -1 | -1 | -1 | 0.7 | -1 | -1 | -1 | -1 | -0.6 | -1 | 0.5 | 2.3 | -0.4 | 0.1 | 1 | 0.2 | -1 | -0.6 | 0.5 | -0.6 | 1.1 | 1.8 | -1 | 2.3 | -1 | -1 | 1.3 | -0.6 | -1 | -0.3 | -1 | 0.3 | -0.3 | 0.8 | 2.8 | -1 | 2.2 | 1.5 | 1.8 | 3.1 | 2.2 | -1 | 3.3 | 0.2 | 1.1 | -0.3 | 0.9 | -1 | -0.7 | -0.9 | 0.3 | -0.6 | 1.8 | 0.1 | -0.7 | 0.2 | 1.7 | 0.6 | 0.5 | -1 | -0.9 | -1 | -1 | -0.9 | -1 | 1.3 | -1 | 3.7 | 0.8 | 0.7 | 0.2 | -0.3 | -0.7 | -0.9 | 3.7 | 0.5 | -1 | 0.3 | -0.6 | 0.9 | 3.3 | 0.2 | -0.1 | 0.8 | -1 | -0.2 | 1.7 | 0.6 | 0 | 2 | 1.6 | 1.7 | 0.9 | -0.5 | 0.4 | -0.4 | -1 | 0.6 | 0.3 | -0.4 | -1
POURQUOI: Le seuil spontanément écrit est presque toujours trop haut, et le calculateur affiche alors un taux de fausse alarme supérieur à 25 %. La correction ne dit pas quel seuil écrire : elle demande de le baisser jusqu''à ce que le taux soit acceptable pour toi, et de noter la valeur retenue. Ta tolérance est le paramètre libre, pas la statistique.
REVELE: Les deux fenêtres ont donné des réponses différentes sur le même relevé, ce qui est le cas pour la grande majorité des critères. C''est déstabilisant : une part de ta décision d''arrêt tient à la fréquence à laquelle tu regardes, et non à ce que fait ton système. Choisir la fenêtre disjointe n''est pas une astuce pour arrêter moins souvent : c''est refuser que la fréquence d''observation entre dans la décision.
QCM: Que montre la différence entre les deux réponses ?
- La fenêtre glissante est plus précise, puisqu''elle regarde plus souvent. | Elle regarde plus souvent, donc elle trouve plus souvent — y compris des séries défavorables qu''un système sain produit tout seul. Plus d''alarmes n''est pas plus de précision : ton taux de fausse alarme a monté avec elle.
- > Une part de ma décision d''arrêt tient à la fréquence à laquelle je regarde, et non à ce que fait mon système. | Exactement. C''est pourquoi la fenêtre disjointe n''est pas une astuce pour arrêter moins souvent : elle refuse que la fréquence d''observation entre dans la décision.
- Mon critère est mal écrit : je change le seuil jusqu''à ce que les deux se rejoignent. | Changer le seuil jusqu''à obtenir l''accord, c''est ajuster le critère au relevé — le surapprentissage du chapitre 2.4 de l''Intermédiaire. Les deux fenêtres divergent parce qu''elles ne posent pas la même question, pas parce que ton seuil est faux.

EXF: Ce que l''exercice démontre
Le seul exercice du parcours dont la bonne réponse est un refus de répondre : sur 60 trades, deux systèmes de santé opposée se ressemblent. Le critère d''arrêt s''écrit donc avant, avec un taux de fausse alarme connu, et sur des fenêtres qui ne dépendent pas de la fréquence à laquelle tu regardes.', 26);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 6, '6.1', 'Le courtier : ce que tu peux vérifier toi-même', 'HOOK:
Aucun nom ne figure dans ce chapitre, et ce n''est pas une précaution juridique. C''est que le bon critère n''a jamais été l''identité du prestataire : c''est ce que tu peux vérifier de lui sans le croire sur parole.

P: Sept vérifications, toutes réalisables avant d''ouvrir quoi que ce soit, toutes documentaires. Aucune ne demande d''avis, aucune ne demande de comparateur, et chacune se conclut par oui ou par non.

UL:
- **Agrément** : le régulateur et le numéro, vérifiés dans la base publique tenue par ce régulateur — pas sur le site du prestataire.
- **Ségrégation des fonds clients** : dans quel document contractuel elle est écrite, et sous quelle formulation exacte.
- **Protection contre le solde négatif** : contractuelle ou seulement réglementaire, et pour quel statut de client.
- **Avertissement standardisé** : le pourcentage de comptes perdants que le prestataire publie lui-même.
- **Politique d''exécution** : est-elle publiée, et que dit-elle des ordres stop en cas de saut de cotation.
- **Frais de report** : où sont-ils publiés, sous quelle forme, et avec quel préavis de modification.
- **Historique** : combien de temps le relevé reste consultable et exportable après la clôture d''une position.

P: Ce que tu ne peux pas vérifier avant d''avoir ouvert, c''est la qualité d''exécution. Elle ne figure dans aucun document, et les chiffres publiés sur le sujet viennent d''entreprises qui vendent cette exécution. C''est l''autre fonction du palier du module 2 : ses vingt-cinq trades mesurent aussi ton prestataire.

ERR: L''erreur classique
Choisir sur le spread affiché. C''est le seul chiffre mis en avant partout, et le chapitre 1.1 a montré qu''il ne représente qu''une part du coût. Un spread annoncé serré avec un écart d''exécution large coûte plus cher qu''un spread moyen bien exécuté — et cette comparaison-là, tu ne peux la faire qu''après avoir ouvert le compte, jamais avant.

KEY: À retenir
- Sept vérifications documentaires, toutes réalisables avant d''ouvrir, toutes en oui ou non.
- L''agrément se vérifie chez le régulateur, jamais sur le site du prestataire.
- La qualité d''exécution ne se vérifie pas à l''avance. Elle se mesure, et ça prend 25 trades.', 27);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 6, '6.2', 'Les protections réglementaires, et ce qu''elles ne couvrent pas', 'HOOK:
Il existe une règle européenne qui ferme automatiquement tes positions pour te protéger. Sur un capital de 1 000 €, elle se déclenche quand tu as perdu 91,7 % de ce capital.

P: L''ESMA a arrêté en 2018 quatre mesures applicables aux contrats à effet de levier proposés aux particuliers, reprises ensuite dans les droits nationaux. Elles ne se ressemblent pas et ne protègent pas de la même chose.

UL:
- **Levier plafonné** : 30:1 sur les paires de devises majeures, 20:1 sur les non-majeures, 5:1 sur les actions, **2:1 sur les cryptomonnaies**.
- **Clôture automatique** des positions lorsque les fonds du compte tombent à 50 % de la marge minimale requise.
- **Protection contre le solde négatif**, compte par compte : tu ne peux pas devoir plus que ce que tu as déposé.
- **Avertissement standardisé** : chaque prestataire publie le pourcentage de ses comptes clients particuliers qui perdent de l''argent.

P: La troisième n''est pas une précaution abstraite. Le 15 janvier 2015, l''abandon du plancher entre l''euro et le franc suisse a laissé des comptes clients en négatif : FXCM a annoncé 225 millions de dollars de soldes débiteurs, et Alpari UK a été placée en administration quatre jours plus tard.

CASE: La protection qui arrive après
Capital 1 000 €. EUR/USD, position de 5 000 unités — celle du chapitre 1.1.
Marge requise au levier maximal de 30:1 : 5 000 ÷ 30 = **166,67 €**.
Clôture automatique à 50 % de cette marge : **83,33 €**.
Ton compte est donc fermé d''office lorsqu''il ne reste plus que 83,33 €, c''est-à-dire après avoir perdu **916,67 €** — soit **91,7 % du capital**.
En R : **91,7 R**. Ta règle du 1 % se sera déclenchée quatre-vingt-onze fois avant que la protection réglementaire ne se manifeste une seule.

ERR: L''erreur classique
Lire ces mesures comme une gestion du risque. Elles bornent ce que tu peux **devoir**, pas ce que tu peux **perdre**, et elles ont été calibrées pour éviter une catastrophe de place, pas pour préserver ton capital. Les seules règles qui protègent ton capital sont les neuf que tu appliques toi-même, et elles se déclenchent toutes bien avant.

KEY: À retenir
- Quatre mesures : levier plafonné, clôture à 50 % de la marge, solde négatif, avertissement publié.
- Elles bornent ce que tu peux devoir. Elles ne bornent pas ce que tu peux perdre.
- Sur 1 000 €, la clôture automatique intervient à −91,7 %. Tes règles agissent à −10 %.', 28);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 6, '6.3', 'Tenue de registre : ce que ton journal ne suffit pas à produire', 'HOOK:
Ton journal sert à apprendre. Il ne sert pas à répondre à quelqu''un qui te demandera, dans trois ans, ce que tu as fait au mois de mars.

P: Un **registre** est le relevé exhaustif et daté de toutes tes opérations, tenu pour un tiers : une administration, un professionnel du chiffre, ou toi-même dans trois ans. Il ne remplace pas le journal, et le journal ne le remplace pas.

P: Trois différences les séparent. Le registre est **exhaustif** — il contient aussi les trades non conformes, que ton journal filtre. Il est **factuel** — ni scénario, ni conformité, ni commentaire. Et il est **exportable**, ce qui est sa raison d''être.

UL:
- Date et heure d''ouverture, date et heure de clôture.
- Actif et sens.
- Taille de la position.
- Prix d''ouverture obtenu.
- Prix de clôture obtenu.
- Frais : spread, commissions, frais de report.
- Résultat, dans la devise du compte.

CASE: Ce que trois ans représentent
Trois trades par semaine pendant trois ans : **468 trades**.
Sept champs par trade : **3 276 valeurs**, sans compter les mouvements du compte.
Reconstituer cela après coup, sans export, n''est pas difficile — c''est impossible.
Et ton prestataire n''est pas tenu de conserver indéfiniment un historique consultable. La durée figure parmi les sept vérifications du chapitre 6.1 : contrôle-la avant, pas le jour où tu en as besoin.
Un export mensuel coûte deux minutes. Sur trente-six mois, une heure douze. C''est le meilleur rapport de tout ce parcours.

ERR: L''erreur classique
N''en tenir qu''un seul, en pensant que l''autre en découlera. Le journal filtré sur les trades conformes est inutilisable comme registre : il omet exactement les opérations les plus pénibles à reconstituer. Le registre est inutilisable comme journal : il ne contient ni scénario ni conformité, c''est-à-dire aucun des deux champs qui produisent de l''apprentissage depuis le chapitre 6.1 du Débutant.

KEY: À retenir
- Le registre est exhaustif, factuel et exportable. Le journal est filtré, interprété et privé.
- Sept champs, exportés une fois par mois. Deux minutes.
- La durée de conservation de l''historique se vérifie avant d''ouvrir, pas après.', 29);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 6, '6.4', 'La fiscalité : les questions, jamais les réponses', 'HOOK:
Ce chapitre ne contient aucun taux, aucun seuil et aucun régime : une règle fiscale citée dans un document et lue deux ans plus tard est une information fausse. Ce qu''il contient, ce sont les sept questions qui rendent une consultation utile, et le document à emporter avec elles.

P: Trois raisons rendent toute réponse impossible ici. Les règles changent, parfois d''une année sur l''autre. Elles dépendent de ton pays de résidence fiscale. Et elles dépendent d''éléments personnels — statut, autres revenus, caractère occasionnel ou habituel de l''activité — qu''aucun cours ne connaît.

WARN: Ce qui suit est daté
Cette page est à jour de septembre 2026, et sa seule affirmation stable est celle-ci : **les règles fiscales applicables changent et dépendent de ton pays.** Toute liste de taux ou de seuils, ici ou ailleurs, doit être considérée comme périmée jusqu''à vérification auprès d''un professionnel ou de l''administration compétente.

P: Ce que ce chapitre peut te donner, en revanche, ce sont les questions. Elles se posent une fois, à un professionnel, avec ton registre du chapitre 6.3 sous le bras — et une consultation préparée coûte moins cher qu''une consultation improvisée.

UL:
- Quel régime s''applique à ces instruments, dans mon pays de résidence fiscale, cette année-ci ?
- L''imposition intervient-elle à la clôture de chaque position ou à la clôture de l''exercice ?
- Les pertes sont-elles imputables ? Sur quoi, et pendant combien d''années ?
- Quelles obligations déclaratives, sur quels formulaires, à quelles échéances ?
- Un compte ouvert hors de mon pays de résidence crée-t-il une obligation supplémentaire ?
- Quels justificatifs dois-je conserver, et pendant combien de temps ?
- À partir de quand mon activité cesse-t-elle d''être considérée comme occasionnelle ?

ERR: L''erreur classique
Chercher la réponse sur un forum. Les réponses y sont sincères, souvent exactes pour celui qui les écrit, et sans valeur pour toi : elles dépendent d''un pays, d''une année et d''une situation personnelle qui ne sont pas les tiens. Le coût d''une consultation est connu à l''avance ; celui d''une déclaration inexacte ne l''est pas.

KEY: À retenir
- Aucun taux, aucun seuil : ils changent et dépendent de ton pays. Cette page est datée.
- Sept questions, une consultation, ton registre sous le bras.
- Une consultation préparée coûte moins cher qu''une consultation improvisée.', 30);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 6, '6.5', 'Ce que tu décides maintenant', 'HOOK:
Ce document ne t''a jamais dit d''engager de l''argent, et il ne le fera pas dans les lignes qui restent. Tu arrives pourtant au bout de trois parcours et d''environ un an de pratique.

P: Le seul livrable de ce parcours est une décision datée. Elle tient en cinq lignes, elle se verse au document de système comme n''importe quelle autre décision, et elle nomme ce qui devrait changer pour être revue.

CASE: La décision, écrite
**1.** Espérance brute mesurée, et sur combien de trades conformes.
**2.** Coût d''exécution mesuré, et sur combien de trades.
**3.** Espérance nette, et son erreur-type.
**4.** Ce que dit mon critère : au-dessus, en dessous, ou dans l''incertitude.
**5.** Ma décision, et ce qui devrait changer pour que je la revoie.
Rempli : brute +0,18 R sur 140 trades · coût 0,14 R sur 25 trades · nette **+0,04 R**, erreur-type 0,10 R · **dans l''incertitude** · *je reste en simulation, je reverrai cette décision à 300 trades conformes.*

P: Sur 14 799 clients français suivis quatre ans par l''AMF, **89 % perdent de l''argent**. Ce chiffre ouvrait le parcours Débutant, il ferme celui-ci, et rien dans les trois documents ne t''en a extrait : ils t''ont appris à mesurer, pas à gagner.

P: Rester en simulation n''est pas le lot de consolation de ce parcours. Pour la plupart des lecteurs qui arrivent ici, c''est sa conclusion correcte — et elle n''a besoin d''aucune justification supplémentaire que la ligne 3 de la fiche ci-dessus.

ERR: L''erreur classique
Traiter la lecture de ce document comme une étape franchie. Rien n''a été franchi : tu as lu six modules, et tu disposes au mieux de six mesures de plus qu''avant. Il n''existe dans ces trois parcours aucun moment où quelqu''un te dit que tu es prêt, et l''absence de ce moment est la chose la plus délibérée de tout l''ouvrage.

KEY: À retenir
- Le livrable de ce parcours est une décision datée, pas un compte ouvert.
- Cinq lignes : brute, coût, nette et son incertitude, ce que dit le critère, la décision.
- « Je reste en simulation » est une réponse complète. C''est la plus fréquente, et elle est juste.', 31);
insert into public.formation_chapitres (parcours, langue, module, numero, titre, corps, ordre) values
  ('experimente', 'fr', 6, 'EX', 'Ta décision, datée', 'EXF: Compétence évaluée
Objectifs 34, 35 et 36 : énumérer les critères de choix vérifiables d''un prestataire ; constituer une tenue de registre et les questions à poser à un professionnel ; formuler une décision datée et argumentée sur des mesures.

EXO: fiches | Étape A — trois fiches, sept vérifications
CONSIGNE: Trois fiches de prestataires, entièrement fictives : sans nom, sans logo, sans lien. Pour chacune, coche les vérifications du chapitre 6.1 que les éléments fournis permettent de mener — oui ou non, comme le chapitre le demande. Une mention floue ne permet pas la vérification.
VERIF: Agrément : régulateur et numéro
VERIF: Ségrégation des fonds : document et formulation
VERIF: Solde négatif : contractuel ou réglementaire, et statut
VERIF: Avertissement standardisé : pourcentage publié
VERIF: Politique d''exécution : publiée, et ce qu''elle dit des stops
VERIF: Frais de report : où, sous quelle forme, avec quel préavis
VERIF: Historique : durée et export après clôture
FICHE: Fiche 1 | 1011010 | La fiche la plus attrayante — spread le plus serré, présentation la plus soignée — est celle où la politique d''exécution est absente, où la ségrégation reste une promesse sans document, et où la durée de l''historique n''est pas dite. La classer première, c''est refaire sur un écran d''exercice l''erreur du chapitre 6.1 : choisir sur le spread affiché.
- Spread moyen annoncé sur EUR/USD : 0,2 pip.
- Régulateur : autorité nationale du pays d''établissement, numéro d''agrément 4471.
- Fonds des clients « protégés », sans autre précision.
- Protection contre le solde négatif : contractuelle (article 12.3 du contrat), clients particuliers.
- Comptes de clients particuliers perdants : 74 %, chiffre publié par le prestataire.
- Frais de report : barème sur la page tarifaire, modifiable avec un préavis de 30 jours.
- Historique de compte consultable en ligne.
FICHE: Fiche 2 | 0100111 | Sobre et plus documentée que la première, elle reste incomplète : un agrément sans numéro ne se vérifie pas chez le régulateur, et l''avertissement standardisé est absent.
- Agréé par un régulateur européen.
- Conditions générales, article 7 : « les fonds des clients sont détenus sur des comptes distincts de ceux du prestataire ».
- Protection du solde négatif « au sens de la réglementation applicable ».
- Politique d''exécution publiée (version 4) : les ordres stop sont exécutés au premier prix disponible en cas de saut de cotation.
- Frais de report : grille publiée dans les conditions tarifaires, préavis de modification de 60 jours.
- Relevés consultables cinq ans après la clôture d''une position, export CSV disponible.
FICHE: Fiche 3 | 1001001 | L''agrément, l''avertissement et l''historique se vérifient. Une politique d''exécution « sur demande » n''est pas une politique publiée, et une grille de frais sans préavis ne permet pas la sixième vérification.
- Régulateur : autorité nationale du pays d''établissement, numéro d''agrément 2208.
- Comptes de clients particuliers perdants : 68 %, chiffre publié par le prestataire.
- Politique d''exécution disponible sur demande auprès du service client.
- Frais de report : voir la grille tarifaire.
- Historique : relevés consultables et exportables pendant 12 mois après la clôture.
BILAN: Aucune des trois fiches ne permet les sept vérifications, et c''est le résultat attendu. La fiche la plus attrayante est aussi celle où la politique d''exécution est absente : les lecteurs qui la classent première ont refait, sur un écran d''exercice, exactement l''erreur du chapitre 6.1.

EXO: registre | Étape B — l''export brut, en sept champs
CONSIGNE: Voici un export brut de relevé : colonnes dans le désordre, colonnes en trop, frais dans des colonnes séparées du résultat. Place chaque colonne dans le champ du registre du chapitre 6.3 auquel elle appartient — glisse-la, ou clique la colonne puis le champ. Les colonnes inutiles restent dehors. Puis écris les questions que ce registre te permet de poser à un professionnel.
CHAMPREG: Date et heure d''ouverture, date et heure de clôture | Open time, Close time
CHAMPREG: Actif et sens | Symbol, Type
CHAMPREG: Taille de la position | Volume
CHAMPREG: Prix d''ouverture obtenu | Open price
CHAMPREG: Prix de clôture obtenu | Close price
CHAMPREG: Frais : spread, commissions, frais de report | Spread, Commission, Swap
CHAMPREG: Résultat, dans la devise du compte | Profit
POURQUOI: Un registre qui laisse de côté les colonnes de frais paraît complet et ne l''est pas : c''est la seule qui manquera quand quelqu''un demandera un chiffre net.
REGQ: Les questions que ce registre te permet de poser à un professionnel
REVELE: Les questions ne sont pas notées : leur existence suffit. Un registre exhaustif, factuel et exportable permet de poser une question précise, avec un chiffre, au lieu d''en poser une vague.
COLONNE: Ticket | 100342 | 100338 | 100345
COLONNE: Close price | 1.0838 | 1.0911 | 1.0872
COLONNE: Commission | -0.70 | -0.70 | -0.70
COLONNE: Volume | 0.05 | 0.05 | 0.04
COLONNE: Open time | 2026.03.04 09:12 | 2026.03.03 14:40 | 2026.03.05 08:05
COLONNE: S/L | 1.0830 | 1.0925 | 1.0850
COLONNE: Profit | -10.00 | 13.50 | 9.80
COLONNE: Symbol | EURUSD | EURUSD | EURUSD
COLONNE: Swap | -0.12 | 0.00 | -0.08
COLONNE: Close time | 2026.03.04 13:55 | 2026.03.04 09:30 | 2026.03.05 16:20
COLONNE: T/P | 1.0890 | 1.0885 | 1.0905
COLONNE: Type | buy | sell | buy
COLONNE: Spread | 0.2 | 0.3 | 0.2
COLONNE: Open price | 1.0850 | 1.0891 | 1.0841
COLONNE: Comment |  | manual close |

EXO: decision | Étape C — ta décision, en cinq lignes
CONSIGNE: La plateforme ne conserve pas tes mesures des exercices 1, 2 et 5 : choisis l''un des trois jeux de mesures du chapitre 2.4. La décision que tu écris est donc un exercice ; elle est marquée comme telle et n''est pas versée à ton document de système. Les lignes 1 à 3 sont calculées ; remplis les lignes 4 et 5. La ligne 5 doit nommer un fait mesurable qui te la ferait revoir.
FIXE: Critère d''abandon | +0,10 R | écrit sur la nette, chapitre 1.4
MESURES: Relevé A | 0.12 | 0.17 | 25 | 1.2
MESURES: Relevé B | 0.20 | 0.08 | 25 | 1.2
MESURES: Relevé C | 0.20 | 0.08 | 400 | 1.2
DECISIONS: Au-dessus du critère | En dessous du critère | Dans l''incertitude
LIGNE: Espérance brute, et sur combien de trades
LIGNE: Coût d''exécution, et sur combien de trades
LIGNE: Espérance nette, et son erreur-type
LIGNE: Ce que dit mon critère
REDAC: Ma décision, et ce qui devrait changer pour que je la revoie | 160
REFUS: à l''aise | quand je me sens | je me sens | prêt* | pret* | confian* | plus tard | un jour | le moment venu | bientôt | quand ça ira | je le sens
POURQUOI: cette condition ne se constate pas de l''extérieur : elle sera constatée favorablement dès que tu en auras envie, c''est la raison du chapitre 3.3. Nomme un fait qu''un tiers peut vérifier : un nombre de trades, une valeur mesurée, une date.
REVELE: Il n''y a pas de bonne décision, et la correction ne juge pas celle que tu as prise. Elle vérifie une seule chose : que la ligne 5 nomme un fait mesurable qui la ferait revoir.

EXF: Ce que l''exercice démontre
Aucune fiche n''est la bonne, aucun relevé n''impose une décision : l''exercice vérifie que ta condition de révision se constate de l''extérieur. Aucun écran de ce parcours ne propose de lien ni de bouton menant à l''ouverture d''un compte réel ; c''est un élément de conception, pas une préférence.', 32);

commit;
