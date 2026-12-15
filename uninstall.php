<?php
if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'wbss_ai_crawler_policies' );
delete_option( 'wbss_ai_crawler_providers_enabled' );
delete_option( 'wbss_ai_crawler_rules_enabled' );
delete_option( 'wbss_search_engine_policies' );
delete_option( 'wbss_search_engine_providers_enabled' );
delete_option( 'wbss_search_engine_rules_enabled' );
delete_option( 'wbss_custom_user_agent_rules' );
delete_option( 'wbss_robots_txt_settings' );
