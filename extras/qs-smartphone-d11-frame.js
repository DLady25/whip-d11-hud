// D11-FRAME: tells the game where the phone stands on the screen, so the HUD can step out of its way.
// Posts d11Frame { left } to qs-smartphone (custom/whip/client.lua): the phone's left edge, 0-1 of the screen's width,
// or false while it is closed, only peeking (notification, Aura) or held in first person.
// The final place is read, not the animated one: the HUD moves together with the phone. Quasar's code is not touched.
(() => {
    const resource = typeof GetParentResourceName === 'function' ? GetParentResourceName() : 'qs-smartphone';
    const root = document.getElementById('root');
    let shell = null, last = false;

    function leftEdge() {
        const frame = shell.closest('.phone-frame-root');
        if (!frame || frame.style.visibility === 'hidden' || frame.style.transform !== 'translateY(0px)') return false;
        const box = shell.getBoundingClientRect();
        // folding: the width runs to its new value, the right edge stays
        const upright = box.height >= box.width || !/rotate\(-/.test(shell.style.transform);
        const width = upright ? parseFloat(shell.style.width) * parseFloat(getComputedStyle(document.documentElement).fontSize) : box.width;
        return Math.round((box.right - width) / window.innerWidth * 1000) / 1000;
    }

    function report() {
        const left = shell && shell.isConnected ? leftEdge() : false;
        if (left === last) return;
        last = left;
        fetch(`https://${resource}/d11Frame`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify({ left }),
        }).catch(() => {});
    }

    // open, close, fold, drag, turn, size setting: all of them are written on the frame's own boxes
    const changes = new MutationObserver(report);
    const size = new ResizeObserver(() => { if (shell.isConnected) report(); else find(); });

    function find() {
        changes.disconnect();
        size.disconnect();
        shell = document.querySelector('[data-phone-frame-shell]');
        report();
        if (!shell) { mount.observe(root, { childList: true, subtree: true }); return; }
        mount.disconnect();
        for (let box = shell; box && box !== root; box = box.parentElement) {
            changes.observe(box, { attributes: true, attributeFilter: ['style', 'class'] });
            if (box.classList.contains('phone-frame-root')) break;
        }
        changes.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
        size.observe(shell);
    }
    const mount = new MutationObserver(() => { if (document.querySelector('[data-phone-frame-shell]')) find(); });

    document.addEventListener('transitionend', event => {   // dragged, turned or folded: where it came to rest
        if (shell && (event.target === shell || (event.target.contains && event.target.contains(shell)))) report();
    });
    window.addEventListener('resize', report);
    find();
})();
