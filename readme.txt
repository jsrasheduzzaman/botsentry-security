=== BotSentry Security ===
Contributors: botsentry
Tags: security, bot protection, firewall, crawler, malware scanner
Requires at least: 6.2
Requires PHP: 7.4
Stable tag: 0.1.5
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

An interactive user-interface demo for a beginner-friendly WordPress anti-bot and security plugin. Live security features are marked (Soon) and require development and testing.

== IMPORTANT: DEMO ONLY ==

This package is an interactive UI prototype. It uses sample data and client-side demo interactions only.

It does NOT:
* Inspect real visitor requests.
* Block bots, IP addresses, login attempts, or malicious requests.
* Enforce firewall or rate-limit rules.
* Modify robots.txt.
* Verify crawler identities.
* Scan files for malware.
* Quarantine, repair, or delete files.
* Store settings, logs, or activity data.
* Generate TOTP secrets, QR codes, or recovery codes.
* Change the site's login URL or enforce two-factor authentication.
* Read or revoke real WordPress login sessions.
* Change XML-RPC, pingback, security-header, or file-editor settings.

Do not rely on this demo to protect a production website. Real security modules will be implemented and tested separately before any production release.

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

The UI demo is the first milestone. Features marked (Soon) are planned but are not implemented yet. Real functionality will be implemented incrementally, beginning with crawler policy management, then login security (including TOTP 2FA and custom login URL), WordPress hardening and request-protection modules. Each module must have automated tests, compatibility checks, safe defaults, and a recovery path before being enabled for production use.

== Changelog ==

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
