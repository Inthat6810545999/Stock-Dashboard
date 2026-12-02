# ToppickAI compact header

The title, icon, subtitle, and surrounding spacing were reduced so the stock selector and research note have more room. The pet remains in the header's right side, including narrow layouts.

`npx next build` passed. The local Next.js dev page was checked in the in-app browser at all 23 required viewport sizes, including desktop, tablet, phone, landscape, and 1180×690. The header measured 76–83px on desktop/tablet and 86–110px on phone portrait; no horizontal document overflow was found, and the pet remained visible. This was a Chromium viewport simulation, not a physical device or Safari check. The signed-in, data-loaded research note was not exercised by this layout check.

The panel typography was then normalized: form heading 17px, depth buttons 14px, input 16px, action 15px, empty-state heading 18px, empty-state copy 14px, and research prose 15px. A second 23-size browser pass found no horizontal document overflow or form-input overflow. Navigation and other page sections were outside this change. Authenticated research content was not available in the local browser session.
