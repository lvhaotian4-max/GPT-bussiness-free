;(async () => {
  // ChatGPT Business first-month-free promo injector (portable / share-safe)
  // Paste into the DevTools console on a logged-in chatgpt.com tab (top frame, not an iframe).
  // Only creates an UNPAID checkout session. Nothing is charged, nothing is subscribed.
  // NOTE: creating a new session instantly expires the previous one, so run once and use the link immediately.
  const CONFIG = {
    seats: 5,
    interval: 'month',          // 'month' | 'year'
    promo: 'team-1-month-free',
    currency: null,             // null = infer from account country; or 'JPY' / 'USD'
    uiMode: 'hosted',           // 'hosted' = shareable pay.openai.com long link | 'custom' = in-app /checkout page
    copyLink: true,             // copy the long link to clipboard
    openCheckout: true          // navigate to the checkout page after creating it
  };

  const FX = {
    US: 'USD', JP: 'JPY', GB: 'GBP', CA: 'CAD', AU: 'AUD', NZ: 'NZD', CH: 'CHF',
    SE: 'SEK', NO: 'NOK', DK: 'DKK', PL: 'PLN', CZ: 'CZK', HU: 'HUF', TR: 'TRY',
    IL: 'ILS', AE: 'AED', SA: 'SAR', ZA: 'ZAR', IN: 'INR', KR: 'KRW', SG: 'SGD',
    HK: 'HKD', TW: 'TWD', TH: 'THB', MY: 'MYR', ID: 'IDR', PH: 'PHP', VN: 'VND',
    BR: 'BRL', MX: 'MXN', AR: 'ARS', CL: 'CLP', CO: 'COP', CN: 'CNY',
    DE: 'EUR', FR: 'EUR', ES: 'EUR', IT: 'EUR', NL: 'EUR', IE: 'EUR', PT: 'EUR',
    AT: 'EUR', BE: 'EUR', FI: 'EUR', GR: 'EUR', LU: 'EUR', SK: 'EUR', SI: 'EUR',
    EE: 'EUR', LV: 'EUR', LT: 'EUR', MT: 'EUR', CY: 'EUR', HR: 'EUR'
  };

  const log = function () { console.log.apply(console, ['[biz-promo]'].concat([].slice.call(arguments))); };
  const bad = function (m, x) { console.error('[biz-promo] ' + m, x || ''); };

  // absolute-ise whatever the API handed back, and pick the best link
  const pickLink = function (d) {
    const raw = d.url || d.stripe_hosted_url || d.checkout_url || d.hosted_checkout_url || '';
    let link = String(raw || '');
    if (!link && d.checkout_session_id) {
      const id = String(d.checkout_session_id);
      link = /^cs_/.test(id)
        ? 'https://pay.openai.com/c/pay/' + id
        : location.origin + '/checkout/openai_llc/' + id;
    }
    if (link && link.charAt(0) === '/') link = location.origin + link;
    return link;
  };

  const copyText = async function (text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (e) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) { return false; }
  };

  try {
    // 1) auth: backend-api needs a Bearer token; cookies alone return 401
    const sess = await (await fetch('/api/auth/session', { credentials: 'include' })).json();
    if (!sess || !sess.accessToken) { bad('Not logged in. Open chatgpt.com and sign in first.'); return; }
    const H = {
      Authorization: 'Bearer ' + sess.accessToken,
      'ChatGPT-Account-Id': (sess.account && sess.account.id) || ''
    };
    const api = function (p, opt) {
      opt = opt || {};
      return fetch(p, {
        credentials: 'include',
        method: opt.method || 'GET',
        headers: Object.assign({}, H, opt.headers || {}),
        body: opt.body
      });
    };

    // 2) account: display name (required for workspace_name) + country (currency must match)
    const me = await (await api('/backend-api/me')).json();
    const who = String(me.name || (me.email || '').split('@')[0] || 'My').trim();
    const country = String(me.country || 'US').toUpperCase();
    const currency = CONFIG.currency || FX[country] || 'USD';

    // 3) preflight: is this coupon still valid for this account
    const cc = await (await api('/backend-api/promo_campaign/check_coupon?coupon=' +
      encodeURIComponent(CONFIG.promo) + '&is_coupon_from_query_param=false')).json();
    if (cc.state !== 'eligible') { bad('This account is not eligible for the promo. Stopped.', cc); return; }
    log('account=' + who + ' country=' + country + '/' + currency + ' coupon=eligible');

    // 4) create session
    //    entry_point matters for 'custom' mode: pricing_page keeps the promo, team_workspace_purchase_modal drops it.
    //    'hosted' mode keeps the promo in both cases and returns a shareable long link.
    const body = {
      entry_point: 'pricing_page',
      plan_name: 'chatgptteamplan',
      team_plan_data: {
        workspace_name: who + ' workspace',
        price_interval: CONFIG.interval,
        seat_quantity: Math.max(2, Number(CONFIG.seats) || 5)
      },
      promo_campaign: { promo_campaign_id: CONFIG.promo, is_coupon_from_query_param: false },
      billing_details: { country: country, currency: currency },
      checkout_ui_mode: CONFIG.uiMode === 'hosted' ? 'hosted' : 'custom',
      checkout_source: 'chatgpt_web_merged',
      cancel_url: location.origin + '/?cta_tab=business&highlight_plan=team#pricing',
      purchase_attempt_id: crypto.randomUUID()
    };
    if (body.checkout_ui_mode === 'custom') {
      body.supports_saved_payment_link = true;
      body.checkout_appearance = 'light';
    }
    const res = await api('/backend-api/payments/checkout', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body)
    });
    const d = await res.json().catch(function () { return {}; });

    if (!res.ok) {
      const msg = JSON.stringify(d.detail || d.error || d || '');
      if (msg.indexOf('Billing country') >= 0) bad('Billing country mismatch. Set CONFIG.currency manually (account country=' + country + ')');
      else if (msg.indexOf('minimum of 2 seats') >= 0) bad('At least 2 seats required.');
      else bad('Checkout failed ' + res.status, msg.slice(0, 300));
      return;
    }

    const link = pickLink(d);
    const promoOk = !!d.promo_campaign;
    console.table([{
      session: d.checkout_session_id,
      mode: d.checkout_ui_mode || body.checkout_ui_mode,
      promo: promoOk ? (d.promo_campaign.promo_campaign_id || 'applied') : 'NOT APPLIED',
      seats: body.team_plan_data.seat_quantity,
      interval: CONFIG.interval,
      billing: country + '/' + currency,
      manual_approval: d.requires_manual_approval,
      link_chars: link.length
    }]);
    log('LINK: ' + link);

    if (CONFIG.copyLink && link) {
      const ok = await copyText(link);
      log(ok ? 'link copied to clipboard' : 'clipboard blocked - copy the LINK line above manually');
    }
    if (!promoOk) { bad('Server dropped the promo (promo_campaign is null). Account/region not eligible for this entry point.'); return; }
    log('OK. Checkout should show total due today = 0. First month free, seat price applies from month 2.');
    if (CONFIG.openCheckout && link) location.href = link;
  } catch (e) {
    bad('Script error: ' + ((e && e.message) || e), e);
  }
})();
