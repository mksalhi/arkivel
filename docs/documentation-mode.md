# documentation preset

Set `ARKIVEL_PRESET=docs`, rebuild, and restart. Collections are enabled automatically. Articles, accounts, the editor, permissions, and the database are the same as in a wiki.

1. sign in as an administrator and choose **Finish setup** under **Admin → Setup** (`/admin/setup`)
2. write and publish articles with the normal editor
3. add a row to the `documentation` collection for each article and link them
4. set **version**, **section**, **topic key**, and **reading order** on each row

The home page groups published pages by section. In Folio, open Chapters to switch versions or jump to a page. Wiki, Editorial and Compact keep those controls in the sidebar. Versions sort with the highest label first (`v2.0` before `v1.0`), so keep labels consistently formatted. Previous and next links follow reading order within the selected version.

Use one article per version and the same topic key for equivalent pages. Switching versions opens that topic when it exists, otherwise the version overview. Only linked, published articles appear. The index omits password-protected pages and redirects. An empty installation offers setup to admins.

All four skins work with documentation. Set the default with `NEXT_PUBLIC_ARKIVEL_SKIN`.
