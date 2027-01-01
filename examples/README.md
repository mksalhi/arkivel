# Read-only examples

[Browse all six examples](https://arkivel.com/#examples). Each one renders the app’s reader, collections or media components at build time. The Worker serves those pages and answers searches, graph requests, catalogue queries and local mood picks from a snapshot. Visitors can change filters and views. Wiki and documentation examples remember a reader’s skin in a cookie on that example’s subdomain. Visitors cannot create accounts or edit data.

| Build name | Preset | Contents |
| --- | --- | --- |
| [wiki](https://wiki.arkivel.com/) | `wiki` | Linked field notes, recipes and film logs from Muscat |
| [docs](https://docs.arkivel.com/) | `docs` | Selected Arkivel guides from tags `v2.0.0` and `v1.1.0` |
| [media](https://media.arkivel.com/) | `media` | A watchlist with episode progress and local recommendations |
| [study](https://study.arkivel.com/) | `course-workspace` | Four courses, lecture notes and an assignment calendar |
| [notes](https://notes.arkivel.com/) | `notes-and-tasks` | A print journal, reading list and tasks |
| [team](https://team.arkivel.com/) | `team-knowledge-base` | The North Pier ferry pilot, handovers and a launch board |

## Build one example

Use a clean checkout with Node.js 24, npm, Bash, PostgreSQL 16 tools (`initdb`, `pg_ctl`, `createdb`) on the path and Wrangler 4 for previews. For docs, the two release tags must be available locally.

```sh
npm ci
bash examples/build.sh study
wrangler dev --local --config examples/wrangler.jsonc
```

The script starts a temporary PostgreSQL server on loopback, applies the app migrations, seeds the selected preset and exports it. It uses its own database URL and stops and deletes the temporary database on exit. The deployed example needs only the Worker and its static assets. The media example uses the bundled catalogue and loads artwork from TMDB.

Build one example at a time. Each build replaces `examples/out`, `examples/public` and `examples/snapshot.json`. All exported content is public. Keep real user records, backups and credentials out of the fixtures. Rebuild to refresh dates or publish changes to the data.
