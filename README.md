# My dashboard

A private planner for a phone and a laptop. This page holds the app's code only. Nothing anyone types into the app ever comes here.

**Open it:** https://osii96.github.io/my-dashboard/

## Where the data is

- On your own devices, in the app's own storage. There is no server, no account, no analytics.
- If you turn on sync, one file goes from your devices to a hidden folder in your own Google Drive. It is encrypted on the device first (AES-256). The key passes only from one of your screens to your other device's camera.
- The released page is allowed to talk to itself and to two Google addresses, and the browser blocks everything else (see the content security policy in `index.html`).

## What is in here

- `app/` the app
- `android/` the Android app: home screen widget, reminders, app lock. No outside libraries.
- `tools/` makes a release. It stops if any code could send data out.
- `ci/` tries the Android app on a clean phone after each build
- branch `gh-pages` is the released site, with the Android file under `get/`

## Updates

The app finds a new version by itself and asks first. It downloads only what changed, checks each file's fingerprint, copies your data, then switches. If the new version can't start, the old one comes back.

## Credits

QR codes: qrcode-generator (MIT) and jsQR (Apache 2.0). City list: GeoNames (CC BY 4.0). Fonts: Newsreader and Figtree (SIL OFL).
