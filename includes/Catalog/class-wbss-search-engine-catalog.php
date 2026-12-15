<?php
/**
 * Search engine crawler catalogue for BotSentry Security.
 *
 * The catalogue is version-controlled, local data. It is loaded on every
 * request, so it must never require a remote call.
 *
 * Safety rules encoded in this data (spec §6.4, §6.5):
 * - Core verified search crawlers (Googlebot, Bingbot, Yahoo Slurp) are
 *   protected and Allowed by default; the simplified UI never blocks them.
 * - A User-Agent string alone is not proof of crawler identity, so the
 *   verification status of every entry is surfaced in the UI.
 * - Non-core entries default to Monitor or Allow; nothing is blocked silently.
 * - There is no catalogue-wide "block everything" action.
 *
 * @package Webfydev\BotSentrySecurity
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Local, versioned catalogue of supported search engine and related crawlers.
 */
class Wbss_Search_Engine_Catalog {

	/**
	 * Catalogue data version. Bump when signatures or defaults change so
	 * support can tell which data a site is running.
	 */
	const VERSION = '2026.12.14';

	/**
	 * Provider groups in display order.
	 *
	 * @return array<string,string> Group key => translated label.
	 */
	public static function get_groups() {
		return array(
			'core'           => __( 'Core search engines', 'webfydev-botsentry-security' ),
			'regional'       => __( 'Regional & alternative search engines', 'webfydev-botsentry-security' ),
			'social-preview' => __( 'Social preview crawlers', 'webfydev-botsentry-security' ),
			'seo-monitoring' => __( 'SEO, uptime & monitoring tools', 'webfydev-botsentry-security' ),
			'other'          => __( 'Other known crawlers', 'webfydev-botsentry-security' ),
		);
	}

