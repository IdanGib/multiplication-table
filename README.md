# multiplication-table

**[Open the web app](https://idangib.github.io/multiplication-table/)** · **[Add to Chrome](https://chromewebstore.google.com/detail/%D7%9C%D7%95%D7%97-%D7%94%D7%9B%D7%A4%D7%9C-%C2%B7-multiplication/cncaeeidhndpaljaljjnoanholfgggcj)**

An interactive multiplication table (לוח הכפל) for young readers. The answer is a sheet that you pull over the table: 7 × 8 covers 8 rows of 7 numbers, so children see where 56 comes from. The column, the row and the answer each have their own color. An eye button hides the answer for guessing, and a settings page makes the sheet elastic, changes the colors and shares the table.

Hebrew RTL page around an LTR board. Vanilla TypeScript, styled with Tailwind CSS 4 + daisyUI 5 (`igtimetable` theme), built with Vite. No runtime dependencies. The font, [Fredoka](https://github.com/hafontia/Fredoka-One) (SIL Open Font License 1.1), and the share icons, from [Bootstrap Icons](https://icons.getbootstrap.com/) (MIT) and, for Google Classroom, [Simple Icons](https://simpleicons.org/) (CC0), are bundled, so nothing loads from other sites.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The web page around the table |
| `extension.html` | Share page for the app and the Chrome extension, with its own preview image (`public/og-extension.jpg`) |
| `privacy.html` | Privacy policy (Hebrew and English), at `/multiplication-table/privacy.html` |
| `src/table.html` | The table's markup, shared by the page and the extension |
| `src/main.ts` | Builds the board and handles picking, pulling, clearing, hiding the answer and the texts |
| `src/motion.ts` | Draws everything that moves: the sheet, its markers, the equation tiles and the eye |
| `src/grip.ts` | How a finger holds the sheet, from the press until it lets go |
| `src/spring.ts`, `src/shapes.ts` | The spring behind each movement, and the shapes of the sheet and the eye |
| `src/themes.ts` | Every color theme: its four colors |
| `src/languages/` | Every text: a file for each language, and the list of languages in `index.ts` |
| `src/page-language.ts` | Finds the language of the open page |
| `src/settings-page.html`, `src/settings-page.ts` | The settings page over the table |
| `src/share.ts`, `src/google-classroom.svg` | The share button on the settings page: the link, the message and every way to share them, with the brands' colors |
| `src/settings.ts` | Remembers the settings on the device and applies the chosen theme |
| `src/page.ts` | Applies the chosen theme to `extension.html` and `privacy.html` |
| `src/offline-worker.ts` | The service worker, published as `sw.js`: keeps a copy of the table on the device and asks the site for a newer one |
| `src/offline.ts` | Starts the worker from `index.html`, and replaces an open table when a newer version has arrived |
| `src/styles.css` | The design tokens (the `igtimetable` theme and `@theme`), the table's three layouts and the list of files Tailwind scans |
| `extension/` | Chrome extension: `popup.html` (the table at 400 × 590 px), `popup.ts` (opening animation) and `public/manifest.json` |
| `vite.extension.config.ts` | Builds the extension into `dist-extension/` and copies its icons from `branding/` |
| `vite.languages.ts` | Puts the texts into `index.html` and `extension.html`, and writes the web app manifest |
| `vite.offline-list.ts` | Writes `offline.json`: the table's version and the files it needs |
| `vite.theme-limits.ts` | Stops either build when a color theme would be hard to read |
| `public/` | Favicons, home-screen and maskable icons, share images |
| `branding/` | Chrome extension, iOS and Android icons and store graphics ([branding/README.md](branding/README.md)) |
| `.github/workflows/deploy.yml` | Builds and deploys to GitHub Pages on every push to `main` |

## Behavior

- Pulling across the table takes the sheet along with the finger or pointer and picks both factors. Pulling along a header changes only its own factor. A press sends the sheet straight to the pressed number. A pull picks it up there without a jump and keeps it under the finger, and when the finger lets go on the move, the sheet carries on into the square ahead (`src/grip.ts`). With the elasticity turned on in the settings, the sheet stretches to the finger instead. Past the table's edges it resists, then springs back.
- Tapping a number in the table picks both its factors. Tapping a header picks its factor and keeps the other; with one factor, the sheet covers that whole column or row.
- The × corner clears the selection.
- The line under the equation says what to do next, then describes the answer ("8 שורות, 7 בכל שורה").
- The eye button, or a tap on the answer itself, hides the answer and shows it again. While it is hidden, every number leaves the table and only empty notebook squares stay, so pulling the sheet around never uncovers one. Screen readers don't say the numbers either.
- Every number is a button, so the keyboard and screen readers can do everything that pulling does.
- All movement runs on damped springs and stops when they settle. The springs have just enough damping not to bounce: everything keeps the speed it already has and lands softly, and nothing bulges or stretches. With the elasticity on, everything sets off just as fast, then bounces and wobbles like rubber. With reduced motion, everything moves at once and in whole cells.
- The round button in the top right corner opens the settings page (`#settings`) and leads back from it: its two dots whirl and stretch into an arrow. The page has the elasticity switch, which starts off, and a circle for each color theme, in its row and answer colors. The choices are kept in `localStorage`, and the share and privacy pages use the chosen theme too.
- The share button on the settings page lets the ways to share pop out: WhatsApp, Facebook, X, Telegram, Threads, Google Classroom, email, copying, and the device's own share sheet where the browser has one. All of them share the link to `extension.html` with a short message, except Facebook and Classroom, which take only a link. They are plain links to each service's share address, so no outside script runs and the extension still needs no permissions. The extension's popup leaves the share sheet out, because a popup closes as soon as it loses the focus. Phones and tablets leave Facebook and Classroom out: the Facebook app takes over every facebook.com address and shows its feed for this one, and Google shares to Classroom from a phone only through the share sheet.
- Faint squared paper, like a math notebook, lies under every screen and page (`.paper` in `src/styles.css`), in the theme's text color. On the table its squares are the table's own, so every number sits in one.
- The panel is a bar at the top edge of the screen, with a color of its own. iOS continues such a bar behind the clock when the app opens from the home screen, in every theme.
- When everything fits on the screen, nothing moves: the page has iOS's bounce turned off. On a screen too low for the table, the whole page scrolls as one.
- The table fits its own box: the equation above the table, the same but smaller in a short box, or side by side in a wide one.

## Offline and updates

The table works without internet, in the browser and from the home screen, once it has been opened with internet. The share page and the privacy page don't: the worker leaves them to the internet.

- Every opening asks the site for `offline.json`. If its version isn't saved yet, the worker downloads that version whole and opens it. After 2 seconds without an answer the saved copy opens, and the download goes on.
- A table that comes back to the screen asks again, because phones bring it back without opening it anew.
- An open table is replaced when a newer version has arrived: at once if nobody has touched it since it was opened or came back, otherwise when it leaves the screen.
- The version is a hash of the built `index.html`, which names its files by their content. So a release that doesn't change the table downloads nothing.
- To turn this off, revert it. A worker that gets a 404 for `offline.json` deletes its copies and unregisters itself.

It runs only in the production build: use `npm run build` and `npm run preview`.

## Texts

`src/languages/he.ts` holds every text of the table, the settings, sharing and the share page. To change one, edit it there. `src/languages/language.ts` says where each text is shown and how much room it has. Code reads the texts from `src/page-language.ts`, and HTML names them, as in `%settings.title%`. The build stops when a text is missing.

Two places have texts of their own: `privacy.html`, which is one page in Hebrew and English, and the extension's `popup.html` and `manifest.json`.

## Colors

`src/themes.ts` holds every theme. Each has an id and four colors: the column, the row, the answer, and the ground, which also colors all text. Its name for screen readers is in `src/languages/`.

- To change a color, edit it there.
- To add or remove a theme, add or remove its line, and its name in `src/languages/`. The settings page follows.
- To change the default, move its line to the top.

The build reads every theme and stops, with the reason, if one would be hard to read: the ground needs a contrast of at least 4.5 on the other three colors, and so does quiet text on a card (`vite.theme-limits.ts`). Only the drawn icons and images in `public/` and `branding/` don't follow by themselves. They show the default theme.

## Design system

The look is defined once, and the rest of the code only refers to it.

- **Color** is four roles: `--color-primary` for the column, `--color-secondary` for the row, `--color-accent` for the answer, and `--color-neutral` for the ground and all text. A theme in `src/themes.ts` gives the four values, and the `igtimetable` theme in `src/styles.css` makes every other color from the ground. The only colors outside the themes are those of the brands in `src/share.ts`, which stay the same in every theme.
- **Corners** are `--radius-field` for buttons and `--radius-box` for cards, settings rows and framed pictures.
- **Type** is Fredoka in three weights: 400, 500 and 600. Pages use six text styles (`text-display`, `text-heading`, `text-subheading`, `text-lead`, `text-body`, `text-small`), each with its own line height and weight. The table sizes its text from its own box.
- **Quiet things** have three levels: muted text is the text color at 70%, faint marks (the grid on the sheet, the hidden answer's tile, the round button) are at 15%, and the lines of the squared paper are at 7%. While the table's squares are empty, their lines are twice as strong: 15% around the sheet and 30% on it.
- **Movement** is the eight springs named at the top of `src/motion.ts`. They glide to their targets at their own `pace`, without bouncing. With the elasticity on, their `stiffness` and `damping` make them bounce. With reduced motion they rest at once.
- **The system is closed.** Tailwind's own colors, radii, weights and text sizes are switched off in `@theme`, so a class from outside the system produces nothing.

## Develop

```bash
npm ci
npm run dev       # http://localhost:5173
npm run build     # type check + production build to dist/
npm run preview
```

Node.js 22.12.0 or newer.

## Deploy

In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions** once. Every push to `main` then publishes the page at `https://idangib.github.io/multiplication-table/`.

## Chrome extension

A Manifest V3 extension whose toolbar button opens the same table in a 400 × 590 px popup. It runs the same `src/main.ts`, works offline and asks for no permissions. `extension/popup.ts` animates the content as the popup opens (about 0.7 s): the equation drops in while the cells ripple diagonally from the × corner. Reduced motion shows it at once.

```bash
npm run build:extension     # builds dist-extension/
npm run package:extension   # also zips it to multiplication-table-extension.zip for the Chrome Web Store
```

### Install

**[Add to Chrome from the Chrome Web Store](https://chromewebstore.google.com/detail/%D7%9C%D7%95%D7%97-%D7%94%D7%9B%D7%A4%D7%9C-%C2%B7-multiplication/cncaeeidhndpaljaljjnoanholfgggcj)**: one click, and it updates itself.

### Install from GitHub (for testing)

**[Download the latest extension zip](https://github.com/IdanGib/multiplication-table/releases/latest/download/multiplication-table-extension.zip)**, unzip it, open `chrome://extensions`, turn on **Developer mode**, choose **Load unpacked** and pick the unzipped folder. Chrome on Windows and Mac only installs extensions this way or from the Chrome Web Store, and a loaded-unpacked extension doesn't update itself: download the new zip and click the extension's reload button.

`.github/workflows/extension-release.yml` builds that zip on every push to `main` that touches the extension, the shared code or its icons, and publishes it as the release `extension-v<version>`, replacing the release when the version is unchanged. Raise `version` in `extension/public/manifest.json` to keep the older release.

### Publish an update

Upload the zip in the Chrome Web Store developer dashboard with the images in `branding/chrome-extension/store/`. The store installs with one click and updates users automatically. Raise `version` in `extension/public/manifest.json` for each new upload.

To try a local build instead, choose **Load unpacked** and pick `dist-extension/`.
