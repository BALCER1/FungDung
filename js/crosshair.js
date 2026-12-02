// The in-game crosshair (#cross) and its preview in Settings > Interface. It is a small SVG built
// from the settings: style (dot, cross, gap cross, circle), size (a multiple of the style's base
// size in `CONFIG.crosshair`), colour, opacity and an optional dark outline. Hit markers are a
// separate element (Enemies.hitEl), so they work with every style.
const Crosshair = {
    STYLES: ['dot', 'cross', 'gap', 'circle'],

    svg(v) {
        const style = this.STYLES.includes(v.crossStyle) ? v.crossStyle : 'dot';
        const s = Math.max(3, Math.round(CONFIG.crosshair[style] * v.crossSize));
        const t = style === 'dot' ? 0 : Math.max(1.5, Math.round(s / 9 * 2) / 2);
        const pad = v.crossOutline ? 1.5 : 0;
        const w = s + pad * 2;
        const c = w / 2;
        const shapes = [];
        if (style === 'dot') {
            shapes.push(['circle', `cx="${c}" cy="${c}" r="${s / 2}"`, 'fill']);
        } else if (style === 'circle') {
            shapes.push(['circle', `cx="${c}" cy="${c}" r="${(s - t) / 2}"`, 'stroke']);
        } else {
            const gap = style === 'gap' ? Math.max(2, s * 0.22) : 0;
            const h = s / 2;
            const d = gap
                ? `M${c} ${c - h}V${c - gap}M${c} ${c + gap}V${c + h}M${c - h} ${c}H${c - gap}M${c + gap} ${c}H${c + h}`
                : `M${c} ${c - h}V${c + h}M${c - h} ${c}H${c + h}`;
            shapes.push(['path', `d="${d}"`, 'stroke']);
        }
        const draw = (color, extra) => shapes.map(([tag, attrs, mode]) => mode === 'fill'
            ? `<${tag} ${attrs} fill="${color}"${extra ? ` stroke="${color}" stroke-width="${extra}"` : ''}/>`
            : `<${tag} ${attrs} fill="none" stroke="${color}" stroke-width="${t + extra}" stroke-linecap="butt"/>`).join('');
        const outline = v.crossOutline ? draw('rgba(8,10,16,.85)', 2) : '';
        const color = /^#[0-9a-f]{6}$/i.test(v.crossColor) ? v.crossColor : '#ffffff';
        return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${w}" viewBox="0 0 ${w} ${w}" ` +
            `style="opacity:${Math.max(0.05, Math.min(1, v.crossOpacity))}">${outline}${draw(color, 0)}</svg>`;
    },

    apply(v) {
        const html = this.svg(v);
        if (html === this.shown) {
            return;
        }
        this.shown = html;
        const cross = document.getElementById('cross');
        if (cross) {
            cross.innerHTML = html;
        }
        const preview = document.querySelector('#crossPreview .crossMark');
        if (preview) {
            preview.innerHTML = html;
        }
    }
};
