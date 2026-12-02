# Store release checklist

Package: `stream.rabbitears.tv`. Candidate: **0.1.0-rc.1**, version code **3**. Public sideloading beta 2 remains unchanged.

## Prepared

- Separate Google upload and Amazon release signing identities, outside this public repository.
- Signed Android TV AAB for Google Play and signed Fire OS APK for Amazon; local build receipts identify the exact files and SHA-256 checksums.
- Release builds disable WebView debugging. No Google Play Services or native `.so` libraries are bundled; managed code supports both architecture families without app-native page-alignment constraints.
- Store copy, support email, icons/marketing artwork, reviewer instructions and privacy/data-flow assessment.
- In-app privacy information and a phone QR link to the public TV privacy section.
- The active MediaSession reflects the playing show's title, position and play/pause state.

## Required before submission

- [ ] Owner signs in to Google Play Console and completes personal-account, identity/contact/device verification. Check the existing Google account first: earlier setup in this project may already have paid the registration fee. Do not pay twice.
- [ ] Owner registers a free Amazon Developer account and accepts the developer agreement. Do not send passwords, ID documents or payment details in chat.
- [ ] Reserve `stream.rabbitears.tv` in each console and create an Entertainment app. In Amazon device targeting, enable only tested Fire TV models running Fire OS; exclude Fire tablets and Vega devices. Keep the lowercase product title. Use Google Play App Signing with a Google-generated app signing key and the prepared upload key.
- [ ] Resolve distribution rights for the actual catalog and all marketing imagery. An Internet Archive URL is evidence of hosting, not distribution permission. `rights-review.csv` supplies a review template. The current shared player is not a rights-cleared store catalog; no clearance is claimed.
- [ ] Owner approves countries, audience and content-rating questionnaire based on the whole catalog. Do not select an all-ages/child-directed rating from the app UI alone.
- [ ] Review the privacy and Data safety/Appstore privacy declarations in `PRIVACY-AND-POLICY.md`; do not claim no collection merely because settings stay local.
- [ ] Verify support tips give no digital benefits; confirm the team's payment arrangement satisfies applicable store payment rules. No new billing SDK is included. QR buttons remain in the candidate pending policy review.
- [ ] Run `DEVICE-ACCEPTANCE.md` on Fire OS hardware and a supported Google/Android TV device. The owner's Fire Stick model/OS and location are still unknown. Do not buy hardware until its intended test role is clear.
- [ ] Capture final device screenshots. Android TV emulator screenshots may support Google drafts; do not represent those as Fire OS captures. Amazon needs three to ten 1920×1080 screenshots from the TV experience.
- [ ] Meet any closed-test/production-access requirement shown by Google Play. New personal accounts generally require 12 opted-in testers for 14 continuous days.
- [ ] Upload to internal/closed testing first, inspect console compatibility/pre-launch reports, then submit for production review after these items are resolved.

Store approval is not guaranteed. The account, rights, ratings and hardware items have not been completed by a build.

## Signing and upgrades

Production signing differs from the public debug-signed betas. Android may require uninstalling the beta first; this removes its local settings. Future store updates must retain their store signing identity and increase the version code. Keys and passwords must be backed up privately outside this computer before production publication. Never put them in Git, a public release or chat.

`tools/build-store.ps1` builds a selected platform using a private signing configuration. `.github/workflows/store-build.yml` is a manual, CI path using separate `store-androidtv` and `store-fireos` environments. Require owner review and provide `TV_KEYSTORE_B64`, `TV_STORE_PASSWORD` and `TV_KEY_ALIAS` in the matching environment before using it; no signing secrets are uploaded to GitHub by this preparation.

## Primary requirements (checked December 1, 2026)

- [Android TV quality](https://developer.android.com/develop/adaptive-apps/quality-guidelines/tv-app-quality)
- [Google listing assets](https://support.google.com/googleplay/android-developer/answer/9866151)
- [Google personal-account testing](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Google intellectual property policy](https://support.google.com/googleplay/android-developer/answer/9888072)
- [Amazon submission](https://developer.amazon.com/docs/app-submission/submitting-apps-to-amazon-appstore)
- [Amazon Fire TV artwork](https://developer.amazon.com/docs/app-submission/add-store-listing-information)
