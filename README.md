# multiplication-table

**[Open the web app](https://idangib.github.io/multiplication-table/)** · **[Add to Chrome](https://chromewebstore.google.com/detail/%D7%9C%D7%95%D7%97-%D7%94%D7%9B%D7%A4%D7%9C-%C2%B7-multiplication/cncaeeidhndpaljaljjnoanholfgggcj)**

The interactive multiplication table (לוח הכפל) from [idangib.github.io/multiplication-app.html](https://idangib.github.io/multiplication-app.html), on its own: the 11×11 board and the live equation under it, with the same theme, hover and keyboard previews, selection rules and bounce animations. The quiz, its dialogs, confetti, characters and analytics are not included.

Changes from the original, for young readers: faded numbers and the × / = signs at 65% (4.6:1 contrast instead of 2.3:1), the × corner works as a clear button, a hint line under the equation says what to do next, and the answer in the equation is highlighted in the same amber as its cell.

Hebrew RTL page around an LTR board. Vanilla TypeScript, styled with Tailwind CSS 4 + daisyUI 5 (`igtimetable` theme), built with Vite. No runtime dependencies.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Page markup: title, board container, equation line |
| `extension.html` | Share page for the Chrome extension, with its own preview image (`public/og-extension.jpg`) |
| `privacy.html` | Privacy policy (Hebrew and English), at `/multiplication-table/privacy.html` |
| `src/main.ts` | Builds the board and handles hover/focus previews, selection, clearing and the equation |
| `src/styles.css` | Tailwind import, daisyUI plugin and the `igtimetable` theme; lists the files Tailwind scans |
| `extension/` | Chrome extension: `popup.html` (the table at 400 px), `popup.ts` (opening animation) and `public/manifest.json` |
| `vite.extension.config.ts` | Builds the extension into `dist-extension/` and copies its icons from `branding/` |
| `public/` | Favicons, home-screen and maskable icons, web app manifest, share image |
| `branding/` | Chrome extension, iOS and Android icons and store graphics ([branding/README.md](branding/README.md)) |
| `.github/workflows/deploy.yml` | Builds and deploys to GitHub Pages on every push to `main` |

## Behavior

- Hovering or keyboard-focusing a column or row header previews it; clicking selects it and keeps the other axis. Selecting another header replaces only that factor.
- Clicking a product selects both its factors. Clicking the highlighted intersection, the × corner, or anywhere outside the highlighted row, column and headers, clears the selection.
- Active headers and the intersection scale up with a 360 ms elastic bounce (60 ms debounce on hover); reduced-motion users get the static scale.
- Unrelated products fade to 65% opacity while a factor is selected.
- The × corner clears the selection (click or keyboard); it is disabled while nothing is selected.
- A hint under the equation guides each step: pick a number on top and on the side, then press × to start over.
- The answer in the equation sits on the same amber as the selected cell.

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

A Manifest V3 extension whose toolbar button opens the same table in a 400 × 590 px popup. It runs the same `src/main.ts`, works offline and asks for no permissions. `extension/popup.ts` animates the content as the popup opens (about 0.7 s): the title, the card, a diagonal ripple of cells from the × corner, then the equation and hint. Reduced motion shows it at once.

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
