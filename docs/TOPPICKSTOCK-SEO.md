# TOPPICKSTOCK search growth plan

15 December 2026 · Public website and Henry branch at `fc8e975` · Read-only audit

**Start with a question the product can answer unusually well.** Who makes NVIDIA’s chips, and what does each company do? Publish a small, useful answer in Thai and English, with the map and evidence readers can share. Use the existing dashboard for the next step, where readers can save and explore companies.

## What a visitor can reach today

I checked the initial HTTP responses on the live domain and compared them with the Next.js routes, navigation, language handling and relationship data on the Henry branch. These are observations about discovery and initial content. Google can also render JavaScript. Google’s actual indexing decisions, traffic and keyword demand remain unverified because Search Console, analytics and search volume data were unavailable. [Google’s JavaScript SEO guide](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) explains the rendering step.

| Test | Observation | What to change |
|---|---|---|
| [Homepage](https://www.toppickstock.com/) | Four distinct internal page links point to login, privacy, terms and methodology. The stock cards, Must Watch and Supply Chain use buttons. | Add descriptive links to public research pages from the homepage, including on mobile. Keep actions like adding to a watchlist as buttons. [Google’s link guidance](https://developers.google.com/search/docs/crawling-indexing/links-crawlable) |
| [Tesla URL test](https://www.toppickstock.com/?symbol=TSLA) | Identical initial body text to the homepage, with NVDA as the heading. A test of `/stocks/TSLA` returned 404. The branch changes stocks in React state. | Create permanent, shareable research URLs that work in a fresh browser without clicking or signing in. |
| Initial content | The homepage includes a short NVIDIA brief. Quotes, earnings and news still show placeholders in the first response. | Render the explanation, evidence and dated facts in HTML. Interactive charts can load afterward. Show when market data was captured. |
| English and Thai | The homepage starts in English. Language selection is stored locally. There are no language-specific research routes. | Give both languages distinct URLs and visible links to the equivalent page. Set the correct document language and reciprocal `hreflang`. [Google’s multilingual guidance](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites) |
| Titles | Home, pricing, methodology, login, signup, privacy and terms share “TOPPICKSTOCK \| Stock Journal” and the same US-only description. No canonical tags were found on those pages. | Give each public page a specific title, description and canonical URL. Suggested homepage title is “US & Thai Stock Dashboard and AI Supply Chains \| TOPPICKSTOCK”. [Title guidance](https://developers.google.com/search/docs/appearance/title-link) |
| Discovery files and domain | [robots.txt](https://www.toppickstock.com/robots.txt) and [sitemap.xml](https://www.toppickstock.com/sitemap.xml) returned 404. The bare domain and HTTP www homepage both correctly redirected to HTTPS www with 308. | Keep the redirects. Add a [sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview) of public canonical pages and reference it in robots.txt. A [missing robots.txt](https://developers.google.com/search/docs/crawling-indexing/robots/robots_txt) allows crawling by default. |

## The first six URLs to test

Publish three topics in two languages. These are proposed routes and search phrases, with no assumptions about demand. Start with the first pair and check that people can find and use them before expanding.

| Proposed routes | English page title | Thai page title |
|---|---|---|
| `/th/supply-chain/nvda` and `/en/supply-chain/nvda` | Who Makes NVIDIA’s Chips? A Blackwell Supply Chain Map | ใครผลิตชิปให้ NVIDIA? ดูแผนผังซัพพลายเชนของ Blackwell |
| `/th/ai-industry` and `/en/ai-industry` | AI Industry Map From Chip Design to Cloud Services | แผนผังอุตสาหกรรม AI ตั้งแต่ออกแบบชิปจนถึงบริการคลาวด์ |
| `/th/supply-chain/aapl` and `/en/supply-chain/aapl` | Who Supplies Apple? A Map of Components and Manufacturers | ใครผลิตชิ้นส่วนให้ Apple? ดูแผนผังซัพพลายเออร์ |

The branch has 13 recorded connections each for NVIDIA and Apple. These include different types of relationships. Check dates and sources individually before publication. [LongStox](https://www.longstox.com/en/supply-chain) already publishes a browsable company map directory, and [InnovestX](https://www.innovestx.co.th/cafeinvest/th/articles/nvidia-investments-ai-infrastructure-20260510) publishes Thai NVIDIA research. A useful angle to test is an interactive, bilingual map that lets readers verify a specific claim in one click.

### Example opening for the NVIDIA page

**ใครผลิตชิป Blackwell ให้ NVIDIA?**

NVIDIA ระบุเมื่อวันที่ 18 มีนาคม 2024 ว่า GPU ตระกูล Blackwell ใช้กระบวนการผลิต 4NP ของ TSMC ที่ปรับแต่งเป็นพิเศษ ข้อมูลนี้บอกว่า TSMC มีบทบาทอย่างไรในการผลิตชิป แต่ไม่ได้ระบุมูลค่าคำสั่งซื้อในปัจจุบัน

**Who manufactures NVIDIA’s Blackwell GPUs?**

NVIDIA says its Blackwell GPUs use a customized version of TSMC’s 4NP manufacturing process. That identifies the manufacturing role. The disclosure doesn’t say how much NVIDIA currently spends with TSMC.

Source for both versions — [NVIDIA’s Blackwell announcement, 18 March 2024](https://nvidianews.nvidia.com/news/nvidia-blackwell-platform-arrives-to-power-a-new-era-of-computing).

Follow the answer with a small labeled diagram, a readable text equivalent, and a dated source beside each public claim. Distinguish confirmed relationships from industry examples. Include a real reviewer, last review date, correction contact and [methodology](https://www.toppickstock.com/data-methodology). This matters for financial topics where [Google emphasizes trust](https://developers.google.com/search/docs/fundamentals/creating-helpful-content). Link back to the industry map and invite readers to create a free account to save a company.

## How this supports the business

- **Public** — Offer one complete editorial example per page, selected for public release. Show the same material to visitors and search engines. Keep it separate from the interactive board quota. If a relationship is restricted, choose another example.
- **Account** — Let readers continue into the dashboard with the relevant ticker selected. Show a clear “Save to watchlist” action and preserve the destination through sign-in.
- **Premium** — When paid plans launch, reserve the complete graph, unlimited board and locked identities for eligible accounts. Enforce restrictions on the server. Omit restricted identities from guest HTML, serialized page data, API responses, image labels and metadata.
- **Must Watch later** — The local prototype shows percentage changes for ranks 1–5 and reveals ranks 6–10. If the data is cleared for publication, add one stable daily page per market and language, with market date, timezone, methodology and a useful public summary. Avoid thousands of near-identical date and filter pages.

The [live pricing page](https://www.toppickstock.com/pricing) says memberships are paused and research is available after sign-in. The local plan selector is a development preview. Measure sign-ups now. The [methodology page](https://www.toppickstock.com/data-methodology) also flags unverified redistribution rights. Prioritize original explanations and linked company disclosures while reviewing permissions for quotes and news.

### Proposed access by feature

This table describes a possible future offering. Keep current production permissions intact during the SEO work.

| Feature | Signed out | Free account | Premium |
|---|---|---|---|
| Company overview | Public | Public | Public |
| Supply chain | Editorial preview | Three board picks per month under preview rules | Unlimited board picks |
| Company connections and AI industry map | Selected examples | Partial access | Full access |
| Must Watch percentage changes | Public if cleared for redistribution | Visible | Visible |
| Must Watch ranks 1–5 identities | Hidden | Hidden | Visible |

## Four-week rollout

Start with Thai readers researching US companies. Publish an English counterpart for each pilot page so the team can compare engagement by language. This is a proposed experiment. No search volume or ranking forecasts were available.

| When | Work | How to evaluate it |
|---|---|---|
| Week 1 | Establish the Search Console baseline if access is available. Fix public metadata, discovery files and internal links. | Check the canonical domain, status codes, sitemap contents and initial HTML. |
| Week 2 | Publish the NVIDIA pair first. Reuse the reviewed template for the AI industry overview and Apple. | Test direct links, source accuracy, Thai and English rendering, accessibility and the sign-up path. |
| Week 3 | Pilot individual stock profiles and Must Watch summaries where content and redistribution rights are ready. | Require a distinct reader question, useful public answer and clear update time for each page. |
| Week 4 | Review early discovery, queries and sign-ups. Schedule fuller reviews at 28 days and eight weeks after publication. | Prioritize topics that bring engaged readers and watchlist saves. |

### Additional searches to test

| Search phrase | Proposed destination | Reader goal |
|---|---|---|
| หุ้น NVDA คืออะไร | `/th/stocks/nvda` | Understand NVIDIA’s business and follow the stock. |
| หุ้น AI มีอะไรบ้าง | `/th/ai-industry` | Explore the roles of companies in the AI industry. |
| ใครผลิตชิปให้ NVIDIA | `/th/supply-chain/nvda` | Verify who manufactures the chips. |
| หุ้นอเมริกาที่ขึ้นแรงวันนี้ | `/th/must-watch/us` | Check the US session date and the public gainers summary. |
| NVIDIA supply chain map | `/en/supply-chain/nvda` | Trace a documented manufacturing relationship. |
| Apple suppliers list | `/en/supply-chain/aapl` | Identify component makers and check the supporting disclosures. |

## Implementation and measurement

1. **Set a baseline.** Verify the domain in Google Search Console. Export the past 28 days of impressions, clicks, click-through rate and top queries by page and country where data exists. Separate searches for the brand from other searches. Record organic landing visits and completed sign-ups in consent-aware analytics. [Search Console performance report](https://support.google.com/webmasters/answer/7576553?hl=en)
2. **Ship the first pair.** In the Next.js app, use public server-rendered routes, an explicit public subset of the relationship data and per-page metadata. Add visible links from the homepage and a Thai/English switch that preserves the topic. Make each translation self-canonical and list both language versions on each page. Add `app/sitemap.ts` and `app/robots.ts`. Keep account, settings, authentication callbacks and personalized data out of the sitemap.
3. **Check before promotion.** Open each URL signed out on mobile. With JavaScript disabled, confirm the correct language, heading, answer, source and internal links are visible. Confirm HTTP 200 for valid pages, 404 for unknown tickers and no restricted data in the guest response. Submit the sitemap and use Search Console URL Inspection to check the rendered pages and Google-selected canonical after indexing.
4. **Distribute the useful part.** Make one original, shareable Thai diagram with its date, source and a link back to the explanation. Offer it to relevant Thai investing educators and newsletters. Track referral visits separately from organic search.
5. **Review after 28 days of publication and again after 8 weeks.** Compare the language versions and pages by non-brand queries, clicks, sign-ups and first saved stocks. If pages are absent from the index, inspect access, links and canonical selection. If impressions grow with few clicks, check the title against actual queries. If clicks grow without sign-ups, test the save action and sign-in flow. Expand only the topics that show useful engagement.
