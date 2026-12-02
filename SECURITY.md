# Security

Do not post credentials, signing keys or personal data in public issues. Report a suspected vulnerability privately through the repository owner's GitHub contact/security reporting options when available.

Main-frame navigation is restricted to the owned HTTPS player. External links are not opened on the TV. SSL errors are cancelled, mixed HTTP content and file/content access are disabled, and web debugging is limited to debug builds. The app exposes no `addJavascriptInterface` bridge. Native remote commands are serialized before JavaScript evaluation. A single fixed internal URL can request an exit confirmation from an owned main frame; it accepts no arguments or credentials.

The hosted Rabbit Ears player and its media providers remain network dependencies. A production release requires review of the app, hosted-player integration, signing and store requirements.
