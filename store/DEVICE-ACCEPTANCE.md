# TV device acceptance

Record device model, OS/build, system WebView version, package version/code, signing certificate and date. Fire OS and Vega OS are different targets: this APK supports Android-based Fire OS only. The owner's physical devices have not been checked yet.

- Cold launch from the TV home tile; correct banner/icon and no touch-only prompts.
- Browse a full guide with D-pad/Select, including lower rows, menus, captions, support and Back. Keep focus visible and ensure no trap.
- Play an approved test stream; verify video/audio, source aspect ratio and captions. Try a compatible-copy fallback and temporary connection failure/recovery.
- Toggle real fullscreen: no bezel, full available picture, controls reveal on OK and hide after five seconds. Exit restores the cabinet without restarting the show.
- Test all nine themes at 720p/1080p and overscan-safe edges. Check caption readability above transport.
- Test channel keys, play/pause, replay/skip, system volume/mute and Home. Check the active media session reflects state and title.
- Add favorites; change theme/captions; close/relaunch; confirm saved settings.
- Home/sleep pauses playback; resume recovers. Test network loss, standby and a long viewing session. No playback should continue behind the home screen.
- Scan both donation codes and the privacy code with a phone. Back returns; the QR does not vanish before scanning.
- Review release signing/debuggable flag, clean install and a version-code-increased update. A debug beta cannot update to a different signing certificate in place.
- Capture three approved 1920×1080 TV screenshots. Use content with verified rights; never invent video stills or label browser previews as physical Fire TV captures.

Use `tools/capture-store.ps1` with an explicitly selected ADB serial. It checks the Fire TV device feature before accepting Fire OS captures and prompts before each screenshot. Google TV/Android TV emulator images can be labeled as such.
