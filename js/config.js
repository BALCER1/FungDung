const CONFIG = {
    walk: 6,
    sprint: 11,
    accel: 12,
    gravity: 25,
    jump: 8,
    eye: 1.7,
    height: 1.8,
    radius: 0.3,
    step: 0.5,
    fov: 75,
    sensitivity: 0.002,
    // Touch controls (js/mobile.js): look = view turn per dragged pixel, as a multiple of
    // `sensitivity`; stick = move stick radius in px; dead = stick dead zone; sprint = push to sprint.
    touch: { look: 2.2, stick: 60, dead: 0.12, sprint: 0.95 },
    stages: 12,
    version: '1.0',
    netVersion: 18,
    coopEnemyCount: 0.3,
    coopEnemyDamage: 0.3,
    coopEnemyHealth: 0,
    netRate: 20,
    travelCountdown: 15,
    loading: { syncWait: 3, warmFrames: 3, fade: 0.35, holdMax: 6 },
    // Title card (js/intro.js): seconds shown, fade-out seconds, and the minimum time after Game.init.
    intro: { time: 2.6, fade: 0.6, settle: 0.6 },
    // Interface sounds (js/sfx.js): overall level, shortest gap between repeats of a sound, the
    // low-pass that keeps them warm (Hz), and the room reverb (wet level, length in seconds).
    sfx: { level: 1, gap: { any: 0.04, hover: 0.06 }, warmth: 3200, reverb: 0.22, room: 1.1 },
    // Crosshair base size in px per style, at Settings > Interface > Size 100% (js/crosshair.js).
    crosshair: { dot: 6, cross: 16, gap: 20, circle: 18 },
    maxPlayers: 4,
    downed: {
        bleedout: 30,
        reviveTime: 10,
        reviveRange: 2,
        reviveHp: 0.3,
        eye: 0.45
    },
    // Crouch. Stealth only applies to enemies that have not engaged yet; once one has spotted you,
    // crouching changes nothing about how it sees or hears you.
    crouch: {
        speed: 3.2,         // move speed while crouched (walk is 6)
        eye: 1.1,           // camera height while crouched
        rate: 10,           // how fast the camera moves between standing and crouched
        sight: 0.6,         // unaware enemy's sight range is multiplied by this
        near: 0.5,          // its close-range "felt you behind me" radius is multiplied by this
        vision: 0.5,        // how fast its suspicion builds is multiplied by this
        step: 2             // footstep noise radius for unaware enemies (walk 5, sprint 14)
    },
    god: {
        damage: 1000000
    },
    // Floating damage numbers (Settings > Display). Cosmetic only.
    damageNumbers: {
        life: 0.9,          // seconds a number stays up after its last hit
        merge: 0.5,         // "Stacked": hits on the same enemy within this many seconds add up
        rise: 46,           // pixels it floats up over its life
        spread: 14,         // random sideways offset in pixels, so numbers do not sit on top of each other
        size: 16,
        bigSize: 21,        // crits and kills
        max: 30
    },
    vending: {
        uses: 1,
        hp: 1,
        range: 2
    },
    lobby: {
        heartbeat: 15,
        refresh: 4,
        connectTimeout: 15,
        pingEvery: 1,       // also how often the party screen's ping updates
        pingTimeout: 16,
        stun: 'stun:stun.l.google.com:19302',
        stunTimeout: 3
    },
    // Lobby waiting room (js/lobby-stage.js). podiums: [x, z, height], front first; podium 0 is
    // always the local player; the back one stands tall enough to be seen over them. camera / look:
    // camera position and the point it looks at. fog: start and end distance into the background
    // colour. plateY: name plate height above a podium (the front player's plate sits under their
    // podium instead, plateFront in front of it). turn: how far (rad) players stand turned from the
    // camera, three-quarters on, so their gun shows side-on. hop: height and time (s) of the little jump when
    // a player readies up.
    lobbyStage: {
        podiums: [[0, 0.8, 0.15], [-2.25, -0.9, 0.75], [2.25, -0.9, 0.75], [0, -3.1, 1.85]],
        camera: [0, 2.7, 11.6],
        look: [0, 1.3, -1],
        turn: 0.55,
        fov: 34,
        fog: [12, 30],
        plateY: 2.2,
        plateFront: 0.8,
        hop: 0.28,
        hopTime: 0.45
    },
    // Party screen (hold Tab, js/party-board.js). bars: ping in ms at or under which a player shows
    // 4, 3 or 2 signal bars (1 above that). stale: seconds with nothing heard from a player before
    // their link shows as lagging. refresh: screen updates a second. routeEvery: pings between
    // checks of how each connection travels (direct, LAN or relay).
    party: {
        bars: [60, 120, 200],
        stale: 2.5,
        refresh: 5,
        routeEvery: 5
    },
    relay: {
        fn: 'turn',
        timeout: 4,
        refresh: 6 * 3600,
        retry: 60
    },
    // Capling colony workers: how many appear in each room. Their combat numbers (HP, damage,
    // speed, brain) are in the enemy def in js/enemies/capling.js, like the Shellcap's.
    caplings: {
        combat: [6, 10],            // workers in a combat room
        combatShellcaps: [2, 3],    // Shellcaps alongside them (3-5 before workers existed)
        elite: [6, 10],
        eliteShellcaps: [4, 5],     // (5-7 before workers existed)
        colonyChance: 0.25,         // chance a combat room is workers only
        colony: [8, 10],            // workers in a workers-only combat room
        clusters: [3, 4, 5]         // workers spawn in groups of this size
    },
    // Hoardmane, the rare hoarding brute (js/enemies/hoardmane.js). Spawning, its hide, its backpack
    // and its rage are here; its attacks, items and brain are in the enemy def.
    hoardmane: {
        // Chance a room has one: `base` on stage 2, plus `perStage` for every stage deeper, at most
        // `max`. A room that has one gets a second with chance `second`, from stage `secondFrom` on.
        combat: { base: 0.06, perStage: 0.03, max: 0.35, second: 0.15, secondFrom: 7 },
        elite: { base: 0.12, perStage: 0.04, max: 0.5, second: 0.3, secondFrom: 5 },
        maxCount: 2,            // never more than this in one room, co-op included
        spawnBack: 24,          // spawns at least this far from the room's entrance (metres)
        frontArmor: 0.5,        // damage taken from in front (thick hide)
        frontArc: 70,           // "in front" = shooter within this many degrees of where it faces
        packPool: 500,          // backpack damage pool; empty = the pack rips open and it enrages
        packMult: 1.5,          // damage multiplier on the backpack (its weak point)
        enrageSpeed: 7,         // m/s once the pack is gone: as fast as it runs away
        heal: 0.15,             // healing mushroom: share of max HP
        healBelow: 0.85,        // it only keeps a healing mushroom below this share of HP (else digs on)
        swipeRange: 4,          // a player this close gets backhanded
        caplingCap: 10          // live thrown Caplings per Hoardmane; it never throws past this
    },
    targeting: {
        hold: 3,
        stick: 12,
        seen: 40,
        attacker: 25,
        attackerFor: 6
    }
};

