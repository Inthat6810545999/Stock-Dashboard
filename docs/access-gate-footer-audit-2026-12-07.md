# Access gate footer and logo audit — 2026-12-07

The guest access gate now uses the page shell's remaining height so the journal footer reaches the viewport bottom when the page is short. On short landscape screens, content remains scrollable and the footer follows the gate without overlap. The ToppickAI stock input logo uses a white tile matching the watchlist logo in the light theme.

## Checks

- Next.js production build and TypeScript: passed.
- Guest Must Watch: footer bottom matched the viewport bottom at 1280×720, 1366×768, 1440×900, 1536×864, 1920×1080, 2560×1440, 768×1024, 1024×768, 820×1180, 1180×820, 834×1194, 1194×834, 1024×1366, 1366×1024, and 1180×690 in the in-app browser viewport simulation.
- Guest Must Watch: 360×800, 375×667, 390×844, and 430×932 placed the footer at the viewport bottom; short landscape sizes correctly required scrolling without footer overlap.
- Guest ToppickAI: the footer reached the viewport bottom at 1280×720. The 800×360 simulation showed the footer following content below the fold, without an overlapping gate.
- One short landscape simulation briefly reported content width overflow from auto-sized flex content. The page wrapper was then given an explicit 100% width; the subsequent 800×360 browser readout reported no horizontal overflow, though the browser's actual inner width was 727px after the viewport override. This is a browser simulation limitation, not a physical device check.

The signed-in ToppickAI logo tile was changed by a scoped CSS selector. It was not visually verified with a signed-in browser session in this local run. Safari, Android, and Windows physical devices were not tested.
