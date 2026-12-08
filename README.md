# ActivitySync
Android and desktop Chrome activity sharing to your Discord profile through a private desktop bridge. Opt-in only. No Discord token, password or self-bot.

## Setup
1. Create an application named ActivitySync at https://discord.com/developers/applications and copy its Application ID. Open the desktop Discord client and enable activity sharing.
2. Install Node.js 22+ on the same computer. Download this repo and run from its root:
   - `node bridge/setup.mjs YOUR_APPLICATION_ID`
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
