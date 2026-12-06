// ============ CONFIG STRIPE (mode test) ============
// Un jeu de prix par devise. Stripe ne convertit pas un prix en euros en dollars :
// afficher "$9.99" n'est honnête que si un price_ en USD existe.
//   [price_ EUR | Stripe test | source : tableau de bord Stripe | vérifié]
//   [price_ USD | NON RENSEIGNÉ | à créer dans Stripe (9.99 USD/mois, 99 USD/an), puis coller les IDs ici
//                et dans ALLOWED_PRICE_IDS de supabase/functions/create-checkout-session/index.ts]
const STRIPE_PRICE_IDS = {
    eur: {
        monthly: 'price_1U6WVHAj7CBPiaM2rFrmVrSE',
        annual: 'price_1U6WVMAj7CBPiaM2i3sVd2YK',
    },
    usd: {
        monthly: '', // FILL: price_… USD mensuel (9.99)
        annual: '',  // FILL: price_… USD annuel (99)
    },
};

const SUPABASE_FUNCTIONS_URL = 'https://pzycamkdwvpkyacvkzrs.supabase.co/functions/v1';

let selectedPlan = 'monthly';

// Affiche "Ton offre actuelle" uniquement si l'utilisateur est connecté.
(function () {
    const tag = document.getElementById('currentPlanTag');
    if (typeof supabaseClient === 'undefined') return;
    supabaseClient.auth.getSession().then(({ data }) => {
        if (!data.session) tag.style.display = 'none';
    });
})();

// ============ TOGGLE MENSUEL / ANNUEL ============
const priceEl = document.getElementById('planPrice');
const btnMonthly = document.getElementById('toggleMonthly');
const btnAnnual = document.getElementById('toggleAnnual');

function tt(key) {
    const lang = typeof ttGetLang === 'function' ? ttGetLang() : 'fr';
    return (typeof I18N_DICT !== 'undefined' && I18N_DICT[key]) ? (I18N_DICT[key][lang] || I18N_DICT[key].fr) : key;
}

function currentLang() {
    return typeof ttGetLang === 'function' ? ttGetLang() : 'en';
}

// Devise réellement facturée : USD en EN si (et seulement si) les prix USD existent,
// sinon EUR. L'affichage suit toujours la devise facturée.
function billingCurrency() {
    const usdReady = STRIPE_PRICE_IDS.usd.monthly && STRIPE_PRICE_IDS.usd.annual;
    return currentLang() === 'en' && usdReady ? 'usd' : 'eur';
}

function priceLabel(plan) {
    if (billingCurrency() === 'usd') return plan === 'monthly' ? '$9.99' : '$99';
    // EUR : FR "9,99 €", EN "€9.99".
    const fr = currentLang() === 'fr';
    const amount = plan === 'monthly' ? (fr ? '9,99 €' : '€9.99') : (fr ? '99 €' : '€99');
    return amount;
}

function setPlan(plan) {
    selectedPlan = plan;
    btnMonthly.classList.toggle('active', plan === 'monthly');
    btnAnnual.classList.toggle('active', plan === 'annual');
    const unit = plan === 'monthly' ? tt('plan.perMonth') : tt('plan.perYear');
    priceEl.innerHTML = `${priceLabel(plan)}<span>${unit}</span>`;
    const noteEl = document.getElementById('planNote');
    if (noteEl) noteEl.textContent = plan === 'annual' ? tt('plan.annualNote') : '';
}

btnMonthly.addEventListener('click', () => setPlan('monthly'));
btnAnnual.addEventListener('click', () => setPlan('annual'));

// Langue changée à chaud : prix, devise et note suivent.
window.addEventListener('tt:langchange', () => setPlan(selectedPlan));
setPlan(selectedPlan);

// ============ ABONNEMENT (Stripe Checkout) ============
const subscribeBtn = document.getElementById('subscribeBtn');
const errorEl = document.getElementById('planError');

subscribeBtn.addEventListener('click', async () => {
    errorEl.textContent = '';

    const { data } = await supabaseClient.auth.getSession();
    if (!data.session) {
        window.location.href = '../authentification/authentification.html';
        return;
    }

    subscribeBtn.disabled = true;
    subscribeBtn.textContent = tt('plan.redirecting');

    try {
        const res = await fetch(`${SUPABASE_FUNCTIONS_URL}/create-checkout-session`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${data.session.access_token}`,
            },
            body: JSON.stringify({
                priceId: STRIPE_PRICE_IDS[billingCurrency()][selectedPlan],
                successUrl: new URL('../compte/compte.html?checkout=success', window.location.href).href,
                cancelUrl: window.location.href,
            }),
        });

        const json = await res.json();

        if (!res.ok || json.error) {
            throw new Error(json.error || tt('plan.genericError'));
        }

        window.location.href = json.url;
    } catch (err) {
        errorEl.textContent = err.message;
        subscribeBtn.disabled = false;
        subscribeBtn.textContent = tt('plan.subscribeButton');
    }
});
