# News brief ticker badges · 15 December 2026

Verified the local Tesla dashboard in the in-app browser. The first story included TSLA and 002594.SZ, matching the two instrument tags from Yahoo. The badges showed a positive premarket change and a negative regular-session change. Opening and collapsing the second article’s additional instruments revealed and hid two more tickers. The stock changes describe market sessions, independent of publication time.

Tested expanded badges in order of increasing width and collapsed badges in reverse across these simulated viewports.

- Desktop 1280×720, 1366×768, 1440×900, 1536×864, 1920×1080, 2560×1440
- Tablet 768×1024, 1024×768, 820×1180, 1180×820, 834×1194, 1194×834, 1024×1366, 1366×1024, 1180×690
- Phone 360×800, 800×360, 375×667, 667×375, 390×844, 844×390, 430×932, 932×430

All 46 measurements showed six badge groups and no horizontal overflow in the news pane or page. No badge or group exceeded its available width by more than one pixel. The price SVG had nonzero bounds, axis text and an accompanying volume label throughout. No chart code changed. Physical devices or other browser engines were not tested.

Local API smoke checks covered TSLA, 002594.SZ, AAPL, GC=F, a single-symbol request and invalid input. The full test suite passed with 64 tests. TypeScript and targeted ESLint passed.
