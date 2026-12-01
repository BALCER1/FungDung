const Loading = {
    STORY: [
        'After-the-Moult', 'Armour-Polish', 'Brine-Steps', 'Cable-Crossing', 'Cap-Ferry', 'Cinder-Garden',
        'Hanging-Bells', 'Passage', 'Puffball-Procession', 'Salvage-Exchange', 'Spore-Snowfield',
        'The-Drum-Call', 'The-Nursery', 'The-Reedbed', 'The-Toll'
    ],
    active: false,
    run: null,
    deck: [],
    next: null,
    last: null,
    el: {},

    init() {
        for (const id of ['loading', 'loadBack', 'loadArt', 'loadTitle', 'loadRoom', 'loadFill', 'loadPct']) {
            this.el[id] = document.getElementById(id);
        }
        this.el.loading.style.transitionDuration = CONFIG.loading.fade + 's';
        this.next = this.draw();
        this.preload(this.next);
    },

    draw() {
        if (!this.deck.length) {
            const cards = [];
            for (const name of this.STORY) {
                cards.push({ src: 'media/loading/' + name + '.jpg', title: name.replace(/-/g, ' ') });
            }
            for (let i = cards.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [cards[i], cards[j]] = [cards[j], cards[i]];
            }
            if (this.last && cards[cards.length - 1].src === this.last.src) {
                cards.unshift(cards.pop());
            }
            this.deck = cards;
        }
        return this.deck.pop();
    },

    preload(card) {
        if (!card.img) {
            card.img = new Image();
            card.img.decoding = 'async';
            card.img.src = card.src;
        }
        return card.img;
    },

    ready(card) {
        return !!card.img && card.img.complete && card.img.naturalWidth > 0;
    },

    start(node, build) {
        this.cancel();
        const card = this.next;
        this.last = card;
        this.next = this.draw();
        const run = {
            card, build, step: 'paint', frames: 0, progress: 0,
            t0: performance.now() / 1000, stepT: 0, guns: [], warm: 0
        };
        this.run = run;
        this.active = true;
        Players.local.loading = true;
        const img = this.preload(card);
        const e = this.el;
        for (const el of [e.loadBack, e.loadArt]) {
            el.style.backgroundImage = '';
            el.classList.remove('in');
        }
        const show = () => {
            if (this.run === run) {
                for (const el of [e.loadBack, e.loadArt]) {
                    el.style.backgroundImage = `url("${card.src}")`;
                    el.classList.add('in');
                }
            }
        };
        if (this.ready(card)) {
            show();
        } else {
            img.addEventListener('load', show, { once: true });
        }
        e.loadTitle.textContent = card.title;
        const def = Rooms.get(node.type);
        e.loadRoom.textContent = `Stage ${node.layer + 1} / ${RunMap.layers.length} - ${def ? def.name : ''}`;
        e.loadFill.style.transform = 'scaleX(0)';
        e.loadPct.textContent = '0%';
        e.loading.classList.remove('out');
        e.loading.hidden = false;
    },

    cancel() {
        if (this.fadeTimer) {
            clearTimeout(this.fadeTimer);
            this.fadeTimer = 0;
        }
        this.run = null;
        this.active = false;
        if (Players.local) {
            Players.local.loading = false;
        }
        if (this.el.loading) {
            this.el.loading.hidden = true;
            this.el.loading.classList.remove('out');
        }
    },

    update(dt) {
        const r = this.run;
        if (!r) {
            return;
        }
        const C = CONFIG.loading;
        const now = performance.now() / 1000;
        r.frames++;
        switch (r.step) {
            case 'paint':
                if (r.frames >= 2) {
                    r.step = 'build';
                    r.progress = 0.1;
                }
                break;
            case 'build':
                try {
                    r.build();
                } catch (err) {
                    console.error(err);
                    this.cancel();
                    Game.toMenu();
                    return;
                }
                if (this.run !== r) {
                    return;
                }
                this.preload(this.next);
                r.step = 'sync';
                r.stepT = now;
                r.progress = 0.45;
                break;
            case 'sync':
                if (!Enemies.puppets || Enemies.synced || now - r.stepT >= C.syncWait) {
                    r.step = 'world';
                    r.progress = 0.55;
                }
                break;
            case 'world':
                for (const e of Enemies.list) {
                    if (!e.dead) {
                        e.syncBatch();
                    }
                }
                renderer.compile(scene, camera);
                r.guns = Weapons.order.filter(id => Arsenal.weapons[id] && Arsenal.weapons[id] !== Arsenal.current);
                r.gunsTotal = r.guns.length;
                r.step = 'guns';
                r.progress = 0.7;
                break;
            case 'guns': {
                const id = r.guns.shift();
                const w = id && Arsenal.weapons[id];
                if (w && w !== Arsenal.current && !w.root.parent) {
                    camera.add(w.root);
                    renderer.compile(scene, camera);
                    camera.remove(w.root);
                }
                r.progress = 0.7 + 0.2 * (1 - r.guns.length / Math.max(1, r.gunsTotal));
                if (!r.guns.length) {
                    r.step = 'warm';
                }
                break;
            }
            case 'warm':
                r.warm++;
                r.progress = 0.9 + 0.1 * Math.min(1, r.warm / C.warmFrames);
                if (r.warm >= C.warmFrames) {
                    r.step = 'done';
                    r.progress = 1;
                }
                break;
        }
        this.el.loadFill.style.transform = `scaleX(${r.progress.toFixed(3)})`;
        this.el.loadPct.textContent = Math.floor(r.progress * 100) + '%';
        if (r.step === 'done') {
            this.finish();
        }
    },

    finish() {
        this.run = null;
        this.active = false;
        Players.local.loading = false;
        const el = this.el.loading;
        el.classList.add('out');
        this.fadeTimer = setTimeout(() => {
            this.fadeTimer = 0;
            el.hidden = true;
            el.classList.remove('out');
        }, CONFIG.loading.fade * 1000);
        Game.roomReady();
    },

    holds() {
        const max = CONFIG.loading.holdMax;
        if (!max || !Coop.running || !Net.isHost) {
            return false;
        }
        const now = performance.now() / 1000;
        return Players.list.some(p => !p.local && p.inRoom && p.loading && now - p.loadT < max);
    }
};
