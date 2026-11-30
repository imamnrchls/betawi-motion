# Betawi Motion

An Indonesian wedding invitation in Betawi style, packaged as a static website. Event content is stored separately from the template.

The page opens on a cover with an arch portrait. Tapping **Buka Undangan** plays the opening scene: a rumah kebaya by a lake under pastel mountains. The camera pulls back from the meadow, then:

- flowers rise from the bottom
- the kembang kelapa pop up and keep spinning
- the banana and blossom trees grow
- the gigi balang trim drops in from the top
- the hanging blossoms swing
- Javan kingfishers flap their wings and cloud motifs drift
- a mist gathers, and the couple's names appear letter by letter

Scroll-revealed sections follow, covering:

- the couple
- a countdown
- the schedule
- the love story
- a gallery
- the live stream
- gift accounts
- guest wishes
- the closing

## Run locally

Use Node.js 20 or newer.

```sh
node build.mjs
python3 -m http.server 8000 --directory dist
```

Open http://localhost:8000/. Add `?to=Ibu%20Dewi` for a personalized greeting. The recipient parameter only personalizes the page. It does not authenticate guests.

## Make an invitation

1. Copy `events/ayu-raka/` to a new event slug.
2. Edit `wedding.js` in the new folder and replace the files in its `assets/` folder. The sample couple, photos, and details are fictional.
3. Run `node build.mjs <event-slug>` and deploy the contents of `dist/` to a static web host.
4. Set `demo: false` for a real wedding. In demo mode, guest wishes are saved only in each visitor's browser. To collect them for real, connect a [Lembar Kabar](#shared-wishes-and-rsvp-lembar-kabar-guestbook) guestbook, or set `contactEmail` to offer email instead.

### Event fields

**Dates.** Give each event `startsAt` and `endsAt` as ISO 8601 timestamps with explicit offsets. These drive the countdown and the calendar links.

**Map location.** Set `mapPin` to verified `latitude,longitude` coordinates. Without a pin, the map link searches by venue name and address.

**Optional fields:**

- `shortDate`
- `quote`
- `inviteLine`
- `couple[].instagram`
- `streamUrl`
- `giftAccounts`
- `giftAddress`
- `closing`

## Shared wishes and RSVP (Lembar Kabar guestbook)

With a `guestbook` block and `demo: false`, wishes and RSVP are stored in the event's Lembar Kabar guestbook instead of each visitor's browser, so every guest sees the same list and the couple can moderate and export it.

```js
guestbook: { url: 'https://PROJECT.supabase.co', anonKey: 'ANON_KEY', slug: 'ayu-raka' },
```

Copy the values from the guestbook admin, under **Pengaturan > Integrasi undangan**. The event needs the `embed` feature, and `rsvp` for attendance. The anon key is Supabase's public key and is meant to appear in the page. `slug` defaults to the event `id`. With `demo: true`, or without `guestbook`, the page behaves as before.

What the page does:

