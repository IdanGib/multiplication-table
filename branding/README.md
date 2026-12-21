# Branding

Every icon, store graphic and screenshot for לוח הכפל (Multiplication Table): the web app, a Chrome extension, an iOS app and an Android app.

The icon is a small version of the app's own board: a blue top row, a violet left column and the amber cell where they meet. Its artwork was generated locally with the open **Z-Image Turbo** model ([source/concept-c-generation.json](source/concept-c-generation.json) has the prompt, seed and model). Sizes of 48 px and below use a simplified 3×3 / 4×4 grid in the same sampled colors, so they stay sharp. Store graphics combine real screenshots of this app, the icon and text set in Rubik.

## Colors

| Role | Hex |
| --- | --- |
| Top row | `#568CF9` |
| Left column | `#9EA3F7` |
| Inner cells | `#B9D0FB` |
| Highlight | `#F89705` |
| Store gradient | `#3E7BFA` → `#7A5AF8` (the app's primary and secondary colors) |
| Splash and page background | `#EDF2FA` |

## Web app (already wired in)

`public/` holds `favicon.ico` (16, 32, 48), `favicon.svg`, `apple-touch-icon.png` (180), `icon-192/512.png`, `icon-maskable-192/512.png`, `og-image.png` (1200×630) and `manifest.webmanifest`. `index.html` links all of them.

## Chrome extension (`chrome-extension/`)

- `icons/icon-16/32/48/128.png`. The 128 px icon is 96 px of artwork plus 16 px of transparent padding, as the Chrome Web Store asks.
- `store/`: the store icon (128), the small promo tile (440×280), the marquee (1400×560) and four screenshots (1280×800).

The extension in `extension/` already uses these icons (the build copies them in). Its `manifest.json` references them like this:

```json
"icons": { "16": "icons/icon-16.png", "32": "icons/icon-32.png", "48": "icons/icon-48.png", "128": "icons/icon-128.png" },
"action": { "default_icon": { "16": "icons/icon-16.png", "32": "icons/icon-32.png" } }
```

## iOS (`ios/`)

- `Assets.xcassets/AppIcon.appiconset/`: 1024 px light (opaque), dark (transparent background) and tinted (grayscale on black) icons, with `Contents.json`. Drop the `.xcassets` folder into Xcode.
- `Assets.xcassets/LaunchLogo.imageset/`: the grid at 1x/2x/3x for the launch screen. Use it on `#EDF2FA`.
- `IconComposer-layers/`: background and grid layers for Xcode's Icon Composer (iOS 26 layered icons).
- `AppStore/`: the 1024 App Store icon, four iPhone 6.9" screenshots (1320×2868) and four iPad 13" screenshots (2064×2752). All opaque, as App Store Connect requires.

## Android (`android/`)

- `app/src/main/res/`: copy it over the project's `res/`.
  - `mipmap-*/`: legacy `ic_launcher` and `ic_launcher_round` (48–192 px), plus adaptive `ic_launcher_foreground` and themed `ic_launcher_monochrome` (108 dp at every density).
  - `mipmap-anydpi-v26/`: the adaptive icon XML.
  - `values/ic_launcher_background.xml`: the white background color and `splash_background`.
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

- The original AI image and its generation record.
- The extracted grid layers: color, tinted and monochrome.
- The sheet of all seven concepts.

## Rights and trademarks

- **Artwork:** generated with Z-Image Turbo (Apache-2.0, commercial use allowed). Prompts describe only generic shapes, with no artist, brand or character references. Note that purely AI-generated images may not get copyright protection in some countries, so others could reuse them.
- **Text:** set in Rubik (SIL Open Font License 1.1). The font itself isn't bundled; only its rendered text appears in the images.
- **Screenshots:** of this app only.
- **No third-party marks:** no device frames, store badges, or Apple, Google or Chrome logos.
- **Name:** "לוח הכפל" / "Multiplication Table" is a descriptive term. It's free to use, but it can't serve as a strong trademark, and other apps use it. Search each store before publishing, since the Chrome Web Store asks for titles that aren't similar to existing ones.
