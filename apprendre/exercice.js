// ============ EXERCICES INTERACTIFS D'UN MODULE ============
// Un exercice est décrit dans la source du module, à côté du cours, et voyage
// par le même chemin : formation/contenu*/ → push_chapitres.py → Supabase, sous
// RLS. Rien n'est stocké dans un fichier servi par GitHub Pages : les énoncés
// et les réponses sont du contenu payant, ils ne doivent pas être
// téléchargeables par un non-abonné.
//
// Balisage, dans le corps d'un chapitre « EX » :
//
//   EXO: vraifaux | Titre de la partie
//   CONSIGNE: Ce qu'on demande au lecteur.
//   Q: L'affirmation. | vrai | Pourquoi, et pourquoi l'autre réponse tentait.
//
//   EXO: grille | Titre de la partie
//   CONSIGNE: Ce qu'on demande au lecteur.
//   FIXE: Donnée | valeur | mention      ← bandeau fixe, non modifiable
//   COL: Intitulé                        ← première colonne : l'intitulé de ligne
//   COL: Résultat | 1 | €                ← libellé | tolérance | suffixe
//   ROW: Premier cas | 50                ← intitulé | valeur attendue par colonne
//
// Les exemples sont volontairement vides : ce fichier est servi en clair par
// GitHub Pages, pas le contenu qu'il met en forme.
//
// Les nombres des sources sont canoniques — chiffres nus, point décimal, pas de
// séparateur de milliers — parce que « 1,000 » ne vaut pas la même chose en
// français et en anglais. L'affichage est reconstruit, la saisie est tolérante.

