# Weather Dashboard — JavaScript learning project

A small weather dashboard. Type a city, get the current weather, the next 3 days, and the next 12 hours. It uses the free **Open-Meteo** API — no API key, no account, no backend.

## How it works

- `script.js` calls the Open-Meteo geocoding API to turn a city name into coordinates, then the forecast API for current weather, hourly and daily data.
- WMO weather codes are translated into plain words ("Clear sky", "Light rain", …).
- Dhaka loads by default.

## How to run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000

(The page needs internet access for the Open-Meteo API. If you open it as a plain file, the API calls still work — the page makes no local requests.)

## What I learned

- Fetching JSON from a public API with `fetch` and `async`/`await`.
- Handling errors: unknown city, network failure, and bad responses each get a plain message.
- Reading API docs and mapping codes (WMO weather codes) to words a person can understand.

## Find me

- Portfolio: https://fardin6490.github.io/sm_fardin/
- GitHub: https://github.com/Fardin6490
