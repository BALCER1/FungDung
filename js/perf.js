// FPS counter (Settings > Display).
// - Basic: one line, frames per second and average frame time.
// - Detailed: a small monitor. A graph of the last frames (each bar is one frame: the solid part
//   is time spent in game code, the faint part the rest, with lines at 60 and 30 fps), then the
//   1% low, worst frame, JS time, draw calls, triangles and (Chrome only) JS heap.
// Colour is white, black or inverted (white blended by difference, so it always contrasts).
// Text refreshes every `textEvery` ms, the graph every `graphEvery` ms; nothing runs when off.
const Perf = {
    mode: 'off',
    color: 'white',
    pos: 'tl',
    el: null,
    parts: {},
    ctx: null,
    textEvery: 500,
    graphEvery: 50,
    // Frame history (ms) for the graph and the 1% low.
    N: 300,
    times: new Float32Array(300),
    jsTimes: new Float32Array(300),
    sorted: new Float32Array(300),
    head: 0,
    count: 0,
    GRAPH: { w: 198, h: 44, gutter: 15, bars: 61, max: 50 },
    // Current text window.
    frames: 0,
    total: 0,
    work: 0,
    worst: 0,
    graphT: 0,
    // Draw calls and triangles, summed over both render passes (see pass()).
    calls: 0,
    tris: 0,
    drawn: 0,
    callSum: 0,
    triSum: 0,

    get on() {
        return this.mode !== 'off';
    },

    configure(mode, color, pos) {
        const changed = mode !== this.mode || color !== this.color || pos !== this.pos;
        this.mode = mode;
        this.color = color;
        this.pos = pos;
        if (this.on && !this.el) {
            this.build();
        }
        if (!changed) {
            return;
        }
        if (this.el) {
            this.el.hidden = !this.on;
            this.el.className = `${mode} c-${color} p-${pos}`;
            this.parts.fps.textContent = '--';
            this.parts.ms.textContent = '--';
        }
        this.reset();
        this.count = 0;
        this.head = 0;
        if (this.on && this.mode === 'detailed') {
            this.drawGraph();
        }
        this.reserve();
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => this.reserve());
        }
    },

    build() {
        const el = document.createElement('div');
        el.id = 'perf';
        el.innerHTML =
            '<div class="pfLine"><b class="pfFps" data-p="fps">--</b><i>fps</i><span class="pfDot"></span>' +
            '<b class="pfMs" data-p="ms">--</b><i>ms</i></div>' +
            '<canvas data-p="graph"></canvas>' +
            '<div class="pfGrid">' +
            '<i>1% low</i><b data-p="low">--</b><i>worst</i><b data-p="worst">--</b>' +
            '<i>JS</i><b data-p="js">--</b><i>draws</i><b data-p="calls">--</b>' +
            '<i>tris</i><b data-p="tris">--</b><i data-p="memL">heap</i><b data-p="mem">--</b>' +
            '</div>';
        el.querySelectorAll('[data-p]').forEach(n => {
            this.parts[n.dataset.p] = n;
        });
        if (!(performance.memory && performance.memory.usedJSHeapSize)) {
            this.parts.memL.hidden = true;
            this.parts.mem.hidden = true;
        }
        this.ctx = this.parts.graph.getContext('2d');
        document.body.appendChild(el);
        this.el = el;
    },

    // Moves what shares the counter's corner (stage label and party list top left, dev panel top
    // right) down below it, through the --perf-l / --perf-r CSS variables.
    reserve() {
        requestAnimationFrame(() => {
            const h = this.on && this.el ? this.el.offsetHeight + 6 : 0;
            const root = document.documentElement.style;
            root.setProperty('--perf-l', (this.pos === 'tl' ? h : 0) + 'px');
            root.setProperty('--perf-r', (this.pos === 'tr' ? h : 0) + 'px');
        });
    },

    reset() {
        this.frames = 0;
        this.total = 0;
        this.work = 0;
        this.worst = 0;
        this.drawn = 0;
        this.callSum = 0;
        this.triSum = 0;
    },

    // Called after each renderer.render of a frame (Arsenal.render): the world pass and the gun pass.
    pass() {
        if (this.mode !== 'detailed') {
            return;
        }
        const r = renderer.info.render;
        this.calls += r.calls;
        this.tris += r.triangles;
    },

    frame(interval, work) {
        if (!this.on) {
            return;
        }
        this.frames++;
        this.total += interval;
        this.work += work;
        this.worst = Math.max(this.worst, interval);
        const detailed = this.mode === 'detailed';
        if (detailed) {
            this.times[this.head] = interval;
            this.jsTimes[this.head] = work;
            this.head = (this.head + 1) % this.N;
            this.count = Math.min(this.count + 1, this.N);
            if (this.calls) {
                this.drawn++;
                this.callSum += this.calls;
                this.triSum += this.tris;
            }
            this.calls = 0;
            this.tris = 0;
            this.graphT += interval;
            if (this.graphT >= this.graphEvery) {
                this.graphT = 0;
                this.drawGraph();
            }
        }
        if (this.total < this.textEvery) {
            return;
        }
        const n = this.frames;
        const P = this.parts;
        P.fps.textContent = Math.round(n * 1000 / this.total);
        P.ms.textContent = (this.total / n).toFixed(1);
        if (detailed) {
            P.low.textContent = this.low();
            P.worst.textContent = this.worst.toFixed(1);
            P.js.textContent = (this.work / n).toFixed(1);
            P.calls.textContent = this.drawn ? Math.round(this.callSum / this.drawn) : '--';
            P.tris.textContent = this.drawn ? this.short(this.triSum / this.drawn) : '--';
            if (!P.mem.hidden) {
                P.mem.textContent = Math.round(performance.memory.usedJSHeapSize / 1048576) + 'M';
            }
        }
        this.reset();
    },

    // FPS of the slowest 1% of the recent frames.
    low() {
        const n = this.count;
        if (n < 30) {
            return '--';
        }
        const s = this.sorted;
        s.set(this.times);
        const part = s.subarray(0, n).sort();
        const k = Math.max(1, Math.ceil(n * 0.01));
        let sum = 0;
        for (let i = n - k; i < n; i++) {
            sum += part[i];
        }
        return Math.round(1000 * k / sum);
    },

    short(v) {
        return v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : v >= 1e3 ? Math.round(v / 1e3) + 'k' : Math.round(v);
    },

    drawGraph() {
        const G = this.GRAPH;
        const c = this.parts.graph;
        const ctx = this.ctx;
        const dpr = Math.min(2, devicePixelRatio || 1);
        if (c.width !== Math.round(G.w * dpr)) {
            c.width = Math.round(G.w * dpr);
            c.height = Math.round(G.h * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, G.w, G.h);
        const fg = this.color === 'black' ? '#111' : '#fff';
        ctx.fillStyle = fg;
        const y = ms => G.h - Math.min(ms, G.max) / G.max * G.h;

        // Guides at 60 and 30 fps, dashed, with their labels in the gutter on the left.
        ctx.font = '400 8px "JetBrains Mono", ui-monospace, monospace';
        ctx.textBaseline = 'bottom';
        for (const [ms, label] of [[1000 / 60, '60'], [1000 / 30, '30']]) {
            const gy = Math.round(y(ms));
            ctx.globalAlpha = 0.3;
            for (let x = G.gutter; x < G.w; x += 5) {
                ctx.fillRect(x, gy, 3, 1);
            }
            ctx.globalAlpha = 0.6;
            ctx.fillText(label, 0, gy + 4);
        }

        // Bars, newest on the right.
        const bw = (G.w - G.gutter) / G.bars;
        const n = Math.min(G.bars, this.count);
        for (let i = 0; i < n; i++) {
            const k = (this.head - n + i + this.N) % this.N;
            const t = this.times[k];
            const j = Math.min(this.jsTimes[k], t);
            const x = G.w - (n - i) * bw;
            const ty = y(t);
            const jy = y(j);
            ctx.globalAlpha = t > 1000 / 30 ? 0.6 : 0.32;
            ctx.fillRect(x, ty, bw - 1, jy - ty);
            ctx.globalAlpha = 0.95;
            ctx.fillRect(x, jy, bw - 1, G.h - jy);
        }
        ctx.globalAlpha = 1;
    }
};
