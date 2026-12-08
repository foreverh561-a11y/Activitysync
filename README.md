# ActivitySync
Android and desktop Chrome activity sharing to your Discord profile through a private desktop bridge. Opt-in only. No Discord token, password or self-bot.

## Setup
1. Create an application named ActivitySync at https://discord.com/developers/applications and copy its Application ID. Open the desktop Discord client and enable activity sharing.
2. Install Node.js 22+ on the same computer. Download this repo and run from its root:
   - `node bridge/setup.mjs 1579798945075302505`
   - `node bridge/server.mjs`
   Copy the private pairing token printed by setup. Never publish bridge/config.json.
3. Desktop Chrome: go to chrome://extensions, enable Developer mode, Load unpacked, select the chrome folder. Open ActivitySync, paste the token, choose exclusions and enable sharing.
4. Android: download and unzip android-apk from a successful CI run in GitHub Actions, then install app-debug.apk. Install Tailscale on the phone and computer, join the same private tailnet and run `tailscale serve --bg http://127.0.0.1:17389` on the computer. Use the HTTPS URL printed by Tailscale, never Funnel or a public tunnel. In ActivitySync enter that URL and pairing token, grant Usage Access, choose excluded package names and tap Start sharing. Keep Discord and the bridge running.
5. Open an app or website. Discord displays ActivitySync with its current activity details and elapsed time. Stop sharing at any time in the app, notification or Chrome popup.

## Coverage and privacy
Android dynamically detects foreground launchable apps (Roblox, TikTok, Minecraft, games, social apps, etc.), excluding ActivitySync itself, the launcher and nonlaunchable system components. Some apps/work profiles, split-screen and OEM battery restrictions may limit detection. Enter comma-separated package names to exclude sensitive apps (e.g. com.android.settings). Excluded or unknown apps clear the Android source. Android uses Usage Access, not accessibility or screenshots. A persistent notification indicates sharing. No automatic start after boot.
Chrome shares the active HTTP(S) site's hostname, never URL paths, titles, queries, or page contents. Enter comma-separated hostnames to exclude them and their subdomains. Incognito, non-web pages and unfocused windows clear Chrome activity. Chrome for Android does not support this extension.
Only enable sharing if you are comfortable broadcasting app names or hostnames to Discord. Sensitive applications and websites are not automatically identified. The most recently changed active source wins; heartbeat does not steal focus. Stale activity expires after 75 seconds. No activity history or cloud database. Pairing token stays in local preferences, and the bridge listens only on loopback; Android requires HTTPS via a private proxy. Rotate token by stopping the bridge, deleting bridge/config.json and rerunning setup. Direct Android Discord SDK integration is not included; a desktop bridge is required.
## Build and test
CI builds a debug APK (Android SDK 35, Java 17, Gradle 8.9), checks Chrome JS, runs bridge tests, and creates a Chrome ZIP. Debug build is not a Play Store release. Local: `node --test bridge/state.test.mjs`; Android: `cd android && gradle assembleDebug`. Actual device/Discord testing is required.

## Website dashboard
Public setup site: enable GitHub Pages from Settings → Pages → Deploy from a branch → main → /docs. The expected address is https://foreverh561-a11y.github.io/Activitysync/ (deployment must be enabled). The public site never requests a pairing token. For real live activity, open http://127.0.0.1:17389/ on the bridge computer or your private HTTPS Tailscale bridge URL on Android, enter the token and connect. Pause clears the bridge activity and blocks new publication until resume; the companion trackers themselves continue running until stopped. The token stays in browser memory until disconnect/reload.

## Native Android roadmap
Application ID: 1579798945075302505. Discord Social SDK 1.10+ supports Android RPC to a signed-in Discord app. Obtain the standalone Android C++ SDK from the Discord Developer Portal, review the SDK terms and confirm suitability for a general-purpose activity sharing app. Native integration requires the official SDK libraries/headers and Android integration setup, then background lifecycle and real-device validation. The current APK still uses the private desktop bridge. Do not put the Discord client secret, account token or restricted SDK archives in this public repository.

## Native Android preview (optional private build)
The native source uses SDK 1.11's official direct RPC API with the signed-in Android Discord app, not OAuth, a bot, a user token or a desktop bridge. The native APK is an experimental build; activity visibility and background operation must be tested on real devices. Confirm that your utility's use is permitted under Discord's SDK terms before distributing or operating it. A public repository's ordinary CI continues building the bridge-only version.

### Build locally
Place your own licensed AAR at `android/app/libs/discord_partner_sdk.aar` (ignored by Git). Install Android SDK 35, NDK 27.2.12479018, CMake 3.22.1, Java 17 and Gradle 8.9. Run `gradle -p android -PnativeDiscord=true assembleDebug`. The APK is at `android/app/build/outputs/apk/debug/app-debug.apk`.

### Build using only an Android browser (private GitHub build)
If the SDK terms permit this private build workflow, import this public repository into a NEW PRIVATE GitHub repository. In that private repository, create a release tagged `sdk-local`, attach your downloaded `discord_partner_sdk.aar` as a release asset and publish the release privately. Enable Actions in the private repository if prompted. Run **Native Android APK (private build)** from Actions with the default tag. Download the artifact `activitysync-native-debug` only after the workflow passes. Never attach the SDK to a public release or repository; never make the private build repository public. The native workflow refuses to run in public repositories.

Install the native preview, open the official Discord app and sign in, enable activity sharing in Discord, open ActivitySync, grant Usage Access and notifications, select exclusions and explicitly start sharing. No bridge URL or token is required. Switch to another app and ask a friend to verify the Discord profile. Stop using the persistent notification. Android task killing, app standby and Discord client limitations can interrupt or retain presence; clearing is best effort. Native mode does not send data to the web dashboard and Chrome on Android remains unsupported as an extension platform. Desktop Chrome retains the bridge integration.
