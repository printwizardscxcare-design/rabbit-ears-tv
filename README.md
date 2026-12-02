# rabbit-ears.stream tv

A remote-friendly Rabbit Ears app for **Android TV / Google TV** and **Amazon Fire TV running Fire OS**. This is a separate, public TV project. The website and phone apps are not modified by this repository.

## Download the beta

Get the APK for your TV from [Releases](https://github.com/printwizardscxcare-design/rabbit-ears-tv/releases).

| File | For |
| --- | --- |
| `rabbit-ears-tv-androidtv-beta.2.apk` | Android TV and Google TV |
| `rabbit-ears-tv-fireos-beta.2.apk` | Fire TV devices running Android-based Fire OS |

These are **debug-signed sideloading betas**, not Google Play or Amazon Appstore releases. They use the same application ID and signing key, so install the appropriate variant on each device. The Fire OS version is **not for Vega OS**. Android 6/API 23 is the minimum; a current, capable system WebView is required. Older Fire OS WebViews need hardware testing and may not support the hosted player's modern web features. Start with an updated Android TV/Google TV device or a recent Fire OS device.

## Features

- A TV-sized channel guide with pixel channel logos and a visible focus outline.
- Directional-pad navigation, OK/select, Back, channel buttons, media play/pause and number entry.
- All nine Rabbit Ears themes and their TV bezels. Playback controls reuse the website's VCR button materials.
- The same synchronized programmes, ads, compatible-copy selection and automatic playback recovery as the website.
- Video-only fullscreen with no bezel; compact controls disappear after five seconds.
- Favorites, last channel, theme and caption preferences saved on the TV.
- White/yellow captions, caption backing and ten subtitle-language choices through the existing caption engine. Embedded captions stay in the picture; a missing translation retains the original track.
- Large, bundled support QR codes for the team’s Ko-fi page and the Internet Archive; scan with a phone.
- System volume/Home buttons stay under Android/Fire OS control. No Google Play services dependency.

The TV interface is bundled in the APK and applied only inside this app. The shared player loads from `https://rabbit-ears.stream/`. Internet access is required; videos are streamed rather than bundled. Settings and favorites are local to the TV in this beta; Discord sign-in and cross-device settings sync are not included.

Games are a separate rollout. See [the remote/gamepad compatibility assessment](docs/GAMES.md); the beta does not send TV viewers into games that require touch or a mouse.

## Remote controls

| Button | Action |
| --- | --- |
| D-pad | Move between menus; Up/Down change channels when playback controls are hidden |
| OK / Select | Select a channel or show playback controls |
| Menu | Open the channel guide |
| Back | Return from a settings panel; from playback, return to the guide; from the guide, show the exit confirmation |
| Channel + / − | Change channel |
| Play / Pause | Control playback |
| Rewind / Fast-forward | Skip 15 seconds |
| Number keys | Enter a channel number; tune after a short delay |
| Volume / Home | Normal TV system controls |

Choose **Fullscreen** in the playback controls to fill the display with video and captions, with no TV bezel. **Exit full** restores the themed cabinet. This preference is saved. Back first hides controls, then leaves video-only fullscreen, then returns to the guide.

Open **Support** in the guide, or choose a donation button in **Help**, to display a large QR code. The code stays visible until Back is pressed. Payments are completed on your phone.

Controls hide after five seconds. Press OK to bring them back. Favorites are added from the playback controls and opened from the guide.

## Install on a TV

Enable the TV's developer/ADB debugging mode, connect and authorize your computer, then install the matching APK:

```sh
adb install -r rabbit-ears-tv-androidtv-beta.2.apk
# Or, on an Android-based Fire TV:
adb install -r rabbit-ears-tv-fireos-beta.2.apk
```

Open **rabbit-ears.stream tv** from the TV's apps list. Connection/pairing steps vary by device: use [Google's TV development guide](https://developer.android.com/training/tv/get-started/create) or [Amazon's Fire TV device connection guide](https://developer.amazon.com/docs/fire-tv/connecting-adb-to-device.html).

If Android reports an incompatible signature, a different signing key was used for the installed copy. Uninstalling removes local favorites/settings, so use APKs signed with the same key when upgrading. Do not post signing keys in issues.

## Build

Use JDK 21, Android SDK 36 and the included Gradle wrapper. Set `ANDROID_HOME` or create your own ignored `local.properties` containing `sdk.dir=...`.

```sh
./gradlew testAndroidtvDebugUnitTest testFireosDebugUnitTest
./gradlew lintAndroidtvDebug lintFireosDebug
./gradlew assembleAndroidtvDebug assembleFireosDebug
```

APKs are generated under `app/build/outputs/apk/{androidtv,fireos}/debug/`. CI runs the native checks for each variant and uploads debug APK artifacts. CI-generated debug keys can differ from the downloadable beta's local key; those artifacts are for testing, not guaranteed upgrades to an installed beta.

Release builds require private `TV_UPLOAD_STORE_FILE`, `TV_UPLOAD_STORE_PASSWORD`, `TV_UPLOAD_KEY_ALIAS` and `TV_UPLOAD_KEY_PASSWORD` environment variables. Never commit a keystore or password. Release tasks fail rather than silently using a debug key. Production store signing/submission is a separate step.

## UI integration checks

```sh
cd tools
npm ci
npx playwright install chromium
npm test
```

The browser check uses a clean browser profile, blocks third-party requests and verifies the TV interface against the live site. Set `RABBIT_TV_SITE_SOURCE` to a local Rabbit Ears website checkout to test against local source instead. Optional `RABBIT_TV_PLAYWRIGHT` and `RABBIT_TV_BROWSER_EXE` values select an existing Playwright installation/browser.

Security checks cover main-frame navigation and remote-key mapping. The app only permits owned HTTPS player pages, cancels SSL errors, disables file/content access and has no JavaScript-to-native credential interface. The single internal `rabbitearstv://exit` action only asks the native app to show its exit confirmation.

## Beta validation

See [the validation record](docs/VALIDATION.md). Emulator and browser checks cannot establish performance or decoder compatibility on every physical TV. In particular, the Fire OS package still needs a physical Fire TV check before calling it store-ready.

Report device model, Android/Fire OS version, app version and the channel involved in [Issues](https://github.com/printwizardscxcare-design/rabbit-ears-tv/issues). Do not include passwords or tokens.

The application code is MIT licensed; the Gradle wrapper retains its upstream license notices. Rabbit Ears is an independent Internet Archive streaming viewer.

## Store preparation

A signed **0.1.0-rc.1** candidate is prepared separately from the public debug betas: a Google Play Android TV AAB and an Amazon Fire OS APK. Store accounts, rights, declarations, screenshots and device acceptance still need completion. Start with the [store checklist](store/RELEASE-CHECKLIST.md) and [owner account setup](store/ACCOUNT-SETUP.md). The candidate adds in-app privacy information and accurate active media-session state. Public beta downloads above remain beta 2 until a separately published update.
