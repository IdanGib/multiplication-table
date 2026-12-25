# Branding

Every icon, store graphic and screenshot for לוח הכפל (Multiplication Table): the web app, a Chrome extension, an iOS app and an Android app.

The icon is a small multiplication table that bulges as if something pushed it from behind, like the app's sheet with the elasticity on: a × in the corner, a turquoise top row, a lilac left column and blue answers. It is drawn as vectors in [public/favicon.svg](../public/favicon.svg). Sizes of 16 and 32 px use [source/icon-small.svg](source/icon-small.svg), which has the same cells on whole pixels, so they stay sharp. Store graphics combine real screenshots of this app, the icon and text set in Fredoka, on the squared paper of the app's own background.

## Colors

The default theme, the first one in `src/themes.json`. The icons and pictures are drawn, so they keep these colors whatever theme a user picks.

| Role | Hex |
| --- | --- |
| Top row | `#45E3C8` |
| Left column | `#DCC6FF` |
| Answers | `#6199FF` |
| Background, launch and splash screens | `#1C1850` |
| × | `#FFFFFF` |
| Pale store background | `#DAF9F1` |

## Web app (already wired in)

`public/` holds `favicon.ico` (16, 32, 48), `favicon.svg`, `apple-touch-icon.png` (180), `icon-192/512.png`, `icon-maskable-192/512.png` and `og-image.png` (1200×630). `index.html` links them, and `manifest.webmanifest` lists the icons for home screens.

## Chrome extension (`chrome-extension/`)

- `icons/icon-16/32/48/128.png`. The 128 px icon is 96 px of artwork plus 16 px of transparent padding, as the Chrome Web Store asks.
- `store/`: the store icon (128), the small promo tile (440×280), the marquee (1400×560) and five screenshots (1280×800), the most that the store takes: four of the table and one of painting it. `store/` has them for the store's Hebrew page, and `store/en/` for its English one. The tile and the marquee are in English only, because the store takes one for all languages.

The extension in `extension/` already uses these icons (the build copies them in). Its `manifest.json` references them like this:

```json
"icons": { "16": "icons/icon-16.png", "32": "icons/icon-32.png", "48": "icons/icon-48.png", "128": "icons/icon-128.png" },
"action": { "default_icon": { "16": "icons/icon-16.png", "32": "icons/icon-32.png" } }
```

## iOS (`ios/`)

- `Assets.xcassets/AppIcon.appiconset/`: 1024 px light (opaque), dark (transparent background) and tinted (grayscale on black) icons, with `Contents.json`. Drop the `.xcassets` folder into Xcode.
- `Assets.xcassets/LaunchLogo.imageset/`: the table at 1x/2x/3x for the launch screen. Use it on `#1C1850`.
- `IconComposer-layers/`: background and table layers for Xcode's Icon Composer (iOS 26 layered icons).
- `AppStore/`: the 1024 App Store icon, four iPhone 6.9" screenshots (1320×2868) and four iPad 13" screenshots (2064×2752). All opaque, as App Store Connect requires.

## Android (`android/`)

- `app/src/main/res/`: copy it over the project's `res/`.
  - `mipmap-*/`: legacy `ic_launcher` and `ic_launcher_round` (48–192 px), plus adaptive `ic_launcher_foreground` and themed `ic_launcher_monochrome` (108 dp at every density).
  - `mipmap-anydpi-v26/`: the adaptive icon XML.
  - `values/ic_launcher_background.xml`: the indigo icon background and `splash_background`.
  - `drawable-*/splash_icon.png`: the Android 12+ splash icon (288 dp, artwork inside the 192 dp circle).
- `play-store/`: the 512 px icon (32-bit PNG), the 1024×500 feature graphic and four phone screenshots (1080×1920).

Splash theme:

```xml
<style name="Theme.App.Starting" parent="Theme.SplashScreen">
    <item name="windowSplashScreenBackground">@color/splash_background</item>
    <item name="windowSplashScreenAnimatedIcon">@drawable/splash_icon</item>
    <item name="postSplashScreenTheme">@style/Theme.App</item>
</style>
```

## Source (`source/`)

`icon-small.svg` is the 16 px drawing for browser tabs and the toolbar. The icon itself is `public/favicon.svg`.

## Rights and trademarks

- **Artwork:** drawn for this app from simple shapes.
- **Text:** set in Fredoka (SIL Open Font License 1.1). Only its rendered text appears in the images.
- **Screenshots:** of this app only.
- **No third-party marks:** no device frames, store badges, or Apple, Google or Chrome logos.
- **Name:** "לוח הכפל" / "Multiplication Table" is a descriptive term. It's free to use, but it can't serve as a strong trademark, and other apps use it. Search each store before publishing, since the Chrome Web Store asks for titles that aren't similar to existing ones.
