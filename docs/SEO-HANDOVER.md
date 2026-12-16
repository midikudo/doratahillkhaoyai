# Dorata Hill — SEO & Analytics handover
## Google setup (requires client-authorized access)
1. Confirm primary HTTPS host and redirect secondary host via hosting panel.
2. Client created GA4 property and web stream (measurement ID G-N6KLFD99ZP); administrator access confirmed by screenshot. Disable automatic history-based page views and enhanced outbound click/form tracking to avoid duplicates and unintended data. Review data collection settings.
3. The public Measurement ID is configured in .env.production. Never commit credentials or other secrets. The tag loads only on HTTPS production hostnames doratahillkhaoyai.com or www.doratahillkhaoyai.com, after consent; staging must use a separate test property or mocked network. Only known UTM source/medium labels and referrer origin are retained, so attribution is intentionally limited.
4. Verify consent acceptance, decline and withdrawal in browser; check network and GA4 DebugView/Realtime on all public pages. Confirm admin routes and form values do not send analytics. Mark click_booking, click_line and click_phone as key events if client agrees (clicks, not completed bookings).
5. Verify domain ownership in Search Console with the DNS TXT record provided by Google. Submit https://doratahillkhaoyai.com/sitemap.xml and inspect five URLs. Export initial performance baseline if available.
## Customer report — Looker Studio (private sharing)
Create a report with Google Analytics and Search Console connectors using the client property. Share Viewer access only with authorized client email; no public sharing.
- Overview: active users, sessions, views, traffic acquisition by session source/medium, date range and prior-period comparison.
- Contact: event count by event name; filter click_phone, click_line, click_booking, check_availability, click_facebook, click_map; show view_room separately.
- SEO: Search Console site impressions, clicks, CTR, average position by query; URL impressions by landing page. Label position as average, not fixed rank.
- Label events as clicks, not confirmed bookings. Data begins after activation; do not fabricate prior-period data. Explain reporting latency and consent-related undercounting.
## Release gate
- npm ci; node scripts/verify-analytics.mjs; npm run build; node scripts/verify-seo.mjs. Analytics unit tests simulate the browser without sending network events; live validation remains required.
- Back up web root and existing .htaccess; keep existing API, uploads, database, and secrets untouched. Inspect host-specific rules before replacing .htaccess.
- Deploy generated frontend only to staging first. Check all six public HTML URLs, direct reload, admin login, /rooms/:id, booking and availability, existing API, uploads, unknown route, canonical, schema, mobile layout, and consent.
- Record Lighthouse mobile results before/after with comparable conditions. Check Google Rich Results Test and URL Inspection. No guarantee of rank.
- Production release only after staging passes, actual GA4 property and consent settings verified, client data-sharing permissions confirmed, and backup/rollback ready.
- Rollback: restore previous frontend files and .htaccess from backup; remove only newly added generated HTML route directories if empty or exclusively generated. Never delete API/uploads/database. Recheck booking and navigation.
- Record actual deployment date and 30-day installation support period.