	/**
	 * The full supported search engine catalogue.
	 *
	 * Each entry:
	 * - id:               stable machine-readable ID (never reused).
	 * - name:             provider display name.
	 * - group:            key from get_groups().
	 * - purpose:          short label, e.g. search / link preview / monitoring.
	 * - description:      one beginner-friendly sentence.
	 * - why_listed:       "Why is this crawler listed?" explanation.
	 * - signatures:       exact User-Agent substrings (matched case-insensitively).
	 * - default_action:   recommended default; 'allow' for protected core entries.
	 * - protected_core:    true for verified core search crawlers the simplified
	 *                     UI never blocks.
	 * - verification:     'verified' (provider-documented), 'community'
	 *                     (widely observed) or 'uncertain'.
	 * - reviewed:         ISO date the entry was last reviewed.
	 * - source_notes:     short reference note for maintainers.
	 *
	 * @return array<int,array<string,mixed>> List of catalogue entries.
	 */
	public static function get_catalogue() {
		return array(
			array(
				'id'             => 'googlebot',
				'name'           => __( 'Googlebot', 'webfydev-botsentry-security' ),
				'group'          => 'core',
				'purpose'        => __( 'Core search crawler', 'webfydev-botsentry-security' ),
				'description'    => __( 'Google Search crawler that indexes pages for Google results.', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Googlebot is a protected core search crawler. It stays Allowed by default because blocking it removes your pages from Google Search.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'Googlebot' ),
				'default_action' => 'allow',
				'protected_core' => true,
				'verification'   => 'verified',
				'reviewed'       => '2026-12-14',
				'source_notes'   => 'Google publishes Googlebot User-Agent documentation and recommends reverse-DNS/IP verification; a User-Agent alone is not proof of identity.',
			),
			array(
				'id'             => 'bingbot',
				'name'           => __( 'Bingbot', 'webfydev-botsentry-security' ),
				'group'          => 'core',
				'purpose'        => __( 'Core search crawler', 'webfydev-botsentry-security' ),
				'description'    => __( 'Microsoft Bing search crawler that indexes pages for Bing search.', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Bingbot is a protected core search crawler. It stays Allowed by default because blocking it removes your pages from Bing search.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'bingbot' ),
				'default_action' => 'allow',
				'protected_core' => true,
				'verification'   => 'verified',
				'reviewed'       => '2026-12-14',
				'source_notes'   => 'Microsoft publishes Bingbot crawler guidance; a User-Agent alone is not proof of identity.',
			),
			array(
				'id'             => 'yahoo-slurp',
				'name'           => __( 'Yahoo Slurp', 'webfydev-botsentry-security' ),
				'group'          => 'core',
				'purpose'        => __( 'Core search crawler', 'webfydev-botsentry-security' ),
				'description'    => __( 'Yahoo Search crawler that indexes pages for Yahoo and other Yahoo-powered search properties.', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Yahoo Slurp is a protected core search crawler. It stays Allowed by default to keep Yahoo search visibility intact.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'Slurp' ),
				'default_action' => 'allow',
				'protected_core' => true,
				'verification'   => 'verified',
				'reviewed'       => '2026-12-14',
				'source_notes'   => 'Yahoo publishes Slurp crawler documentation; a User-Agent alone is not proof of identity.',
			),
			array(
				'id'             => 'baiduspider',
				'name'           => __( 'Baidu', 'webfydev-botsentry-security' ),
				'group'          => 'regional',
				'purpose'        => __( 'Regional search crawler', 'webfydev-botsentry-security' ),
				'description'    => __( 'Baidu search crawler used for the Chinese-language Baidu search index.', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Listed so site owners serving Chinese-language audiences can decide whether Baidu indexing is welcome.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'Baiduspider' ),
				'default_action' => 'monitor',
				'protected_core' => false,
				'verification'   => 'community',
				'reviewed'       => '2026-12-14',
				'source_notes'   => 'Signature widely observed; Baidu publishes limited English crawler policy. Re-verify each review cycle.',
			),
			array(
				'id'             => 'yandexbot',
				'name'           => __( 'Yandex', 'webfydev-botsentry-security' ),
				'group'          => 'regional',
				'purpose'        => __( 'Regional search crawler', 'webfydev-botsentry-security' ),
				'description'    => __( 'Yandex search crawler used for the Yandex search index.', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Listed so site owners can control whether Yandex indexes their content.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'YandexBot' ),
				'default_action' => 'monitor',
				'protected_core' => false,
				'verification'   => 'community',
				'reviewed'       => '2026-12-14',
				'source_notes'   => 'Signature widely observed; Yandex publishes crawler guidance. Re-verify each review cycle.',
			),
			array(
				'id'             => 'sogou',
				'name'           => __( 'Sogou', 'webfydev-botsentry-security' ),
				'group'          => 'regional',
				'purpose'        => __( 'Regional search crawler', 'webfydev-botsentry-security' ),
				'description'    => __( 'Sogou search crawler used for the Sogou search index.', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Listed so site owners can control whether Sogou indexes their content.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'Sogou' ),
				'default_action' => 'monitor',
				'protected_core' => false,
				'verification'   => 'community',
				'reviewed'       => '2026-12-14',
				'source_notes'   => 'Signature widely observed in server logs; Sogou publishes limited crawler policy.',
			),
			array(
				'id'             => 'duckduckgo',
				'name'           => __( 'DuckDuckGo', 'webfydev-botsentry-security' ),
				'group'          => 'regional',
				'purpose'        => __( 'Alternative search crawler', 'webfydev-botsentry-security' ),
				'description'    => __( 'DuckDuckGo crawler. Note that DuckDuckGo web results also draw on Microsoft Bing’s index.', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Listed so site owners can review DuckDuckGo crawler access separately from Bingbot.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'DuckDuckBot' ),
				'default_action' => 'monitor',
				'protected_core' => false,
				'verification'   => 'verified',
				'reviewed'       => '2026-12-14',
				'source_notes'   => 'DuckDuckGo documents its crawler User-Agents; verify current documentation each review cycle.',
			),
			array(
				'id'             => 'facebookexternalhit',
				'name'           => __( 'Facebook link preview', 'webfydev-botsentry-security' ),
				'group'          => 'social-preview',
				'purpose'        => __( 'Social link-preview crawler', 'webfydev-botsentry-security' ),
				'description'    => __( 'Fetches page metadata so links render previews on Facebook and other Meta platforms.', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Blocking this crawler stops rich link previews on Facebook, Instagram and Messenger when your links are shared.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'facebookexternalhit', 'Facebot' ),
				'default_action' => 'allow',
				'protected_core' => false,
				'verification'   => 'verified',
				'reviewed'       => '2026-12-14',
				'source_notes'   => 'Meta publishes crawler User-Agent documentation for link previews.',
			),
			array(
				'id'             => 'twitterbot',
				'name'           => __( 'X link preview', 'webfydev-botsentry-security' ),
				'group'          => 'social-preview',
				'purpose'        => __( 'Social link-preview crawler', 'webfydev-botsentry-security' ),
				'description'    => __( 'Fetches page metadata so links render card previews on X (Twitter).', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Blocking this crawler stops link card previews on X when your links are shared.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'Twitterbot' ),
				'default_action' => 'allow',
				'protected_core' => false,
				'verification'   => 'verified',
				'reviewed'       => '2026-12-14',
				'source_notes'   => 'X publishes crawler documentation for link previews.',
			),
			array(
				'id'             => 'linkedinbot',
				'name'           => __( 'LinkedIn preview', 'webfydev-botsentry-security' ),
				'group'          => 'social-preview',
				'purpose'        => __( 'Social link-preview crawler', 'webfydev-botsentry-security' ),
				'description'    => __( 'Fetches page metadata so links render previews on LinkedIn.', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Blocking this crawler stops link previews on LinkedIn when your links are shared.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'LinkedInBot' ),
				'default_action' => 'allow',
				'protected_core' => false,
				'verification'   => 'community',
				'reviewed'       => '2026-12-14',
				'source_notes'   => 'Signature widely observed; LinkedIn publishes limited crawler policy.',
			),
			array(
				'id'             => 'telegrambot',
				'name'           => __( 'Telegram preview', 'webfydev-botsentry-security' ),
				'group'          => 'social-preview',
				'purpose'        => __( 'Messaging link-preview crawler', 'webfydev-botsentry-security' ),
				'description'    => __( 'Fetches page metadata so links render previews in Telegram chats and channels.', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Blocking this crawler stops link previews on Telegram when your links are shared.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'TelegramBot' ),
				'default_action' => 'allow',
				'protected_core' => false,
				'verification'   => 'community',
				'reviewed'       => '2026-12-14',
				'source_notes'   => 'Signature widely observed in server logs; Telegram documents its preview crawler.',
			),
			array(
				'id'             => 'ahrefsbot',
				'name'           => __( 'Ahrefs', 'webfydev-botsentry-security' ),
				'group'          => 'seo-monitoring',
				'purpose'        => __( 'SEO audit crawler', 'webfydev-botsentry-security' ),
				'description'    => __( 'Ahrefs audit crawler that measures backlinks and site health for external SEO tools.', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Blocking it may stop third-party SEO audits that rely on Ahrefs crawling your site.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'AhrefsBot' ),
				'default_action' => 'monitor',
				'protected_core' => false,
				'verification'   => 'verified',
				'reviewed'       => '2026-12-14',
				'source_notes'   => 'Ahrefs publishes AhrefsBot crawler documentation.',
			),
			array(
				'id'             => 'semrushbot',
				'name'           => __( 'Semrush', 'webfydev-botsentry-security' ),
				'group'          => 'seo-monitoring',
				'purpose'        => __( 'SEO audit crawler', 'webfydev-botsentry-security' ),
				'description'    => __( 'Semrush audit crawler that measures backlinks and site health for external SEO tools.', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Blocking it may stop third-party SEO audits that rely on Semrush crawling your site.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'SemrushBot' ),
				'default_action' => 'monitor',
				'protected_core' => false,
				'verification'   => 'verified',
				'reviewed'       => '2026-12-14',
				'source_notes'   => 'Semrush publishes SemrushBot crawler documentation.',
			),
			array(
				'id'             => 'uptimerobot',
				'name'           => __( 'UptimeRobot', 'webfydev-botsentry-security' ),
				'group'          => 'seo-monitoring',
				'purpose'        => __( 'Uptime monitoring crawler', 'webfydev-botsentry-security' ),
				'description'    => __( 'Uptime and availability monitoring service crawler.', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Blocking it may stop uptime checks run by external monitoring services.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'UptimeRobot' ),
				'default_action' => 'allow',
				'protected_core' => false,
				'verification'   => 'community',
				'reviewed'       => '2026-12-14',
				'source_notes'   => 'Signature widely observed in server logs; verify before relying on enforcement.',
			),
			array(
				'id'             => 'applebot',
				'name'           => __( 'Applebot', 'webfydev-botsentry-security' ),
				'group'          => 'other',
				'purpose'        => __( 'Search & assistant crawler', 'webfydev-botsentry-security' ),
				'description'    => __( 'Apple crawler used for Spotlight and Apple search experiences. It is distinct from the Applebot-Extended AI training token.', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Listed so site owners can control Apple search indexing separately from AI training controls.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'Applebot' ),
				'default_action' => 'allow',
				'protected_core' => false,
				'verification'   => 'verified',
				'reviewed'       => '2026-12-14',
				'source_notes'   => 'Apple publishes Applebot crawler guidance. Note: the substring also matches Applebot-Extended; the AI Crawler Rules module keeps that token distinct.',
			),
			array(
				'id'             => 'mojeekbot',
				'name'           => __( 'Mojeek', 'webfydev-botsentry-security' ),
				'group'          => 'other',
				'purpose'        => __( 'Independent search crawler', 'webfydev-botsentry-security' ),
				'description'    => __( 'Mojeek independent search engine crawler.', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Listed so site owners can decide whether smaller independent search engines may index their content.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'MojeekBot' ),
				'default_action' => 'monitor',
				'protected_core' => false,
				'verification'   => 'community',
				'reviewed'       => '2026-12-14',
				'source_notes'   => 'Mojeek documents its crawler; signature widely observed.',
			),
		);
	}

