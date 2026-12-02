# SporeBound

**a fungi dungeon roguelite** — first person shooter where you fight through a branching dungeon with guns grown out of mushrooms

## About

SporeBound runs straight in the browser. You start a run, pick your path through a randomly generated map of rooms and then walk into each one in first person. Get through 12 stages and beat the boss and thats a run.

Built with plain JavaScript and three.js, no frameworks or build step.

## Inspiration

- **[Castanzakannon](https://github.com/BALCER1/Castanzakannon)** — a top down roguelike I made last year with Niall Concannon and Giuseppe Castagna. SporeBound is me taking that kind of game into 3D
- **Slay the Spire** — the branching run map where you choose your route through combat, elite, shop and rest rooms
- **Risk of Rain 2** — fast movement and weapons with a primary and alt fire that play completely differently
- **mushroom themed games** — the glowy bioluminescent spore look that the whole game is based around

## Weapons

| Weapon | Type | Alt fire |
|---|---|---|
| Puffcap Blunderbuss | shotgun | hold to charge a bigger blast |
| Morel Carbine | auto rifle | 3 round burst |
| Amanita Longshot | sniper | scope in |
| Chanterelle Eagles | dual bladed revolvers | throw them, roots burst out of you to catch them and haul them back |

Each gun is modelled and animated fully in code and shows its ammo on the gun itself, like the spore vial on the carbine draining as you shoot.

## Enemies

| Enemy | What it does |
|---|---|
| Shellcap | armoured hunter that calls its pack, shield bashes and regrows its shell |
| Capling | small armoured colony worker, swarms you with its colony and gets bloodthirsty |
| Hoardmane | rare hulking mini-boss with a towering pile of scavenged trash on its back. Hangs back, rummages through the pile and throws spore bombs, slime that slows you, poison gas, rocks and logs, bear traps across your path, or a handful of live Caplings, and eats mushrooms to heal. It predicts where you're going, keeps its back to walls and runs away fast if you rush it. Its front is armoured, so get round and shoot the pile. Rip the pile open and it goes berserk |

## Controls

| Key | Action |
|---|---|
| WASD | move |
| Shift | sprint |
| Space | jump |
| Left / Right click | fire / alt fire |
| R | reload |
| F | inspect |
| 1-4 / scroll | switch weapon |
| E | open door |
| M | map |
| Esc | pause |

## Running it

Play it at **https://balcer1.github.io/SporeBound/**, or run it locally:

```
git clone https://github.com/BALCER1/SporeBound.git
```

Open `index.html` in a browser and hit Singleplayer. You need internet the first time since three.js loads from a CDN. If the mouse wont lock open it in its own tab.

## Current state

**Working:** movement, full run loop from menu to boss, random map, all 4 weapons, settings (video, gameplay, key binds, interface with UI scale, reduced motion and crosshair, audio), light and dark menus, menu sounds, co-op lobbies, player health and death, Shellcap and Capling enemies in combat and elite rooms, the rare Hoardmane (more common deeper in the run)

**Still to do:** more enemy types (swarmers, bloaters), real rooms, items, healing, shop/events, gameplay sound and music, the boss

## Author

**Daniel Balcerzak** — [GitHub](https://github.com/BALCER1)
