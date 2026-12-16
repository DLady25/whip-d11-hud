// The radio indicator (client/radio.lua sends 'radio' { has, on, freq, speaker, talking }): under WHIP's voice circle,
// only while the player carries a radio. Off: grey, "OFF" ("DESL" in pt-BR). On: blue, the frequency. On speaker: a speaker mark.
// Talking on it: lit, with a ring going out.
(() => {
    const el = document.getElementById('radio');
    const freq = el.querySelector('.radio-freq');
    D11Hud.on('radio', (r) => {
        r = r || {};
        const has = r.has === true;
        el.classList.toggle('visible', has);
        el.classList.toggle('on', r.on === true);
        el.classList.toggle('speaker', r.on === true && r.speaker === true);
        el.classList.toggle('talking', r.on === true && r.talking === true);
        freq.textContent = r.on === true && r.freq != null ? String(r.freq) : D11Hud.T('DESL');
        el.setAttribute('aria-hidden', has ? 'false' : 'true');
    });
})();
