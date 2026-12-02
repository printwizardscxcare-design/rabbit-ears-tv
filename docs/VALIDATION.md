# Beta validation

Version: 0.1.0-beta.2. Checked December 1, 2026.

## Passed locally

- Both Android TV and Fire OS variants: unit tests (three per variant), Android Lint with no errors, and debug APK assembly.
- Both distributable APKs: Android package-signature verification. Bundled TV JavaScript and CSS match the source byte for byte.
- Browser integration: channel guide, D-pad focus, channel selection, local favorites, all nine themes, caption color/language, persistence, auto-hiding controls and Back navigation.
- Video-only fullscreen fills the 1280 × 720 viewport in all nine themes, removes the bezel and retains the existing video element. Controls hide after five seconds; the exit toggle restores the cabinet.
- Android TV API 36 emulator (Beta 1 base player): installed/started the Android TV APK, played a real Internet Archive video with advancing playback time, and exercised hardware-key play/pause, channel selection, favorites and theme selection.

The emulator host exited during later fullscreen/Back testing. Those final behaviors passed browser integration checks; a complete device acceptance run is still required.

- Support QR codes: bundled images and browser-rendered QR screenshots decode to exactly `https://ko-fi.com/rabbitears` and `https://archive.org/donate`. Menus, large QR layout and Back are checked at 960 × 540 and 1280 × 720. QR codes are bundled, with no external QR service.

## Limits and next checks

These are debug-signed sideloading betas. They have not been submitted to Google Play or the Amazon Appstore. There has been no physical Android TV, Google TV or Fire TV acceptance test. The Fire OS flavor shares the tested UI but has not been tested on Fire OS hardware. Verify the device WebView, video decoding, remote keys, suspend/resume and system audio before store submission.

The hosted player supplies programmes, subtitle availability and recovery. A selected subtitle language does not guarantee a translated track exists for every show. Burned-in captions cannot be recolored or removed. Settings/favorites are local; TV Discord authentication and cross-device sync are not included in this beta.

Games are not enabled. See [the source-level compatibility assessment](GAMES.md).