(function () {
    'use strict';

    // ══════════ lecture du balisage ══════════

    function champs(ligne) {
        return ligne.split('|').map(function (c) { return c.trim(); });
    }

    // Une valeur écrite par un humain : « 1 000 », « 1,5 », « 1.5 », « 300 € ».
    // Renvoie null si rien d'exploitable, ce que l'appelant distingue de 0.
    function nombre(t) {
        var net = String(t).replace(/[\s  ]/g, '').replace(',', '.')
            .replace(/[^0-9.\-]/g, '');
        if (!net || net === '-' || net === '.') return null;
        var v = parseFloat(net);
        return isNaN(v) ? null : v;
    }

    function lire(tete, lignes) {
        var t = champs(tete);
        var ex = {
            type: (t[0] || 'vraifaux').toLowerCase(),
            titre: t[1] || '',
            consigne: '',
            questions: [],
            fixe: null,
            colonnes: [],
            rangs: [],
            actifs: [],
            defaut: '',
            blocs: [],
            croises: [],
            legendes: [],
            positions: [],
            lots: [],
            indice: '',
            items: [],
            apres: [],
            bascule: null,
            etat: '',
            groupes: [],
            chrono: '',
            fixes: [],
            doc: null,
            exemple: null,
            redacs: [],
            calcul: '',
            decisions: [],
            grandeurs: [],
            releves: [],
            pourquoi: '',
            jtitre: '',
            journal: [],
            segments: [],
            conclusions: [],
            reponses: [],
            avertir: 0,
            libre: null,
            pip: null,
            prix: [],
            seqs: [],
            sain: 0,
            revele: '',
            mu: null,
            sigma: null,
            horizon: null,
            serie: [],
            actions: [],
            verifs: [],
            fiches: [],
            bilan: '',
            champreg: [],
            colonnes: [],
            regq: '',
            mesures: [],
            lignes5: [],
        };
        // Le dernier bloc qui accepte des puces « - » : une option de QCM, une
        // ligne du document de référence, ou une ligne du palier d'exemple.
        var conteneur = null;
        lignes.forEach(function (l) {
            // Une option de QCM : elle appartient au dernier item déclaré.
            // « > » désigne la bonne. Même convention de puce que UL et KEY.
            if (l.indexOf('- ') === 0) {
                if (conteneur && conteneur.lignes) { conteneur.lignes.push(l.slice(2)); return; }
                var dernier = conteneur;
                if (!dernier || dernier.type !== 'qcm') return;
                var o = champs(l.slice(2));
                var juste = o[0].indexOf('>') === 0;
                dernier.options.push({
                    texte: (juste ? o[0].slice(1) : o[0]).trim(),
                    juste: juste,
                    note: o.slice(1).join(' | '),
                });
                return;
            }
            var m = l.match(/^([A-Z]+):\s?(.*)$/);
            if (!m) return;
            var c = champs(m[2]);
            switch (m[1]) {
                case 'ACTIFS':
                    ex.actifs = c;
                    break;
                case 'DEFAUT':
                    ex.defaut = c[0];
                    break;
                case 'INDICE':
                    ex.indice = m[2];
                    break;
                case 'APRES':
                    // La categorie d'un couple dans le second etat de la
                    // matrice. Les positions, elles, ne changent pas.
                    ex.apres.push({ categorie: c[0], a: c[1], b: c[2] });
                    break;
                case 'BASCULE':
                    ex.bascule = { avant: c[0], apres: c[1] || c[0] };
                    break;
                case 'ETAT':
                    ex.etat = c[0];
                    break;
                case 'GROUPE':
                    // Le groupement attendu, jamais montre avant la fin : la
                    // plateforme ne propose pas les groupes, elle les verifie.
                    ex.groupes.push({ nom: c[0], actifs: c.slice(1) });
                    break;
                case 'CHRONO':
                    ex.chrono = m[2];
                    break;
                case 'BLOC':
                    // Toutes les paires internes à la liste sont de cette
                    // catégorie : c'est ainsi que le cours parle d'un groupe.
                    ex.blocs.push({ categorie: c[0], actifs: c.slice(1) });
                    break;
                case 'CROISE':
                    ex.croises.push({ categorie: c[0], actif: c[1], avec: c.slice(2) });
                    break;
                case 'LEGENDE':
                    ex.legendes.push({ categorie: c[0], seuil: c[1], effet: c[2] || '' });
                    break;
                case 'POS':
                    ex.positions.push({
                        actif: c[0],
                        sens: c[1],
                        risque: nombre(c[2]),
                        mention: c[3] || '',
                    });
                    break;
                case 'LOT':
                    ex.lots.push({
                        etiquette: c[0], composition: c[1],
                        valeur: nombre(c[2]), note: c.slice(3).join(' | '),
                    });
                    break;
                case 'CHAMP':
                    ex.items.push({
                        type: 'champ', label: c[0], vise: nombre(c[1]),
                        tol: nombre(c[2]), suffixe: c[3] || '',
                        note: c.slice(4).join(' | '),
                    });
                    break;
                case 'QCM':
                    ex.items.push({ type: 'qcm', question: m[2], options: [] });
                    conteneur = ex.items[ex.items.length - 1];
                    break;
                case 'DOC':
                    ex.doc = { titre: m[2], lignes: [] };
                    conteneur = ex.doc;
                    break;
                case 'EXEMPLE':
                    ex.exemple = { titre: m[2], lignes: [] };
                    conteneur = ex.exemple;
                    break;
                case 'REDAC':
                    ex.redacs.push({ label: c[0], max: nombre(c[1]) || 120,
                                     refus: [], pourquoi: '' });
                    break;
                case 'REFUS':
                    // S'applique au dernier champ déclaré. Un terme terminé par
                    // « * » se lit comme un début de mot : « gagn* » refuse
                    // gagne, gagner, gagnant — pas « engagement ».
                    if (ex.redacs.length) ex.redacs[ex.redacs.length - 1].refus = c;
                    break;
                case 'POURQUOI':
                    ex.pourquoi = m[2];
                    if (ex.redacs.length) ex.redacs[ex.redacs.length - 1].pourquoi = m[2];
                    break;
                case 'CALCUL':
                    ex.calcul = c[0];
                    break;
                case 'DECISIONS':
                    ex.decisions = c;
                    break;
                case 'GRANDEURS':
                    ex.grandeurs = c;
                    break;
                case 'RELEVE':
                    // Relevé | brute | coût | trades | dispersion | décision |
                    // grandeurs acceptées (« 3,4 ») | note. Les rangs partent de 1.
                    ex.releves.push({
                        label: c[0], brute: nombre(c[1]), cout: nombre(c[2]),
                        n: nombre(c[3]), dispersion: nombre(c[4]),
                        decision: nombre(c[5]),
                        grandeurs: (c[6] || '').split(',').map(nombre),
                        note: c.slice(7).join(' | '),
                    });
                    break;
                case 'JOURNAL':
                    ex.jtitre = m[2];
                    break;
                case 'TRADE':
                    // N° | date | actif | sens | session | R
                    ex.journal.push({ n: nombre(c[0]), date: c[1], actif: c[2], sens: c[3],
                                      session: c[4], r: nombre(c[5]) });
                    break;
                case 'SEGMENT':
                    // colonne | libellé | valeur du premier sous-échantillon | du second
                    ex.segments.push({ cle: c[0], label: c[1], g1: c[2], g2: c[3] });
                    break;
                case 'CONCLUSIONS':
                    ex.conclusions = c;
                    break;
                case 'REPONSE':
                    // critère (ou *) | conclusions acceptées (« 2,3 ») | note
                    ex.reponses.push({ cle: c[0], ok: c[1].split(',').map(nombre), note: c.slice(2).join(' | ') });
                    break;
                case 'AVERTIR':
                    ex.avertir = nombre(c[0]) || 0;
                    break;
                case 'LIBRE':
                    ex.libre = { label: c[0], max: nombre(c[1]) || 120 };
                    break;
                case 'PIP':
                    ex.pip = { taille: nombre(c[0]), stop: nombre(c[1]) };
                    break;
                case 'PRIX':
                    // n | sens | entrée demandée | obtenue | sortie demandée | obtenue
                    ex.prix.push({ n: nombre(c[0]), sens: c[1], ed: nombre(c[2]), eo: nombre(c[3]),
                                   sd: nombre(c[4]), so: nombre(c[5]) });
                    break;
                case 'SEQ':
                    ex.seqs.push({ label: c[0], v: c.slice(1).map(nombre) });
                    break;
                case 'SAIN':
                    ex.sain = nombre(c[0]);
                    break;
                case 'REVELE':
                    ex.revele = m[2];
                    break;
                case 'MU':
                    ex.mu = nombre(c[0]);
                    break;
                case 'SIGMA':
                    ex.sigma = nombre(c[0]);
                    break;
                case 'HORIZON':
                    ex.horizon = nombre(c[0]);
                    break;
                case 'SERIE':
                    ex.serie = c.map(nombre);
                    break;
                case 'ACTIONS':
                    ex.actions = c;
                    break;
                case 'VERIF':
                    ex.verifs.push(m[2]);
                    break;
                case 'FICHE':
                    // titre | masque des vérifications possibles (« 1011010 ») | note
                    var fiche = { titre: c[0], masque: c[1], note: c.slice(2).join(' | '), lignes: [] };
                    ex.fiches.push(fiche);
                    conteneur = fiche;
                    break;
                case 'BILAN':
                    ex.bilan = m[2];
                    break;
                case 'CHAMPREG':
                    // libellé du champ | colonnes attendues, séparées par des virgules
                    ex.champreg.push({ label: c[0], cols: (c[1] || '').split(',').map(function (x) { return x.trim(); }) });
                    break;
                case 'COLONNE':
                    ex.colonnes.push({ nom: c[0], vals: c.slice(1) });
                    break;
                case 'REGQ':
                    ex.regq = m[2];
                    break;
                case 'MESURES':
                    // jeu | brute | coût | trades | dispersion
                    ex.mesures.push({ label: c[0], brute: nombre(c[1]), cout: nombre(c[2]),
                                      n: nombre(c[3]), sigma: nombre(c[4]) });
                    break;
                case 'LIGNE':
                    ex.lignes5.push(m[2]);
                    break;
                case 'CONSIGNE':
                    ex.consigne = m[2];
                    break;
                case 'Q':
                    ex.questions.push({
                        texte: c[0],
                        vrai: (c[1] || '').toLowerCase() === 'vrai',
                        note: c.slice(2).join(' | '),
                    });
                    break;
                case 'FIXE':
                    ex.fixes.push({ label: c[0], valeur: c[1], mention: c[2] || '' });
                    ex.fixe = ex.fixes[0];
                    break;
                case 'COL':
                    ex.colonnes.push({
                        label: c[0],
                        tolerance: c.length > 1 ? nombre(c[1]) : null,
                        suffixe: c[2] || '',
                    });
                    break;
                case 'ROW':
                    ex.rangs.push({ label: c[0], valeurs: c.slice(1).map(nombre) });
                    break;
            }
        });
        return ex;
    }

    // ══════════ mémoire locale ══════════
    // Le suivi de progression n'a pas de table : ce qui est retenu l'est dans
    // le navigateur, et une mémoire indisponible (navigation privée, stockage
    // refusé) doit seulement faire perdre la reprise, jamais casser la page.

    function memoire(cle) {
        return {
            lire: function () {
                try { return JSON.parse(localStorage.getItem(cle) || 'null'); }
                catch (e) { return null; }
            },
            ecrire: function (v) {
                try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) {}
            },
            vider: function () {
                try { localStorage.removeItem(cle); } catch (e) {}
            },
        };
    }

    // ══════════ fabrique DOM ══════════

    function el(balise, classe, texte) {
        var n = document.createElement(balise);
        if (classe) n.className = classe;
        if (texte !== undefined && texte !== null) n.textContent = texte;
        return n;
    }

    function bouton(classe, texte, action) {
        var b = el('button', classe, texte);
        b.type = 'button';
        b.addEventListener('click', action);
        return b;
    }

    function entete(ex, ctx) {
        var h = el('div', 'exo-head');
        if (ex.titre) h.appendChild(el('h3', null, ex.titre));
        if (ex.consigne) {
            var p = el('p', 'exo-consigne');
            p.innerHTML = ctx.enligne(ex.consigne);
            h.appendChild(p);
        }
        return h;
    }

    // ══════════ ce que les écrans se partagent ══════════

    // Le nombre attendu suit la typographie de la langue de lecture —
    // « 1 000 € » ici, "€1,000" là — comme le fait le PDF. La saisie, elle,
    // accepte les deux écritures : c'est un exercice d'arithmétique, pas de
    // ponctuation.
    function unite(v, suffixe, lang) {
        var fr = lang === 'fr';
        var parts = String(v).split('.');
        var n = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, fr ? ' ' : ',');
        if (parts[1]) n += (fr ? ',' : '.') + parts[1];
        if (!suffixe) return n;
        if (fr) return n + ' ' + suffixe;
        if ('€$£'.indexOf(suffixe) !== -1) return suffixe + n;
        return suffixe === '%' ? n + suffixe : n + ' ' + suffixe;
    }

    function attendu(v, suffixe, ctx) {
        return ctx.tt('ex.expected', 'Attendu') +
            (ctx.lang === 'fr' ? ' : ' : ': ') + unite(v, suffixe, ctx.lang);
    }

    // Un essai se compte sur une réponse changée, pas sur un clic : revalider
    // deux fois la même erreur ne donne pas la solution.
    function essai(etat, id, valeur) {
        if (etat.vus[id] === valeur) return etat.essais[id] || 0;
        etat.vus[id] = valeur;
        etat.essais[id] = (etat.essais[id] || 0) + 1;
        return etat.essais[id];
    }

    // ══════════ vrai / faux ══════════
    // Séquentiel et sans retour en arrière : la source le demande, et c'est le
    // point de l'exercice — on répond avec ce qu'on sait, pas en comparant les
    // affirmations entre elles.

    function vraifaux(ex, dans, ctx) {
        var mem = memoire(ctx.cle);
        var etat = mem.lire() || { reponses: [] };
        // Une source modifiée depuis la dernière visite invalide la reprise.
        if (etat.reponses.length > ex.questions.length) etat = { reponses: [] };

        var racine = el('div', 'exo exo--vf');
        racine.appendChild(entete(ex, ctx));

        var jauge = el('div', 'exo-jauge');
        var segments = ex.questions.map(function () {
            var s = el('span');
            jauge.appendChild(s);
            return s;
        });
        racine.appendChild(jauge);

        var scene = el('div', 'exo-scene');
        racine.appendChild(scene);
        dans.appendChild(racine);

        function jaugeMaj() {
            segments.forEach(function (s, i) {
                var r = etat.reponses[i];
                s.className = r === undefined ? '' : (r ? 'est-juste' : 'est-rate');
            });
        }

        function carte(i) {
            scene.textContent = '';
            var c = el('div', 'exo-carte');

            var rang = el('p', 'exo-rang',
                ctx.tt('ex.statement', 'Affirmation') + ' ' + (i + 1) + ' / ' + ex.questions.length);
            c.appendChild(rang);

            var q = el('p', 'exo-enonce');
            q.innerHTML = ctx.enligne(ex.questions[i].texte);
            c.appendChild(q);

            var choix = el('div', 'exo-choix');
            [[true, ctx.tt('ex.true', 'Vrai')], [false, ctx.tt('ex.false', 'Faux')]]
                .forEach(function (paire) {
                    choix.appendChild(bouton('exo-btn', paire[1], function () {
                        repondre(i, paire[0]);
                    }));
                });
            c.appendChild(choix);
            scene.appendChild(c);
        }

        function repondre(i, dit) {
            var q = ex.questions[i];
            etat.reponses[i] = (dit === q.vrai);
            mem.ecrire(etat);
            jaugeMaj();

            var c = scene.querySelector('.exo-carte');
            c.querySelector('.exo-choix').remove();

            var v = el('div', 'exo-verdict ' + (etat.reponses[i] ? 'est-juste' : 'est-rate'));
            v.appendChild(el('span', 'exo-glyphe', etat.reponses[i] ? '✓' : '✕'));
            var titre = (etat.reponses[i]
                ? ctx.tt('ex.right', 'Juste')
                : ctx.tt('ex.wrong', 'Raté')) + ' — ' +
                (q.vrai ? ctx.tt('ex.isTrue', "l'affirmation est vraie")
                        : ctx.tt('ex.isFalse', "l'affirmation est fausse"));
            v.appendChild(el('b', null, titre));
            c.appendChild(v);

            if (q.note) {
                var n = el('p', 'exo-note');
                n.innerHTML = ctx.enligne(q.note);
                c.appendChild(n);
            }

            var suite = (i + 1 < ex.questions.length)
                ? bouton('exo-suite', ctx.tt('ex.next', 'Affirmation suivante →'),
                    function () { carte(i + 1); })
                : bouton('exo-suite', ctx.tt('ex.seeScore', 'Voir le résultat →'), bilan);
            c.appendChild(suite);
            suite.focus();
        }

        function bilan() {
            scene.textContent = '';
            var justes = etat.reponses.filter(Boolean).length;

            var b = el('div', 'exo-bilan');
            b.appendChild(el('p', 'exo-score', justes + ' / ' + ex.questions.length));
            b.appendChild(el('p', 'exo-score-mot', justes === ex.questions.length
                ? ctx.tt('ex.allRight', 'Aucune erreur.')
                : ctx.tt('ex.toReview', 'À revoir :')));

            var rates = ex.questions.filter(function (_, i) { return !etat.reponses[i]; });
            if (rates.length) {
                var ul = el('ul', 'exo-rates');
                rates.forEach(function (q) {
                    var li = el('li');
                    li.innerHTML = ctx.enligne(q.texte);
                    ul.appendChild(li);
                });
                b.appendChild(ul);
            }

            b.appendChild(bouton('exo-rejouer', ctx.tt('ex.restart', 'Refaire cette partie'),
                function () {
                    etat = { reponses: [] };
                    mem.vider();
                    jaugeMaj();
                    carte(0);
                }));
            scene.appendChild(b);
        }

        jaugeMaj();
        // Reprise : on rouvre là où la session précédente s'était arrêtée.
        if (etat.reponses.length >= ex.questions.length) bilan();
        else carte(etat.reponses.length);
    }

    // ══════════ grille chiffrée ══════════

    function grille(ex, dans, ctx) {
        var mem = memoire(ctx.cle);
        var etat = mem.lire() || {};
        etat.saisies = etat.saisies || {};
        etat.essais = etat.essais || {};
        etat.vus = etat.vus || {};
        var cols = ex.colonnes.slice(1); // la première colonne intitule les lignes

        var racine = el('div', 'exo exo--grille');
        racine.appendChild(entete(ex, ctx));

        if (ex.fixe) {
            var f = el('div', 'exo-fixe');
            f.appendChild(el('span', 'exo-fixe-label', ex.fixe.label));
            f.appendChild(el('b', null, ex.fixe.valeur));
            if (ex.fixe.mention) f.appendChild(el('span', 'exo-fixe-mention', ex.fixe.mention));
            racine.appendChild(f);
        }

        var wrap = el('div', 'exo-grille-wrap');
        var table = el('table', 'exo-grille');
        var thead = el('thead'), trh = el('tr');
        ex.colonnes.forEach(function (c) { trh.appendChild(el('th', null, c.label)); });
        thead.appendChild(trh);
        table.appendChild(thead);

        var tbody = el('tbody');
        var cellules = [];
        ex.rangs.forEach(function (r, i) {
            var tr = el('tr');
            tr.appendChild(el('th', 'exo-rang-label', r.label));
            cols.forEach(function (c, j) {
                var td = el('td');
                var champ = el('div', 'exo-champ');
                var input = document.createElement('input');
                input.type = 'text';
                input.inputMode = 'decimal';
                input.autocomplete = 'off';
                input.setAttribute('aria-label', r.label + ' — ' + c.label);
                var id = i + ':' + j;
                if (etat.saisies[id] !== undefined) input.value = etat.saisies[id];
                input.addEventListener('input', function () {
                    etat.saisies[id] = input.value;
                    mem.ecrire(etat);
                    td.className = '';
                    attendu.textContent = '';
                });
                champ.appendChild(input);
                if (c.suffixe) champ.appendChild(el('span', 'exo-suffixe', c.suffixe));
                td.appendChild(champ);
                var attendu = el('p', 'exo-attendu');
                td.appendChild(attendu);
                tr.appendChild(td);
                cellules.push({ id: id, td: td, input: input, attendu: attendu,
                                vise: r.valeurs[j], tol: c.tolerance, col: c });
            });
            tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        wrap.appendChild(table);
        racine.appendChild(wrap);

        var pied = el('div', 'exo-pied');
        var message = el('p', 'exo-message');
        pied.appendChild(bouton('exo-valider', ctx.tt('ex.check', 'Vérifier'),
            function () { verifier(false); }));
        pied.appendChild(message);
        racine.appendChild(pied);
        dans.appendChild(racine);

        function verifier(silencieux) {
            var restants = 0, vides = 0;
            cellules.forEach(function (c) {
                var v = nombre(c.input.value);
                if (v === null) { vides++; restants++; c.td.className = ''; return; }
                var tol = c.tol === null ? 0 : c.tol;
                if (Math.abs(v - c.vise) <= tol + 1e-9) {
                    c.td.className = 'est-juste';
                    c.input.readOnly = true;
                    c.attendu.textContent = '';
                    return;
                }
                restants++;
                c.td.className = 'est-rate';
                // Deux erreurs sur la même case : la valeur est donnée. Chercher
                // plus longtemps n'apprend plus rien, et l'exercice suivant
                // s'appuie sur ce résultat.
                if (essai(etat, c.id, c.input.value) >= 2) {
                    c.attendu.textContent = attendu(c.vise, c.col.suffixe, ctx);
                }
            });
            mem.ecrire(etat);

            if (silencieux) {
                if (!restants) racine.classList.add('est-fini');
                return;
            }
            if (!restants) {
                message.className = 'exo-message est-juste';
                message.textContent = ctx.tt('ex.gridDone', 'Grille complète, tout est juste.');
                racine.classList.add('est-fini');
            } else if (vides === cellules.length) {
                message.className = 'exo-message';
                message.textContent = ctx.tt('ex.gridEmpty', 'Remplis au moins une case.');
            } else {
                message.className = 'exo-message est-rate';
                message.textContent = restants + ' ' +
                    (restants > 1 ? ctx.tt('ex.gridLeftMany', 'cases encore fausses ou vides.')
                                  : ctx.tt('ex.gridLeftOne', 'case encore fausse ou vide.'));
            }
        }

        // Une reprise doit montrer ce que la session précédente avait acquis :
        // sans ça, des cases déjà justes réapparaissent comme non validées.
        verifier(true);
    }

    // ══════════ questions posées sur un écran ══════════
    // Un écran montre quelque chose — un portefeuille, une matrice — puis pose
    // ses questions. Elles partagent un seul bouton « Vérifier » : l'étape se
    // valide d'un bloc, parce que c'est une seule décision qu'on évalue.

    function questions(liste, dans, ctx, etat, mem) {
        var controles = [];

        liste.forEach(function (it, i) {
            var id = 'i' + i;
            var bloc = el('div', 'exo-item');

            if (it.type === 'qcm') {
                var q = el('p', 'exo-question');
                q.innerHTML = ctx.enligne(it.question);
                bloc.appendChild(q);
                var choix = el('div', 'exo-options');
                var boutons = it.options.map(function (o, j) {
                    var b = bouton('exo-option', '', function () {
                        if (b.disabled) return;
                        etat.reponses[id] = j;
                        mem.ecrire(etat);
                        boutons.forEach(function (autre, k) {
                            autre.classList.toggle('est-choisi', k === j);
                        });
                    });
                    b.innerHTML = ctx.enligne(o.texte);
                    if (etat.reponses[id] === j) b.classList.add('est-choisi');
                    choix.appendChild(b);
                    return b;
                });
                bloc.appendChild(choix);
                var motif = el('p', 'exo-note');
                bloc.appendChild(motif);
                dans.appendChild(bloc);
                controles.push({ id: id, it: it, boutons: boutons, motif: motif, bloc: bloc });
                return;
            }

            var l = el('label', 'exo-item-label', it.label);
            bloc.appendChild(l);
            var champ = el('div', 'exo-champ');
            var input = document.createElement('input');
            input.type = 'text';
            input.inputMode = 'decimal';
            input.autocomplete = 'off';
            input.setAttribute('aria-label', it.label);
            if (etat.reponses[id] !== undefined) input.value = etat.reponses[id];
            input.addEventListener('input', function () {
                etat.reponses[id] = input.value;
                mem.ecrire(etat);
                bloc.className = 'exo-item';
            });
            champ.appendChild(input);
            if (it.suffixe) champ.appendChild(el('span', 'exo-suffixe', it.suffixe));
            l.appendChild(champ);
            var note = el('p', 'exo-note');
            bloc.appendChild(note);
            dans.appendChild(bloc);
            controles.push({ id: id, it: it, input: input, motif: note, bloc: bloc });
        });

        return function verifier() {
            var restants = 0;
            controles.forEach(function (c) {
                var juste, choisi;
                if (c.it.type === 'qcm') {
                    choisi = etat.reponses[c.id];
                    if (choisi === undefined) { restants++; c.bloc.className = 'exo-item'; return; }
                    juste = c.it.options[choisi].juste;
                    c.boutons.forEach(function (b, j) {
                        b.classList.toggle('est-juste', juste && j === choisi);
                        b.classList.toggle('est-rate', !juste && j === choisi);
                    });
                    // Le motif du choix fait l'enseignement, pas le verdict : on
                    // dit pourquoi celui-là était tentant, pas qu'il est mauvais.
                    c.motif.innerHTML = ctx.enligne(c.it.options[choisi].note || '');
                } else {
                    var v = nombre(c.input.value);
                    if (v === null) { restants++; c.bloc.className = 'exo-item'; return; }
                    juste = Math.abs(v - c.it.vise) <= (c.it.tol || 0) + 1e-9;
                    c.motif.innerHTML = juste ? ctx.enligne(c.it.note || '') : '';
                    if (juste) c.input.readOnly = true;
                }

                if (juste) { c.bloc.className = 'exo-item est-juste'; return; }

                restants++;
                c.bloc.className = 'exo-item est-rate';
                // Deux réponses fausses différentes : on donne la solution.
                // Chercher plus longtemps n'apprend plus rien.
                if (essai(etat, c.id, String(etat.reponses[c.id])) < 2) return;
                if (c.it.type === 'champ') {
                    c.motif.textContent = attendu(c.it.vise, c.it.suffixe, ctx);
                    return;
                }
                c.boutons.forEach(function (b, j) {
                    if (c.it.options[j].juste) b.classList.add('est-juste');
                });
                c.motif.innerHTML = ctx.enligne(
                    c.it.options.filter(function (o) { return o.juste; })
                        .map(function (o) { return o.note; }).join(' '));
            });
            mem.ecrire(etat);
            return restants;
        };
    }

    // Prépare l'état d'un écran à questions, son bouton et sa ligne de message.
    // « monter », facultatif, construit ce que l'écran vérifie en plus de ses
    // questions — un groupement, par exemple — et reçoit le même état : une
    // étape se valide d'un seul bouton, parce que c'est une seule décision.
    function poser(ex, racine, ctx, monter) {
        if (!ex.items.length && !monter) return;
        var mem = memoire(ctx.cle);
        var etat = mem.lire() || {};
        etat.reponses = etat.reponses || {};
        etat.essais = etat.essais || {};
        etat.vus = etat.vus || {};

        var garde = monter ? monter(etat, mem) : null;
        var zone = el('div', 'exo-items');
        racine.appendChild(zone);
        var questionsVerifier = questions(ex.items, zone, ctx, etat, mem);

        function verifier(silencieux) {
            var restants = (garde ? garde.verifier(silencieux) : 0) + questionsVerifier();
            if (!restants && garde && garde.reussi) garde.reussi();
            return restants;
        }

        var p = el('div', 'exo-pied');
        var message = el('p', 'exo-message');
        p.appendChild(bouton('exo-valider', ctx.tt('ex.check', 'Vérifier'), function () {
            var restants = verifier(false);
            if (!restants) {
                message.className = 'exo-message est-juste';
                message.textContent = ctx.tt('ex.stepDone', 'Étape juste.');
                racine.classList.add('est-fini');
            } else {
                message.className = 'exo-message est-rate';
                message.textContent = restants + ' ' + (restants > 1
                    ? ctx.tt('ex.leftMany', 'réponses encore fausses ou vides.')
                    : ctx.tt('ex.leftOne', 'réponse encore fausse ou vide.'));
            }
        }));
        p.appendChild(message);
        racine.appendChild(p);

        // Une reprise doit montrer ce que la session précédente avait acquis.
        if (verifier(true) === 0) racine.classList.add('est-fini');
    }

    // ══════════ matrice de corrélation ══════════
    // Trois catégories, jamais un coefficient : le cours est explicite là-dessus,
    // et l'exercice évalue l'application de la règle, pas la lecture d'un
    // tableau de nombres. La couleur seule ne suffirait pas — chaque case porte
    // aussi un disque plein, à moitié, ou vide.

    var DISQUES = { forte: '●', moyenne: '◐', faible: '○' };

    function categorie(ex, a, b, apres) {
        var cat = ex.defaut || 'faible';
        ex.blocs.forEach(function (bl) {
            if (bl.actifs.indexOf(a) !== -1 && bl.actifs.indexOf(b) !== -1) cat = bl.categorie;
        });
        ex.croises.forEach(function (cr) {
            if ((cr.actif === a && cr.avec.indexOf(b) !== -1) ||
                (cr.actif === b && cr.avec.indexOf(a) !== -1)) cat = cr.categorie;
        });
        if (apres) {
            ex.apres.forEach(function (ap) {
                if ((ap.a === a && ap.b === b) || (ap.a === b && ap.b === a)) cat = ap.categorie;
            });
        }
        return cat;
    }

    function matrice(ex, dans, ctx) {
        // « forte », « moyenne », « faible » sont des mots-cles du balisage, pas
        // du texte : l'infobulle reprend le libelle de la legende, qui lui est
        // traduit avec le module.
        var libelle = {};
        ex.legendes.forEach(function (lg) { libelle[lg.categorie] = lg.seuil || lg.categorie; });

        var racine = el('div', 'exo exo--matrice');
        racine.appendChild(entete(ex, ctx));

        // Deux états quand la source en déclare un second : le même
        // portefeuille, une matrice qui a bougé. Les couples qui ont changé de
        // catégorie restent cerclés dans l'état « après », sinon il faudrait
        // comparer deux grilles de tête, ce que le module dit impossible.
        var double = ex.apres.length > 0;
        var apres = double && ex.etat === 'apres';
        var boutons = null;

        if (double && ex.bascule) {
            var bascule = el('div', 'exo-bascule');
            boutons = [[false, ex.bascule.avant], [true, ex.bascule.apres]].map(function (b) {
                var bt = bouton('exo-bascule-btn', b[1], function () {
                    apres = b[0];
                    dessiner();
                });
                bascule.appendChild(bt);
                return { bt: bt, apres: b[0] };
            });
            racine.appendChild(bascule);
        }

        var wrap = el('div', 'exo-grille-wrap');
        racine.appendChild(wrap);

        function dessiner() {
            if (boutons) {
                boutons.forEach(function (b) {
                    b.bt.classList.toggle('est-choisi', b.apres === apres);
                    b.bt.setAttribute('aria-pressed', b.apres === apres ? 'true' : 'false');
                });
            }
            wrap.textContent = '';
            var table = el('table', 'exo-matrice');
            var thead = el('thead'), trh = el('tr');
            trh.appendChild(el('th'));
            ex.actifs.forEach(function (a) { trh.appendChild(el('th', null, a)); });
            thead.appendChild(trh);
            table.appendChild(thead);

            var tbody = el('tbody');
            ex.actifs.forEach(function (a) {
                var tr = el('tr');
                tr.appendChild(el('th', 'exo-matrice-actif', a));
                ex.actifs.forEach(function (b) {
                    if (a === b) { tr.appendChild(el('td', 'est-soi', '—')); return; }
                    var cat = categorie(ex, a, b, apres);
                    var change = apres && cat !== categorie(ex, a, b, false);
                    var td = el('td', 'cat-' + cat + (change ? ' a-change' : ''),
                        DISQUES[cat] || '○');
                    td.setAttribute('title', a + ' – ' + b + (ctx.lang === 'fr' ? ' : ' : ': ') + (libelle[cat] || cat));
                    tr.appendChild(td);
                });
                tbody.appendChild(tr);
            });
            table.appendChild(tbody);
            wrap.appendChild(table);
            if (apres) wrap.appendChild(el('p', 'exo-matrice-repere',
                ctx.tt('ex.changed', 'Cerclé : le couple a changé de catégorie.')));
        }
        dessiner();

        if (ex.legendes.length) {
            var ul = el('ul', 'exo-legende');
            ex.legendes.forEach(function (lg) {
                var li = el('li', 'cat-' + lg.categorie);
                li.appendChild(el('span', 'exo-disque', DISQUES[lg.categorie] || '○'));
                li.appendChild(el('b', null, lg.seuil || lg.categorie));
                if (lg.effet) li.appendChild(el('span', 'exo-legende-effet', lg.effet));
                ul.appendChild(li);
            });
            racine.appendChild(ul);
        }

        poser(ex, racine, ctx);
        dans.appendChild(racine);
    }

    // ══════════ portefeuille ══════════
    // Le sens doit se voir autant que le montant : c'est sur lui que porte le
    // piège, et un lecteur qui n'a lu que la colonne des pourcentages doit
    // pouvoir constater après coup qu'il ne l'a pas regardé.

    function portefeuille(ex, dans, ctx) {
        var racine = el('div', 'exo exo--portefeuille');
        racine.appendChild(entete(ex, ctx));
        racine.appendChild(tableauPositions(ex, ctx));
        poser(ex, racine, ctx);
        dans.appendChild(racine);
    }

    function sensDe(pos) {
        return (pos.sens || '').toLowerCase().indexOf('s') === 0 ? 'short' : 'long';
    }

    function tableauPositions(ex, ctx) {
        var wrap = el('div', 'exo-grille-wrap');
        var table = el('table', 'exo-portefeuille');
        var thead = el('thead'), trh = el('tr');
        [ctx.tt('ex.asset', 'Actif'), ctx.tt('ex.side', 'Sens'),
         ctx.tt('ex.risk', 'Risque')].forEach(function (c) {
            trh.appendChild(el('th', null, c));
        });
        thead.appendChild(trh);
        table.appendChild(thead);

        var tbody = el('tbody');
        ex.positions.forEach(function (pos) {
            var tr = el('tr');
            if (pos.mention) tr.className = 'est-envisage';
            var actif = el('th', 'exo-actif', pos.actif);
            if (pos.mention) actif.appendChild(el('span', 'exo-mention', pos.mention));
            tr.appendChild(actif);
            var td = el('td', 'exo-sens est-' + sensDe(pos));
            td.appendChild(el('span', 'exo-fleche', sensDe(pos) === 'short' ? '↓' : '↑'));
            td.appendChild(document.createTextNode(pos.sens));
            tr.appendChild(td);
            tr.appendChild(el('td', 'exo-risque', unite(pos.risque, '%', ctx.lang)));
            tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        wrap.appendChild(table);
        return wrap;
    }

    // ══════════ groupes ══════════
    // L'utilisateur constitue lui-même ses groupes ; la plateforme ne les propose
    // jamais, et ne laisse pas deviner leur nombre : il y a toujours exactement
    // un emplacement vide de plus que de groupes formés. Chaque position se
    // glisse à la souris, ou se range par son menu — le clavier et le tactile
    // n'ont pas de glisser-déposer, ce n'est pas un repli.

    function duree(ms) {
        var s = Math.max(1, Math.round(ms / 1000));
        var m = Math.floor(s / 60);
        return m ? m + ' min ' + (s % 60 < 10 ? '0' : '') + (s % 60) + ' s' : s + ' s';
    }

    function groupes(ex, dans, ctx) {
        var racine = el('div', 'exo exo--groupes');
        racine.appendChild(entete(ex, ctx));
        racine.appendChild(tableauPositions(ex, ctx));

        poser(ex, racine, ctx, function (etat, mem) {
            etat.affect = etat.affect || {};

            var zone = el('div', 'exo-groupes');
            var aide = el('p', 'exo-note');
            var chrono = el('p', 'exo-chrono');
            racine.appendChild(zone);
            racine.appendChild(aide);
            racine.appendChild(chrono);
            var verrou = false;

            // Le chronomètre part au premier geste sur l'étape, pas au
            // chargement : lire le cours avant n'est pas du temps d'exercice.
            function geste() {
                if (!etat.debut && !etat.duree) etat.debut = Date.now();
            }

            // Numérotation compacte : un groupe vidé disparaît, les autres se
            // renumérotent dans l'ordre où ils sont apparus.
            function compacter() {
                var vus = [], table = {};
                ex.positions.forEach(function (p) {
                    var g = etat.affect[p.actif];
                    if (!g) return;
                    if (!(g in table)) { vus.push(g); table[g] = vus.length; }
                });
                ex.positions.forEach(function (p) {
                    if (etat.affect[p.actif]) etat.affect[p.actif] = table[etat.affect[p.actif]];
                });
                return vus.length;
            }

            function placer(actif, g) {
                if (verrou) return;
                geste();
                etat.affect[actif] = g;
                aide.textContent = '';
                dessiner();
                mem.ecrire(etat);
            }

            function puce(pos, n) {
                var ch = el('div', 'exo-puce est-' + sensDe(pos));
                ch.draggable = !verrou;
                ch.appendChild(el('span', 'exo-fleche', sensDe(pos) === 'short' ? '↓' : '↑'));
                ch.appendChild(el('b', null, pos.actif));
                ch.appendChild(el('span', 'exo-puce-risque', unite(pos.risque, '%', ctx.lang)));

                var menu = document.createElement('select');
                menu.className = 'exo-puce-menu';
                menu.disabled = verrou;
                menu.setAttribute('aria-label', ctx.tt('ex.moveTo', 'Ranger') + ' ' + pos.actif);
                var options = [[0, ctx.tt('ex.unsortedOne', 'Non rangée')]];
                for (var i = 1; i <= n; i++) options.push([i, ctx.tt('ex.group', 'Groupe') + ' ' + i]);
                options.push([n + 1, ctx.tt('ex.newGroup', 'Nouveau groupe')]);
                options.forEach(function (o) {
                    var op = document.createElement('option');
                    op.value = o[0];
                    op.textContent = o[1];
                    if ((etat.affect[pos.actif] || 0) === o[0]) op.selected = true;
                    menu.appendChild(op);
                });
                menu.addEventListener('change', function () {
                    placer(pos.actif, parseInt(menu.value, 10) || 0);
                });
                ch.appendChild(menu);

                ch.addEventListener('dragstart', function (e) {
                    e.dataTransfer.setData('text/plain', pos.actif);
                    ch.classList.add('est-pris');
                });
                ch.addEventListener('dragend', function () { ch.classList.remove('est-pris'); });
                return ch;
            }

            function bac(g, titre, n) {
                var b = el('div', 'exo-bac' + (g === 0 ? ' est-reserve' : '') + (g > n ? ' est-vide' : ''));
                b.appendChild(el('span', 'exo-bac-titre', titre));
                var corps = el('div', 'exo-bac-corps');
                ex.positions.forEach(function (p) {
                    if ((etat.affect[p.actif] || 0) === g) corps.appendChild(puce(p, n));
                });
                if (g > n) corps.appendChild(el('span', 'exo-bac-invite', ctx.tt('ex.dropHere', 'Glisse une position ici')));
                b.appendChild(corps);
                b.addEventListener('dragover', function (e) { if (!verrou) { e.preventDefault(); b.classList.add('est-survol'); } });
                b.addEventListener('dragleave', function () { b.classList.remove('est-survol'); });
                b.addEventListener('drop', function (e) {
                    e.preventDefault();
                    b.classList.remove('est-survol');
                    var actif = e.dataTransfer.getData('text/plain');
                    if (actif) placer(actif, g);
                });
                return b;
            }

            function dessiner() {
                var n = compacter();
                zone.textContent = '';
                var libres = ex.positions.filter(function (p) { return !etat.affect[p.actif]; });
                if (libres.length) zone.appendChild(bac(0, ctx.tt('ex.unsorted', 'Non rangées'), n));
                for (var g = 1; g <= n; g++) {
                    var titre = ctx.tt('ex.group', 'Groupe') + ' ' + g;
                    if (verrou) titre += ' — ' + nomDuGroupe(g);
                    zone.appendChild(bac(g, titre, n));
                }
                if (!verrou) zone.appendChild(bac(n + 1, ctx.tt('ex.newGroup', 'Nouveau groupe'), n));
            }

            // Le nom de scénario attendu qui correspond à un groupe formé.
            function nomDuGroupe(g) {
                var membre = ex.positions.filter(function (p) { return etat.affect[p.actif] === g; })[0];
                var attendu = membre && ex.groupes.filter(function (gr) {
                    return gr.actifs.indexOf(membre.actif) !== -1;
                })[0];
                return attendu ? attendu.nom : '';
            }

            // Deux groupements sont les mêmes si chaque couple de positions est
            // ensemble dans l'un exactement quand il l'est dans l'autre. Les
            // numéros ne comptent pas : « groupe 1 » n'a pas de sens.
            function conforme() {
                var attendu = {};
                ex.groupes.forEach(function (gr, i) {
                    gr.actifs.forEach(function (a) { attendu[a] = i + 1; });
                });
                var ps = ex.positions;
                for (var i = 0; i < ps.length; i++) {
                    for (var j = i + 1; j < ps.length; j++) {
                        var a = ps[i].actif, b = ps[j].actif;
                        if ((etat.affect[a] === etat.affect[b]) !== (attendu[a] === attendu[b])) return false;
                    }
                }
                return true;
            }

            dessiner();

            return {
                verifier: function (silencieux) {
                    var libres = ex.positions.filter(function (p) { return !etat.affect[p.actif]; });
                    if (libres.length) {
                        if (!silencieux) {
                            aide.textContent = ctx.tt('ex.groupsIncomplete',
                                'Range chaque position. Une position qui ne perd avec aucune autre forme un groupe à elle seule.');
                        }
                        return 1;
                    }
                    if (conforme()) {
                        aide.textContent = '';
                        if (!verrou) { verrou = true; dessiner(); }
                        return 0;
                    }
                    if (silencieux) return 1;
                    var cle = ex.positions.map(function (p) { return etat.affect[p.actif]; }).join(',');
                    var n = essai(etat, 'groupes', cle);
                    mem.ecrire(etat);
                    // Deux groupements faux différents : l'indice. Au troisième,
                    // les groupes attendus, nommés — mais pas rangés à sa place :
                    // c'est à lui de le faire.
                    if (n >= 3) {
                        aide.innerHTML = ctx.enligne(ctx.tt('ex.groupsExpected', 'Les groupes attendus :') + ' ' +
                            ex.groupes.map(function (gr) {
                                return '**' + gr.nom + '** (' + gr.actifs.join(', ') + ')';
                            }).join(' · '));
                    } else if (n >= 2 && ex.indice) {
                        aide.innerHTML = ctx.enligne(ex.indice);
                    } else {
                        aide.textContent = ctx.tt('ex.groupsWrong',
                            'Ces groupes ne réunissent pas des positions qui perdent ensemble.');
                    }
                    return 1;
                },
                reussi: function () {
                    if (!etat.duree && etat.debut) {
                        etat.duree = Date.now() - etat.debut;
                        mem.ecrire(etat);
                    }
                    if (etat.duree) {
                        chrono.innerHTML = ctx.enligne('**' + ctx.tt('ex.timeSpent', 'Temps passé sur cette étape') +
                            (ctx.lang === 'fr' ? ' : ' : ': ') + duree(etat.duree) + '.** ' + (ex.chrono || ''));
                    }
                },
            };
        });

        dans.appendChild(racine);
    }

    // ══════════ bandeaux fixes ══════════
    // Les données qu'on ne discute pas : capital, seuil, risque de référence.

    function bandeaux(ex, racine) {
        ex.fixes.forEach(function (f) {
            var b = el('div', 'exo-fixe');
            b.appendChild(el('span', 'exo-fixe-label', f.label));
            b.appendChild(el('b', null, f.valeur));
            if (f.mention) b.appendChild(el('span', 'exo-fixe-mention', f.mention));
            racine.appendChild(b);
        });
    }

    // ══════════ calculateurs ══════════
    // La machine fait l'arithmétique, le lecteur décide : le calculateur est
    // visible, mais vide. Pré-rempli, il donnerait la réponse avant la question.

    var CALCULS = {
        pirecas: {
            entrees: [
                ['risque', 'ex.calcRisk', 'Risque par trade', '€'],
                ['n', 'ex.calcTrades', 'Nombre de trades', ''],
                ['capital', 'ex.calcCapital', 'Capital', '€'],
            ],
            sortie: function (v, ctx) {
                if (v.risque === null || v.n === null) return '';
                var perte = Math.round(v.risque * v.n * 100) / 100;
                // Des euros s'écrivent au centime : « 112,50 € », pas « 112,5 € ».
                var t = ctx.tt('ex.calcWorst', 'Pire cas') + (ctx.lang === 'fr' ? ' : ' : ': ') +
                    unite(perte % 1 ? perte.toFixed(2) : perte, '€', ctx.lang);
                if (v.capital) {
                    var pct = Math.round(perte / v.capital * 10000) / 100;
                    t += ' — ' + unite(pct, '%', ctx.lang) + ' ' + ctx.tt('ex.calcOfCapital', 'du capital');
                }
                return t;
            },
        },
    };

    function calculateur(nom, racine, ctx) {
        var def = CALCULS[nom];
        if (!def) return;
        var boite = el('div', 'exo-calcul');
        boite.appendChild(el('span', 'exo-calcul-titre', ctx.tt('ex.calculator', 'Calculateur')));
        var ligne = el('div', 'exo-calcul-champs');
        var inputs = {};
        def.entrees.forEach(function (e) {
            var l = el('label', 'exo-calcul-champ');
            l.appendChild(el('span', null, ctx.tt(e[1], e[2])));
            var champ = el('div', 'exo-champ');
            var input = document.createElement('input');
            input.type = 'text';
            input.inputMode = 'decimal';
            input.autocomplete = 'off';
            input.addEventListener('input', maj);
            champ.appendChild(input);
            if (e[3]) champ.appendChild(el('span', 'exo-suffixe', e[3]));
            l.appendChild(champ);
            ligne.appendChild(l);
            inputs[e[0]] = input;
        });
        boite.appendChild(ligne);
        var sortie = el('p', 'exo-calcul-sortie');
        boite.appendChild(sortie);
        racine.appendChild(boite);

        function maj() {
            var v = {};
            Object.keys(inputs).forEach(function (k) { v[k] = nombre(inputs[k].value); });
            sortie.textContent = def.sortie(v, ctx);
        }
    }

    // ══════════ questions seules ══════════
    // Un écran sans tableau : bandeaux, calculateur éventuel, puis questions.

    function questionsSeules(ex, dans, ctx) {
        var racine = el('div', 'exo exo--questions');
        racine.appendChild(entete(ex, ctx));
        bandeaux(ex, racine);
        if (ex.calcul) calculateur(ex.calcul, racine, ctx);
        poser(ex, racine, ctx);
        dans.appendChild(racine);
    }

    // ══════════ rédaction ══════════
    // Des champs plafonnés : la limite n'est pas technique, elle interdit
    // matériellement la règle à exceptions. Le document de référence reste
    // affiché à côté, parce qu'on rédige un palier à partir d'un système écrit,
    // pas de mémoire. Un champ peut refuser des mots, et dit pourquoi.

    // Minuscules, sans accents ni apostrophe typographique : « Ça marche »,
    // « ca marche » et « ça  marche » doivent tomber sous le même refus.
    function normaliser(t) {
        return String(t).toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[’`]/g, "'").replace(/\s+/g, ' ');
    }

    function refuse(texte, termes) {
        var t = ' ' + normaliser(texte) + ' ';
        for (var i = 0; i < termes.length; i++) {
            var brut = termes[i].trim();
            if (!brut) continue;
            var debut = brut.slice(-1) === '*';
            var terme = normaliser(debut ? brut.slice(0, -1) : brut)
                .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            var re = new RegExp('(^|[^a-z0-9])' + terme + (debut ? '' : '(?=$|[^a-z0-9])'));
            if (re.test(t)) return brut.replace(/\*$/, '');
        }
        return null;
    }

    function cadre(bloc, classe, ctx) {
        var b = el('div', classe);
        b.appendChild(el('span', 'exo-doc-titre', bloc.titre));
        var ul = el('ul');
        bloc.lignes.forEach(function (l) {
            var li = el('li');
            li.innerHTML = ctx.enligne(l);
            ul.appendChild(li);
        });
        b.appendChild(ul);
        return b;
    }

    function dateDuJour(ctx) {
        try {
            return new Date().toLocaleDateString(ctx.lang === 'fr' ? 'fr-FR' : 'en-GB',
                { day: 'numeric', month: 'long', year: 'numeric' });
        } catch (e) { return new Date().toISOString().slice(0, 10); }
    }

    function redaction(ex, dans, ctx) {
        // Un texte rédigé appartient à la langue dans laquelle il a été écrit :
        // relu dans l'autre, il serait contrôlé par la mauvaise liste de mots
        // refusés, et « à l'aise » passerait sous la liste anglaise.
        var mem = memoire(ctx.cle + '_' + ctx.lang);
        var etat = mem.lire() || {};
        etat.textes = etat.textes || {};

        var racine = el('div', 'exo exo--redaction');
        racine.appendChild(entete(ex, ctx));

        var corps = el('div', 'exo-redac-corps');
        var form = el('div', 'exo-redac-form');
        corps.appendChild(form);
        if (ex.doc) {
            var cote = el('aside', 'exo-redac-cote');
            cote.appendChild(cadre(ex.doc, 'exo-doc', ctx));
            corps.appendChild(cote);
        }
        racine.appendChild(corps);

        var champsRedac = ex.redacs.map(function (r, i) {
            var bloc = el('div', 'exo-redac');
            var tete = el('div', 'exo-redac-tete');
            tete.appendChild(el('label', 'exo-redac-label', r.label));
            var compteur = el('span', 'exo-redac-compteur');
            tete.appendChild(compteur);
            bloc.appendChild(tete);
            var zone = document.createElement('textarea');
            zone.className = 'exo-redac-zone';
            zone.rows = 2;
            zone.maxLength = r.max;
            zone.setAttribute('aria-label', r.label);
            zone.value = etat.textes[i] || '';
            bloc.appendChild(zone);
            var alerte = el('p', 'exo-redac-alerte');
            alerte.setAttribute('role', 'status');
            bloc.appendChild(alerte);
            form.appendChild(bloc);

            function controler() {
                compteur.textContent = zone.value.length + ' / ' + r.max;
                var mot = r.refus.length ? refuse(zone.value, r.refus) : null;
                bloc.classList.toggle('est-refuse', !!mot);
                alerte.innerHTML = mot
                    ? ctx.enligne('**« ' + mot + ' »** — ' + (r.pourquoi || ''))
                    : '';
                return !mot;
            }
            zone.addEventListener('input', function () {
                etat.textes[i] = zone.value;
                mem.ecrire(etat);
                message.textContent = '';
                controler();
            });
            return { zone: zone, controler: controler, bloc: bloc };
        });

        var exemple = null, ouvrir = null;
        if (ex.exemple) {
            exemple = cadre(ex.exemple, 'exo-doc exo-doc--exemple', ctx);
            exemple.hidden = true;
            ouvrir = bouton('exo-rejouer', ctx.tt('ex.showExample', 'Voir un exemple') + ' ▾', function () {
                exemple.hidden = !exemple.hidden;
                ouvrir.textContent = exemple.hidden
                    ? ctx.tt('ex.showExample', 'Voir un exemple') + ' ▾'
                    : ctx.tt('ex.hideExample', "Masquer l'exemple") + ' ▴';
            });
        }

        var pied = el('div', 'exo-pied');
        var valider = bouton('exo-valider', ctx.tt('ex.write', 'Écrire le palier'), function () {
            var vides = champsRedac.filter(function (c) { return !c.zone.value.trim(); }).length;
            var refuses = champsRedac.filter(function (c) { return !c.controler(); }).length;
            if (vides || refuses) {
                message.className = 'exo-message est-rate';
                message.textContent = vides
                    ? ctx.tt('ex.redacEmpty', 'Les quatre lignes sont obligatoires.')
                    : ctx.tt('ex.redacRefused', 'Une ligne contient un mot refusé.');
                return;
            }
            // Écrites avant le premier ordre, et datées : c'est ce qui en fait
            // des règles plutôt que des commentaires sur ce qui s'est passé.
            etat.date = dateDuJour(ctx);
            mem.ecrire(etat);
            figer();
        });
        pied.appendChild(valider);
        if (ouvrir) pied.appendChild(ouvrir);
        var message = el('p', 'exo-message');
        pied.appendChild(message);
        racine.appendChild(pied);
        if (exemple) racine.appendChild(exemple);

        var reecrire = bouton('exo-rejouer', ctx.tt('ex.rewrite', 'Réécrire'), function () {
            delete etat.date;
            mem.ecrire(etat);
            champsRedac.forEach(function (c) { c.zone.readOnly = false; });
            racine.classList.remove('est-fini');
            reecrire.hidden = true;
            valider.hidden = false;
            message.textContent = '';
        });
        reecrire.hidden = true;
        pied.insertBefore(reecrire, message);

        function figer() {
            champsRedac.forEach(function (c) { c.zone.readOnly = true; });
            racine.classList.add('est-fini');
            valider.hidden = true;
            reecrire.hidden = false;
            message.className = 'exo-message est-juste';
            message.textContent = ctx.tt('ex.redacDone', 'Palier écrit, daté du') + ' ' + etat.date + '.';
        }

        champsRedac.forEach(function (c) { c.controler(); });
        if (etat.date) figer();
        dans.appendChild(racine);
    }

    // ══════════ relevés ══════════
    // Chaque relevé affiche ce que la plateforme sait calculer — l'erreur-type
    // à partir de la dispersion et du nombre de trades — et laisse au lecteur
    // ce qui fait la compétence : voir l'espérance nette, et décider.

    function releves(ex, dans, ctx) {
        var mem = memoire(ctx.cle);
        var etat = mem.lire() || {};
        etat.choix = etat.choix || {};
        etat.essais = etat.essais || {};
        etat.vus = etat.vus || {};

        var racine = el('div', 'exo exo--releves');
        racine.appendChild(entete(ex, ctx));
        var liste = el('div', 'exo-releves');
        racine.appendChild(liste);

        function signe(v) { return (v > 0 ? '+' : '') + unite(v, 'R', ctx.lang); }

        var cartes = ex.releves.map(function (r, i) {
            var carte = el('div', 'exo-releve');
            carte.appendChild(el('b', 'exo-releve-titre', r.label));
            var et = Math.round(r.dispersion / Math.sqrt(r.n) * 100) / 100;
            var dl = el('dl', 'exo-releve-chiffres');
            [[ctx.tt('ex.gross', 'Espérance brute'), signe(r.brute)],
             [ctx.tt('ex.cost', "Coût d'exécution"), unite(r.cout, 'R', ctx.lang)],
             [ctx.tt('ex.trades', 'Trades'), unite(r.n, '', ctx.lang)],
             [ctx.tt('ex.stdErr', 'Erreur-type'), unite(et, 'R', ctx.lang)]].forEach(function (p) {
                var d = el('div');
                d.appendChild(el('dt', null, p[0]));
                d.appendChild(el('dd', null, p[1]));
                dl.appendChild(d);
            });
            carte.appendChild(dl);

            function menu(titre, options, cle) {
                var l = el('label', 'exo-releve-choix');
                l.appendChild(el('span', null, titre));
                var sel = document.createElement('select');
                var vide = document.createElement('option');
                vide.value = '';
                vide.textContent = '—';
                sel.appendChild(vide);
                options.forEach(function (o, k) {
                    var op = document.createElement('option');
                    op.value = String(k + 1);
                    op.textContent = o;
                    sel.appendChild(op);
                });
                sel.value = etat.choix[i + cle] || '';
                sel.addEventListener('change', function () {
                    etat.choix[i + cle] = sel.value;
                    mem.ecrire(etat);
                    carte.classList.remove('est-juste', 'est-rate');
                });
                l.appendChild(sel);
                carte.appendChild(l);
                return sel;
            }
            var dec = menu(ctx.tt('ex.decision', 'Décision'), ex.decisions, 'd');
            var gr = menu(ctx.tt('ex.decides', 'La grandeur qui tranche'), ex.grandeurs, 'g');
            var note = el('p', 'exo-note');
            carte.appendChild(note);
            liste.appendChild(carte);
            return { r: r, i: i, carte: carte, dec: dec, gr: gr, note: note };
        });

        function verifier(silencieux) {
            var restants = 0;
            cartes.forEach(function (c) {
                var d = parseInt(c.dec.value, 10), g = parseInt(c.gr.value, 10);
                if (!d || !g) { restants++; return; }
                var juste = d === c.r.decision && c.r.grandeurs.indexOf(g) !== -1;
                if (juste) {
                    c.carte.classList.add('est-juste');
                    c.carte.classList.remove('est-rate');
                    c.note.innerHTML = ctx.enligne(c.r.note);
                    c.dec.disabled = c.gr.disabled = true;
                    return;
                }
                restants++;
                if (silencieux) return;
                c.carte.classList.add('est-rate');
                // Deux choix faux différents sur un relevé : on donne la
                // décision et sa raison. Chercher plus longtemps n'apprend rien.
                if (essai(etat, 'r' + c.i, d + ',' + g) >= 2) {
                    c.note.innerHTML = ctx.enligne('**' + ex.decisions[c.r.decision - 1] + '.** ' + c.r.note);
                } else {
                    c.note.textContent = '';
                }
            });
            mem.ecrire(etat);
            return restants;
        }

        var pied = el('div', 'exo-pied');
        var message = el('p', 'exo-message');
        pied.appendChild(bouton('exo-valider', ctx.tt('ex.check', 'Vérifier'), function () {
            var restants = verifier(false);
            if (!restants) {
                message.className = 'exo-message est-juste';
                message.textContent = ctx.tt('ex.stepDone', 'Étape juste.');
                racine.classList.add('est-fini');
            } else {
                message.className = 'exo-message est-rate';
                message.textContent = restants + ' ' + (restants > 1
                    ? ctx.tt('ex.leftMany', 'réponses encore fausses ou vides.')
                    : ctx.tt('ex.leftOne', 'réponse encore fausse ou vide.'));
            }
        }));
        pied.appendChild(message);
        racine.appendChild(pied);
        if (verifier(true) === 0) racine.classList.add('est-fini');
        dans.appendChild(racine);
    }

    // ══════════ classement ══════════
    // Glisser-déposer pour la souris, deux flèches pour le reste : le tactile et
    // le clavier ne sont pas un repli, ils sont l'autre moitié des lecteurs.

    function classement(ex, dans, ctx) {
        var mem = memoire(ctx.cle);
        var etat = mem.lire() || {};
        etat.essais = etat.essais || {};
        etat.vus = etat.vus || {};

        var racine = el('div', 'exo exo--classement');
        racine.appendChild(entete(ex, ctx));

        var ordre = (etat.ordre && etat.ordre.length === ex.lots.length)
            ? etat.ordre : ex.lots.map(function (_, i) { return i; });

        var liste = el('ol', 'exo-lots');
        racine.appendChild(liste);
        var message = el('p', 'exo-message');

        function dessiner() {
            liste.textContent = '';
            ordre.forEach(function (idx, rang) {
                var lot = ex.lots[idx];
                var li = el('li', 'exo-lot');
                li.draggable = true;

                var poignee = el('span', 'exo-poignee', '⠿');
                poignee.setAttribute('aria-hidden', 'true');
                li.appendChild(poignee);

                var corps = el('div', 'exo-lot-corps');
                corps.appendChild(el('b', null, lot.etiquette));
                corps.appendChild(el('p', 'exo-lot-compo', lot.composition));
                var note = el('p', 'exo-note');
                corps.appendChild(note);
                li.appendChild(corps);
                li.note = note;

                var fleches = el('div', 'exo-fleches');
                [[-1, '↑', ctx.tt('ex.up', 'Monter')],
                 [1, '↓', ctx.tt('ex.down', 'Descendre')]].forEach(function (f) {
                    var b = bouton('exo-fleche-btn', f[1], function () {
                        deplacer(rang, rang + f[0]);
                    });
                    b.setAttribute('aria-label', f[2] + ' — ' + lot.etiquette);
                    if ((f[0] === -1 && rang === 0) ||
                        (f[0] === 1 && rang === ordre.length - 1)) b.disabled = true;
                    fleches.appendChild(b);
                });
                li.appendChild(fleches);

                li.addEventListener('dragstart', function (e) {
                    e.dataTransfer.setData('text/plain', String(rang));
                    li.classList.add('est-pris');
                });
                li.addEventListener('dragend', function () { li.classList.remove('est-pris'); });
                li.addEventListener('dragover', function (e) { e.preventDefault(); });
                li.addEventListener('drop', function (e) {
                    e.preventDefault();
                    deplacer(parseInt(e.dataTransfer.getData('text/plain'), 10), rang);
                });
                liste.appendChild(li);
            });
        }

        function deplacer(de, vers) {
            if (isNaN(de) || vers < 0 || vers >= ordre.length || de === vers) return;
            ordre.splice(vers, 0, ordre.splice(de, 1)[0]);
            etat.ordre = ordre;
            mem.ecrire(etat);
            message.textContent = '';
            message.className = 'exo-message';
            racine.classList.remove('est-fini');
            dessiner();
        }

        // Le bon classement est celui des valeurs déclarées, décroissant : la
        // source donne l'exposition réelle de chaque lot, pas leur rang.
        function attenduOrdre() {
            return ex.lots.map(function (_, i) { return i; })
                .sort(function (a, b) { return ex.lots[b].valeur - ex.lots[a].valeur; });
        }

        function montrer() {
            var lis = liste.querySelectorAll('.exo-lot');
            ordre.forEach(function (idx, r) {
                lis[r].classList.add('est-juste');
                lis[r].note.innerHTML = ctx.enligne(
                    '**' + unite(ex.lots[idx].valeur, '%', ctx.lang) + '**' +
                    (ex.lots[idx].note ? ' — ' + ex.lots[idx].note : ''));
            });
            message.className = 'exo-message est-juste';
            message.textContent = ctx.tt('ex.rankDone', 'Classement juste.');
            racine.classList.add('est-fini');
        }

        dessiner();

        var p = el('div', 'exo-pied');
        p.appendChild(bouton('exo-valider', ctx.tt('ex.check', 'Vérifier'), function () {
            var vise = attenduOrdre();
            if (ordre.every(function (idx, r) { return idx === vise[r]; })) {
                etat.fini = true;
                mem.ecrire(etat);
                montrer();
                return;
            }
            var n = essai(etat, 'ordre', ordre.join(','));
            mem.ecrire(etat);
            message.className = 'exo-message est-rate';
            message.textContent = (n >= 2 && ex.indice)
                ? ex.indice
                : ctx.tt('ex.rankWrong', "Ce n'est pas l'ordre.");
        }));
        p.appendChild(message);
        racine.appendChild(p);

        if (etat.fini) montrer();
        dans.appendChild(racine);
    }

    // ══════════ lot 1 : journal, exécution, séquences, critère, fiches, registre, décision ══════════
    // Sept écrans que les briefs demandaient et que les types précédents ne
    // couvraient pas. Ils suivent la même règle que les autres : la machine fait
    // l'arithmétique, le lecteur décide, et rien d'une correction n'est calculé
    // ici qu'à partir des lignes de la source.

    function stats(v) {
        var n = v.length;
        if (!n) return { n: 0, m: 0, sd: 0, se: 0 };
        var m = v.reduce(function (a, b) { return a + b; }, 0) / n;
        var s = n > 1 ? Math.sqrt(v.reduce(function (a, x) { return a + (x - m) * (x - m); }, 0) / (n - 1)) : 0;
        return { n: n, m: m, sd: s, se: n > 1 ? s / Math.sqrt(n) : 0 };
    }

    // Écart entre deux moyennes, en erreurs-types de leur différence.
    function ecartET(a, b) {
        var den = Math.sqrt(a.se * a.se + b.se * b.se);
        return den ? Math.abs(a.m - b.m) / den : 0;
    }

    // Décimales fixes, séparateur de la langue, vrai signe moins.
    function dec(v, d, lang) {
        var s = Math.abs(v).toFixed(d);
        if (lang === 'fr') s = s.replace('.', ',');
        var nul = parseFloat(s.replace(',', '.')) === 0;
        return (v < 0 && !nul ? '−' : '') + s;
    }

    function sgn(v, d, lang) {
        var t = dec(v, d, lang);
        return (v > 0 && t.charAt(0) !== '−' && parseFloat(t.replace(',', '.')) !== 0) ? '+' + t : t;
    }

    // Un R lisible : « +3 », « −1 », « +0,5 » — sans décimale inutile.
    function rCourt(v, lang) {
        var t = sgn(v, 2, lang);
        return t.replace(/([.,]\d*?)0+$/, '$1').replace(/[.,]$/, '');
    }

    // Une saisie qui peut porter un vrai signe moins.
    function nb(t) {
        return nombre(String(t).replace(/−/g, '-'));
    }

    function dateIso() { return new Date().toISOString().slice(0, 10); }

    function dateLue(iso, ctx) {
        try {
            return new Date(iso + 'T12:00:00').toLocaleDateString(ctx.lang === 'fr' ? 'fr-FR' : 'en-GB',
                { day: 'numeric', month: 'long', year: 'numeric' });
        } catch (e) { return iso; }
    }

    function copier(texte, bouton_, ctx) {
        var avant = bouton_.textContent;
        function dit() {
            bouton_.textContent = ctx.tt('ex.copied', 'Copié');
            setTimeout(function () { bouton_.textContent = avant; }, 1600);
        }
        try {
            navigator.clipboard.writeText(texte).then(dit, function () {});
        } catch (e) {}
    }

    function selecteur(options, valeur, vide) {
        var sel = document.createElement('select');
        var v0 = document.createElement('option');
        v0.value = '';
        v0.textContent = vide || '—';
        sel.appendChild(v0);
        options.forEach(function (o, k) {
            var op = document.createElement('option');
            op.value = String(k + 1);
            op.textContent = o;
            sel.appendChild(op);
        });
        sel.value = valeur || '';
        return sel;
    }

    function zoneTexte(max, valeur, label) {
        var z = document.createElement('textarea');
        z.className = 'exo-redac-zone';
        z.rows = 2;
        z.maxLength = max;
        z.setAttribute('aria-label', label);
        z.value = valeur || '';
        return z;
    }

    // ───────── journal : un journal triable, une calculatrice, un critère à la fois ─────────

    function journal(ex, dans, ctx) {
        var mode = ex.etat || 'signe';
        var racine = el('div', 'exo exo--journal');
        racine.appendChild(entete(ex, ctx));

        function monter(etat, mem) {
            etat.j = etat.j || {};
            var J = etat.j;
            J.libre = J.libre || {};
            var lang = ctx.lang;
            var tri = { col: 'n', sens: 1 };
            var verrou = false;

            function segActif() {
                for (var i = 0; i < ex.segments.length; i++) if (ex.segments[i].cle === J.critere) return ex.segments[i];
                return null;
            }

            if (ex.jtitre) racine.appendChild(el('span', 'exo-doc-titre', ex.jtitre));

            // ── la table ──
            var zone = el('div', 'exo-jt-zone');
            var table = el('table', 'exo-jt');
            var COLS = [['n', ctx.tt('ex.colN', 'N°')], ['date', ctx.tt('ex.colDate', 'Date')],
                        ['actif', ctx.tt('ex.colAsset', 'Actif')], ['sens', ctx.tt('ex.colSide', 'Sens')],
                        ['session', ctx.tt('ex.colSession', 'Session')], ['r', 'R']];
            var thead = el('thead');
            var trh = el('tr');
            COLS.forEach(function (c) {
                var th = el('th');
                var b = bouton('exo-jt-tri', c[1], function () {
                    if (tri.col === c[0]) tri.sens = -tri.sens; else { tri.col = c[0]; tri.sens = 1; }
                    dessinerTable();
                });
                b.setAttribute('aria-label', ctx.tt('ex.sortBy', 'Trier par') + ' ' + c[1]);
                th.appendChild(b);
                trh.appendChild(th);
            });
            thead.appendChild(trh);
            table.appendChild(thead);
            var tbody = el('tbody');
            table.appendChild(tbody);
            zone.appendChild(table);
            racine.appendChild(zone);

            function dessinerTable() {
                var seg = segActif();
                var liste = ex.journal.slice().sort(function (a, b) {
                    var x = a[tri.col], y = b[tri.col];
                    if (tri.col === 'date') { x = a.n; y = b.n; }
                    if (typeof x === 'string') return x.localeCompare(y) * tri.sens || (a.n - b.n);
                    return (x - y) * tri.sens || (a.n - b.n);
                });
                tbody.innerHTML = '';
                liste.forEach(function (l) {
                    var tr = el('tr');
                    if (seg) tr.className = l[seg.cle] === seg.g1 ? 'g1' : 'g2';
                    [l.n, l.date, l.actif, l.sens, l.session, rCourt(l.r, lang)].forEach(function (t, k) {
                        var td = el('td', k === 5 ? 'num' + (l.r > 0 ? ' est-gain' : '') : '', String(t));
                        tr.appendChild(td);
                    });
                    tbody.appendChild(tr);
                });
            }

            // ── la calculatrice ──
            var calc = el('div', 'exo-calcul');
            calc.appendChild(el('span', 'exo-calcul-titre', ctx.tt('ex.calculator', 'Calculateur')));
            var sortie = el('div', 'exo-jc');
            calc.appendChild(sortie);

            function ligneStats(label, s, mince) {
                var tr = el('tr', mince ? 'est-mince' : '');
                tr.appendChild(el('th', null, label));
                [String(s.n), sgn(s.m, 2, lang) + ' R', dec(s.sd, 2, lang) + ' R', dec(s.se, 2, lang) + ' R'].forEach(function (t, k) {
                    tr.appendChild(el('td', k === 0 ? 'num gros' : 'num', t));
                });
                return tr;
            }

            function majCalc() {
                var seg = segActif();
                sortie.innerHTML = '';
                var t = el('table', 'exo-jc-table');
                var h = el('tr');
                ['', ctx.tt('ex.gTrades', 'Trades'), ctx.tt('ex.gMean', 'R moyen'),
                 ctx.tt('ex.gSd', 'Écart-type'), ctx.tt('ex.gSe', 'Erreur-type')].forEach(function (x) { h.appendChild(el('th', null, x)); });
                t.appendChild(h);
                var note = null;
                if (!seg || mode === 'signe') {
                    t.appendChild(ligneStats(ctx.tt('ex.all', 'Tous les trades'),
                        stats(ex.journal.map(function (l) { return l.r; })), false));
                } else {
                    var a = stats(ex.journal.filter(function (l) { return l[seg.cle] === seg.g1; }).map(function (l) { return l.r; }));
                    var b = stats(ex.journal.filter(function (l) { return l[seg.cle] !== seg.g1; }).map(function (l) { return l.r; }));
                    var seuil = ex.avertir || 0;
                    t.appendChild(ligneStats(seg.g1, a, a.n < seuil));
                    t.appendChild(ligneStats(seg.g2, b, b.n < seuil));
                    note = el('p', 'exo-jc-ecart');
                    note.appendChild(el('span', null, ctx.tt('ex.gGap', 'Écart entre les deux sous-échantillons') + (lang === 'fr' ? ' : ' : ': ')));
                    note.appendChild(el('b', null, dec(ecartET(a, b), 1, lang) + ' ' + ctx.tt('ex.seUnit', 'erreurs-types')));
                    if (a.n < seuil || b.n < seuil) {
                        note.appendChild(el('span', 'exo-jc-mince', ' — ' + ctx.tt('ex.smallN', "Effectif faible : l'erreur-type est grande.")));
                    }
                }
                sortie.appendChild(t);
                if (note) sortie.appendChild(note);
            }
            racine.appendChild(calc);

            // ── segmentation, conclusion, texte libre ──
            var refus = el('p', 'exo-note exo-jc-refus');
            refus.setAttribute('role', 'status');
            var motif = el('p', 'exo-note');
            var pills = [], choix = [], libre = null;

            if (mode !== 'signe') {
                var barre = el('div', 'exo-jseg');
                ex.segments.forEach(function (s) {
                    var b = bouton('exo-jseg-btn', s.label, function () {
                        if (verrou) return;
                        refus.textContent = '';
                        if (J.critere === s.cle) {
                            J.critere = null; J.concl = null;
                        } else if (J.critere) {
                            refus.textContent = ctx.tt('ex.oneAtATime', 'Un seul critère à la fois : désactive d’abord celui qui est actif.') + ' ' +
                                ctx.tt('ex.oneAtATimeWhy', 'Deux critères superposés laissent des sous-échantillons trop petits pour conclure.');
                            return;
                        } else {
                            J.critere = s.cle; J.concl = null;
                        }
                        motif.textContent = '';
                        mem.ecrire(etat);
                        maj();
                    });
                    b.setAttribute('aria-pressed', 'false');
                    barre.appendChild(b);
                    pills.push({ s: s, b: b });
                });
                racine.appendChild(barre);
                racine.appendChild(refus);

                var cc = el('div', 'exo-jconc');
                cc.appendChild(el('span', 'exo-calcul-titre', ctx.tt('ex.yourConclusion', 'Ta conclusion')));
                var opts = el('div', 'exo-options');
                ex.conclusions.forEach(function (t, k) {
                    var b = bouton('exo-option', t, function () {
                        if (verrou || !J.critere) return;
                        J.concl = k + 1;
                        mem.ecrire(etat);
                        motif.textContent = '';
                        maj();
                    });
                    opts.appendChild(b);
                    choix.push(b);
                });
                cc.appendChild(opts);
                racine.appendChild(cc);
                racine.appendChild(motif);

                if (mode === 'libre' && ex.libre) {
                    var bl = el('div', 'exo-redac');
                    var tete = el('div', 'exo-redac-tete');
                    tete.appendChild(el('label', 'exo-redac-label', ex.libre.label));
                    var compteur = el('span', 'exo-redac-compteur');
                    tete.appendChild(compteur);
                    bl.appendChild(tete);
                    libre = zoneTexte(ex.libre.max, J.libre[lang], ex.libre.label);
                    libre.addEventListener('input', function () {
                        J.libre[lang] = libre.value;
                        mem.ecrire(etat);
                        motif.textContent = '';
                        compteur.textContent = libre.value.length + ' / ' + ex.libre.max;
                    });
                    compteur.textContent = libre.value.length + ' / ' + ex.libre.max;
                    bl.appendChild(libre);
                    racine.appendChild(bl);
                }
            }

            function maj() {
                pills.forEach(function (p) {
                    var on = J.critere === p.s.cle;
                    p.b.classList.toggle('est-actif', on);
                    p.b.setAttribute('aria-pressed', on ? 'true' : 'false');
                });
                choix.forEach(function (b, k) {
                    b.classList.toggle('est-choisi', J.concl === k + 1);
                    b.disabled = verrou;
                    b.classList.toggle('est-inactif', !J.critere);
                });
                dessinerTable();
                majCalc();
            }

            function reponse() {
                for (var i = 0; i < ex.reponses.length; i++) if (ex.reponses[i].cle === J.critere) return ex.reponses[i];
                for (var k = 0; k < ex.reponses.length; k++) if (ex.reponses[k].cle === '*') return ex.reponses[k];
                return null;
            }

            function verifier(silencieux) {
                if (mode === 'signe') return 0;
                var rep = reponse();
                if (!J.critere || !J.concl || !rep) return 1;
                var juste = rep.ok.indexOf(J.concl) !== -1;
                var libreOk = mode !== 'libre' || !libre || libre.value.trim().length > 0;
                if (juste && libreOk) {
                    motif.innerHTML = ctx.enligne(rep.note);
                    verrou = true;
                    pills.forEach(function (p) { p.b.disabled = true; });
                    if (libre) libre.readOnly = true;
                    maj();
                    return 0;
                }
                if (juste) {
                    if (!silencieux) motif.textContent = ctx.tt('ex.writeConclusion', 'Écris ta conclusion en une phrase.');
                    return 1;
                }
                if (silencieux) return 1;
                // Deux conclusions fausses différentes : on donne la raison.
                if (essai(etat, 'j', J.critere + ':' + J.concl) >= 2) motif.innerHTML = ctx.enligne(rep.note);
                else motif.textContent = ctx.tt('ex.concWrong', 'Cette conclusion ne tient pas : relis l’écart et l’effectif.');
                return 1;
            }

            maj();
            return { verifier: verifier };
        }

        poser(ex, racine, ctx, monter);
        dans.appendChild(racine);
    }

    // ───────── relevé d'exécution : prix demandé, prix obtenu, coût en R ─────────

    function px(v, lang) {
        var s = v.toFixed(4);
        return lang === 'fr' ? s.replace('.', ',') : s;
    }

    function execution(ex, dans, ctx) {
        var racine = el('div', 'exo exo--execution');
        racine.appendChild(entete(ex, ctx));
        bandeaux(ex, racine);
        var pip = ex.pip || { taille: 0.0001, stop: 20 };
        var deg = ex.etat === 'degradee';
        var lang = ctx.lang;
        var zone = el('div', 'exo-jt-zone');
        var table = el('table', 'exo-jt exo-exec');
        var tete = deg
            ? ['#', ctx.tt('ex.colSide', 'Sens'), ctx.tt('ex.xEntryAsked', 'Entrée demandée'), ctx.tt('ex.xEntryGot', 'Entrée obtenue'),
               ctx.tt('ex.xExitAsked', 'Sortie demandée'), ctx.tt('ex.xExitGot', 'Sortie obtenue'), ctx.tt('ex.xCostR', 'Coût (R)')]
            : ['#', ctx.tt('ex.colSide', 'Sens'), ctx.tt('ex.xEntryAsked', 'Entrée demandée'),
               ctx.tt('ex.xExitAsked', 'Sortie demandée'), ctx.tt('ex.xSimR', 'R simulé')];
        var th = el('tr');
        tete.forEach(function (t) { th.appendChild(el('th', null, t)); });
        var hd = el('thead');
        hd.appendChild(th);
        table.appendChild(hd);
        var tb = el('tbody');
        ex.prix.forEach(function (p) {
            var s = p.sens === 'short' ? -1 : 1;
            var advE = Math.round(s * (p.eo - p.ed) / pip.taille);
            var advS = Math.round(s * (p.sd - p.so) / pip.taille);
            var rSim = Math.round(s * (p.sd - p.ed) / (pip.taille * pip.stop) * 100) / 100;
            var cout = (advE + advS) / pip.stop;
            var cases = deg
                ? [p.n, p.sens, px(p.ed, lang), px(p.eo, lang), px(p.sd, lang), px(p.so, lang), dec(cout, 2, lang)]
                : [p.n, p.sens, px(p.ed, lang), px(p.sd, lang), sgn(rSim, 2, lang)];
            var tr = el('tr');
            cases.forEach(function (t, k) {
                var dernier = k === cases.length - 1;
                tr.appendChild(el('td', (k >= 2 ? 'num' : '') + (dernier && !deg && rSim > 0 ? ' est-gain' : ''), String(t)));
            });
            tb.appendChild(tr);
        });
        table.appendChild(tb);
        zone.appendChild(table);
        racine.appendChild(zone);
        poser(ex, racine, ctx);
        dans.appendChild(racine);
    }

    // ───────── séquences : deux courbes sans étiquette ─────────

    function cumul(v) {
        var c = 0;
        return [0].concat(v.map(function (x) { c += x; return c; }));
    }

    function piresPertes(v) {
        var pic = 0, c = 0, dd = 0;
        v.forEach(function (x) { c += x; if (c > pic) pic = c; if (pic - c > dd) dd = pic - c; });
        return dd;
    }

    function courbe(points, lo, hi) {
        var NS = 'http://www.w3.org/2000/svg';
        var W = 300, H = 130, M = 8;
        var svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        svg.setAttribute('class', 'exo-seq-svg');
        svg.setAttribute('role', 'img');
        function X(i) { return M + (W - 2 * M) * i / (points.length - 1); }
        function Y(v) { return H - M - (H - 2 * M) * (v - lo) / ((hi - lo) || 1); }
        var zero = document.createElementNS(NS, 'line');
        zero.setAttribute('x1', M); zero.setAttribute('x2', W - M);
        zero.setAttribute('y1', Y(0)); zero.setAttribute('y2', Y(0));
        zero.setAttribute('class', 'exo-seq-zero');
        svg.appendChild(zero);
        var ligne = document.createElementNS(NS, 'polyline');
        ligne.setAttribute('points', points.map(function (v, i) { return X(i).toFixed(1) + ',' + Y(v).toFixed(1); }).join(' '));
        ligne.setAttribute('class', 'exo-seq-ligne');
        svg.appendChild(ligne);
        return svg;
    }

    function sequences(ex, dans, ctx) {
        var mem = memoire(ctx.cle);
        var etat = mem.lire() || {};
        etat.essais = etat.essais || {};
        etat.vus = etat.vus || {};
        var lang = ctx.lang;
        var racine = el('div', 'exo exo--sequences');
        racine.appendChild(entete(ex, ctx));

        var cum = ex.seqs.map(function (s) { return cumul(s.v); });
        var tous = [].concat.apply([], cum);
        var lo = Math.min.apply(null, tous), hi = Math.max.apply(null, tous);

        var grille = el('div', 'exo-seq-grid');
        ex.seqs.forEach(function (s, i) {
            var carte = el('div', 'exo-seq');
            carte.appendChild(el('b', 'exo-seq-titre', s.label));
            var svg = courbe(cum[i], lo, hi);
            svg.setAttribute('aria-label', s.label + ' — ' + ctx.tt('ex.seqCapital', 'Capital cumulé, en R'));
            carte.appendChild(svg);
            carte.appendChild(el('span', 'exo-doc-titre', ctx.tt('ex.seqCapital', 'Capital cumulé, en R')));
            var rel = el('p', 'exo-seq-releve');
            s.v.forEach(function (x) { rel.appendChild(el('span', x > 0 ? 'est-gain' : '', rCourt(x, lang))); });
            carte.appendChild(rel);
            grille.appendChild(carte);
        });
        racine.appendChild(grille);

        var choix = el('div', 'exo-choix exo-seq-choix');
        var boutons = [];
        ex.seqs.forEach(function (s, i) {
            boutons.push({ v: i + 1, b: bouton('exo-btn', s.label + ' ' + ctx.tt('ex.seqIsHealthy', 'est le sain'), function () { repondre(i + 1); }) });
        });
        boutons.push({ v: 0, b: bouton('exo-btn', ctx.tt('ex.seqCantKnow', 'Je ne peux pas savoir'), function () { repondre(0); }) });
        boutons.forEach(function (x) { choix.appendChild(x.b); });
        racine.appendChild(choix);

        var message = el('p', 'exo-message');
        racine.appendChild(message);
        var chiffres = el('div', 'exo-seq-chiffres');
        chiffres.hidden = true;
        racine.appendChild(chiffres);
        var note = el('p', 'exo-note');
        racine.appendChild(note);

        function tableauChiffres(revele) {
            chiffres.innerHTML = '';
            var t = el('table', 'exo-jc-table');
            var h = el('tr');
            ['', ctx.tt('ex.seqMean', 'Moyenne'), ctx.tt('ex.seqSd', 'Écart-type'), ctx.tt('ex.seqDd', 'Pire perte cumulée')]
                .concat(revele ? [''] : []).forEach(function (x) { h.appendChild(el('th', null, x)); });
            t.appendChild(h);
            ex.seqs.forEach(function (s, i) {
                var st = stats(s.v);
                var tr = el('tr');
                tr.appendChild(el('th', null, s.label));
                [sgn(st.m, 2, lang) + ' R', dec(st.sd, 2, lang) + ' R', dec(piresPertes(s.v), 1, lang) + ' R'].forEach(function (x) { tr.appendChild(el('td', 'num', x)); });
                if (revele) tr.appendChild(el('td', null, i + 1 === ex.sain ? ctx.tt('ex.seqHealthy', 'sain') : ctx.tt('ex.seqDegraded', 'dégradé')));
                t.appendChild(tr);
            });
            chiffres.appendChild(t);
            chiffres.hidden = false;
        }

        function figer(juste) {
            etat.fini = true;
            boutons.forEach(function (x) { x.b.disabled = true; });
            tableauChiffres(true);
            note.innerHTML = ctx.enligne(ex.revele);
            racine.classList.add('est-fini');
            if (juste) {
                message.className = 'exo-message est-juste';
                message.textContent = ctx.tt('ex.seqRight', 'Juste : sur ces 60 trades, rien ne permettait de choisir.');
            }
        }

        function repondre(v) {
            etat.choix = v;
            boutons.forEach(function (x) { x.b.classList.toggle('est-choisi', x.v === v); });
            if (v === 0) { mem.ecrire(etat); figer(true); return; }
            tableauChiffres(false);
            message.className = 'exo-message est-rate';
            message.textContent = ctx.tt('ex.seqWrong', 'Tu as tranché. Compare les moyennes, les écarts-types et les pires pertes ci-dessous : qu’est-ce qui permettait de choisir ?');
            if (essai(etat, 'seq', String(v)) >= 2) figer(false);
            mem.ecrire(etat);
        }

        if (etat.fini) { boutons.forEach(function (x) { x.b.classList.toggle('est-choisi', x.v === etat.choix); }); figer(etat.choix === 0); }
        dans.appendChild(racine);
    }

    // ───────── critère d'arrêt : écrit, daté, puis passé sur un relevé ─────────

    function phi(z) {
        var t = 1 / (1 + 0.2316419 * Math.abs(z));
        var d = 0.3989423 * Math.exp(-z * z / 2);
        var p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
        return z > 0 ? 1 - p : p;
    }

    function alea(graine) {
        var a = graine >>> 0;
        return function () {
            a = (a + 0x6D2B79F5) >>> 0;
            var t = a;
            t = Math.imul(t ^ (t >>> 15), t | 1);
            t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    // Fenêtres disjointes : exact. k fenêtres indépendantes, une probabilité chacune.
    function faDisjointe(mu, sigma, N, s, H) {
        var k = Math.floor(H / N);
        if (k < 1) return 0;
        var p = phi((s - mu) / (sigma / Math.sqrt(N)));
        return 1 - Math.pow(1 - p, k);
    }

    // Fenêtre glissante : simulée, avec une graine fixe pour que le même critère
    // donne toujours le même taux. Hypothèse gaussienne, dite à l'écran.
    var CACHE_FA = {};
    function faGlissante(mu, sigma, N, s, H) {
        var cle = [mu, sigma, N, s, H].join('|');
        if (CACHE_FA[cle] !== undefined) return CACHE_FA[cle];
        var rnd = alea(4242 + N);
        var chemins = 2000, alarmes_ = 0;
        function gauss() {
            var u = rnd() || 1e-9, v = rnd();
            return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
        }
        for (var c = 0; c < chemins; c++) {
            var buf = new Array(H), somme = 0, declenche = false;
            for (var t = 0; t < H; t++) {
                buf[t] = mu + sigma * gauss();
                somme += buf[t];
                if (t >= N) somme -= buf[t - N];
                if (t >= N - 1 && somme / N < s - 1e-12) { declenche = true; break; }
            }
            if (declenche) alarmes_++;
        }
        CACHE_FA[cle] = alarmes_ / chemins;
        return CACHE_FA[cle];
    }

    // Les trades où le critère se déclenche, sur un relevé : moyenne de la
    // fenêtre strictement sous le seuil. Glissante : à chaque trade. Disjointe :
    // une fois toutes les N.
    function alarmesSerie(v, s, N, mode) {
        var sortie = [];
        var pas = mode === 'glissante' ? 1 : N;
        for (var t = N; t <= v.length; t += pas) {
            var somme = 0;
            for (var i = t - N; i < t; i++) somme += v[i];
            if (somme / N < s - 1e-12) sortie.push(t);
        }
        return sortie;
    }

    function critere(ex, dans, ctx) {
        var racine = el('div', 'exo exo--critere');
        racine.appendChild(entete(ex, ctx));
        bandeaux(ex, racine);
        var lang = ctx.lang;

        function monter(etat, mem) {
            etat.c = etat.c || {};
            var C = etat.c;
            var mu = ex.mu || 0, sigma = ex.sigma || 1, H = ex.horizon || 240;

            function champ(label, suffixe, cle, entier) {
                var bloc = el('label', 'exo-calcul-champ');
                bloc.appendChild(el('span', null, label));
                var boite = el('div', 'exo-champ');
                var input = document.createElement('input');
                input.type = 'text';
                input.inputMode = entier ? 'numeric' : 'decimal';
                input.autocomplete = 'off';
                input.value = C[cle] || '';
                input.addEventListener('input', function () { C[cle] = input.value; mem.ecrire(etat); majFA(); message.textContent = ''; });
                boite.appendChild(input);
                if (suffixe) boite.appendChild(el('span', 'exo-suffixe', suffixe));
                bloc.appendChild(boite);
                return { bloc: bloc, input: input };
            }

            var form = el('div', 'exo-calcul exo-crit-form');
            form.appendChild(el('span', 'exo-calcul-titre', ctx.tt('ex.cTitle', 'Ton critère d’arrêt')));
            var rang1 = el('div', 'exo-calcul-champs');
            var fSeuil = champ(ctx.tt('ex.cSeuil', 'Seuil : le R moyen de la fenêtre passe sous'), 'R', 'seuil', false);
            var fFen = champ(ctx.tt('ex.cFen', 'Fenêtre'), ctx.tt('ex.cTrades', 'trades'), 'fen', true);
            rang1.appendChild(fSeuil.bloc);
            rang1.appendChild(fFen.bloc);
            var bMode = el('label', 'exo-calcul-champ');
            bMode.appendChild(el('span', null, ctx.tt('ex.cMode', 'Type de fenêtre')));
            var selMode = selecteur([ctx.tt('ex.cModeSliding', 'glissante'), ctx.tt('ex.cModeDisjoint', 'disjointe')], C.mode);
            selMode.addEventListener('change', function () { C.mode = selMode.value; mem.ecrire(etat); majFA(); message.textContent = ''; });
            bMode.appendChild(selMode);
            rang1.appendChild(bMode);
            form.appendChild(rang1);
            var rang2 = el('div', 'exo-calcul-champs');
            var bAct = el('label', 'exo-calcul-champ');
            bAct.appendChild(el('span', null, ctx.tt('ex.cAction', 'Action')));
            var selAct = selecteur(ex.actions, C.action);
            selAct.addEventListener('change', function () { C.action = selAct.value; mem.ecrire(etat); message.textContent = ''; });
            bAct.appendChild(selAct);
            rang2.appendChild(bAct);
            var fTol = champ(ctx.tt('ex.cTol', 'Taux de fausse alarme que j’accepte'), '%', 'tol', false);
            rang2.appendChild(fTol.bloc);
            form.appendChild(rang2);
            var sortieFA = el('p', 'exo-calcul-sortie');
            sortieFA.setAttribute('role', 'status');
            form.appendChild(sortieFA);
            form.appendChild(el('p', 'exo-note', ctx.tt('ex.cGauss', 'Calcul sur 240 trades, en supposant des résultats gaussiens autour de l’espérance du système sain. La fenêtre glissante est simulée avec une graine fixe.')));
            racine.appendChild(form);

            // Un taux non nul n'est jamais écrit « 0 % » : arrondi à l'entier, il
            // ferait croire qu'une fausse alarme est impossible.
            function pct(fa) {
                var v = fa * 100;
                if (v > 0 && v < 0.5) return '< 1';
                if (v > 99.5 && v < 100) return '> 99';
                return String(Math.round(v));
            }

            function faCourante() {
                var s = nb(C.seuil || ''), N = parseInt(C.fen, 10), mode = C.mode === '1' ? 'glissante' : C.mode === '2' ? 'disjointe' : null;
                if (s === null || !(N >= 5 && N <= 120) || !mode) return null;
                return mode === 'glissante' ? faGlissante(mu, sigma, N, s, H) : faDisjointe(mu, sigma, N, s, H);
            }

            function majFA() {
                var fa = faCourante();
                if (fa === null) {
                    sortieFA.textContent = (C.mode ? '' : ctx.tt('ex.cNeedMode', 'Choisis le type de fenêtre pour voir le taux de fausse alarme.'));
                    return;
                }
                sortieFA.textContent = ctx.tt('ex.cFA', 'Taux de fausse alarme') + (lang === 'fr' ? ' : ' : ': ') +
                    pct(fa) + ' % ' + ctx.tt('ex.cOn', 'sur') + ' ' + H + ' ' + ctx.tt('ex.cTrades', 'trades');
            }

            // ── écrire et dater ──
            var pied = el('div', 'exo-pied');
            var message = el('p', 'exo-message');
            var ecrire = bouton('exo-valider', ctx.tt('ex.cWrite', 'Écrire le critère'), function () {
                var fa = faCourante();
                var tol = nb(C.tol || '');
                if (fa === null || !C.action || tol === null) {
                    message.className = 'exo-message est-rate';
                    message.textContent = ctx.tt('ex.cEmpty', 'Seuil, fenêtre de 5 à 120 trades, type de fenêtre, action et tolérance sont obligatoires.');
                    return;
                }
                if (fa * 100 > tol + 1e-9) {
                    message.className = 'exo-message est-rate';
                    message.textContent = ctx.tt('ex.cTooHigh', 'Ton critère donnerait une fausse alarme dans') + ' ' + pct(fa) + ' % ' +
                        ctx.tt('ex.cTooHigh2', 'des cas, au-dessus des') + ' ' + dec(tol, 0, lang) + ' % ' +
                        ctx.tt('ex.cTooHigh3', 'que tu acceptes. Baisse le seuil, allonge la fenêtre, ou dis honnêtement la tolérance que tu acceptes.');
                    return;
                }
                C.date = dateIso();
                mem.ecrire(etat);
                figer();
            });
            pied.appendChild(ecrire);
            var reecrire = bouton('exo-rejouer', ctx.tt('ex.rewrite', 'Réécrire'), function () {
                delete C.date;
                C.fini = false;
                mem.ecrire(etat);
                racine.classList.remove('est-verrouille');
                ecrire.hidden = false; reecrire.hidden = true;
                [fSeuil, fFen, fTol].forEach(function (f) { f.input.readOnly = false; });
                selMode.disabled = selAct.disabled = false;
                suite.hidden = true;
                message.textContent = '';
            });
            reecrire.hidden = true;
            pied.appendChild(reecrire);
            pied.appendChild(message);
            racine.appendChild(pied);

            var texteCritere = el('p', 'exo-doc exo-crit-texte');
            texteCritere.hidden = true;
            var copie = bouton('exo-rejouer', ctx.tt('ex.cCopy', 'Copier le critère'), function () { copier(exportCritere(), copie, ctx); });
            copie.hidden = true;
            racine.appendChild(texteCritere);
            racine.appendChild(copie);

            function exportCritere() {
                var N = parseInt(C.fen, 10), s = nb(C.seuil), fa = faCourante();
                return ctx.tt('ex.cExport', 'Critère d’arrêt') + ' — ' + dateLue(C.date, ctx) + '\n' +
                    ctx.tt('ex.cIf', 'Si le R moyen sur') + ' ' + N + ' ' + ctx.tt('ex.cTrades', 'trades') + ' (' +
                    (C.mode === '1' ? ctx.tt('ex.cModeSliding', 'glissante') : ctx.tt('ex.cModeDisjoint', 'disjointe')) + ') ' +
                    ctx.tt('ex.cBelow', 'passe sous') + ' ' + sgn(s, 2, lang) + ' R : ' + ex.actions[parseInt(C.action, 10) - 1] + '.\n' +
                    ctx.tt('ex.cFA', 'Taux de fausse alarme') + ' ' + pct(fa || 0) + ' % / ' + ctx.tt('ex.cAccepted', 'accepté') + ' ' + dec(nb(C.tol), 0, lang) + ' %.';
            }

            // ── étape C : le relevé de 240 trades ──
            var suite = el('div', 'exo-crit-suite');
            suite.hidden = true;
            racine.appendChild(suite);
            var cartes = el('div', 'exo-releves');
            suite.appendChild(cartes);
            var qBloc = el('label', 'exo-releve-choix');
            qBloc.appendChild(el('span', null, ctx.tt('ex.cSameQ', 'Les deux fenêtres donnent-elles la même première alarme ?')));
            var selSame = selecteur([ctx.tt('ex.cYes', 'Oui, la même'), ctx.tt('ex.cNo', 'Non, pas la même')], C.same);
            qBloc.appendChild(selSame);
            suite.appendChild(qBloc);
            var noteSuite = el('p', 'exo-note');
            suite.appendChild(noteSuite);
            selSame.addEventListener('change', function () { C.same = selSame.value; mem.ecrire(etat); noteSuite.textContent = ''; });
            var resultats = null;

            function figer() {
                racine.classList.add('est-verrouille');
                [fSeuil, fFen, fTol].forEach(function (f) { f.input.readOnly = true; });
                selMode.disabled = selAct.disabled = true;
                ecrire.hidden = true; reecrire.hidden = false;
                message.className = 'exo-message est-juste';
                message.textContent = ctx.tt('ex.cDone', 'Critère écrit, daté du') + ' ' + dateLue(C.date, ctx) + '.';
                texteCritere.hidden = false; copie.hidden = false;
                texteCritere.textContent = exportCritere();
                var s = nb(C.seuil), N = parseInt(C.fen, 10);
                var g = alarmesSerie(ex.serie, s, N, 'glissante'), d = alarmesSerie(ex.serie, s, N, 'disjointe');
                resultats = { g: g, d: d, meme: (g[0] || null) === (d[0] || null) };
                cartes.innerHTML = '';
                [[ctx.tt('ex.cRolling', 'Fenêtre glissante'), g], [ctx.tt('ex.cDisjoint', 'Fenêtres disjointes'), d]].forEach(function (x) {
                    var carte = el('div', 'exo-releve');
                    carte.appendChild(el('b', 'exo-releve-titre', x[0]));
                    carte.appendChild(el('p', 'exo-calcul-sortie', x[1].length
                        ? ctx.tt('ex.cFirst', 'Première alarme au trade') + ' ' + x[1][0] + ' — ' + x[1].length + ' ' + ctx.tt('ex.cCount', 'alarme(s)')
                        : ctx.tt('ex.cNone', 'Aucune alarme sur 240 trades')));
                    cartes.appendChild(carte);
                });
                suite.hidden = false;
            }

            function verifier(silencieux) {
                if (!C.date) return 1;
                if (!resultats) return 1;
                if (!C.same) return 1;
                var attendue = resultats.meme ? '1' : '2';
                if (C.same === attendue) {
                    noteSuite.innerHTML = ctx.enligne(resultats.meme
                        ? ctx.tt('ex.cSameNote', 'Ici les deux fenêtres s’accordent. Change le seuil ou la fenêtre : sur ce relevé, presque tous les critères les font diverger.')
                        : ex.revele);
                    selSame.disabled = true;
                    return 0;
                }
                if (!silencieux) noteSuite.textContent = ctx.tt('ex.cCompare', 'Relis la première alarme de chaque carte, et compare.');
                return 1;
            }

            majFA();
            if (C.date) figer();
            return { verifier: verifier };
        }

        poser(ex, racine, ctx, monter);
        dans.appendChild(racine);
    }

    // ───────── fiches : sept vérifications, trois fiches ─────────

    function fiches(ex, dans, ctx) {
        var racine = el('div', 'exo exo--fiches');
        racine.appendChild(entete(ex, ctx));

        function monter(etat, mem) {
            etat.f = etat.f || {};
            var grille = el('div', 'exo-fiches');
            racine.appendChild(grille);
            var bilan = el('p', 'exo-note exo-bilan');

            var cartes = ex.fiches.map(function (fi, i) {
                var carte = el('div', 'exo-fiche');
                carte.appendChild(el('b', 'exo-releve-titre', fi.titre));
                var ul = el('ul', 'exo-fiche-lignes');
                fi.lignes.forEach(function (l) {
                    var li = el('li');
                    li.innerHTML = ctx.enligne(l);
                    ul.appendChild(li);
                });
                carte.appendChild(ul);
                carte.appendChild(el('span', 'exo-doc-titre', ctx.tt('ex.fPossible', 'Vérifications possibles avec cette fiche')));
                var memo = etat.f[i] || '';
                var cases = ex.verifs.map(function (v, k) {
                    var l = el('label', 'exo-fiche-case');
                    var cb = document.createElement('input');
                    cb.type = 'checkbox';
                    cb.checked = memo.charAt(k) === '1';
                    cb.addEventListener('change', function () {
                        etat.f[i] = cases.map(function (x) { return x.input.checked ? '1' : '0'; }).join('');
                        carte.classList.remove('est-rate');
                        mem.ecrire(etat);
                    });
                    l.appendChild(cb);
                    l.appendChild(el('span', null, v));
                    carte.appendChild(l);
                    return { input: cb };
                });
                var note = el('p', 'exo-note');
                carte.appendChild(note);
                grille.appendChild(carte);
                return { fi: fi, i: i, carte: carte, cases: cases, note: note };
            });
            racine.appendChild(bilan);

            function mot(c) { return c.cases.map(function (x) { return x.input.checked ? '1' : '0'; }).join(''); }

            function verifier(silencieux) {
                var restants = 0;
                cartes.forEach(function (c) {
                    var m = mot(c);
                    if (m === c.fi.masque) {
                        c.carte.classList.add('est-juste');
                        c.carte.classList.remove('est-rate');
                        c.note.innerHTML = ctx.enligne(c.fi.note);
                        c.cases.forEach(function (x) { x.input.disabled = true; });
                        return;
                    }
                    restants++;
                    if (silencieux) return;
                    c.carte.classList.add('est-rate');
                    c.note.textContent = '';
                    // Deux cochages faux différents : on donne la réponse.
                    if (essai(etat, 'f' + c.i, m) >= 2) {
                        var oui = ex.verifs.filter(function (v, k) { return c.fi.masque.charAt(k) === '1'; });
                        c.note.innerHTML = ctx.enligne('**' + ctx.tt('ex.fAnswer', 'Possibles') + (ctx.lang === 'fr' ? ' :** ' : ':** ') +
                            (oui.length ? oui.join(' · ') : '—'));
                    }
                });
                bilan.innerHTML = restants ? '' : ctx.enligne(ex.bilan);
                mem.ecrire(etat);
                return restants;
            }
            return { verifier: verifier };
        }

        poser(ex, racine, ctx, monter);
        dans.appendChild(racine);
    }

    // ───────── registre : glisser les colonnes dans les sept champs ─────────

    function registre(ex, dans, ctx) {
        var racine = el('div', 'exo exo--registre');
        racine.appendChild(entete(ex, ctx));

        function monter(etat, mem) {
            etat.rg = etat.rg || { place: {}, q: {} };
            var place = etat.rg.place;
            var choisie = null;
            var pool = el('div', 'exo-reg-pool');
            var poolTitre = el('span', 'exo-doc-titre', ctx.tt('ex.rgPool', 'Colonnes de l’export'));
            racine.appendChild(poolTitre);
            racine.appendChild(pool);

            var champs = ex.champreg.map(function (def, i) {
                var bloc = el('div', 'exo-reg-champ');
                bloc.appendChild(el('span', 'exo-reg-label', (i + 1) + '. ' + def.label));
                var corps = el('div', 'exo-reg-corps');
                bloc.appendChild(corps);
                var note = el('p', 'exo-note');
                bloc.appendChild(note);
                corps.addEventListener('dragover', function (e) { e.preventDefault(); });
                corps.addEventListener('drop', function (e) {
                    e.preventDefault();
                    var nom = e.dataTransfer.getData('text/plain');
                    if (nom) { place[nom] = i; choisie = null; sauver(); }
                });
                // Tout le champ reçoit le clic, pas seulement la zone nue : le
                // « Dépose ici » et l'intitulé sont sous le doigt, pas le vide.
                bloc.addEventListener('click', function (e) {
                    if (e.target.closest && e.target.closest('.exo-chip')) return;
                    if (choisie) { place[choisie] = i; choisie = null; sauver(); }
                });
                return { def: def, bloc: bloc, corps: corps, note: note, i: i };
            });
            var grille = el('div', 'exo-reg-champs');
            champs.forEach(function (c) { grille.appendChild(c.bloc); });
            racine.appendChild(grille);

            pool.addEventListener('dragover', function (e) { e.preventDefault(); });
            pool.addEventListener('drop', function (e) {
                e.preventDefault();
                var nom = e.dataTransfer.getData('text/plain');
                if (nom) { delete place[nom]; sauver(); }
            });

            var chips = ex.colonnes.map(function (col) {
                var b = bouton('exo-chip', '', function () {
                    if (place[col.nom] !== undefined) { delete place[col.nom]; choisie = null; sauver(); return; }
                    choisie = choisie === col.nom ? null : col.nom;
                    dessiner();
                });
                b.draggable = true;
                b.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/plain', col.nom); });
                b.appendChild(el('b', null, col.nom));
                b.appendChild(el('small', null, col.vals.filter(function (v) { return v; }).slice(0, 2).join(' · ')));
                return { col: col, b: b };
            });

            function dessiner() {
                pool.innerHTML = '';
                champs.forEach(function (c) { c.corps.innerHTML = ''; });
                chips.forEach(function (x) {
                    var i = place[x.col.nom];
                    x.b.classList.toggle('est-choisie', choisie === x.col.nom);
                    (i !== undefined && champs[i] ? champs[i].corps : pool).appendChild(x.b);
                });
                champs.forEach(function (c) {
                    c.bloc.classList.remove('est-juste', 'est-rate');
                    c.note.textContent = '';
                    if (!c.corps.children.length) c.corps.appendChild(el('em', 'exo-reg-vide', ctx.tt('ex.rgDrop', 'Dépose ici')));
                });
                message.textContent = '';
            }

            function sauver() { mem.ecrire(etat); dessiner(); }

            // Les questions au professionnel : jamais notées, leur existence suffit.
            var bq = el('div', 'exo-redac');
            var tq = el('div', 'exo-redac-tete');
            tq.appendChild(el('label', 'exo-redac-label', ex.regq));
            bq.appendChild(tq);
            var zq = zoneTexte(500, etat.rg.q[ctx.lang], ex.regq);
            zq.rows = 4;
            zq.addEventListener('input', function () { etat.rg.q[ctx.lang] = zq.value; mem.ecrire(etat); noteQ.textContent = ''; });
            bq.appendChild(zq);
            var noteQ = el('p', 'exo-note');
            bq.appendChild(noteQ);
            racine.appendChild(bq);
            var message = el('span');

            function verifier(silencieux) {
                var restants = 0;
                champs.forEach(function (c) {
                    var mis = Object.keys(place).filter(function (n) { return place[n] === c.i; }).sort().join('|');
                    var att = c.def.cols.slice().sort().join('|');
                    if (mis === att) { c.bloc.classList.add('est-juste'); c.bloc.classList.remove('est-rate'); return; }
                    restants++;
                    if (silencieux) return;
                    c.bloc.classList.add('est-rate');
                    if (essai(etat, 'r' + c.i, mis) >= 2) {
                        c.note.textContent = ctx.tt('ex.rgExpected', 'Attendu') + (ctx.lang === 'fr' ? ' : ' : ': ') + c.def.cols.join(', ');
                    }
                    if (/commission|swap|spread/i.test(att) && ex.pourquoi) c.note.innerHTML = ctx.enligne(ex.pourquoi) + ' ' + c.note.textContent;
                });
                if (!zq.value.trim()) {
                    restants++;
                    if (!silencieux) noteQ.textContent = ctx.tt('ex.rgEmptyQ', 'Écris au moins une question.');
                } else if (!restants) {
                    noteQ.innerHTML = ctx.enligne(ex.revele);
                }
                mem.ecrire(etat);
                return restants;
            }

            dessiner();
            return { verifier: verifier };
        }

        poser(ex, racine, ctx, monter);
        dans.appendChild(racine);
    }

    // ───────── décision : cinq lignes, datées, jamais versées ─────────

    function decision(ex, dans, ctx) {
        var mem = memoire(ctx.cle);
        var etat = mem.lire() || {};
        etat.t = etat.t || {};
        var lang = ctx.lang;
        var racine = el('div', 'exo exo--decision');
        racine.appendChild(entete(ex, ctx));
        bandeaux(ex, racine);

        var red = ex.redacs[0] || { label: '', max: 160, refus: [], pourquoi: '' };
        var critere_ = nb(((ex.fixes[0] || {}).valeur) || '') || 0;

        var form = el('div', 'exo-decision-form');
        var bM = el('label', 'exo-releve-choix');
        bM.appendChild(el('span', null, ctx.tt('ex.dMeasures', 'Jeu de mesures')));
        var selM = selecteur(ex.mesures.map(function (m) { return m.label; }), etat.m, ctx.tt('ex.dPick', '— choisis —'));
        bM.appendChild(selM);
        form.appendChild(bM);

        var lignes = el('ol', 'exo-decision-lignes');
        var L = ex.lignes5;
        var li1 = el('li'), li2 = el('li'), li3 = el('li'), li4 = el('li'), li5 = el('li');
        [li1, li2, li3, li4, li5].forEach(function (li) { lignes.appendChild(li); });
        form.appendChild(lignes);

        var selD = selecteur(ex.decisions, etat.d);
        selD.setAttribute('aria-label', L[3] || '');
        li4.appendChild(el('span', 'exo-decision-etiquette', L[3] || ''));
        li4.appendChild(selD);
        var ecart = el('p', 'exo-note');
        li4.appendChild(ecart);

        li5.appendChild(el('span', 'exo-decision-etiquette', red.label));
        var zone = zoneTexte(red.max, etat.t[lang], red.label);
        li5.appendChild(zone);
        var compteur = el('span', 'exo-redac-compteur');
        li5.appendChild(compteur);
        var alerte = el('p', 'exo-redac-alerte');
        alerte.setAttribute('role', 'status');
        li5.appendChild(alerte);
        racine.appendChild(form);

        function mesureCourante() { return etat.m ? ex.mesures[parseInt(etat.m, 10) - 1] : null; }

        function majLignes() {
            var m = mesureCourante();
            var deux = lang === 'fr' ? ' : ' : ': ';
            li1.textContent = ''; li2.textContent = ''; li3.textContent = '';
            if (!m) {
                [li1, li2, li3].forEach(function (li, k) { li.appendChild(el('span', 'exo-decision-etiquette', L[k] || '')); });
                ecart.textContent = '';
                return;
            }
            var net = m.brute - m.cout, se_ = m.sigma / Math.sqrt(m.n);
            li1.appendChild(el('span', 'exo-decision-etiquette', L[0] || ''));
            li1.appendChild(el('b', null, sgn(m.brute, 2, lang) + ' R / ' + m.n + ' trades'));
            li2.appendChild(el('span', 'exo-decision-etiquette', L[1] || ''));
            li2.appendChild(el('b', null, dec(m.cout, 2, lang) + ' R / ' + m.n + ' trades'));
            li3.appendChild(el('span', 'exo-decision-etiquette', L[2] || ''));
            li3.appendChild(el('b', null, sgn(net, 2, lang) + ' R ± ' + dec(se_, 2, lang) + ' R'));
            ecart.textContent = ctx.tt('ex.dGap', 'Écart au critère') + deux + sgn(net - critere_, 2, lang) + ' R';
        }

        function controler() {
            compteur.textContent = zone.value.length + ' / ' + red.max;
            var mot = red.refus.length ? refuse(zone.value, red.refus) : null;
            li5.classList.toggle('est-refuse', !!mot);
            alerte.innerHTML = mot ? ctx.enligne('**« ' + mot + ' »** — ' + (red.pourquoi || ex.pourquoi || '')) : '';
            return !mot;
        }

        selM.addEventListener('change', function () { etat.m = selM.value; mem.ecrire(etat); majLignes(); message.textContent = ''; });
        selD.addEventListener('change', function () { etat.d = selD.value; mem.ecrire(etat); message.textContent = ''; });
        zone.addEventListener('input', function () { etat.t[lang] = zone.value; mem.ecrire(etat); message.textContent = ''; controler(); });

        var pied = el('div', 'exo-pied');
        var message = el('p', 'exo-message');
        var texte = el('p', 'exo-doc exo-crit-texte');
        texte.hidden = true;
        var copie = bouton('exo-rejouer', ctx.tt('ex.dCopy', 'Copier la décision'), function () { copier(texte.textContent, copie, ctx); });
        copie.hidden = true;
        var note = el('p', 'exo-note');

        function exportDecision() {
            var m = mesureCourante();
            var net = m.brute - m.cout, se_ = m.sigma / Math.sqrt(m.n);
            return ctx.tt('ex.dTitle', 'Décision') + ' — ' + dateLue(etat.date, ctx) + ' — ' + ctx.tt('ex.dExercise', 'exercice, non versée à ton document de système') + '\n' +
                '1. ' + sgn(m.brute, 2, lang) + ' R / ' + m.n + '\n2. ' + dec(m.cout, 2, lang) + ' R / ' + m.n + '\n3. ' +
                sgn(net, 2, lang) + ' R ± ' + dec(se_, 2, lang) + ' R\n4. ' + ex.decisions[parseInt(etat.d, 10) - 1] + '\n5. ' + zone.value.trim();
        }

        var valider = bouton('exo-valider', ctx.tt('ex.dWrite', 'Dater ma décision'), function () {
            if (!etat.m || !etat.d || !zone.value.trim()) {
                message.className = 'exo-message est-rate';
                message.textContent = ctx.tt('ex.dFieldsEmpty', 'Choisis un jeu de mesures, la ligne 4, et écris la ligne 5.');
                return;
            }
            if (!controler()) {
                message.className = 'exo-message est-rate';
                message.textContent = ctx.tt('ex.redacRefused', 'Une ligne contient un mot refusé.');
                return;
            }
            // Un fait qu'un tiers peut constater, c'est un nombre, un seuil ou une date.
            if (!/\d/.test(zone.value)) {
                message.className = 'exo-message est-rate';
                message.textContent = ctx.tt('ex.dNeedFact', 'La ligne 5 ne nomme aucun fait mesurable : ajoute un nombre — de trades, de R, ou une date.');
                return;
            }
            etat.date = dateIso();
            mem.ecrire(etat);
            figer();
        });
        var reecrire = bouton('exo-rejouer', ctx.tt('ex.rewrite', 'Réécrire'), function () {
            delete etat.date;
            mem.ecrire(etat);
            selM.disabled = selD.disabled = false;
            zone.readOnly = false;
            racine.classList.remove('est-fini');
            valider.hidden = false; reecrire.hidden = true; copie.hidden = true; texte.hidden = true;
            note.textContent = ''; message.textContent = '';
        });
        reecrire.hidden = true;
        pied.appendChild(valider);
        pied.appendChild(reecrire);
        pied.appendChild(message);
        racine.appendChild(pied);
        racine.appendChild(texte);
        racine.appendChild(copie);
        racine.appendChild(note);

        function figer() {
            selM.disabled = selD.disabled = true;
            zone.readOnly = true;
            racine.classList.add('est-fini');
            valider.hidden = true; reecrire.hidden = false; copie.hidden = false;
            texte.hidden = false;
            texte.textContent = exportDecision();
            message.className = 'exo-message est-juste';
            message.textContent = ctx.tt('ex.dDone', 'Décision datée du') + ' ' + dateLue(etat.date, ctx) + ' — ' + ctx.tt('ex.dExercise', 'exercice, non versée à ton document de système') + '.';
            note.innerHTML = ctx.enligne(ex.revele);
        }

        majLignes();
        controler();
        if (etat.date && mesureCourante() && etat.d) figer();
        dans.appendChild(racine);
    }

    // ══════════ point d'entrée appelé par module.js ══════════

    window.ttExercice = {
        bloc: function (tete, lignes, dans, ctx) {
            var ex = lire(tete, lignes);
            if (ex.type === 'grille' && ex.rangs.length) grille(ex, dans, ctx);
            else if (ex.type === 'matrice') matrice(ex, dans, ctx);
            else if (ex.type === 'portefeuille') portefeuille(ex, dans, ctx);
            else if (ex.type === 'groupes' && ex.positions.length) groupes(ex, dans, ctx);
            else if (ex.type === 'redaction' && ex.redacs.length) redaction(ex, dans, ctx);
            else if (ex.type === 'questions') questionsSeules(ex, dans, ctx);
            else if (ex.type === 'releves' && ex.releves.length) releves(ex, dans, ctx);
            else if (ex.type === 'classement' && ex.lots.length) classement(ex, dans, ctx);
            else if (ex.type === 'journal' && ex.journal.length) journal(ex, dans, ctx);
            else if (ex.type === 'execution' && ex.prix.length) execution(ex, dans, ctx);
            else if (ex.type === 'sequences' && ex.seqs.length) sequences(ex, dans, ctx);
            else if (ex.type === 'critere' && ex.serie.length) critere(ex, dans, ctx);
            else if (ex.type === 'fiches' && ex.fiches.length) fiches(ex, dans, ctx);
            else if (ex.type === 'registre' && ex.champreg.length) registre(ex, dans, ctx);
            else if (ex.type === 'decision' && ex.mesures.length) decision(ex, dans, ctx);
            else if (ex.questions.length) vraifaux(ex, dans, ctx);
        },
    };
})();