- Loads the totals and the latest 20 wishes, adds **Muat lebih banyak** for older ones, and refreshes every 30 seconds while the section is on screen.
- Sends name, wish, attendance and the number of guests (a 1 to 5 select, or up to the guest's allowance when `?to=` is a known code). If moderation is on, the guest is told the wish appears after the couple reviews it.
- Hides the form with a short sentence when the event has not started, has ended, is archived, or lacks `embed`. Without `rsvp`, the attendance choice and counts are hidden.
- A failed send can be retried safely: the client keeps one key per submission, so a lost response never posts a wish twice.

Personal links: when `?to=` looks like a guest code (6 or 8 characters from the guestbook's code alphabet), the page looks the guest up, greets them by name, links their wish to their code, and shows a **Kode check-in** card with a QR for the reception desk. The QR holds the raw code, which the guestbook kiosk scanner accepts. To encode the full guestbook link `/<slug>/u/<code>` instead, add `appUrl: 'https://your-guestbook-site'` to the `guestbook` block. Unknown codes and plain names such as `?to=Ibu%20Dewi` greet as before.

Vendored files in `vendor/` are copied into `dist/` by `build.mjs`, so the page never loads scripts from another host:

- `guestbook-client.js` and `guestbook-layar.js` (each with its `.d.ts`) are byte-for-byte copies of `public/embed/*` from the `lembar-digital-guestbook` repository, branch `feat/multi-acara`, commit `f42b24a`. To update, overwrite them with the newer files.
- `qrcode.mjs` is [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 2.0.4 (MIT, Kazuhiko Arase), unmodified `dist/qrcode.mjs`.

## Live wish screen (layar ucapan)

A projector screen for the venue: the same invitation look, made for a 16:9 screen viewed from 5 to 15 metres. It shows the couple's names, live counters (tamu hadir, orang, ucapan) and the guests' wishes as they arrive.

Open `/layar` on the deployed site (for example `https://your-site.vercel.app/layar`), or `dist/layar/index.html` after `node build.mjs`. It reads the same `wedding.js` as the invitation:

- With a `guestbook` block and `demo: false`, it shows the real wishes of the event. A wish the couple hides disappears within about 5 seconds. The event needs the **Layar ucapan** (`layar`) feature, or `embed`.
- Without a `guestbook` block, with `demo: true`, or with `?demo` in the address, it runs a built-in sample feed and shows a small **Pratinjau** tag, so the theme can be previewed without a backend.

Keys: **F** full screen, **M** switch between *spotlight* (one big wish at a time, 9 seconds each) and *wall* (the latest nine at once), **Space** next wish. The cursor hides after 3 seconds of stillness. Open `/layar?mode=wall` to start in wall mode. Long wishes shrink their type to fit (the 500-character maximum fits on one 16:9 screen); on the wall a wish is cut after three lines, spotlight always shows it whole.

Optional settings in `wedding.js` (all have defaults):

```js
layar: { mode: 'spotlight', dwellMs: 9000, pollMs: 5000, wallSize: 9 },
```

Connect it to the guestbook: in the guestbook dashboard open the event, then **Pengaturan > Integrasi undangan**, step 3 **Layar ucapan bertema**, and enter the screen's address (`https://your-site.vercel.app/layar`). The button in **Ringkasan** then opens this screen instead of the generic one. The page itself works as soon as it is deployed; the address only wires up that button.

States: loading, empty ("Belum ada ucapan..."), offline (a small notice, the last wishes stay), and closed (event not started, ended, archived or the feature off), each with warm Indonesian copy. `prefers-reduced-motion` turns off all motion: wishes swap instantly and the ambient animation stops.

### Skinning another template

The engine (`vendor/guestbook-layar.js`) has no markup or styles. A template adds three files next to its `index.html`, and `build.mjs` publishes them at `/layar` when `layar.html` exists:

- `layar.html`: the markup with the engine's hooks. Required: `[data-lk-stage]` and a `<template data-lk-card>`. Optional: `[data-lk-couple]`, `[data-lk-count-guests]`, `[data-lk-count-pax]`, `[data-lk-count-wishes]`, `[data-lk-status]`. Inside the card template: `[data-lk-name]`, `[data-lk-body]`, `[data-lk-time]`, `[data-lk-attendance]`. Use `../templates/<name>/...` paths so it works at `/layar` and `/layar/`.
- `layar.css`: the look. Style the root's `data-lk-state` (`loading`, `live`, `empty`, `offline`, `closed`) and `data-lk-mode` (`spotlight`, `wall`), the card's `data-attendance` and `data-lk-length` (`short`, `medium`, `long`), and the animation classes `lk-enter`, `lk-enter lk-in` and `lk-leave` (the engine waits for the card's own `transition` or `animation` to end, so put the duration on the card, not on a child). Size everything in one unit based on the viewport so it scales from 1280 to 1920 pixels wide.
- `layar.js`: a small module that reads `wedding.js`, builds the guestbook client (or the sample feed) and calls `mountLayar`. Copy this template's `layar.js` and change only the labels and options.

## Deploy to Vercel

The site is built, not served from the repository root. `vercel.json` tells Vercel to run `node build.mjs` and publish `dist/`. To build another event, change `buildCommand` to `node build.mjs <event-slug>`.

## Animation timing

Every step of the opening is a `--t-*` variable at the top of the Betawi theme block in `templates/betawi-motion/style.css`. Edit those values to retime the scene.

## Illustrations

The illustrations are drawn procedurally. To regenerate them, run the commands below. They need Python with Pillow, plus Playwright with Chromium.

```sh
python3 templates/betawi-motion/tools/draw.py /tmp/betawi/svg
node templates/betawi-motion/tools/render.mjs /tmp/betawi/svg /tmp/betawi/png
python3 templates/betawi-motion/tools/pack.py /tmp/betawi/png /tmp/betawi/gigi-balang.svg
```

You can replace any `.webp` in `templates/betawi-motion/assets/` with a painted version of the same size and transparency.

Keep guest lists, RSVP records, and other private event data out of the repository.
