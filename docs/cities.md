# The cities

The game has the 20 largest cities of Greece: Athens, Thessaloniki, Patras, Heraklion, Larissa, Volos, Ioannina, Chalcis, Serres, Trikala, Alexandroupoli, Xanthi, Kalamata, Katerini, Agrinio, Rhodes (the city, not the island), Chania, Kavala, Komotini and Lamia. They run on the same code. What a city needs of its own is data, a list of facts, and the few buildings and corners that everybody knows.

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

The map is part of the project: the site cannot be built without it. The first data of Thessaloniki came from an OpenStreetMap planet file of December 2026, in the same form that `npm run fetch` leaves behind. Two builds from the same data can differ in the last digit of a few numbers, in a handful of files: that is no reason to commit them, since every rebuilt map stays in the history of the project for good.

## Where OpenStreetMap has few houses

It has 219 of Agrinio's houses and some 450 of Komotini's 10,000. The rest are outlines that Microsoft found on aerial pictures, which [Overture Maps](https://overturemaps.org) gives out under the ODbL. They become one more tile in `data/<city>`, after the fetch and before the map. Every town had its own trouble with them, so there is a script for each in `tools/houses/`, and each says at its top what it reads and how it is run. All of them leave out what OpenStreetMap already has and what would stand in a street. For a new town `overture.py` fetches the outlines and one of these does the rest:

- `chalcis.mjs`, `alexandroupoli.mjs`, `larissa.mjs`, `lamia.mjs`: no more than that
- `ioannina.mjs`, `trikala.mjs`: the same, and in Trikala the roads and the boundary end where the map does
- `kalamata.mjs`: moves the outlines to where the streets are, and makes separate houses of long rows
- `komotini.py`: fetches them itself, and marks the open country as fields. It needs `pip install pyarrow shapely`
- `agrinio.mjs`: numbers half of the houses, counted from the middle of town, because passengers and orders need addresses. Where the pictures show nothing along the streets of the centre (the houses there stand too close together to be told apart) it makes some up, about 1,100
- `volos.mjs`: fills such gaps with about 600 guesses, and lays grass where nobody built

A few towns got theirs without a script. In Katerini 10,679 outlines were added, and 705 houses more in the blocks round the square are made up: a row along the street where neither map has any but there are shops and house numbers. Kavala got about 6,000, Xanthi 9,600, Chania 11,500, and the south of Rhodes some 400. The 930 of Serres are in `tools/serres-extra.json`.

The outlines say nothing about height, so `floors` in `tools/towns.mjs` decides, and most heights in these towns are a guess. `credit: true` in the city's entry puts Overture Maps and Microsoft next to OpenStreetMap on the map in the game. The licence asks for that.

## Adding one

1. `tools/cities.mjs`: its middle, its corner and size in chunks, its boundary in OpenStreetMap, and where a shift begins. Give `lights` a range that no other city uses. This entry and the small map below are all that the menu needs.
2. `tools/towns.mjs`: where the old quarters are, how high and how grandly people build where the data does not say, names everybody uses, and the corrections to the ground. What else it can say is below.
3. Fetch and build the map, as above.
4. Its famous buildings, in a file of its own in `tools/`: `patras.mjs`, `volos.mjs` and so on, but `salonica.mjs` for Thessaloniki, `candia.mjs` for Heraklion, `canea.mjs` for Chania, and `famous.mjs` and `centre.mjs` for Athens. What stands in the open is in `src/world/`, under the same names, and for Athens in `syntagma.js`, `omonoia.js` and `monuments.js`.
5. Search for `here({` and answer for the new city: colours of the houses (`tools/geo.mjs`), the colour of its cabs, buses, metro, Christmas lights, cafes, what passengers say, the radio.
6. `server/spawns.ts`: about a dozen starting points within 1.2 km of each other, so that cabs meet, each next to a main road.
7. `deploy/caddy/Caddyfile` (`@files`) and `deploy/up.sh` (the city's version) name the map folders one by one.

## What a city can say in `tools/towns.mjs`

All of this is optional.

**How far the town goes**, where the municipality is far larger:

- `limits`: an outline to use in place of the boundary of the municipality (Larissa, Katerini, Komotini)
- `edge`: the same, and beyond it only the houses are drawn, as seen from afar. Fares go no further either (Ioannina)
- `keep`: a ring; whatever the map data has wholly outside it is left out. Heraklion's box is large because Knossos and the airport are far from the centre, and this drops the hills and greenhouses around them
- `drop(e)` leaves an element out, `mend(e)` puts wrong or missing tags right. Behind the ring road of Patras only the hills are drawn, which keeps its map small

**What the ground is.** Open ground is paved, as between the houses of Athens, unless one of these says otherwise:

- `meadows`: what is not built on outside the centre is grass (Ioannina)
- `pavement`: open ground is grass, except inside these outlines, on car parks and on squares (Alexandroupoli)
- `country: true`: everything away from the houses is grass, see `tools/country.mjs` (Xanthi)
- `farms: true`: what the map calls farmland is drawn as grass without trees (Katerini, Komotini)
- `green`: rings with a kind of ground, for land that the map data leaves blank (the ditch and the bastions of Heraklion, the site of Knossos)
- `sand: true`: beaches are bare ground. `beach`: sand slopes into the sea instead of a quay (Kalamata)
- `paved`: names of squares that the map calls parks. `areas`: squares that it does not have

**Trees**: `trees` and `planes` plant single ones, `woods` whole slopes, `gardens` some in the yards. `tree(x, z, r)` says what kind stands somewhere (the palms of Psilalonia in Patras), and `open` keeps them away from the front of a landmark.

**House numbers**, where the map has next to none: `count` numbers the houses of streets without any, except those it names (Komotini, Xanthi), and `counted: true` counts out every street (Lamia). The numbers are invented, the streets are not.

**Water.** `sea` closes the outline of a coast. The surface always lies at 0:

- `water`: the name of a wide river in the map, drawn as a sea is (the Pineios in Larissa). A street that crosses it is land there, which makes the bridge a dam. Nobody sees it from a car
- `river`: a narrow one. `tools/river.mjs` cuts its bed into the ground and `src/world/river.js` draws it (the Lithaios in Trikala)
- `lake`: the name of a lake (Ioannina)
- `level`: how high the water of a river or lake is above the sea. All heights are counted from there
- `strait`: a city on both sides of the water gives its shores in the order in which one goes round it (Chalcis)
- `rise(x, z, d, front)`: how high the land may be `d` metres from the water, where a hill stands right at the sea. Everywhere else it is held low along the shore, to `front`, because the heights are blurred there. Without it a rock like that of Panagia in Kavala is drawn down to a beach
- `shore(heights)`: sets the height of single quays
- `decks`, with `decks: true` in `tools/cities.mjs`: bridges that have water or streets under them. `tools/decks.mjs` takes them out of the ground and writes `decks.json`; `src/world/decks.js` tells whoever drives whether they are up there (`city.stand` instead of `city.H`); `src/world/chalcis.js` draws them. Any other bridge is still a street on the ground

**An old town within walls.** `tools/ramparts.mjs` finds the walls, and `LOOK` in `src/world/ramparts.js` says what they are built of:

- `walls`: `[most, less, castle]`, how high they stand in metres where the map does not say. `gates`: where one goes through them. `castle`: how high the walls of a castle are
- `alike`: where every house is an old one of three floors at most, whatever the map says of its size
- `walkers`: streets that the map opens to residents for a few hours, and that are full of people the rest of the day. Nobody drives there
- `gone`: outlines to leave out, because a street runs through them (whoever drives there would hit a wall) or because they are no houses

In `src/world/blocks.js`, `WALLED` is the ring inside which old houses are of cut stone with flat roofs (`STONE`) and the lanes are paved: that is Rhodes. The gates in `tools/rhodes.mjs` (`gate`) are real openings, and the traffic goes through them.

In `tools/cities.mjs`, `range` gives a part of the horizon a finer grid and clearer air (`src/world/olympus.js`): Olympus from Katerini, with snow by the month.

## Notes on single cities

- **Chalcis**: the current under the old bridge turns every six hours of the city's clock, which is five minutes (`flow` in `src/world/sea.js`).
- **Ioannina**: the lake lies 465 metres up. The island can be seen, but no street leads there.
- **Xanthi**: the Kosynthos is one line in the map data. `tools/kosynthos.mjs` holds that line, where its bridges are and how high the bed lies; `src/world/xanthi.js` lays stones and water in it. A road over the river lies on a dam with arches, not on a real bridge.
- **Patras**: the suburban railway has stations that are places to go to, but no trains run. The villages above the ring road are missing, and so is Antirrio: the bridge can be seen from everywhere along the shore, not driven over. The carnival is only in what people say.
- **Trikala**: its buses have no numbers, since OpenStreetMap has no routes of the town. Nor do those of Kalamata.

## What is missing

All cities but Athens still lack:

- Recorded voices for their own lines. They show as text, or are read by a live voice for those who talk to the passengers. `tools/voice-lines.mjs` makes them, with a key for ElevenLabs.
- Their local radio stations: only the ones heard in the whole country play.
- Closed streets: the street markets and the marches (`src/game/shut.js`) are only in Athens. So is the car-free centre for the bicycle (`src/bicycle/`).

The landmarks of the 18 cities after Thessaloniki were modelled from outlines, published measurements and descriptions, without photographs to check them by. Colours, facades and the heights of the smaller ones are often a guess. What to look at first:

- **Larissa**: the cathedral and its bell tower, the station, the theatres, the museums, the statues and the Sculpted River
- **Kalamata**: the metal of the cathedral's dome, the colours of the Dance Megaron and the museums, which engine stands on which track, where the two busts are on the square
- **Chania**: where the bell tower and the minaret of Agios Nikolaos stand
- **Agrinio**: the outlines of the town hall and of the Kamposiora warehouse, which no map has

## Where the shapes come from

Streets, houses, trees and stops are from OpenStreetMap, © OpenStreetMap contributors, under the ODbL; the game says so on the map. Houses that it lacks are from Overture Maps, © Overture Maps Foundation and Microsoft, under the ODbL as well: in every city but Athens, Thessaloniki, Patras and Heraklion. Famous buildings are modelled by hand from published measurements. Photographs and Street View may be looked at, but nothing is taken out of them.