const DETAIL = {
    names: ['high', 'medium', 'potato'],
    scale: { high: 1, medium: 0.5, potato: 0.25 },
    guns: 'high',
    enemies: 'high',
    lighting: 'high',
    particles: 1,
    particleLevels: { high: 1, medium: 0.5, low: 0.25 },
    deathFx: 'full',
    remoteGuns: 'medium',

    // Settings > Graphics > Graphics quality. Each preset sets every graphics option at once, so
    // players never have to balance them. `pixelCap` limits the screen's pixel ratio (a laptop at
    // 200% scaling renders 4x the pixels at 2, 2.25x at 1.5); Render scale multiplies on top.
    // `remoteGuns` is the detail of teammates' guns in co-op.
    presets: {
        high: { enemies: 'high', guns: 'high', lighting: 'high', particles: 'high', deathFx: 'full', antialias: true, pixelCap: 1.5, remoteGuns: 'medium' },
        medium: { enemies: 'medium', guns: 'medium', lighting: 'medium', particles: 'medium', deathFx: 'full', antialias: false, pixelCap: 1, remoteGuns: 'medium' },
        low: { enemies: 'potato', guns: 'potato', lighting: 'low', particles: 'low', deathFx: 'simple', antialias: false, pixelCap: 1, remoteGuns: 'potato' }
    },
    preset(name) {
        return DETAIL.presets[name] || DETAIL.presets.high;
    },

    seg(level, n, min = 3) {
        return Math.max(min, Math.round(n * (DETAIL.scale[level] || 1)));
    },

    skip() {
        return DETAIL.particles < 1 && Math.random() > DETAIL.particles;
    },

    litMaterial(opts) {
        const o = Object.assign({ roughness: 0.75, metalness: 0 }, opts);
        if (DETAIL.lighting === 'high') {
            return new THREE.MeshStandardMaterial(o);
        }
        const rough = o.roughness;
        const metal = o.metalness;
        delete o.roughness;
        delete o.metalness;
        if (DETAIL.lighting === 'medium') {
            o.shininess = 4 + 60 * (1 - rough) * (1 - rough);
            o.specular = new THREE.Color(0xffffff).multiplyScalar(0.04 + 0.25 * (1 - rough) + 0.2 * metal);
            return new THREE.MeshPhongMaterial(o);
        }
        delete o.flatShading;
        return new THREE.MeshLambertMaterial(o);
    }
};

const BOOT = (() => {
    try {
        return JSON.parse(localStorage.getItem('sporebound.settings')) || {};
    } catch (e) {
        return {};
    }
})();
// The first renderer's antialiasing comes from the saved quality preset (see `rebuildRenderer`).
DETAIL.antialias = DETAIL.preset(BOOT.quality || 'high').antialias;
