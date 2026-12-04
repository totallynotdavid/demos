# Web channel

The server serves one chat page from [`public/`](../public): `index.html`,
`style.css` and `app.js`. Page and API share one origin, so there is no CORS.

The server listens on `127.0.0.1` only. The page reads, edits and clears the
account with no login. Putting it on a network needs a login in front of it.

The page calls `POST /api/mensaje` (JSON `{texto}` or multipart `audio`),
`GET /api/resumen`, and `GET /api/movimientos`. It sends movement edits and
deletions to the movement routes. It never calls `POST /api/semana`, which needs
the admin token. See [the API](api.md).

## The page

- One large button records a voice note. Hold it and let go to send, or tap to
  start and tap again to send.
- A box under it takes a typed message.
- Two buttons ask for the week's summary and for the payment estimate.
- Each reply has a speaker button that reads it aloud with the browser's Spanish
  voice (`speechSynthesis`). It needs no service and is hidden when the browser
  has no speech synthesis.
- `MediaRecorder` records `audio/webm` or `audio/mp4`, whichever the browser
  supports. The server accepts both.
- A refused or missing microphone shows a message and the typed box still works.

The page has two tabs: `Chat` and `Mis cuentas`. The account tab shows the
week's three cash figures, open fiado, the payment estimate, pending amounts,
and movements grouped by day. Tapping a movement opens its editor. The editor
can change quantity or amount, delete one movement, or clear the whole account
after a confirmation. It loads both account endpoints whenever the tab opens, so
messages received on WhatsApp appear the next time the tab opens.

The summary is the `texto` of `GET /api/resumen`. The payment estimate is the
server's own reply to the question "¿Cuánto puedo pagar de cuota al mes?".

## Run it

Run this from `apps/caserita`, with the keys in `.env`:

```sh
bun run start
```

Open `http://localhost:8787` in a desktop browser, in a phone-sized window. The
microphone works on `localhost` and on HTTPS only.
