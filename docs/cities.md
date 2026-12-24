# The cities

The game has Athens (`athens`), Thessaloniki (`thessaloniki`) and Larissa (`larissa`). They run on the same code. What a city needs of its own is data, a list of facts, and the few buildings and corners that everybody knows.

## How a city is chosen

`tools/cities.mjs` has the list, `CITY` is the one that runs, and `here({ athens: ..., thessaloniki: ... })` picks what belongs to it. A city is chosen once, when a page, a worker or a tool starts:

- a page takes `?city=thessaloniki`, otherwise what was last chosen in the menu, otherwise Athens. The menu (`src/ui/cities.js`) reloads the page to change it. It shows whatever is in the list, in alphabetical order, with `el` as the name and `public/icons/<id>.svg` as the picture, and has room for 20 or so on one screen, also on a phone
- a worker is told by its name
- a tool takes it from the environment: `CITY=thessaloniki npm run map`

Only the city server knows all of them at once. Each driver says in `join` which `town` they drive in, and only meets who drives in the same one. Licences and queue are shared.

Coordinates are metres from the middle of each city, x to the east and z to the south. So a place in one city means nothing in the other: whatever has a fixed place goes through `here()`.

## Making its map

    CITY=thessaloniki npm run fetch                    # OpenStreetMap, into data/thessaloniki (not in git)
    CITY=thessaloniki node tools/fetch-dem.mjs         # heights
    CITY=thessaloniki npm run map                      # public/map-thessaloniki, about a minute
    CITY=thessaloniki node tools/small-map.mjs         # public/icons/thessaloniki.svg, for the menu

`CITY=thessaloniki npm run map -- --famous` makes only the modelled buildings again, in a few seconds.

The map is part of the project: the site cannot be built without it. The first data of Thessaloniki came from an OpenStreetMap planet file of December 2026, in the same form that `npm run fetch` leaves behind.

Where OpenStreetMap has few of the houses, `CITY=larissa node tools/overture.mjs` adds the ones it lacks before the map is built. It reads `data/<city>/overture.ndjson`, the buildings of [Overture Maps](https://overturemaps.org) in the city's box: outlines that Microsoft drew from aerial pictures. Larissa got 8,439 of its 16,000 that way.

### A river

The Pineios runs through Larissa. `river` in `tools/towns.mjs` is what the map calls its water, and `level` how high that lies above the sea: all heights are measured from there, so the river is at 0 like the sea of Thessaloniki, and `tools/sea.mjs` and `src/world/sea.js` serve both. A street that crosses the water is land there, which makes the bridge a dam. Nobody sees it from a car.

`limits`, also in `tools/towns.mjs`, is an outline to use in place of the boundary of the municipality, when that goes on for miles of fields.

## Adding one

1. `tools/cities.mjs`: its middle, its corner and size in chunks, its boundary in OpenStreetMap, and where a shift begins. Give `lights` a range that no other city uses. This entry and the small map below are all that the menu needs.
2. `tools/towns.mjs`: where the old quarters are, how high and how grandly people build where the data does not say, names everybody uses, and the corrections to the ground.
3. Fetch and build the map, as above.
4. Its famous buildings: `tools/salonica.mjs` for Thessaloniki, `tools/larissa.mjs` for Larissa, `tools/famous.mjs` and `tools/centre.mjs` for Athens. What stands in the open is in `src/world/salonica.js`, `larissa.js`, `syntagma.js`, `omonoia.js` and `monuments.js`.
5. Search for `here({` and answer for the new city: colours of the houses (`tools/geo.mjs`), the colour of its cabs, buses, metro, Christmas lights, cafes, what passengers say, the radio.
6. `server/spawns.ts`: about a dozen starting points within 1.2 km of each other, so that cabs meet, each next to a main road.
7. `deploy/caddy/Caddyfile` (`@files`) and `deploy/up.sh` (the city's version) name the map folders one by one.

## Where the shapes come from

Streets, houses, trees and stops are from OpenStreetMap, © OpenStreetMap contributors, under the ODbL; the game says so on the map. Part of the houses of Larissa are from Overture Maps (Microsoft ML Buildings, ODbL), which it says there too. Famous buildings are modelled by hand from published measurements. Photographs and Street View may be looked at, but nothing is taken out of them.

## What Thessaloniki and Larissa do not have yet

- Recorded voices for its own lines. They show as text, or are read by a live voice for those who talk to the passengers. `tools/voice-lines.mjs` makes them, with a key for ElevenLabs.
- Its local radio stations: only the ones heard in the whole country play.
- Closed streets: the street markets and the marches (`src/game/shut.js`) are only in Athens.
- Photographs to check Larissa by. Outlines and places are from the map, but the looks of the cathedral and its bell tower, the station, the theatres, the museums, the statues and the Sculpted River are a guess.
