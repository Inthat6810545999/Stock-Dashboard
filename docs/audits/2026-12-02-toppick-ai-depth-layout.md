# ToppickAI depth selector layout audit — 2026-12-02

Tested the local Next.js development server in the ChatGPT in-app browser after selecting ToppickAI and Deep analysis. The control changed to the selected state and showed the additional search-credit note.

Checked 23 viewport sizes: 1280×720, 1366×768, 1440×900, 1536×864, 1920×1080, 2560×1440; 768×1024, 1024×768, 820×1180, 1180×820, 834×1194, 1194×834, 1024×1366, 1366×1024, 1180×690; 360×800, 800×360, 375×667, 667×375, 390×844, 844×390, 430×932, and 932×430. At each size, document and form scroll widths did not exceed their client widths. The mode selector and both form/output cards were present at the four sampled sizes 390×844, 768×1024, 1280×720, and 1920×1080.

Limitations: this was one browser engine, not physical Safari/Android/Windows. The session was signed out, so a completed AI result and evidence panel were not visually checked. The viewport audit covers the new selector; no chart or SVG was changed.
