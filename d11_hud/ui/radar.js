// Under WHIP's round minimap: the street, then the area and the way the camera faces. The map, its rim and the north
// mark are WHIP's (#minimap3d), so they turn together, in the same frame.
(() => {
    const root = document.getElementById('radar');
    const DIRECTIONS = ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO'];
    root.hidden = true;
    root.innerHTML = '<span class="r-street"></span><span class="r-area"></span>';
    const [street, area] = root.children;
    let zone = '', facing = -1;

    function write() {
        const way = facing < 0 ? '' : D11Hud.T(DIRECTIONS[facing]);
        area.textContent = [zone, way].filter(Boolean).join('  ·  ');
    }
    D11Hud.on('locale', write);
    D11Hud.on('heading', value => {
        if (!Number.isFinite(value)) return;
        const next = Math.floor((((value % 360) + 360) % 360 + 22.5) / 45) % 8;
        if (next !== facing) { facing = next; write(); }
    });
    D11Hud.on('radar', show => { root.hidden = show !== true; });
    D11Hud.on('location', loc => {
        if (!loc) return;
        street.textContent = loc.street || '';
        zone = loc.area && loc.area !== 'NULL' ? loc.area : '';
        write();
    });
})();
