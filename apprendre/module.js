// ============ LECTURE D'UN MODULE ============
// Le corps des chapitres vient de public.formation_chapitres, sous RLS :
// un non-abonné ne reçoit aucune ligne, quoi que fasse le navigateur.
// Ce fichier ne fait que rendre ce que la base a bien voulu donner.
//
// URL : module.html?p=experimente&m=1

(function () {
    'use strict';

    function langue() {
        return typeof ttGetLang === 'function' ? ttGetLang() : 'fr';
    }

    function tt(cle, repli) {
        var lang = langue();
        var e = typeof I18N_DICT !== 'undefined' ? I18N_DICT[cle] : null;
        return e ? (e[lang] || e.fr) : repli;
    }

    // Champ de l'index dans la langue courante. Un parcours non traduit n'a
    // pas de champ _en : il retombe sur le français, jamais sur du vide.
    function loc(objet, champ) {
        var l = langue();
        return (l !== 'fr' && objet[champ + '_' + l]) || objet[champ];
    }

    var params = new URLSearchParams(location.search);
    var SLUG = params.get('p') || 'debutant';
    var NUM = parseInt(params.get('m') || '1', 10);

    var PARCOURS = (typeof FORMATION_INDEX !== 'undefined')
        ? FORMATION_INDEX.filter(function (x) { return x.slug === SLUG; })[0]
        : null;
    var MODULE = PARCOURS
        ? PARCOURS.modules.filter(function (m) { return m.numero === NUM; })[0]
        : null;

    // ══════════ rendu du format balisé ══════════
    // Mêmes balises que formation/render_formation.py, mêmes rôles.

    function echapper(t) {
        return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    // **gras** et *italique*, après échappement : le HTML produit est le nôtre,
    // jamais celui du contenu.
    function enligne(t) {
        return echapper(t)
            .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
            .replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
    }

    function para(texte, dans) {
        var p = document.createElement('p');
        p.innerHTML = enligne(texte);
        dans.appendChild(p);
    }

    function encadre(classe, label, lignes, dans) {
        var box = document.createElement('div');
        box.className = 'mo-box mo-box--' + classe;
        if (label) {
            var l = document.createElement('span');
            l.className = 'label';
            l.textContent = label;
            box.appendChild(l);
        }
        // Une puce par ligne quand le bloc en contient, sinon un paragraphe
        // par ligne : c'est la convention des sources.
        var puces = lignes.filter(function (l) { return l.indexOf('- ') === 0; });
        if (puces.length === lignes.length && lignes.length) {
            var ul = document.createElement('ul');
            lignes.forEach(function (l) {
                var li = document.createElement('li');
                li.innerHTML = enligne(l.slice(2));
                ul.appendChild(li);
            });
            box.appendChild(ul);
        } else {
            lignes.forEach(function (l) { para(l, box); });
        }
        dans.appendChild(box);
    }

    function tableau(tete, lignes, dans) {
        var parts = null;
        if (tete.indexOf('||') !== -1) {
            var m = tete.split('||');
            parts = m[0].split(',').map(parseFloat);
            tete = m[1];
        }
        var wrap = document.createElement('div');
        wrap.className = 'mo-table-wrap';
        var t = document.createElement('table');

        var thead = document.createElement('thead');
        var tr = document.createElement('tr');
        tete.split('|').forEach(function (c, i) {
            var th = document.createElement('th');
            th.innerHTML = enligne(c.trim());
            if (parts && parts[i]) th.style.width = parts[i] + '%';
            tr.appendChild(th);
        });
        thead.appendChild(tr);
        t.appendChild(thead);

        var tbody = document.createElement('tbody');
        lignes.forEach(function (l) {
            var r = document.createElement('tr');
            l.split('|').forEach(function (c) {
                var td = document.createElement('td');
                td.innerHTML = enligne(c.trim());
                r.appendChild(td);
            });
            tbody.appendChild(r);
        });
        t.appendChild(tbody);
        wrap.appendChild(t);
        dans.appendChild(wrap);
    }

    // Le conteneur dépliable qui recueille ce qui suit les exercices
    // interactifs : leur correction. Elle reste atteignable sans avoir fini —
    // on n'enferme pas du contenu payant derrière un score — mais elle ne
    // s'affiche plus d'entrée, sinon l'exercice n'en est plus un.
    function repliable(dans) {
        var boite = document.createElement('div');
        boite.className = 'mo-ex-reveal';
        var corps = document.createElement('div');
        corps.hidden = true;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'exo-rejouer';
        b.textContent = tt('ex.showFix', 'Voir la correction') + ' ▾';
        b.addEventListener('click', function () {
            corps.hidden = !corps.hidden;
            b.textContent = (corps.hidden
                ? tt('ex.showFix', 'Voir la correction') + ' ▾'
                : tt('ex.hideFix', 'Masquer la correction') + ' ▴');
        });
        boite.appendChild(b);
        boite.appendChild(corps);
        dans.appendChild(boite);
        return corps;
    }

    // opts.exercice : ce corps est celui d'un chapitre « EX ». opts.cle
    // identifie l'exercice d'un module à l'autre, pour la reprise locale.
    function rendre(corps, dans, opts) {
        // Le contenu poussé depuis Windows arrive avec des CRLF, et un retour
        // chariot en fin de ligne empêche le $ des expressions ci-dessous de
        // coller : le balisage s'afficherait tel quel (« P: … »). On normalise.
        var source = corps.replace(/\r\n?/g, '\n');
        var interactif = !!(opts && opts.exercice) && /(^|\n)EXO:/.test(source);
        var apresExo = false, repli = null, rangExo = 0;

        // Tant qu'aucun exercice n'a été posé, tout va dans le flux normal.
        function ou() {
            if (!interactif || !apresExo) return dans;
            if (!repli) repli = repliable(dans);
            return repli;
        }

        source.split(/\n\s*\n/).forEach(function (bloc) {
            var lignes = bloc.split('\n').filter(function (l) { return l.trim(); });
            if (!lignes.length) return;
            var m = lignes[0].match(/^([A-Z0-9_]+):\s?(.*)$/);
            if (!m) { para(lignes.join(' '), ou()); return; }

            var tag = m[1], tete = m[2], reste = lignes.slice(1);
            var texte = (tete ? [tete] : []).concat(reste).join(' ');

            switch (tag) {
                case 'P':
                    para(texte, ou());
                    break;
                case 'NOTE':
                    encadre('note', '', [texte], ou());
                    break;
                case 'HOOK':
                    var h = document.createElement('div');
                    h.className = 'mo-hook';
                    para(reste.join(' ') || tete, h);
                    ou().appendChild(h);
                    break;
                case 'H3':
                    var h3 = document.createElement('h3');
                    h3.textContent = tete;
                    ou().appendChild(h3);
                    break;
                case 'CASE':
                    encadre('case', tete || tt('mo.case', 'Cas chiffré'), reste, ou());
                    break;
                case 'ERR':
                    encadre('err', tete || tt('mo.err', "L'erreur classique"), reste, ou());
                    break;
                case 'KEY':
                    encadre('key', tete || tt('mo.key', 'À retenir'), reste, ou());
                    break;
                case 'CARD':
                    encadre('card', tete, reste, ou());
                    break;
                case 'WARN':
                    encadre('warn', tete || tt('mo.warn', 'Avertissement'), reste, ou());
                    break;
                case 'UL':
                case 'OL':
                    var liste = document.createElement(tag === 'OL' ? 'ol' : 'ul');
                    reste.forEach(function (l) {
                        var li = document.createElement('li');
                        li.innerHTML = enligne(l.replace(/^-\s*/, ''));
                        liste.appendChild(li);
                    });
                    ou().appendChild(liste);
                    break;
                case 'TABLE':
                    tableau(tete, reste, ou());
                    break;
                case 'EXO':
                    // L'exercice lui-même : rendu par exercice.js, qui reçoit
                    // de quoi formater et traduire plutôt que de le refaire.
                    if (window.ttExercice) {
                        rangExo++;
                        window.ttExercice.bloc(tete, reste, dans, {
                            enligne: enligne,
                            tt: tt,
                            lang: langue(),
                            cle: 'ts_exo_' + ((opts && opts.cle) || 'x') + '_' + rangExo,
                        });
                        apresExo = true;
                    }
                    break;
                case 'EXF':
                    var f = document.createElement('p');
                    f.className = 'mo-ex-field';
                    f.textContent = tete;
                    ou().appendChild(f);
                    reste.forEach(function (l) {
                        if (l.indexOf('- ') === 0) {
                            var ul2 = ou().lastElementChild;
                            if (!ul2 || ul2.tagName !== 'UL') {
                                ul2 = document.createElement('ul');
                                ou().appendChild(ul2);
                            }
                            var li2 = document.createElement('li');
                            li2.innerHTML = enligne(l.slice(2));
                            ul2.appendChild(li2);
                        } else {
                            para(l, ou());
                        }
                    });
                    break;
                default:
                    para(texte, ou());
            }
        });
    }

    // ══════════ en-tête, sommaire, navigation ══════════
    function enTete() {
        var h = document.getElementById('moHead');
        h.textContent = '';

        var k = document.createElement('span');
        k.className = 'kicker';
        k.textContent = PARCOURS.code + ' · ' + tt('fo.module', 'Module') + ' ' + MODULE.numero;

        var t = document.createElement('h1');
        t.textContent = loc(MODULE, 'titre');

        var o = document.createElement('p');
        o.className = 'objectif';
        o.textContent = loc(MODULE, 'objectif');

        var meta = document.createElement('div');
        meta.className = 'meta';
        [MODULE.chapitres.length + ' ' + tt('fo.chapters', 'chapitres'),
         MODULE.minutes + ' min',
         tt('fo.level.' + PARCOURS.slug, PARCOURS.slug)].forEach(function (txt) {
            var s = document.createElement('span');
            s.textContent = txt;
            meta.appendChild(s);
        });

        h.appendChild(k); h.appendChild(t); h.appendChild(o); h.appendChild(meta);
        document.title = loc(MODULE, 'titre') + ' — TapeSense';
    }

    function sommaire() {
        var a = document.getElementById('moAside');
        a.textContent = '';

        var code = document.createElement('span');
        code.className = 'mo-aside-code';
        code.textContent = PARCOURS.code;

        var h2 = document.createElement('h2');
        h2.textContent = tt('fo.level.' + PARCOURS.slug, PARCOURS.slug);

        var ol = document.createElement('ol');
        PARCOURS.modules.forEach(function (m) {
            var li = document.createElement('li');
            var lien = document.createElement('a');
            lien.href = 'module.html?p=' + PARCOURS.slug + '&m=' + m.numero;
            lien.textContent = loc(m, 'titre');
            if (m.numero === NUM) lien.className = 'is-on';
            li.appendChild(lien);
            ol.appendChild(li);
        });

        a.appendChild(code); a.appendChild(h2); a.appendChild(ol);
    }

    function suite() {
        var n = document.getElementById('moNext');
        n.textContent = '';
        var prec = PARCOURS.modules.filter(function (m) { return m.numero === NUM - 1; })[0];
        var suiv = PARCOURS.modules.filter(function (m) { return m.numero === NUM + 1; })[0];

        function lien(m, classe, label) {
            var a = document.createElement('a');
            a.href = 'module.html?p=' + PARCOURS.slug + '&m=' + m.numero;
            a.className = classe;
            var s = document.createElement('span');
            s.textContent = label;
            var b = document.createElement('b');
            b.textContent = loc(m, 'titre');
            a.appendChild(s); a.appendChild(b);
            return a;
        }
        if (prec) n.appendChild(lien(prec, 'precedent', tt('mo.prev', '← Module précédent')));
        if (suiv) n.appendChild(lien(suiv, 'suivant', tt('mo.next', 'Module suivant →')));
    }

    // ══════════ chargement du contenu ══════════
    function mur(etat) {
        var b = document.getElementById('moBody');
        b.textContent = '';
        var d = document.createElement('div');
        d.className = 'mo-wall';
        var h = document.createElement('h2');
        var p = document.createElement('p');
        if (etat === 'anonyme') {
            h.textContent = tt('fo.wallTitle', "Connecte-toi pour ouvrir l'aperçu.");
            p.textContent = tt('fo.wallAnon', 'Le Module 1 du parcours Débutant est offert avec un compte gratuit.');
        } else {
            h.textContent = tt('lock.moduleLocked', 'Module réservé au plan Illimité');
            p.textContent = tt('lock.moduleBody', "Le plan Découverte donne accès à l'aperçu du Module 1.");
        }
        var a = document.createElement('a');
        a.className = 'btn-primary';
        a.href = etat === 'anonyme'
            ? '../authentification/authentification.html'
            : '../abonnement/abonnement.html';
        a.textContent = etat === 'anonyme'
            ? tt('nav.login', 'Se connecter') : tt('lock.upgrade', 'Passer à Illimité');
        d.appendChild(h); d.appendChild(p); d.appendChild(a);
        b.appendChild(d);
        document.getElementById('moNext').textContent = '';
    }

    function erreur(texte) {
        var b = document.getElementById('moBody');
        b.textContent = '';
        var p = document.createElement('p');
        p.className = 'mo-loading';
        p.textContent = texte;
        b.appendChild(p);
    }

    // Ce que la base a donné au dernier chargement : le garder permet de
    // re-rendre dans l'autre langue sans refaire la requête.
    var DERNIER = { mur: null, erreur: null, chapitres: null };

    var ETAT_COURANT = 'anonyme';

    async function charger(etat) {
        DERNIER = { mur: null, erreur: null, chapitres: null };
        ETAT_COURANT = etat;

        // Compte gratuit : seul le Module 1 du parcours Débutant se lit (aperçu).
        // La requête ci-dessous est de toute façon filtrée par la RLS (014_free_tier.sql).
        var apercu = etat === 'sans-abonnement' && SLUG === 'debutant' && NUM === 1;
        if (etat !== 'actif' && !apercu) {
            DERNIER.mur = etat === 'anonyme' ? 'anonyme' : 'sans-abonnement';
            rendreCorps();
            return;
        }

        // Toutes les langues arrivent dans la même réponse : basculer n'a
        // donc rien à redemander au réseau.
        var res = await supabaseClient
            .from('formation_chapitres')
            .select('numero, titre, corps, ordre, langue')
            .eq('parcours', SLUG)
            .eq('module', NUM)
            .order('ordre', { ascending: true });

        if (res.error) {
            DERNIER.erreur = res.error.message;
            rendreCorps();
            return;
        }
        if (!res.data || !res.data.length) {
            // La RLS renvoie zéro ligne à un non-abonné : pas une erreur,
            // un refus. On le dit comme tel.
            DERNIER.mur = 'sans-abonnement';
            rendreCorps();
            return;
        }

        DERNIER.chapitres = res.data;
        rendreCorps();
    }

    // Les chapitres de la langue courante, avec repli sur le français : un
    // parcours non traduit se lit en français plutôt que pas du tout.
    function chapitres() {
        var l = langue();
        var voulus = DERNIER.chapitres.filter(function (c) { return c.langue === l; });
        if (voulus.length) return voulus;
        return DERNIER.chapitres.filter(function (c) { return c.langue === 'fr'; });
    }

    // Rend le corps à partir de DERNIER, sans rien redemander au réseau.
    function rendreCorps() {
        if (DERNIER.mur) { mur(DERNIER.mur); return; }
        if (DERNIER.erreur) {
            erreur(tt('mo.error', 'Le contenu n’a pas pu être chargé.') + ' ' + DERNIER.erreur);
            return;
        }
        // Rien reçu encore : le « Chargement… » de la page reste affiché.
        if (!DERNIER.chapitres) return;

        var b = document.getElementById('moBody');
        b.textContent = '';
        var rangEx = 0;
        chapitres().forEach(function (c) {
            if (c.numero === 'EX') {
                rangEx++;
                var ex = document.createElement('section');
                ex.className = 'mo-ex';
                var k = document.createElement('p');
                k.className = 'mo-ex-kicker';
                k.textContent = tt('mo.exercise', 'Exercice');
                var h = document.createElement('h2');
                h.textContent = c.titre;
                ex.appendChild(k); ex.appendChild(h);
                rendre(c.corps, ex, {
                    exercice: true,
                    cle: PARCOURS.slug + '_' + NUM + '_' + rangEx,
                });
                b.appendChild(ex);
                return;
            }
            var sec = document.createElement('section');
            sec.className = 'mo-chap';
            sec.id = 'c' + c.numero.replace('.', '-');
            var h2 = document.createElement('h2');
            var num = document.createElement('span');
            num.className = 'num';
            num.textContent = c.numero;
            h2.appendChild(num);
            h2.appendChild(document.createTextNode(c.titre));
            sec.appendChild(h2);
            rendre(c.corps, sec);
            b.appendChild(sec);
        });

        // Fin de l'aperçu gratuit : on dit où ça s'arrête et comment continuer.
        if (ETAT_COURANT === 'sans-abonnement') {
            var fin = document.createElement('div');
            fin.className = 'mo-wall';
            var badge = document.createElement('span');
            badge.className = 'badge-preview';
            badge.textContent = tt('lock.previewBadge', 'Aperçu gratuit');
            var fh = document.createElement('h2');
            fh.textContent = tt('lock.chaptersEnd', "Fin de l'aperçu gratuit.");
            var fp = document.createElement('p');
            fp.textContent = tt('lock.moduleBody', "Le plan Découverte donne accès à l'aperçu du Module 1.");
            var fa = document.createElement('a');
            fa.className = 'btn-primary';
            fa.href = '../abonnement/abonnement.html';
            fa.textContent = tt('lock.upgrade', 'Passer à Illimité');
            fin.appendChild(badge); fin.appendChild(fh); fin.appendChild(fp); fin.appendChild(fa);
            b.appendChild(fin);
        }
    }

    // ══════════ montage ══════════
    function monter() {
        if (!PARCOURS || !MODULE) {
            erreur(tt('mo.unknown', 'Ce module est introuvable.'));
            return;
        }
        enTete();
        sommaire();
        suite();
        charger(window.ttFormationEtat || 'anonyme');
        if (typeof ttApplyTranslations === 'function') {
            ttApplyTranslations(typeof ttGetLang === 'function' ? ttGetLang() : 'fr');
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', monter);
    } else {
        monter();
    }

    window.addEventListener('tt:formationaccess', function (e) { charger(e.detail.etat); });

    // Changer de langue ne doit rien redemander au réseau : on re-rend
    // l'en-tête, le sommaire, la navigation et le corps déjà reçu.
    window.addEventListener('tt:langchange', function () {
        if (!PARCOURS || !MODULE) {
            erreur(tt('mo.unknown', 'Ce module est introuvable.'));
            return;
        }
        enTete();
        sommaire();
        suite();
        rendreCorps();
    });
})();
