<?php
/**
 * Plugin Name: Webfydev BotSentry Security
 * Description: A beginner-friendly anti-bot and WordPress security dashboard. The dashboard is an interactive UI demo; AI Crawler Rules and Search Engine Rules are live and enforce Allow / Monitor / Block policies.
 * Version:     0.2.0
 * Requires at least: 6.2
 * Requires PHP: 7.4
 * Author:      BotSentry Security
 * License:     GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: webfydev-botsentry-security
 * Domain Path: /languages
 *
 * @package Webfydev\BotSentrySecurity
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'BOTSENTRY_VERSION', '0.2.0' );
define( 'BOTSENTRY_PLUGIN_FILE', __FILE__ );
define( 'BOTSENTRY_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'BOTSENTRY_PLUGIN_URL', plugin_dir_url( __FILE__ ) );

require_once BOTSENTRY_PLUGIN_DIR . 'includes/Catalog/class-wbss-ai-crawler-catalog.php';
require_once BOTSENTRY_PLUGIN_DIR . 'includes/Policies/class-wbss-ai-crawler-policies.php';
require_once BOTSENTRY_PLUGIN_DIR . 'includes/Admin/class-wbss-ai-crawler-admin.php';
require_once BOTSENTRY_PLUGIN_DIR . 'includes/Request/class-wbss-ai-crawler-enforcement.php';
require_once BOTSENTRY_PLUGIN_DIR . 'includes/Catalog/class-wbss-search-engine-catalog.php';
require_once BOTSENTRY_PLUGIN_DIR . 'includes/Policies/class-wbss-search-engine-policies.php';
require_once BOTSENTRY_PLUGIN_DIR . 'includes/Admin/class-wbss-search-engine-admin.php';
require_once BOTSENTRY_PLUGIN_DIR . 'includes/Request/class-wbss-search-engine-enforcement.php';

/**
 * Register the BotSentry admin page.
 *
 * @return void
 */
function botsentry_register_admin_menu() {
	add_menu_page(
		__( 'BotSentry Security', 'botsentry-security' ),
		__( 'BotSentry', 'botsentry-security' ),
		'manage_options',
		'botsentry-security',
		'botsentry_render_admin_page',
		'dashicons-shield-alt',
		'58.7'
	);
}
add_action( 'admin_menu', 'botsentry_register_admin_menu' );

/**
 * Enqueue assets only on the BotSentry admin screen.
 *
 * @param string $hook_suffix Current admin page hook.
 * @return void
 */
function botsentry_enqueue_admin_assets( $hook_suffix ) {
	if ( 'toplevel_page_botsentry-security' !== $hook_suffix ) {
		return;
	}

	wp_enqueue_style(
		'botsentry-admin',
		BOTSENTRY_PLUGIN_URL . 'assets/css/admin.css',
		array(),
		BOTSENTRY_VERSION
	);

	wp_enqueue_script(
		'botsentry-admin',
		BOTSENTRY_PLUGIN_URL . 'assets/js/admin.js',
		array(),
		BOTSENTRY_VERSION,
		true
	);
}
add_action( 'admin_enqueue_scripts', 'botsentry_enqueue_admin_assets' );

/**
 * Render the demo application shell.
 *
 * @return void
 */
function botsentry_render_admin_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( esc_html__( 'You do not have permission to access BotSentry Security.', 'botsentry-security' ) );
	}
	$wbss_ai_crawler_admin = new Wbss_Ai_Crawler_Admin();
	$wbss_search_engine_admin = new Wbss_Search_Engine_Admin();
	?>
	<div class="wrap botsentry-wp-wrap">
		<?php $wbss_ai_crawler_admin->render_notices(); ?>
		<?php $wbss_search_engine_admin->render_notices(); ?>
		<div id="botsentry-app" class="botsentry-app">
			<div class="botsentry-loading" role="status">
				<span class="spinner is-active" aria-hidden="true"></span>
				<?php esc_html_e( 'Loading BotSentry demo…', 'botsentry-security' ); ?>
			</div>
		</div>
		<noscript>
			<div class="notice notice-warning inline">
				<p><?php esc_html_e( 'BotSentry Demo requires JavaScript. No security protection is active in this demo package.', 'botsentry-security' ); ?></p>
			</div>
		</noscript>
		<template id="wbss-ai-crawler-template"><?php echo $wbss_ai_crawler_admin->render_fragment(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fragment markup is escaped at render in Wbss_Ai_Crawler_Admin. ?></template>
		<template id="wbss-search-engine-template"><?php echo $wbss_search_engine_admin->render_fragment(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fragment markup is escaped at render in Wbss_Search_Engine_Admin. ?></template>
	</div>
	<?php
}

$wbss_ai_crawler_admin = new Wbss_Ai_Crawler_Admin();
$wbss_ai_crawler_admin->init();
Wbss_Ai_Crawler_Enforcement::init();

$wbss_search_engine_admin = new Wbss_Search_Engine_Admin();
$wbss_search_engine_admin->init();
Wbss_Search_Engine_Enforcement::init();
