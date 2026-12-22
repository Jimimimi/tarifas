# Ταρίφας

A game about driving a cab in Athens, on the real map of the city. Half of it is driving, half is telling passengers stories that never happened.

    npm install
    npm run dev        # http://localhost:5180, and http://localhost:5180/admin

Keys go in `.env.keys` (see `.env.example`). Without them you can drive, but nobody talks. With them the game asks for the microphone and does not start without it. `/admin` opens once `ADMIN_PASSWORD` is set. At home the database is a folder, `.data/db`, and needs no setup.

`npm run phone`, next to `npm run dev`, opens the game to phones on the same Wi-Fi.

`npm run city` is the server of the shared city (`docs/multiplayer.md`), and `npm run robots -- --n 120` fills it with pretend drivers. The game does not use it yet. `npm test` runs its tests.

`deploy/` puts everything on a server of our own. `first-boot.sh` goes into the "user data" of a new droplet, which then puts every new commit of its branch online by itself (`up.sh`). Keys and passwords are in `/srv/env` there; after changing them: `rm /srv/tried && systemctl start follow`.

## Where things are

- `src/` the game itself, plain JavaScript and three.js. `src/main.js` starts it.
- `app/(game)` the page it runs in, `app/admin` questions, stories, statistics and keys for friends, `app/(text)/aporrito` what is kept and how to delete it.
- `app/talk` speech, replies and verdicts. `app/play` what is written down about a shift. `app/prompts` what passengers may bring up.
- `lib/` the server's side of all that: `play.ts` the record, `guard.ts` cookies and limits, `friends.ts` the keys for friends, `talk/` the voices and Claude, `stats.ts` the numbers in `/admin`, `live.ts` who is driving now and where in the game (the front page shows it from three players up), `log.ts` notes on how the game goes for people, and the file with everything that `/admin` offers for download.
- `db/schema.ts` the tables. After changing it: `npx drizzle-kit generate`, then `npm run db`.
- `public/map`, `public/photo`, `public/voices` and `public/icons/athens.svg` are made by the scripts in `tools/` and are part of the project: the site cannot be built without them.

## Putting it on Vercel

1. Make a project from this folder. `vercel.json` has the settings. The three folders in `public/` are about 185 MB, more than the 100 MB that `vercel deploy` uploads on the Hobby plan, so deploy from a Git repository or use Pro.
2. Add a Postgres database: Storage, then Neon. It must end up in `DATABASE_URL`. The tables are made during the build.
3. Set `ANTHROPIC_API_KEY`, `ELEVENLABS_API_KEY`, `TYPESAFE_API_KEY`, `ADMIN_PASSWORD` and `SESSION_SECRET` (`openssl rand -hex 32`).

Every conversation costs money, and anybody can play. `lib/guard.ts` stops one player at 150 answers a day and everybody together at `DAILY_ANSWERS` (3000 when not set). In `/admin/friends` you make links for friends, who can go on after that, up to 300 answers a day with each, and take them back. Set spending limits at Anthropic and ElevenLabs as well.
