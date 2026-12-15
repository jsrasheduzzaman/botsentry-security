<?php
/**
 * Uninstall handler for BotSentry Security.
 *
 * Removes AI Crawler Rules and Search Engine Rules settings. The UI demo
 * screen itself stores no data.
 *
 * @package Webfydev\BotSentrySecurity
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'wbss_ai_crawler_policies' );
delete_option( 'wbss_ai_crawler_providers_enabled' );
delete_option( 'wbss_ai_crawler_rules_enabled' );
delete_option( 'wbss_search_engine_policies' );
delete_option( 'wbss_search_engine_providers_enabled' );
delete_option( 'wbss_search_engine_rules_enabled' );