	/**
	 * Get one catalogue entry by ID.
	 *
	 * @param string $provider_id Provider ID.
	 * @return array<string,mixed>|null Entry or null when unknown.
	 */
	public static function get_provider( $provider_id ) {
		foreach ( self::get_catalogue() as $entry ) {
			if ( $entry['id'] === $provider_id ) {
				return $entry;
			}
		}

		return null;
	}

	/**
	 * Whether an ID exists in the catalogue.
	 *
	 * @param string $provider_id Provider ID.
	 * @return bool
	 */
	public static function has_provider( $provider_id ) {
		return null !== self::get_provider( $provider_id );
	}

	/**
	 * All catalogue IDs, in catalogue order.
	 *
	 * @return string[]
	 */
	public static function get_provider_ids() {
		$ids = array();
		foreach ( self::get_catalogue() as $entry ) {
			$ids[] = $entry['id'];
		}

		return $ids;
	}

	/**
	 * Recommended default policies: protected core search crawlers allow;
	 * everything else monitors or allows per its safe documented default.
	 * Nothing is blocked by default.
	 *
	 * @return array<string,string> Provider ID => action.
	 */
	public static function get_default_policies() {
		$defaults = array();
		foreach ( self::get_catalogue() as $entry ) {
			$defaults[ $entry['id'] ] = $entry['default_action'];
		}

		return $defaults;
	}

	/**
	 * Catalog entries grouped by group key, preserving catalogue order.
	 *
	 * @return array<string,array<int,array<string,mixed>>>
	 */
	public static function get_grouped_catalogue() {
		$grouped = array();
		foreach ( self::get_groups() as $group => $label ) {
			$grouped[ $group ] = array();
		}
		foreach ( self::get_catalogue() as $entry ) {
			$grouped[ $entry['group'] ][] = $entry;
		}

		return $grouped;
	}
}