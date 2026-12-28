# multiplication-table

**[Open the web app](https://idangib.github.io/multiplication-table/)** ([in English](https://idangib.github.io/multiplication-table/en/)) · **[Add extension to Chrome](https://chromewebstore.google.com/detail/%D7%9C%D7%95%D7%97-%D7%94%D7%9B%D7%A4%D7%9C-%C2%B7-multiplication/cncaeeidhndpaljaljjnoanholfgggcj)**

An interactive multiplication table (לוח הכפל) for young readers. The answer is a sheet that you pull over the table: 7 × 8 covers 8 rows of 7 numbers, so children see where 56 comes from. The column, the row and the answer each have their own color. An eye button hides the answer for guessing, and children can paint the table in colors of their own, and a settings page sets the elasticity, changes the language and shares the table.

In Hebrew and English, with a page that follows the direction of the language around a board that always runs from left to right. Vanilla TypeScript, styled with Tailwind CSS 4 + daisyUI 5 (`igtimetable` theme), built with Vite. No runtime dependencies. The font, [Fredoka](https://github.com/hafontia/Fredoka-One) (SIL Open Font License 1.1), and the share icons, from [Bootstrap Icons](https://icons.getbootstrap.com/) (MIT) and, for Google Classroom, [Simple Icons](https://simpleicons.org/) (CC0), are bundled, so nothing loads from other sites. The licenses that ask to come along with every copy are in `licenses.txt`, on the website and in the extension.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The web page around the table |
| `extension.html` | Share page for the app and the Chrome extension, with its own preview image (`public/og-extension.jpg`) |
| `manifest.webmanifest` | The app's name, icons and colors for home screens |
| `privacy.html` | Privacy policy, accessibility statement and contact (Hebrew and English), at `/multiplication-table/privacy.html` |
| `src/table.html` | The table's markup, shared by the page and the extension |
| `src/main.ts` | Builds the board and handles picking, pulling, clearing, hiding the answer and the texts |
| `src/motion.ts` | The springs and the frames of everything that moves, and the table's own movement: the sheet, its markers, the equation tiles and the eye |
| `src/grip.ts` | How a finger holds the sheet, from the press until it lets go |
| `src/elasticity.ts` | The one formula from the elasticity, a number from 0 to 1, to everything that it changes |
| `src/spring.ts`, `src/shapes.ts` | The spring behind each movement, and the shapes of the sheet and the eye |
| `src/painting.html`, `src/painting.ts` | The paint box: the ready themes, the drops of paint, and how they color the table |
| `src/flow.ts` | How a new color flows out from where a drop of paint lands |
| `src/themes.json`, `src/paints.json` | The ready color themes, four colors each, and the colors to paint with |
| `src/themes.ts` | What a theme is, and every other color that comes from its four |
| `src/languages/` | Every text: a file for each language, and the list of languages in `index.ts` |
| `src/page-language.ts` | Reads the texts that the build put into the page, in the page's own language |
| `src/fill.ts` | Puts the texts into HTML, and numbers into the texts |
| `src/settings-page.html`, `src/settings-page.ts` | The settings page over the table, and the round button that leads to it and back |
| `src/share.ts`, `src/google-classroom.svg` | The share button on the settings page: the link, the message and every way to share them, with the brands' colors |
| `src/settings.ts` | Remembers the settings and the person's own theme on the device, and applies the chosen theme |
| `src/fonts/` | Fredoka, with the letters of the app's languages, and its license |
| `src/page.ts` | Applies the chosen theme to `extension.html` and `privacy.html` |
| `src/offline-worker.ts` | The service worker, published as `sw.js`: keeps a copy of the table on the device and asks the site for a newer one |
| `src/offline.ts` | Starts the worker from `index.html`, and replaces an open table when a newer version has arrived |
| `src/styles.css` | The design tokens (the `igtimetable` theme and `@theme`), the table's three layouts and the list of files Tailwind scans |
| `extension/` | Chrome extension: `popup.html` (the table at 400 × 590 px), `popup.ts` (opening animation), `start.html` and `start.ts` (open the popup in the right language) and `public/manifest.json` |
| `vite.extension.config.ts` | Builds the extension into `dist-extension/`, with a popup in every language, and copies its icons from `branding/` |
| `vite.languages.ts` | Makes `index.html`, `extension.html` and `manifest.webmanifest` in every language |
| `vite.licenses.ts` | Writes `licenses.txt` into both builds: the licenses of the code, the icons and the font in them |
| `vite.offline-list.ts` | Writes `offline.json`: the table's version, its page in every language and the files they need |
| `vite.theme-limits.ts` | Stops either build when colors that people can choose or paint would be hard to read, or have no name |
| `public/` | Favicons, home-screen and maskable icons, and the pictures for sharing: the Hebrew ones, and the English ones in `en/` |
| `branding/` | Chrome extension, iOS and Android icons and store graphics ([branding/README.md](branding/README.md)) |
| `.github/workflows/deploy.yml` | Builds and deploys to GitHub Pages on every push to `main` |
| `tests/app.spec.ts`, `playwright.config.ts` | The tests: what must never break, tried in a browser on the built website and the built extension |
| `tests/movement-*.txt` | How the sheet moves after a press, with an elasticity of 0, 50 and 100%, as the tests recorded it |
| `.github/workflows/check.yml` | Builds both and runs the tests on every pull request |

## Behavior

- Pulling across the table takes the sheet along with the finger or pointer and picks both factors. Pulling along a header changes only its own factor. A press sends the sheet straight to the pressed number. Without elasticity, a pull picks it up there without a jump and keeps it under the finger, and when the finger lets go on the move, the sheet carries on into the square ahead (`src/grip.ts`). The more elastic it is, the more it chases the finger instead, from half elasticity on completely. Past the table's edges it resists, then springs back.
- Tapping a number in the table picks both its factors. Tapping a header picks its factor and keeps the other; with one factor, the sheet covers that whole column or row.
- The × corner clears the selection.
- The line under the equation says what to do next, then describes the answer ("8 שורות, 7 בכל שורה").
- The eye button, or a tap on the answer itself, hides the answer and shows it again. While it is hidden, every number leaves the table and only empty notebook squares stay, so pulling the sheet around never uncovers one. Screen readers don't say the numbers either.
- Every number is a button, so the keyboard and screen readers can do everything that pulling does.
- All movement runs on damped springs and stops when they settle. Without elasticity the springs have just enough damping not to bounce: everything keeps the speed it already has and lands softly, and nothing bulges or stretches. With more of it everything stretches farther and wobbles longer, like rubber. With reduced motion, everything moves at once and in whole cells.
- The round button in the top corner, on the right in Hebrew and on the left in English, opens the settings page (`#settings`) and leads back from it: its two dots whirl and stretch into an arrow. The page has a slider for the elasticity, whose handle moves with the elasticity that it sets and is caught by anchors at 25, 50 and 75%, the way to the colors, a link for each language, the share button, and at the bottom a link to `privacy.html`. Only what someone chose is kept in `localStorage`. The rest follows the app's defaults: the elasticity's is in `src/settings.ts`, and the default theme is the first one in `src/themes.json`. The share and privacy pages use the chosen theme too.
- The colors open over the table (`#colors`), which moves down and fits the room that is left, with a whole equation on it so every color shows. The page is laid out only once for that, and the browser moves every part there from where it was (a view transition, in `src/styles.css`). Older browsers show the new places at once. On top is a circle for each ready theme, in its row and answer colors, and under them the drops of paint, each color in light and in dark. One drop is always taken, and with a mouse it is the pointer. A touch on the table paints the column, the row, the answer or the ground with it, and a drop can also be pulled there. The part keeps its color until the drop is let go: then the drop falls, its color flows out from there over the whole part, and a new drop pops up in its place. Beside the table it goes back unused. While someone paints, a touch picks no number. With the keyboard and screen readers, a button for each part paints it.
- What someone paints becomes their own theme, with a circle beside the ready ones.
- The share button on the settings page lets the ways to share pop out: WhatsApp, Facebook, X, Telegram, Threads, Google Classroom, email, copying, and the device's own share sheet where the browser has one. All of them share the link to the language's `extension.html` with a short message, except Facebook and Classroom, which take only a link. They are plain links to each service's share address, so no outside script runs and the extension still needs no permissions. The extension's popup leaves the share sheet out, because a popup closes as soon as it loses the focus. Phones and tablets leave Facebook and Classroom out: the Facebook app takes over every facebook.com address and shows its feed for this one, and Google shares to Classroom from a phone only through the share sheet.
- Faint squared paper, like a math notebook, lies under every screen and page (`.paper` in `src/styles.css`), in the color of the text that lies on it. On the table its squares are the table's own, so every number sits in one.
- The panel is a bar at the top edge of the screen, with a color of its own. iOS continues such a bar behind the clock when the app opens from the home screen, in every theme.
- When everything fits on the screen, nothing moves: the page has iOS's bounce turned off. On a screen too low for the table, the whole page scrolls as one.
- The table fits its own box: the equation above the table, the same but smaller in a short box, or side by side in a wide one.

## Offline and updates

The table works without internet, in the browser and from the home screen, once it has been opened with internet. The share page and the privacy page don't: the worker leaves them to the internet.

- Every opening asks the site for `offline.json`. If its version isn't saved yet, the worker downloads that version whole and opens it. After 2 seconds without an answer the saved copy opens, and the download goes on.
- A table that comes back to the screen asks again, because phones bring it back without opening it anew.
- An open table is replaced when a newer version has arrived: at once if nobody has touched it since it was opened or came back, otherwise when it leaves the screen.
- The version is a hash of the table's built pages, one in each language, which name their files by their content. All of them are saved, so the language can change without internet. So a release that doesn't change the table downloads nothing.
- To turn this off, revert it. A worker that gets a 404 for `offline.json` deletes its copies and unregisters itself.

It runs only in the production build: use `npm run build` and `npm run preview`.

## Languages

Each language is a file in `src/languages/` with every text of the table, the settings, sharing and the share page, and with the direction of the page, `rtl` or `ltr`. To change a text, edit it there.

Every language has pages of its own, with an address of their own, and the settings link to them. The build makes those pages out of the same HTML files, where a name such as `%settings.title%` stands for a text, so a page loads the texts of its own language only. Code reads the same text as `language.settings.title`.

To add a language:

1. Copy `src/languages/en.ts`, name it by the language's code, such as `fr.ts`, and translate it. The notes in `he.ts` say where a text is shown and how much room it has. Names inside a text, such as `%rows%`, stay as they are: numbers go there.
2. Add it to the list in `src/languages/index.ts`.

The build then makes its pages, its name on home screens, its link in the settings, its copy for offline use and its popup in the extension. It stops when a text is missing, and names the text. Two things may need more:

- **Letters.** To stay small, `src/fonts/` has the letters of Hebrew and English only. A language with other Latin letters, such as é, needs a new `fredoka-latin.woff2`, and those letters in its `unicode-range` in `src/styles.css`. The file is cut out of the one in the npm package `@fontsource-variable/fredoka` 5.3.1, by `pyftsubset` of [fontTools](https://fonttools.readthedocs.io/en/latest/subset/): `pyftsubset fredoka-latin-wght-normal.woff2 --unicodes=<the unicode-range> --flavor=woff2 --output-file=fredoka-latin.woff2`. Another script, such as Cyrillic or Arabic, needs a font of its own.
- **Pictures.** A language can have its own `og-extension.jpg` and `extension-preview.jpg` in its folder in `public/`. Until then it shows the English ones.

Where the languages are:

- **On the website** the first language in the list is at the main address, and each of the others is in a folder, such as `/en/`. The address alone decides: nobody is sent to another language because of their device or an earlier choice, so links and search engines get the page they ask for. On a home screen each language is an app of its own.
- **In the extension** each language has a folder too, such as `en/popup.html`. Chrome always opens the same page, `start.html`, which goes on to the language chosen in the settings, or else to the first of the browser's languages that the app has. English counts only when there is no other, because many people whose first language is another one have their browser in English.

`privacy.html` is one page in Hebrew and English, for every language. The extension's name and description are in the language files too, and Chrome picks them by the browser's language. `default_locale` in `extension/public/manifest.json` is the language for everyone else.

## Colors

`src/themes.json` holds the ready themes. Each has an id and four colors: the column, the row, the answer and the ground, which is the panel behind the equation. `src/paints.json` holds the colors to paint with, each in a light and a dark shade. The names for screen readers are in `src/languages/`.

- To change a color, edit it there.
- To add or remove a theme or a paint, add or remove its line, and its name in `src/languages/`. The paint box follows. It has room for eight paints in a row.
- To change the default, move its line to the top.

A device can keep one more theme, the person's own. It has the same form, as `own` beside the other choices in `localStorage`. `loadSettings` in `src/settings.ts` is the one place that joins them. When what is kept is old or broken, the default theme shows.

Every other color comes from the four by one rule, `themeColors` in `src/themes.ts`. What lies on a color is its opposite: white on a dark one, and dark on a light one. The dark is the ground itself, or its dark shade when the ground is a light paint. A tile that is as light or as dark as the ground gets a line around it, and a white marker gets a thin one, so they always show.

The build tries every ready theme, with every paint on its ground and on each part, and stops with the reason if one would be hard to read: text needs a contrast of at least 4.5, and big text and shapes at least 3 (`vite.theme-limits.ts`). Two things don't follow by themselves: `background_color` and `theme_color` in `manifest.webmanifest`, and the drawn icons and images in `public/` and `branding/`. They show the default theme.

## Design system

The look is defined once, and the rest of the code only refers to it.

- **Color** is four roles: `--color-primary` for the column, `--color-secondary` for the row, `--color-accent` for the answer, and `--color-neutral` for the ground. A theme gives the four values. `src/themes.ts` adds the color of what lies on each of them (`-content`) and of text on white (`--color-base-content`), and the `igtimetable` theme in `src/styles.css` makes the grays from that. The only colors outside the themes are those of the brands in `src/share.ts`, which stay the same in every theme.
- **Corners** are `--radius-field` for buttons and `--radius-box` for cards, settings rows and framed pictures.
- **Type** is Fredoka in three weights: 400, 500 and 600. Pages use six text styles (`text-display`, `text-heading`, `text-subheading`, `text-lead`, `text-body`, `text-small`), each with its own line height and weight. The table sizes its text from its own box.
- **Quiet things** have three levels: muted text is the text color at 70%, faint marks (the grid on the sheet, the hidden answer's tile, the round button) are at 15%, and the lines of the squared paper are at 7%. While the table's squares are empty, their lines are twice as strong: 15% around the sheet and 30% on it.
- **Movement** is the eight springs named at the top of `src/motion.ts`. Each has the pace that it has without elasticity (`firm`), and the pace (`elastic`) and the swing (`wobble`) that it has at half of it. `relate` in `src/elasticity.ts` makes every other elasticity from these two, and also how far things stretch, bow and follow the finger. What must stay readable has a limit of its own, which holds at every elasticity. With reduced motion they rest at once.
- **The system is closed.** Tailwind's own colors, radii, weights and text sizes are switched off in `@theme`, so a class from outside the system produces nothing.

## Develop

```bash
npm ci
npm run dev       # http://localhost:5173
npm run build     # type check + production build to dist/
npm run preview
```

Node.js 22.12.0 or newer.

## Test

```bash
npx playwright install chromium   # once, and again after Playwright is updated
npm test                          # builds the website and the extension, then tries them in a browser
```

`tests/app.spec.ts` tries the few things that must never break, the way people use them:

- In each language, a column and a row show their answer, and the sheet covers it.
- A pull takes the sheet to the square under the finger, with no elasticity, half of it and all of it.
- The eye hides the answer from eyes and from screen readers, and a touch on the answer shows it again.
- The device remembers the elasticity and the painted colors.
- When the colors open, every part moves to its new place from where it was.
- The table opens without internet after one visit, in every language.
- The sheet moves as it always did. A clock that the test turns by hand gives the same frames on every computer, and the test compares them with the recordings in `tests/movement-*.txt`. After a change of the movement that is meant, `npm test -- --update-snapshots` records it anew, and the change shows in the pull request.
- The extension, loaded as Chrome loads one, opens in the browser's language and remembers another one that was chosen.

A page that throws an error fails its test too. Every pull request runs all of this (`.github/workflows/check.yml`), so a break shows before the merge.

## Deploy

In the repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions** once. Every push to `main` then publishes the page at `https://idangib.github.io/multiplication-table/`.

## Chrome extension

A Manifest V3 extension whose toolbar button opens the same table in a 400 × 590 px popup. It runs the same `src/main.ts`, works offline and asks for no permissions. `extension/popup.ts` animates the content as the popup opens (about 0.7 s): the equation drops in while the cells ripple diagonally from the × corner. Reduced motion shows it at once.

```bash
npm run build:extension     # builds dist-extension/
npm run package:extension   # also zips it to multiplication-table-extension.zip for the Chrome Web Store
```

### Install

**[Add the extension to Chrome from the Chrome Web Store](https://chromewebstore.google.com/detail/%D7%9C%D7%95%D7%97-%D7%94%D7%9B%D7%A4%D7%9C-%C2%B7-multiplication/cncaeeidhndpaljaljjnoanholfgggcj)**: one click, and it updates itself.

### Install from GitHub (for testing)

**[Download the latest extension zip](https://github.com/IdanGib/multiplication-table/releases/latest/download/multiplication-table-extension.zip)**, unzip it, open `chrome://extensions`, turn on **Developer mode**, choose **Load unpacked** and pick the unzipped folder. Chrome on Windows and Mac only installs extensions this way or from the Chrome Web Store, and a loaded-unpacked extension doesn't update itself: download the new zip and click the extension's reload button.

`.github/workflows/extension-release.yml` builds that zip on every push to `main` that touches the extension, the shared code or its icons, and publishes it as the release `extension-v<version>`, replacing the release when the version is unchanged. Raise `version` in `extension/public/manifest.json` to keep the older release.

### Publish an update

Upload the zip in the Chrome Web Store developer dashboard with the images in `branding/chrome-extension/store/`. The dashboard has a page for each language, with a description and screenshots of its own: `store/` has the Hebrew ones, and `store/en/` the English ones. The store installs with one click and updates users automatically. Raise `version` in `extension/public/manifest.json` for each new upload.

To try a local build instead, choose **Load unpacked** and pick `dist-extension/`.
