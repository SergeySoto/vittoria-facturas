# Electron vs installable PWA vs Capacitor (v9) for an offline invoicing app on Windows, Android and ChromeOS: install/offline, PDF save, storage durability, backup, code sharing
Answer: A PWA covers all three platforms from one plain-JS codebase. Electron runs only on Windows here (ChromeOS needs the optional Linux container; no Android build). Capacitor v9 targets Android (and so ChromeOS through Play) plus web, not Windows.
Durability: browser storage survives eviction only with persist(), and the user can still wipe it, as can app uninstall on Android. A user-visible export/backup file is therefore required on every path; Electron's %APPDATA% files are the most durable.

## Comparison (each cell is backed by a source below)

| | Windows | Android | ChromeOS |
|---|---|---|---|
| **Electron** | Installs, runs offline. PDF: `webContents.printToPDF()` returns a Buffer; write it with Node `fs` to `app.getPath('documents')` or a save dialog. Data: JSON in `userData` (%APPDATA%\<app>). The NSIS one-click uninstaller keeps it unless `deleteAppDataOnUninstall` is set (default false). Backup: copy or export files. | No Electron build | Only through "Linux on Chromebook" (Crostini): off by default, not on every model, often blocked on managed devices |
| **PWA** | Installs from Chrome/Edge and works offline with a service worker. PDF: `showSaveFilePicker()` (Chrome/Edge 86+) or an `<a download>` fallback; Web Share with files also works. Data: IndexedDB/OPFS, best-effort unless `persist()` is granted. Clearing site data, or uninstalling with "Also delete data from Chrome", wipes it. | Installs and works offline. PDF: `showSaveFilePicker` is **not reliably available** (caniuse says no; see Not settled). Use `<a download>` (goes to Downloads) or `navigator.share({files})`. Same storage rules. | Same as Windows: Chromium desktop, FSA pickers supported |
| **Capacitor v9** | Not supported (only iOS, Android and Web/PWA) | Native APK, offline. PDF: generate it in JS, `Filesystem.writeFile` to `Directory.Documents` (public, visible to other apps), then the Share plugin. Data in `Directory.Data`/Preferences **is deleted on uninstall**. | Same APK through Google Play (ChromeOS runs Android apps in a container) |

Code sharing: the PWA uses a plain-JS core (no Node, no Electron) 100%. Capacitor wraps the same web build and swaps only the save/share calls for plugins (its web fallback is the Web Share API). Electron can load the same core, but printToPDF, `fs` and dialogs live in the main process behind IPC, so its platform layer is the largest. A shared core needs PDF generation in pure JS (e.g. a JS PDF library) unless each shell uses its own print path.

## Sources
- "Best-effort: ... persists as long as the origin is below its quota, the device has enough storage space, and the user doesn't choose to delete the data via their browser's settings." / "Persistent: ... only evicted, or deleted, if the user chooses to, by using their browser's settings." / "Safari and most Chromium-based browsers ... automatically approve or deny the request based on the user's history of interaction with the site and do not show any prompts" — https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria (live MDN, Dec 2026)
- Chrome grants persist() based on "Site engagement level; Whether the site has been installed or bookmarked; Whether the site has been granted notification permission" ... "It's only deleted if the user chooses to remove it using their site settings." — https://web.dev/articles/persistent-storage (current)
- "Persistent storage is not automatically cleared when storage is low." / "For file-based content, use the Origin Private File System (OPFS)." — https://web.dev/articles/storage-for-the-web (current)
- Uninstalling a web app: More > Uninstall > Remove; "To delete app data from Chrome, select 'Also delete data from Chrome.'" — https://support.google.com/chrome/answer/9658361 (current)
- File System Access: Chrome 105+ "Supported" (86–104 partial); "Chrome for Android 159: Not supported" — https://caniuse.com/native-filesystem-api (Dec 2026)
- "showSaveFilePicker() ... Simulate it with an <a download='file_name'> element ... cannot overwrite existing files"; the browser-fs-access library falls back automatically — https://developer.chrome.com/docs/capabilities/web-apis/file-system-access (current)
- "This feature has been supported on the 4 other platforms since M86 and will now be supported on the remaining 2 platforms" (Android/WebView); follow-up: "enabled for android in M132"; testers said saving "seems to not work quite yet" — https://groups.google.com/a/chromium.org/g/blink-dev/c/x3IcFv2jY6c (2024)
- navigator.share "requires ... transient activation"; "always test with navigator.canShare()"; pdf is a usually shareable type — https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share and https://web.dev/articles/web-share ; Web Share supported in Chrome 128+, Edge 95+, Chrome Android — https://caniuse.com/web-share
- Capacitor v9 is the current "Active" major; the support tables cover iOS and Android (min Android 8.0 / API 26) plus Web — https://capacitorjs.com/docs/main/reference/support-policy (v9)
- Filesystem `Documents`: "On Android it's the Public Documents folder, so it's accessible from other apps"; `Data`: "Files will be deleted when the application is uninstalled"; Android 10 and older need READ/WRITE_EXTERNAL_STORAGE — https://capacitorjs.com/docs/apis/filesystem (v9)
- Share plugin: "sharing content in any sharing-enabled apps"; `files` "Only supported on iOS and Android"; the web implementation uses Web Share, support "currently spotty" — https://capacitorjs.com/docs/apis/share (v9)
- "ChromeOS devices, such as Chromebooks, support the Google Play Store and Android apps" ... "Chromebooks run the entire Android OS in a container"; "entire accounts—together with their storage—can be removed from the device at any point" — https://developer.android.com/topic/arc (current)
- `contents.printToPDF(options)` "Returns Promise<Buffer> - Resolves with the generated PDF data." — https://www.electronjs.org/docs/latest/api/web-contents (latest docs, ~v45; the API exists in 41 as well, not re-verified against 41 docs)
- `appData`: "%APPDATA% on Windows"; `userData`: "the appData directory appended with your app's name" — https://www.electronjs.org/docs/latest/api/app (latest)
- deleteAppDataOnUninstall: "Whether to delete app data on uninstall", one-click only, default false — https://www.electron.build/docs/nsis (electron-builder, current)
- Electron publishes binaries for macOS, Windows and Linux only — Electron README, https://unpkg.com/electron@45.0.0/README.md (v45)
- Linux on Chromebook: off by default, "Not all Chromebooks", work/school devices "might not be able to use Linux", "Hardware acceleration isn't yet supported" — https://support.google.com/chromebook/answer/9145439 (current)

## Not settled
- Whether `showSaveFilePicker` works in current Chrome for Android. The Chromium M132 Android rollout and caniuse ("not supported") disagree, and the Chrome docs only say "Android" in general. Feature-detect it and fall back to download or share.
- What happens to a PWA's site data when a WebAPK is uninstalled on Android: no primary source found.
- Electron on ChromeOS through Crostini: no official Electron statement either way.
- Electron 41.7.1 docs were not checked separately (the latest docs are ~v45).
