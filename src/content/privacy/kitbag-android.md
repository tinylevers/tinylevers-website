---
app: Kitbag (Android)
sourceCommit: 22b9121
syncedOn: 2026-12-30
---

Kitbag has no account, no analytics, no advertising, and no server of its own. Nothing about you or your device is sent to the author.

## What stays on your device

- **Timetable, deadlines, notes (with attached photos and files), grades, grading systems, and settings** (language, theme, style, tool layout, reminder choices, weather place, units): stored only in app-private storage.
- **Installed companion apps**: Kitbag queries Android locally (`<queries>` limited strictly to `dev.kosuke.routeline` and `dev.kosuke.mantissa`) to decide whether tapping an app tile opens that app directly. Nothing leaves the device. When the app is not installed, the tap opens its releases page on github.com in your browser.
- **Location**: Kitbag never requests location permission (`ACCESS_FINE_LOCATION` / `ACCESS_COARSE_LOCATION` are not declared). Weather uses only a place you choose by name.
- **Subscribed calendar addresses**: encrypted locally using Android Keystore (never written in plaintext or included in `.kitbag` backups).
- **Notifications**: scheduled locally on-device; no push notification server is used.
- **Data usage meter**: bytes transferred by Kitbag's own weather and calendar requests are counted locally and left out of backups.
- **Backups**: `.kitbag` files are written only where you choose (via Android Storage Access Framework) and are never uploaded by Kitbag.
- **Android's own backup**: Kitbag opts out of Google's cloud backup, so none of the above is copied to your Google account. Android's direct phone-to-phone transfer may still copy it to your new phone, without the subscribed calendar addresses.

## What goes over the network

| Destination | What | Why |
|---|---|---|
| `api.open-meteo.com` ([Open-Meteo](https://open-meteo.com/)) | Latitude/longitude of your chosen weather place (never your GPS position) | Weather forecast & recent past hours |
| Open-Meteo Geocoding API (`geocoding-api.open-meteo.com`) | The place name you type | Choosing a weather city by name |
| Subscribed calendar URLs you enter | Standard HTTP GET (no disk cache, no identifier) | Showing Canvas / Google calendar events |

## Permissions

- **Location**: none.
- **Notifications** (`POST_NOTIFICATIONS`, optional): requested when there is a first deadline or class reminder to deliver, or when you turn reminders on.
- **Alarms** (`USE_EXACT_ALARM`; `SCHEDULE_EXACT_ALARM` on Android 12): so reminders arrive at the chosen time and the timetable widget changes when a class starts or ends.
- **Network** (`INTERNET`, `ACCESS_NETWORK_STATE`): the requests listed above, and telling Wi-Fi from mobile data for the data-use settings.
- **Start after a restart** (`RECEIVE_BOOT_COMPLETED`): to set reminders again.
- **Photos / Files**: accessed solely via Android's system Photo Picker and Storage Access Framework (only the items you explicitly select).

## Questions

Open an issue in the repository.
