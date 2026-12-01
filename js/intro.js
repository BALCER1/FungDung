const Intro = {
    el: null,
    done: false,
    timers: [],

    init() {
        const el = document.getElementById('intro');
        if (!el) {
            this.done = true;
            return;
        }
        this.el = el;
        this.t0 = performance.now();
        const C = CONFIG.intro;
        el.style.transitionDuration = C.fade + 's';
        el.classList.add('ready');
        this.onKey = e => {
            if (/^F\d+$/.test(e.key)) {
                return;
            }
            e.preventDefault();
            e.stopPropagation();
            this.end();
        };
        addEventListener('keydown', this.onKey, true);
        el.addEventListener('pointerdown', e => {
            e.preventDefault();
            this.end();
        });
        const img = document.getElementById('introImg');
        if (window.introShownAt) {
            this.schedule();
        } else {
            img.addEventListener('load', () => this.schedule(), { once: true });
            img.addEventListener('error', () => this.end(), { once: true });
            this.timers.push(setTimeout(() => {
                if (!window.introShownAt) {
                    this.end();
                }
            }, C.wait * 1000));
        }
    },

    schedule() {
        if (this.done) {
            return;
        }
        const C = CONFIG.intro;
        const now = performance.now();
        const shown = window.introShownAt || now;
        const at = Math.max(shown + C.time * 1000, this.t0 + C.settle * 1000);
        this.timers.push(setTimeout(() => this.end(), Math.max(0, at - now)));
    },

    end() {
        if (this.done) {
            return;
        }
        this.done = true;
        for (const t of this.timers) {
            clearTimeout(t);
        }
        removeEventListener('keydown', this.onKey, true);
        const el = this.el;
        const wait = Math.max(0, this.t0 + CONFIG.intro.settle * 1000 - performance.now());
        setTimeout(() => {
            el.classList.add('out');
            setTimeout(() => el.remove(), CONFIG.intro.fade * 1000);
        }, wait);
    }
};
