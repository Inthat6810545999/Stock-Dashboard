# Local Supply Chain preview · 15 December 2026

The development server at 127.0.0.1:5173 showed the Free TSM example in Chrome. The local preview stores picks in this browser per account or guest and uses Bangkok calendar months. It simulates access for usability testing. The relationship catalog is still client-side. A public rollout would need server-side limits and data filtering.

## Responsive checks

The in-app browser rendered the TSM ecosystem with three Free picks while resizing upward and four Premium picks while resizing downward. At all 23 simulated sizes, the document and board had zero horizontal overflow, three stage cards were visible in the layout, and the connector SVG had nonzero rendered bounds. No stage card had more than two pixels of internal overflow. The Premium rail scrolls independently on narrow screens. Long company names can truncate in the rail.

- Desktop 1280×720, 1366×768, 1440×900, 1536×864, 1920×1080, 2560×1440
- Tablet and reduced height 768×1024, 1024×768, 820×1180, 1180×820, 834×1194, 1194×834, 1024×1366, 1366×1024, 1180×690
- Phone 360×800, 800×360, 375×667, 667×375, 390×844, 844×390, 430×932, 932×430

These checks used simulated viewports, with separate visual inspection in desktop Chrome. Physical devices, Safari and Firefox were not tested. Dashboard charts were unchanged.

## Interaction checks

- Confirmed that Apple and Bosch were locked for TSM. NVIDIA details and the source remained accessible. Switching to Premium showed the Apple relationship in the same panel.
- Confirmed the Top 20 prompt, three-pick limit, removal and restoration, fourth Premium pick, switching back and resetting to zero.
- Checked the Company links lock and full industry map prompt. The Premium full map showed 29 layers and 99 companies.
- TypeScript, targeted ESLint and all 58 automated tests passed. No checkout or live subscription change was performed.
