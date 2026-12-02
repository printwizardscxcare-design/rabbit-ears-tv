# TV game compatibility plan

The TV beta currently exposes live TV, not the phone's Touch Arcade shelf. Touch-friendly does not mean remote-friendly. The existing app owns D-pad keys for channel selection; games must get an explicit game-input mode before they can be enabled safely.

This is an **input/source audit**, not a claim that these games have passed physical-TV testing.

## Best candidates for a remote-only shelf

| Game | Why it is promising | Work/check before enabling |
| --- | --- | --- |
| Web Games: 2048 | Core play uses the four arrow keys | OK must start/restart; Back must leave without changing channel |
| GH Arcade: Neon Snake | Directional movement; menu/start supports keyboard actions | Forward real key-down/up events to the game; verify remote repeat/latency |
| GH Arcade: Neon Crates | Directional box-pushing | Provide remote-accessible Undo and Restart, not hidden Z/R-only actions |
| GH Arcade: Neon Tanks | Turn-based aim/power and fire | Map arrows to aim/power, OK to fire, and choose the single-player mode |
| GH Arcade: Neon Pong | Simple up/down movement in single-player mode | Verify held keys and latency; keep two-player mode out of a one-remote shelf |
| GH Arcade: Neon Bubbles | Directional aiming and a shoot action | Map OK to shoot; verify start/pause and all menu actions |

Neon Stack is possible with additional bindings, but uses rotation, hard drop, reverse rotation and hold. It should not be advertised as fully remote-ready until those actions are all reachable. Connect Four in the current Web Games source uses number keys 1–7, not left/right/OK; it needs a column selector first.

## Keep separate

- Precision/drag games such as bowling, fruit slicing, air hockey and slingshot need a pointer/gesture adapter; do not expose them unchanged to a basic remote.
- Games with simultaneous movement/fire, dual flippers or several action buttons are better candidates for an optional Bluetooth/USB gamepad shelf.
- Sudoku, Minesweeper, card-matching and other board games need an accessible focusable board, not just a focusable Start button.
- The classic Flash library must remain off a remote-only shelf unless each game is individually checked. A keyboard/gamepad-compatible game is not automatically compatible with a TV remote.

## Acceptance checks for any enabled game

1. Start, play, pause, restart and exit using only the advertised controller.
2. Disable channel shortcuts while game input is active; restore them when leaving.
3. Keep Back/Menu available, with no trap inside a canvas or iframe.
4. Verify key-down, held/repeated keys and key-up on Android TV and physical Fire OS hardware.
5. Keep the selected Rabbit Ears theme and preserve game colors that carry meaning.
6. Check audio activation, focus, fullscreen, saved scores and recovery after backgrounding.

Sources: [GH Arcade](https://github.com/TMHSDigital/GH-Arcade), [Web Games](https://github.com/mashukui/web-games), and the [Touch Arcade manifest and pinned upstream revisions](https://github.com/therabbitearsproject-stack/rabbit-ears/blob/main/assets/touch-arcade/manifest.json). The first proposed remote-only set is 2048, Snake, Crates and Tanks, subject to these checks.
