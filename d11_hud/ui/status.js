// Player status, along the bottom left: health and armour as bars, hunger and thirst as rings, and the rest only when it
// matters. Built once; a reading changes only what it moves.
(() => {
    const icon = window.D11Icons;
    const root = document.getElementById('status');
    const LABEL = { health: 'Vida', armor: 'Colete' };
    // stress is the other way round: alert at 75 and up; the rest at 20 and below.
    const isLow = (key, v) => key === 'stress' ? v >= 75 : v <= 20;
    const RINGS = [
        ['hunger', () => true],
        ['thirst', () => true],
        ['stress', v => v >= 5],
        ['energy', v => v < 100],
        ['oxygen', v => v < 100],
    ];

    root.innerHTML = `<div class="bars">${['health', 'armor'].map(k =>
        `<div class="bar" data-k="${k}">${icon(k)}<span class="rail"><i></i></span><b></b></div>`).join('')}</div>${RINGS.map(([k]) =>
        `<div class="ring" data-k="${k}" hidden><svg class="dial" viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="16.5"/><circle class="lit" cx="21" cy="21" r="16.5" pathLength="100" stroke-dasharray="0 100"/></svg>${icon(k)}</div>`).join('')}`;
    const el = k => root.querySelector(`[data-k="${k}"]`);
    const bars = Object.keys(LABEL).map(k => { const e = el(k); return { k, e, fill: e.querySelector('i'), num: e.querySelector('b') }; });
    const rings = RINGS.map(([k, when]) => { const e = el(k); return { k, when, e, lit: e.querySelector('.lit') }; });

    D11Hud.on('status', s => {
        if (!s) return;
        for (const { k, e, fill, num } of bars) {
            fill.style.width = `${s[k]}%`;
            num.textContent = s[k];
            e.title = D11Hud.T(LABEL[k]);
            e.classList.toggle('crit', k === 'health' && s[k] <= 25);
            e.classList.toggle('none', s[k] <= 0);
        }
        for (const { k, when, e, lit } of rings) {
            const show = when(s[k]);
            e.classList.toggle('enter', show && e.hidden);
            e.hidden = !show;
            lit.setAttribute('stroke-dasharray', `${s[k]} 100`);
            e.classList.toggle('low', isLow(k, s[k]));
        }
    });
})();
