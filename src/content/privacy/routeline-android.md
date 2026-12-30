---
app: Routeline (Android)
sourceCommit: 8a650d7
syncedOn: 2026-12-30
---

Routeline has no account, no analytics, no advertising, and no server of its own. Nothing about you or your device is sent to the author.

## What stays on your device

- **Location** (optional): read only while the app is on screen, to show where you are on the map, list nearby stops, and plan trips from your position. It is not sent to the author or to any server. The last map view, which may be centred on you, is saved with your settings.
- **Settings, favourites, saved places, saved/recent trips, My buses commute rules, pinned timetable choice, language choice, and the local data meter**: stored only in app-private storage.
- **Notifications** (optional): evaluated and scheduled on the device, with WorkManager and, for departure reminders, Android alarms; no push notification server is used.

## What goes over the network

| Destination | What | Why |
|---|---|---|
| `transitdata.cityofmadison.com` (City of Madison, WI) | Conditional download of `mmt_gtfs.zip`, checked at most once a day while the timetable on the phone is current | Static bus timetable |
| `metromap.cityofmadison.com` (City of Madison, WI) | Public GTFS-Realtime feeds (`vehicles`, `trips`, `alerts`) | Live bus positions, arrival predictions, and service alerts |
| Android platform `Geocoder`, run by the phone’s own geocoding service (only when you search for a named place) | The search query, bounded to Madison, WI (not your position) | Finding places in the trip planner |

The timetable is downloaded over Wi-Fi only by default. It is also downloaded over mobile data when the one on the phone has expired, or when you ask for an update.

Offline map tiles (OpenStreetMap via Protomaps) are stored locally in the app, so viewing the map makes zero network requests.

## Retention, deletion, and permissions

- Data stays on your device until you remove it in the app, clear app storage, or uninstall Routeline. **Settings → Reset settings** restores the options to their defaults and keeps favourites, saved places, saved trips, and commute rules.
- If Android backup is turned on, settings and saved items are included in your phone’s backup and can be restored when you reinstall or move to a new phone. Map and timetable files are not backed up.
- You can revoke location or notification permissions at any time in Android Settings; Routeline continues to work without them.

## Questions

Open an issue at [tinylevers/Routeline-Android](https://github.com/tinylevers/Routeline-Android/issues).
