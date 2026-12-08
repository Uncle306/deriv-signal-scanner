DERIV SIGNAL SCANNER — ANDROID EDITION
Version 1.0 | Signals only | Runs on your phone while open

WHAT THIS IS
An installable web app (PWA) for Android. It connects directly from your browser to Deriv's public market-data WebSocket. It does not log in to your Deriv account and cannot place trades.

INSTALLATION
This ZIP is the complete app source bundle, not an APK. A PWA must be hosted on HTTPS to install through Chrome. Do not open index.html from a file manager and expect the Install App option.

FREE HOSTING WITH GITHUB PAGES
1. Download and extract this ZIP.
2. Create a GitHub account/repository (e.g. deriv-signal-scanner).
3. Upload the files in this folder to the repository root: index.html, app.js, manifest.webmanifest, sw.js, icon.svg.
4. Open repository Settings > Pages. Select Deploy from a branch, choose main and /(root), then Save.
5. Wait for GitHub Pages to publish the HTTPS website.
6. Open that HTTPS address in Chrome on Android.
7. Chrome menu (three dots) > Install app or Add to Home screen.
8. Launch Deriv Signal Scanner from your home screen and tap Start scanner.

USING IT
- Select one or more Forex symbols. On Android, use the select control's multi-select behaviour.
- Choose 1m, 5m, 15m or 1h timeframe.
- Choose Balanced 4/6, Strict 5/6 or Very strict 6/6 threshold.
- Tap Start scanner. The app requests 300 recent candles and subscribes to live ticks.
- BUY / SELL mean the chosen technical conditions agree. WAIT means the threshold was not met.
- Stop/target figures are illustrative ATR estimates only.

PHONE-ONLY LIMITATIONS
- Signal calculations happen locally in the Android browser. No cloud server is used.
- Scanning stops when you stop/close the app, lose internet, or Android suspends the browser. Keep the app in the foreground for continuous scanning.
- Live prices require internet. Offline caching covers the app shell only.

DATA AND SECURITY
- Deriv public endpoint: wss://api.derivws.com/trading/v1/options/ws/public
- Public market data requires no account token. No password, API token or account credentials are requested.
- No orders, account balance reads, deposits or withdrawals are implemented.
- No server-side storage or analytics are included.

SIGNAL MODEL
Rule-based heuristic: EMA 9/21 trend, RSI 14 momentum, MACD direction, recent swing breakout/breakdown, two-candle confirmation and price structure. A signal appears when the selected number of six checks agree. ATR(14) provides illustrative stop/target distances.
This is not machine learning, institutional order-flow detection, or a validated profitable strategy. Indicator agreement does not prove a trading edge. Test independently before making financial decisions.

TROUBLESHOOTING
- If connection fails, check internet and retry.
- If candles do not load, wait or tap Refresh data.
- If a symbol is unavailable, select another listed pair.
- If stale, tap Stop then Start scanner.
- If Chrome does not offer installation, open the HTTPS hosted address, not a local file.

DISCLAIMER
Educational software only. Forex and derivatives involve substantial risk. Nothing here is investment advice or a recommendation to buy or sell. No accuracy, returns or uninterrupted availability are guaranteed.
