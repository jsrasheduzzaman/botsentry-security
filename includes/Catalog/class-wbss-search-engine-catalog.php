<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Wbss_Search_Engine_Catalog {

	const VERSION = '2026.12.15';

	public static function get_groups() {
		return array(
			'core'           => __( 'Core search engines', 'webfydev-botsentry-security' ),
			'regional'       => __( 'Regional & alternative search engines', 'webfydev-botsentry-security' ),
			'social-preview' => __( 'Social preview crawlers', 'webfydev-botsentry-security' ),
			'seo-monitoring' => __( 'SEO, uptime & monitoring tools', 'webfydev-botsentry-security' ),
			'other'          => __( 'Other known crawlers', 'webfydev-botsentry-security' ),
		);
	}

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
				'id'             => 'googlebot-image',
				'name'           => __( 'Googlebot Image', 'webfydev-botsentry-security' ),
				'group'          => 'core',
				'purpose'        => __( 'Image search crawler', 'webfydev-botsentry-security' ),
				'description'    => __( 'Google crawler that fetches images for Google Images and other visual search features.', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Control image crawling independently while keeping the main Googlebot rule unchanged.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'Googlebot-Image' ),
				'default_action' => 'allow',
				'protected_core' => false,
				'verification'   => 'verified',
				'reviewed'       => '2026-12-15',
				'source_notes'   => 'Google documents Googlebot-Image in its common crawler list: https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers.',
			),
			array(
				'id'             => 'googlebot-video',
				'name'           => __( 'Googlebot Video', 'webfydev-botsentry-security' ),
				'group'          => 'core',
				'purpose'        => __( 'Video search crawler', 'webfydev-botsentry-security' ),
				'description'    => __( 'Google crawler that fetches video content for Google Search video features.', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Control video crawling independently while keeping the main Googlebot rule unchanged.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'Googlebot-Video' ),
				'default_action' => 'allow',
				'protected_core' => false,
				'verification'   => 'verified',
				'reviewed'       => '2026-12-15',
				'source_notes'   => 'Google documents Googlebot-Video in its common crawler list: https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers.',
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
				'id'             => 'seznambot',
				'name'           => __( 'SeznamBot', 'webfydev-botsentry-security' ),
				'group'          => 'regional',
				'purpose'        => __( 'Regional search crawler', 'webfydev-botsentry-security' ),
				'description'    => __( 'Seznam search crawler used to index pages for its Czech search engine.', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Allow or restrict indexing by a major regional search engine independently from the global providers.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'SeznamBot' ),
				'default_action' => 'allow',
				'protected_core' => false,
				'verification'   => 'verified',
				'reviewed'       => '2026-12-15',
				'source_notes'   => 'Seznam identifies SeznamBot in its official robots.txt: https://www.seznam.cz/robots.txt.',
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
				'id'             => 'seznam-social-bot',
				'name'           => __( 'Seznam Social Bot', 'webfydev-botsentry-security' ),
				'group'          => 'social-preview',
				'purpose'        => __( 'Social link-preview crawler', 'webfydev-botsentry-security' ),
				'description'    => __( 'Seznam crawler that fetches pages for social and link-preview features.', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Blocking this crawler may prevent page previews on Seznam social features.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'SeznamSocialBot' ),
				'default_action' => 'allow',
				'protected_core' => false,
				'verification'   => 'verified',
				'reviewed'       => '2026-12-15',
				'source_notes'   => 'Seznam identifies SeznamSocialBot in its official robots.txt: https://www.seznam.cz/robots.txt.',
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
				'id'             => 'google-inspection-tool',
				'name'           => __( 'Google Inspection Tool', 'webfydev-botsentry-security' ),
				'group'          => 'other',
				'purpose'        => __( 'Search testing fetcher', 'webfydev-botsentry-security' ),
				'description'    => __( 'Google fetcher used by Search Console URL inspection and search testing tools.', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Keep Google search diagnostics working, or control their fetches independently from Googlebot.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'Google-InspectionTool' ),
				'default_action' => 'allow',
				'protected_core' => false,
				'verification'   => 'verified',
				'reviewed'       => '2026-12-15',
				'source_notes'   => 'Google documents Google-InspectionTool in its common crawler list: https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers.',
			),
			array(
				'id'             => 'googleother',
				'name'           => __( 'GoogleOther', 'webfydev-botsentry-security' ),
				'group'          => 'other',
				'purpose'        => __( 'General-purpose Google crawler', 'webfydev-botsentry-security' ),
				'description'    => __( 'Google crawler for product-specific fetching and internal research; it does not serve a specific search product.', 'webfydev-botsentry-security' ),
				'why_listed'     => __( 'Monitor this generic crawler before deciding whether to restrict its product-specific fetches.', 'webfydev-botsentry-security' ),
				'signatures'     => array( 'GoogleOther' ),
				'default_action' => 'monitor',
				'protected_core' => false,
				'verification'   => 'verified',
				'reviewed'       => '2026-12-15',
				'source_notes'   => 'Google documents GoogleOther in its common crawler list: https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers.',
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

	public static function get_provider( $provider_id ) {
		foreach ( self::get_catalogue() as $entry ) {
			if ( $entry['id'] === $provider_id ) {
				return $entry;
			}
		}

		return null;
	}

	public static function has_provider( $provider_id ) {
		return null !== self::get_provider( $provider_id );
	}

	public static function get_provider_ids() {
		$ids = array();
		foreach ( self::get_catalogue() as $entry ) {
			$ids[] = $entry['id'];
		}

		return $ids;
	}

	public static function get_default_policies() {
		$defaults = array();
		foreach ( self::get_catalogue() as $entry ) {
			$defaults[ $entry['id'] ] = $entry['default_action'];
		}

		return $defaults;
	}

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
