# The cities

The game has Athens (`athens`), Thessaloniki (`thessaloniki`) and Katerini (`katerini`). They run on the same code. What a city needs of its own is data, a list of facts, and the few buildings and corners that everybody knows.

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

## Adding one

1. `tools/cities.mjs`: its middle, its corner and size in chunks, its boundary in OpenStreetMap, and where a shift begins. Give `lights` a range that no other city uses. This entry and the small map below are all that the menu needs.
2. `tools/towns.mjs`: where the old quarters are, how high and how grandly people build where the data does not say, names everybody uses, and the corrections to the ground.
3. Fetch and build the map, as above.
4. Its famous buildings: `tools/salonica.mjs` for Thessaloniki, `tools/katerini.mjs` for Katerini, `tools/famous.mjs` and `tools/centre.mjs` for Athens. What stands in the open is in `src/world/salonica.js`, `katerini.js`, `syntagma.js`, `omonoia.js` and `monuments.js`.
5. Search for `here({` and answer for the new city: colours of the houses (`tools/geo.mjs`), the colour of its cabs, buses, metro, Christmas lights, cafes, what passengers say, the radio.
6. `server/spawns.ts`: about a dozen starting points within 1.2 km of each other, so that cabs meet, each next to a main road.
7. `deploy/caddy/Caddyfile` (`@files`) and `deploy/up.sh` (the city's version) name the map folders one by one.

## Where the shapes come from

Streets, houses, trees and stops are from OpenStreetMap, © OpenStreetMap contributors, under the ODbL; the game says so on the map. Famous buildings are modelled by hand from published measurements. Photographs and Street View may be looked at, but nothing is taken out of them.

## Small towns

OpenStreetMap has few of the houses of Katerini, and hardly one in its centre. Three things fill the gap, all in what `data/katerini` holds:

- 10,679 outlines come from Overture Maps (Microsoft's footprints from aerial pictures, under the ODbL as well). `credit` in the city's entry adds the name to the line on the map.
- 705 more in the blocks round the square are made up: a row of houses along the street where neither map has any but there are shops and house numbers. The streets are real, these houses are not.
- `landuse=farmland` covers what is open for a long way. It is drawn as grass without trees.

`outline` in `tools/towns.mjs` is the edge of the town, for municipalities that are mostly fields. `range` in `tools/cities.mjs` gives a part of the horizon a finer grid and clearer air (`src/world/olympus.js`): Olympus, with snow by the month.

## What Thessaloniki and Katerini do not have yet

- Recorded voices for its own lines. They show as text, or are read by a live voice for those who talk to the passengers. `tools/voice-lines.mjs` makes them, with a key for ElevenLabs.
- Its local radio stations: only the ones heard in the whole country play.
- Closed streets: the street markets and the marches (`src/game/shut.js`) are only in Athens.
