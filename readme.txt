=== Webfydev BotSentry Security ===
Contributors: botsentry
Tags: security, bot protection, firewall, crawler, malware scanner
Requires at least: 6.2
Requires PHP: 7.4
Stable tag: 0.2.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

An interactive user-interface demo for a beginner-friendly WordPress anti-bot and security plugin, plus two live Free modules — AI Crawler Rules and Search Engine Rules (BotSentry > Crawler Management) — with provider Allow / Monitor / Block policies and active 403 enforcement for blocked crawlers. Other planned modules are marked (Soon) and require development and testing.

== IMPORTANT: DEMO ONLY ==

This package is an interactive UI prototype. It uses sample data and client-side demo interactions only.

It does NOT (AI Crawler Rules excepted, see below):
* Inspect visitor requests from the demo dashboard screens.
* Block bots, IP addresses, login attempts, or malicious requests from the demo dashboard screens.
* Enforce firewall or rate-limit rules.
* Modify robots.txt.
* Verify crawler identities.
* Scan files for malware.
* Quarantine, repair, or delete files.
* Store settings, logs, or activity data from the demo dashboard screens (AI Crawler Rules stores its own policy options).
* Generate TOTP secrets, QR codes, or recovery codes.
* Change the site's login URL or enforce two-factor authentication.
* Read or revoke real WordPress login sessions.
* Change XML-RPC, pingback, security-header, or file-editor settings.

Do not rely on this demo to protect a production website. Real security modules will be implemented and tested separately before any production release.

== AI Crawler Rules (live) ==

BotSentry > AI Crawler Rules is a working Free module:

* Full supported AI crawler catalogue (OpenAI, Anthropic, Google-Extended, Perplexity, Meta, Mistral AI, Applebot-Extended, ByteDance, Common Crawl, Cohere, Amazon and other supported AI/data crawlers) with exact User-Agent signatures, shown in collapsible card details.
* Provider-level Allow / Monitor / Block controls. Every AI crawler defaults to Monitor; nothing is blocked silently.
* Search/filter by provider, group, current action and paused status; Select visible; Allow/Monitor/Block selected; Allow all / Monitor all / Block all; Reset to recommended defaults. Blocking actions ask for confirmation.
* Save policies asynchronously through WordPress admin-ajax and show an accessible success or error message without reloading the page.
* Live policy counts (allowed / monitored / blocked), a master enable switch, and plain-language "Why is this crawler listed?" notes on every card.
* Active enforcement: a request whose User-Agent matches a provider set to Block receives a minimal 403 response. Logged-in administrators, wp-admin, REST, AJAX, cron and the login screen are exempt.
* Google-Extended is treated only as a Google AI training token (never as Googlebot) and Applebot-Extended stays distinct from standard Applebot. A User-Agent alone does not prove crawler identity.
* robots.txt directive generation is not included yet; active blocking in this module means the 403 response above, not a robots.txt rule.

== Search Engine Rules (live) ==

BotSentry > Crawler Management > Search Engine Rules is a working Free module:

* Full search engine and known crawler catalogue in five groups (core search engines, regional search engines, social preview bots, SEO monitoring crawlers and other known crawlers) with exact User-Agent signatures.
* Googlebot, Bingbot and Yahoo Slurp are protected core crawlers: they are always allowed, rendered as "Always allowed" with disabled controls, and can never be blocked, paused or removed by this module.
* Provider-level Allow / Monitor / Block controls with per-provider pause switches. Regional search engines and SEO monitoring crawlers default to Monitor; social preview bots default to Allow.
* Search/filter by provider, group, current action and paused status; Select all visible; Allow/Monitor/Block selected; Reset to plugin defaults. Blocking actions ask for confirmation.
* Save policies asynchronously through WordPress admin-ajax and show an accessible success or error message without reloading the page.
* Live policy counts (allowed / monitored / blocked) and verification badges (Verified / Community-reported / Unverified) on every card.
* Active enforcement: a request whose User-Agent matches a provider set to Block receives a minimal 403 response with `X-Robots-Tag: noindex, nofollow`. Logged-in administrators, wp-admin, REST, AJAX, cron and the login screen are exempt.
* A User-Agent alone does not prove crawler identity; check the verification badge before blocking. robots.txt directive generation is not included yet.

== Description ==

The demo Overview includes responsive trend charts, crawler breakdowns and an estimated bandwidth-saved report using sample data. Crawler policies use provider cards with accessible switches and bulk-selection controls. No real security enforcement is active in this demo.

