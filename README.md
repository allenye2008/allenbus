# Allen Bus

Two bus modes for [Subway Builder](https://www.subwaybuilder.com): **Local Bus** and **BRT**.
Built for Subway Builder 1.7.2 and written to behave the same on the 1.8 beta.

> **Status: 0.2.0, built for Subway Builder 1.7.2, not yet tested in game.**
> It has only been checked offline against the game's modding code; nobody has
> played with it yet. Numbers may still change. Compatibility with 1.8.x is
> being checked.

## The buses

Both buses come in two sizes. Pick the size per route.

| | 60 ft articulated (default) | 90 ft bi-articulated |
|---|---|---|
| Riders | 200 | 300 |
| Price | $1.0M | $1.5M |
| Running cost | $120/hr | $150/hr |

| | Local Bus | BRT |
|---|---|---|
| Lane cost | $1,000/m (painted lanes) | $5,000/m (dedicated corridor) |
| Top speed | 65 mph | 65 mph |
| Road snapping | Yes, capped at the road's speed limit | Yes, capped at the road's speed limit |
| Grade crossings | Free, 35 mph within 150 m | Free, 35 mph within 150 m |
| Platforms | 73–133 ft | 73–133 ft |

- **On a road** (draw with Road Snap on), buses run at the road's speed limit.
- **On their own lane**, they run up to 65 mph and slow to 35 mph near crossings.
- **On 1.8**, Local Bus and BRT can share each other's lanes, and both may cross
  highways at grade. 1.7.2 ignores these settings.

### Why every bus holds at least 200

Subway Builder moves riders in groups of up to 200 and only lets a group board if
the whole group fits. A vehicle that holds fewer than 200 strands the biggest
groups at the stop, so the smallest bus here is a 60 ft articulated bus with
room for 200.

## Install

1. Download or clone this repository.
2. Put the `allenbus` folder in your mods folder:
   - macOS: `~/Library/Application Support/metro-maker4/mods/`
   - Windows: `%APPDATA%\metro-maker4\mods\`
   - Linux: `~/.config/metro-maker4/mods/`
3. Restart Subway Builder and enable **Allen Bus** in Settings > Mods.

In game the buses are called **Local Bus** and **BRT**. Their internal ids are
`allen-local-bus` and `allen-brt`, so Allen Bus can run alongside Mode Manager or
Dan Trains Abridged without replacing their buses.

## Known limitations

- Elevation cost multipliers (tunnels, viaducts) may only affect build cost on
  1.8; on 1.7.2 the game appears to use its global multipliers instead.
- Train type ids (`allen-local-bus`, `allen-brt`) are saved in your games and
  will not change, so saves keep working across updates. If the mod is disabled,
  tracks built with it show the raw id instead of the bus name.

## Credits

- **Matt Lydon**, [Mode Manager](https://github.com/Mpfk/subway-builder-mode-manager)
  (GPL-3.0-or-later): the original Local Bus and BRT definitions.
- **DanielD1909**, [Dan Trains Abridged](https://github.com/DanielD1909/danTrains-Abridged)
  (MIT): adapted versions of those definitions.
- A few values are modeled on Subway Builder's stock tram and light rail.

Full notices are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
This is an unofficial fan mod and isn't affiliated with Subway Builder's developers.

## Changes from the original definitions

Modified by Allen in 2026:

- Kept only Local Bus and BRT (internal ids `allen-local-bus` and `allen-brt`);
  removed every other train type and all edits to the game's built-in types and
  global constants.
- Buses are 2–3 sections of 9.15 m (60 ft or 90 ft) at 100 riders per section.
- Top speed 65 mph (California freeway limit for a bus that isn't towing).
- Turned road snapping (street running) back on; added light-rail-style crossing
  speed limits; free grade crossings; highway crossings allowed on 1.8.
- Platforms sized for 60 ft to 120 ft buses plus the game's 4 m buffer.
- Bus price $500k per section; seats and doors set for the 1.8 dwell model.
- Local Bus lanes $1,000/m, with tunnel and viaduct multipliers raised so those
  structures cost the same as BRT's on 1.8.
- Fixed the loader so it stops cleanly if the modding API is missing.

## License

GNU General Public License v3.0 or later. See [LICENSE](LICENSE).
