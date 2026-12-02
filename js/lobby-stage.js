// The lobby waiting room: a small 3D stage drawn behind the Lobby screen while it is open. Four
// podiums in tiers (front first, see CONFIG.lobbyStage.podiums). The local player always stands
// on the front podium; everyone else fills the next ones in roster (join) order. Each player is
// the same blob `Avatar` teammates see in a run (their party colour, hands and starting gun),
// idling and looking toward the camera. A name plate (HTML, in #lobbyPlayers) floats over each
// podium: host crown, name, You, Ready / Not ready, ping, and a Kick button for the host.
//
// It has its own scene, camera and lights and draws with the shared `renderer` in its own
// animation loop, only while the Lobby screen is up (`show(false)` stops the loop and disposes
// the avatars), so it costs nothing in a run.
const LobbyStage = {
    on: false,
    looping: false,
    built: false,
    slots: [],
    plateKey: '',
    _v: new THREE.Vector3(),

    build() {
        const S = CONFIG.lobbyStage;
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(S.fov, innerWidth / innerHeight, 0.1, 80);
        this.camera.position.fromArray(S.camera);
        this.camera.lookAt(new THREE.Vector3().fromArray(S.look));

        this.hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 0.85);
        this.scene.add(this.hemi);
        const sun = new THREE.DirectionalLight(0xffffff, 0.7);
        sun.position.set(3, 7, 6);
        this.scene.add(sun);

        // Unlit, so the floor is exactly the soft background tone and has no bright horizon.
        this.floorMat = new THREE.MeshBasicMaterial();
        this.floor = new THREE.Mesh(new THREE.CircleGeometry(30, 48), this.floorMat);
        this.floor.rotation.x = -Math.PI / 2;
        this.scene.add(this.floor);

        this.podiumMat = new THREE.MeshLambertMaterial();
        this.shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.12, depthWrite: false });
        const shadowGeo = new THREE.CircleGeometry(1, 32);
        this.slots = S.podiums.map(([x, z, h], i) => {
            const group = new THREE.Group();
            group.position.set(x, 0, z);
            const body = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, h, 40), this.podiumMat);
            body.position.y = h / 2;
            group.add(body);
            const ringMat = new THREE.MeshBasicMaterial();
            const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.03, 40), ringMat);
            ring.position.y = h + 0.016;
            group.add(ring);
            const shadow = new THREE.Mesh(shadowGeo, this.shadowMat);
            shadow.rotation.x = -Math.PI / 2;
            shadow.position.y = 0.005;
            shadow.scale.setScalar(0.95);
            group.add(shadow);
            this.scene.add(group);
            return { i, group, h, x, z, ring, ringMat, id: '', avatar: null, record: null, ready: false, hop: 1, plate: null };
        });
        this.built = true;
    },

    // Colours from the menu palette (css/base.css), read when the stage opens.
    theme() {
        const css = getComputedStyle(document.documentElement);
        const get = (name, fallback) => {
            const v = css.getPropertyValue(name).trim();
            return /^#[0-9a-f]{3,8}$/i.test(v) ? v : fallback;
        };
        const bg = new THREE.Color(get('--bg', '#1c1f29'));
        this.scene.background = bg;
        this.scene.fog = new THREE.Fog(bg, CONFIG.lobbyStage.fog[0], CONFIG.lobbyStage.fog[1]);
        this.floorMat.color.set(get('--bg-2', '#232733'));
        this.podiumMat.color.set(get('--slab', '#282c39'));
        this.hemi.groundColor.set(get('--bg-2', '#232733'));
        this.emptyRing = new THREE.Color(get('--faint', '#687084'));
    },

    show(on) {
        if (on === this.on) {
            return;
        }
        this.on = on;
        if (!on) {
            for (const s of this.slots) {
                this.clearSlot(s);
            }
            this.plateKey = '';
            const box = document.getElementById('lobbyPlayers');
            if (box) {
                box.textContent = '';
            }
            return;
        }
        if (!this.built) {
            this.build();
        }
        this.theme();
        this.sync();
        this.last = performance.now();
        if (!this.looping) {
            this.looping = true;
            requestAnimationFrame(t => this.frame(t));
        }
    },

    // Who stands where: the local player on podium 0, the rest in roster order.
    order() {
        const me = Net.roster.find(p => p.id === Net.id);
        const rest = Net.roster.filter(p => p.id !== Net.id);
        return (me ? [me, ...rest] : rest).slice(0, this.slots.length);
    },

    colorOf(id) {
        return Coop.colorOf(id);
    },

    // Everyone holds a different gun: picked by the player's colour slot (roster `c`, unique and
    // fixed while they are in the lobby), so it is the same on every screen. Lobby look only.
    weaponOf(p) {
        const list = Weapons.order;
        const i = Number.isInteger(p.c) ? p.c : Math.max(0, Net.roster.indexOf(p));
        return list[i % list.length];
    },

    // Called by Lobby.showLobby whenever the roster changes.
    sync() {
        if (!this.on) {
            return;
        }
        const list = this.order();
        this.slots.forEach((s, i) => {
            const p = list[i];
            if (!p) {
                this.clearSlot(s);
                return;
            }
            if (s.id !== p.id) {
                this.clearSlot(s);
                this.fillSlot(s, p);
            }
            if (p.ready && !s.ready) {
                s.hop = 0;
            }
            s.ready = !!p.ready;
            s.ringMat.color.set(s.ready ? this.colorOf(p.id) : this.emptyRing);
        });
        this.buildPlates(list);
    },

    fillSlot(s, p) {
        const record = Players.make('lobby:' + p.id, { name: p.name });
        Object.assign(record, { events: [], wstate: null, alt: false, ammo: 0, weapon: this.weaponOf(p) });
        const av = new Avatar(record, this.colorOf(p.id));
        av.group.remove(av.label);
        this.scene.add(av.group);
        s.id = p.id;
        s.record = record;
        s.avatar = av;
        s.hop = 1;
        s.ready = false;
    },

    clearSlot(s) {
        if (s.avatar) {
            s.avatar.dispose();
        }
        s.avatar = null;
        s.record = null;
        s.id = '';
        s.ready = false;
        if (s.ringMat && this.emptyRing) {
            s.ringMat.color.copy(this.emptyRing);
        }
    },

    // Name plates: rebuilt when the roster changes, moved every frame, pings refreshed by `pings`.
    buildPlates(list) {
        const box = document.getElementById('lobbyPlayers');
        const key = list.map(p => [p.id, p.name, p.host ? 1 : 0, p.ready ? 1 : 0].join(':')).join('|') + '/' + Net.id + '/' + (Net.isHost ? 1 : 0);
        if (!box || key === this.plateKey) {
            return;
        }
        this.plateKey = key;
        box.textContent = '';
        this.slots.forEach((s, i) => {
            const p = list[i];
            const el = document.createElement('div');
            el.className = 'lPlate' + (p ? '' : ' empty') + (p && p.ready ? ' ready' : '');
            if (!p) {
                el.innerHTML = '<span class="lName">Open</span>';
            } else {
                el.style.setProperty('--pc', '#' + new THREE.Color(this.colorOf(p.id)).getHexString());
                const head = document.createElement('div');
                head.className = 'lHead';
                if (p.host) {
                    head.insertAdjacentHTML('beforeend', this.CROWN);
                }
                const name = document.createElement('span');
                name.className = 'lName';
                name.textContent = p.name;
                head.appendChild(name);
                if (p.id === Net.id) {
                    const you = document.createElement('b');
                    you.className = 'badge you';
                    you.textContent = 'You';
                    head.appendChild(you);
                }
                const tags = document.createElement('div');
                tags.className = 'lTags';
                const ready = document.createElement('span');
                ready.className = 'lReady';
                ready.textContent = p.ready ? 'Ready' : 'Not ready';
                const ping = document.createElement('span');
                ping.className = 'lPing';
                tags.append(ready, ping);
                el.append(head, tags);
                if (Net.isHost && p.id !== Net.id) {
                    const kick = document.createElement('button');
                    kick.type = 'button';
                    kick.className = 'mini ghost lKick';
                    kick.dataset.sfx = 'none';
                    kick.textContent = 'Kick';
                    kick.addEventListener('click', () => Lobby.kick(p.id, kick));
                    el.appendChild(kick);
                }
            }
            box.appendChild(el);
            s.plate = el;
            s.ping = el.querySelector('.lPing');
        });
        this.pings();
    },

    // Ping text under each name: the host's measured round trip to each guest (Net.links), which
    // guests receive too. The host itself has no ping to show.
    pings() {
        for (const s of this.slots) {
            if (!s.ping || !s.id) {
                continue;
            }
            const p = Net.roster.find(r => r.id === s.id);
            const link = Net.links[s.id];
            const text = p && p.host ? 'Host' : link && link[0] >= 0 ? link[0] + ' ms' : '… ms';
            if (s.ping.textContent !== text) {
                s.ping.textContent = text;
            }
        }
    },

    frame(now) {
        if (!this.on) {
            this.looping = false;
            return;
        }
        const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
        this.last = now;
        const t = now / 1000;
        const S = CONFIG.lobbyStage;
        const cam = this.camera;
        if (cam.aspect !== innerWidth / innerHeight) {
            cam.aspect = innerWidth / innerHeight;
            cam.updateProjectionMatrix();
        }
        // Reduced motion: players stand still (no sway, no ready hop).
        const still = Settings.reducedMotion();
        for (const s of this.slots) {
            if (s.avatar) {
                const r = s.record;
                s.hop = still ? 1 : Math.min(1, s.hop + dt / S.hopTime);
                r.pos.set(s.x, s.h + Math.sin(Math.PI * s.hop) * S.hop, s.z);
                // Three-quarters to the camera (S.turn), with a slow idle sway of the body and head.
                const face = Math.atan2(-(cam.position.x - s.x), -(cam.position.z - s.z)) + S.turn;
                r.yaw = face + (still ? 0 : Math.sin(t * 0.55 + s.i * 1.7) * 0.18);
                r.pitch = still ? 0 : Math.sin(t * 0.4 + s.i) * 0.06;
                s.avatar.update(dt);
            }
            if (s.plate) {
                // The front player's plate hangs under their podium, so it never covers the back
                // row; everyone else's floats over their head.
                const front = s.i === 0 && s.avatar;
                const v = front ? this._v.set(s.x, 0, s.z + S.plateFront) : this._v.set(s.x, s.h + (s.avatar ? S.plateY : 0.6), s.z);
                v.project(cam);
                const x = (v.x + 1) / 2 * innerWidth;
                const y = (1 - v.y) / 2 * innerHeight;
                s.plate.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, ${front ? '0' : '-100%'})`;
            }
        }
        renderer.render(this.scene, cam);
        Perf.pass();
        requestAnimationFrame(n => this.frame(n));
    },

    CROWN: '<svg class="lCrown" viewBox="0 0 24 16" aria-label="Host" role="img"><path d="M2 14 1 3.5l6 4.5 5-7 5 7 6-4.5L22 14z" fill="currentColor"/></svg>'
};