The demo previews the planned Free edition experience:
* Overview dashboard with trend charts, 7/14/30-day controls, crawler breakdown, top-scraper leaderboard, intercepted-threat feed and estimated bandwidth-saved report (sample data).
* Dedicated Crawler Management screen with AI Crawler Rules, Search Engine Rules, Custom User-Agent Rules and robots.txt sub-navigation.
* robots.txt policy preview.
* Dedicated Basic Firewall screen.
* Dedicated Login Security screen with vertical sub-navigation: planned TOTP 2FA, custom login URL, brute-force protection, honeypot and session management.
* Dedicated WordPress Hardening screen with XML-RPC, security-header and file-editor sub-navigation.
* Traffic Control screen with Rate Limiting and IP Management sub-navigation.
* Manual Malware Scanner screen.
* Activity log with illustrative events.
* Settings with vertical sub-navigation for General, Privacy & Logs, Crawler & robots.txt, Advanced and Tools.
* Upgrade to Pro centre with Pro benefits, Free vs Pro comparison and a Purchase Pro (Soon) preview.

All values are sample/demo values. Buttons and controls demonstrate the intended interaction and do not save or enforce settings.

== Installation ==

1. Upload the `botsentry-security` folder to `/wp-content/plugins/`, or upload the ZIP through Plugins > Add New > Upload Plugin.
2. Activate **BotSentry Security**.
3. Open **BotSentry** from the WordPress admin menu.
4. Explore the demo screens. Look for the persistent Demo Mode notice.

== Development roadmap ==

The dashboard previews are the first milestone. AI Crawler Rules and Search Engine Rules are live; other features marked (Soon) are planned but not implemented yet. Real functionality will be implemented incrementally, including login security (TOTP 2FA and custom login URL), WordPress hardening and request-protection modules. Each module must have automated tests, compatibility checks, safe defaults, and a recovery path before being enabled for production use.

== Changelog ==

= 0.2.0 =
* Search Engine Rules are live: versioned local search engine catalogue (16 providers in 5 groups) with provider Allow / Monitor / Block policies, Settings API sanitization and asynchronous saving, search/filters, bulk actions with confirmation, policy counts, reset to defaults, and active 403 enforcement for blocked providers.
* Googlebot, Bingbot and Yahoo Slurp are protected core crawlers: always allowed, never blockable, in both storage and request enforcement.

= 0.1.9 =
* Fix AJAX save failures caused by attempting to update the default-on master flag when it has no stored option.

= 0.1.8 =
* Fix false save failures by distinguishing unchanged settings from failed WordPress option updates.
* Add a check icon to successful AI crawler rule saves.

= 0.1.7 =
* Save AI crawler rules asynchronously with accessible success/error feedback; correct filtering under WordPress admin card styles.
* Add MistralAI-User, MistralAI-Index and MistralAI-Training from Mistral's published crawler documentation.

= 0.1.6 =
* AI Crawler Rules are live: versioned local AI crawler catalogue with provider Allow / Monitor / Block policies, Settings API sanitization and asynchronous saving, search/filters, bulk actions with confirmation, policy counts, reset to recommended defaults (Monitor), and active 403 enforcement for blocked providers. The demo dashboard AI tab now links to the live screen.

= 0.1.5 =
* Refined crawler rule card layout, custom checkboxes and active/paused switches for WordPress admin CSS compatibility.
* Improved responsive crawler cards and dashboard chart sizing across desktop, tablet and mobile.
* Improved bandwidth report table overflow and report layout.
* All analytics and bandwidth values remain labelled illustrative estimates; no live security enforcement is active.

= 0.1.3 =
* Rebuilt crawler rules as responsive provider cards with professional accessible switches and custom checkboxes.
* Added confirmation before individual and bulk crawler blocking.
* Protected core search crawler examples from blocking in the simplified UI.
* Added interactive SVG analytics charts, 7/14/30-day views, crawler breakdown, top-scraper leaderboard and intercepted-threat feed.
* Added an estimated bandwidth-saved report with transparent demo calculation notes.

= 0.1.2 =
* Added grouped sidebar navigation and Settings-style vertical sub-navigation for related security modules.
* Added dedicated Upgrade to Pro page, feature benefits, Free vs Pro comparison and Purchase Pro (Soon) CTA preview.
* Added Login Security and WordPress Hardening UI previews; all live functionality remains marked (Soon).

= 0.1.0 =
* Initial interactive Free edition UI demo.
