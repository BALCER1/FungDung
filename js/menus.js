// Menu behaviour that is not tied to one screen: interface sounds for buttons and screen changes,
// and the `in-run` class for the options screen. Screen transitions are CSS only (css/base.css),
// so no state change ever waits for an animation.
const Menus = {
    hovered: null,
    ready: false,

    init() {
        // Hover tick and click sounds for every button and control on a menu screen. A button's
        // `data-sfx` picks its sound (`none` for buttons whose screen change plays one already).
        document.addEventListener('pointerover', e => {
            if (Game.state === 'playing') {
                return;
            }
            const el = e.target.closest ? e.target.closest('.screen button, .screen select, .screen input[type=range], .screen input[type=checkbox], .screen input[type=color]') : null;
            if (el === this.hovered) {
                return;
            }
            this.hovered = el;
            if (el && !el.disabled) {
                Sfx.play('hover');
            }
        });
        document.addEventListener('click', e => {
            const b = e.target.closest ? e.target.closest('.screen button') : null;
            if (!b || b.disabled) {
                return;
            }
            const kind = b.dataset.sfx || 'click';
            if (kind !== 'none') {
                Sfx.play(kind);
            }
        }, true);
        document.addEventListener('change', e => {
            if (e.target.closest && e.target.closest('.screen') && (e.target.type === 'checkbox' || e.target.tagName === 'SELECT')) {
                Sfx.play('click');
            }
        }, true);
        this.ready = true;
    },

    // Called by Game.setState for every state change.
    onState(prev, s) {
        if (!this.ready) {
            return;
        }
        // Options over a running room is dimmed and blurred like the pause menu (css/options.css).
        document.documentElement.classList.toggle('in-run', !!Game.room && s === 'options');
        // The lobby's 3D waiting room only draws while the Lobby screen is up.
        LobbyStage.show(s === 'lobby');
        this.hovered = null;
        if (prev === s) {
            return;
        }
        if (s === 'paused' && prev === 'playing') {
            Sfx.play('open');
        } else if (s === 'map' && (prev === 'menu' || prev === 'lobby')) {
            Sfx.play('start');
        } else if (s === 'dead') {
            Sfx.play('death');
        } else if (s === 'complete') {
            Sfx.play('complete');
        }
    }
};
