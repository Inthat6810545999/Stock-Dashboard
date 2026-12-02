# ToppickAI motion and layout audit — 2026-12-02

Local Next.js server at `http://localhost:3001/`, checked in the ChatGPT in-app browser.

- Nexstage hedgehog model loaded in WebGL, copied byte for byte from the user's Nexstage project. It appears in the upper-right assistant header. Clicking triggered the jump/flip pose; dragging moved its 110×110 px container to a fixed viewport position.
- Standard/Deep changed to a rounded segmented control in English and แบบย่อ/แบบเต็ม in Thai. Selected state and rounded Analyze button were observed.
- At 390×844 the pet canvas stayed within its 100×100 px mobile host and did not overlap the form. Motion off and reduced-motion CSS/JS paths were implemented but not visually exercised in a physical device.
- Wide layout gives the research note its own scroll area while the stock selector card remains in place. At 1440×900, 1920×1080, and 1180×820, the form contents fit without internal overflow. At 1280×720, the form needs about 15 px of its own internal scroll, but its card remains fixed. A signed-in, long analysis note was not available in this browser session, so scrolling of loaded prose was checked by CSS geometry rather than a live result.
- Checked no document horizontal overflow at these 23 viewport sizes: 1280×720, 1366×768, 1440×900, 1536×864, 1920×1080, 2560×1440; 768×1024, 1024×768, 820×1180, 1180×820, 834×1194, 1194×834, 1024×1366, 1366×1024, 1180×690; 360×800, 800×360, 375×667, 667×375, 390×844, 844×390, 430×932, 932×430. Viewport simulation is not a physical Safari, Android, or Windows test.
