---
app: Mantissa (Android)
sourceCommit: ba1ed7a
syncedOn: 2026-12-30
---

Mantissa works out everything locally on your Android device. It has no server, no account, no advertising, and no analytics, and declares no network or sensitive permissions (`INTERNET`, location, camera, contacts, etc.).

## What is kept, and where

| What | Where | Why |
|---|---|---|
| The problems you have solved and their answers (the history), with the star, the note, and the list you gave them, and your lists | App-private internal storage on your device | So you can look at them again and find them |
| Your choices in Settings: angle unit, significant digits, keyboard mode, language, and how the history is grouped | App-private preferences (`SharedPreferences`) on your device | So the app opens the way you left it |

Nothing else is kept. Uninstalling the app removes both from your device (see "Android backup" below), and "Clear history" in the history screen removes unsaved problems (saved ones, and those in a list, stay until you unsave or delete them; a list stays until you delete it).

## Backup files and sharing

"Export…" in the history saves a copy of the history (the problems, their notes, and your lists) as a JSON file in the location you choose in Android's system file picker, and "Import…" reads a file you choose there. Mantissa sends neither anywhere. "Share" gives the text of a problem, or of the problems shown, to the app you pick in Android's system share sheet. A file you export is yours: it stays where you saved it even after you uninstall the app, and you remove it yourself.

## Android backup

Mantissa takes part in Android's own backup. If backup is turned on for your device, Android may copy the history and settings above to your Google Account, and restore them when you reinstall the app or set up a new device. A transfer from one device to another can carry them across too. Android does this, not the app, and the author cannot see the copy. To stop it, turn backup off in your device's settings, where you can also manage what has already been backed up.

## Withdrawing permissions and asking for deletion

Mantissa declares no network or sensitive permissions, so there is nothing to withdraw. The author holds no copy of anything you enter and runs no account, so there is nothing to ask the author to delete. Uninstalling the app removes what it stores on your device. A copy in Android's backup is kept under your Google Account, and files you export stay where you saved them, until you remove them.

## What is sent

The app sends nothing: it never opens a network connection. Android's backup, described above, is run by your device and not by Mantissa.

## Questions

Questions about privacy: open an issue at https://github.com/tinylevers/Mantissa-Android/issues.
