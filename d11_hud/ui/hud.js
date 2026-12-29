// The page's router: the Lua side sends { action, payload } (client/state.lua: Hud.set); each part draws itself with
// D11Hud.on(action, fn). D11Hud.T(text) translates (locales.js), D11Hud.lang is 'en' or 'pt-BR'.
(() => {
    const state = {};
    const listeners = {};
    const resource = typeof GetParentResourceName === 'function' ? GetParentResourceName() : 'd11_hud';
    const api = { on, post, state, lang: 'en', T: text => text };

    function on(action, fn) {
        (listeners[action] ||= []).push(fn);
        if (action in state) fn(state[action], state);
    }

    function apply(action, payload) {
        state[action] = payload;
        (listeners[action] || []).forEach(fn => fn(payload, state));
    }

    function post(name, data = {}) {
        return fetch(`https://${resource}/${name}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify(data),
        }).catch(() => {});
    }

    function setLocale(lang) {
        if (lang === api.lang) return;
        const map = (window.D11Locales || {})[lang];
        api.lang = map || lang === 'pt-BR' ? lang : 'en';
        api.T = map ? text => map[text] ?? text : text => text;
        document.documentElement.lang = api.lang;
        // everything already drawn, drawn again in the new language
        Object.entries(state).forEach(([key, value]) => { if (key !== 'locale') apply(key, value); });
    }

    // pt-BR is the source text; English until the Lua side says otherwise
    api.lang = '';
    setLocale('en');

    on('locale', setLocale);
    on('visible', visible => document.documentElement.classList.toggle('hud-hidden', visible === false));
    on('active', active => document.documentElement.classList.toggle('inactive', active !== true));
    on('inventoryOpen', open => document.documentElement.classList.toggle('inventory-open', open === true));
    // The phone: how far the bottom-right corner moves so that it ends one gap (1.5rem) left of it (hud.css: --aside).
    function makeRoom(left) {
        const root = document.documentElement, rem = parseFloat(getComputedStyle(root).fontSize);
        const aside = left > 0 ? Math.max(0, Math.round((1 - left) * window.innerWidth - .5 * rem)) : 0;
        root.style.setProperty('--aside', `${-aside}px`);
    }
    on('phone', makeRoom);
    window.addEventListener('resize', () => makeRoom(state.phone));
    on('logo', show => { document.getElementById('brand').hidden = show !== true; });
    on('showStatus', show => { document.getElementById('status').hidden = show === false; });

    window.addEventListener('message', ({ data }) => {
        if (!data || typeof data.action !== 'string') return;
        if (data.action === 'snapshot') {
            const payload = data.payload || {};
            if ('locale' in payload) apply('locale', payload.locale);
            Object.entries(payload).forEach(([key, value]) => apply(key, value));
            return;
        }
        apply(data.action, data.payload);
    });

    window.D11Hud = api;
    post('ready');
})();
