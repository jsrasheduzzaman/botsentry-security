<?php
/**
 * Plugin Name: BotSentry Security
 * Description: A beginner-friendly anti-bot and WordPress security dashboard. This package is an interactive UI demo and does not enforce security rules.
 * Version:     0.1.5
 * Requires at least: 6.2
 * Requires PHP: 7.4
 * Author:      BotSentry Security
 * License:     GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: botsentry-security
 * Domain Path: /languages
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'BOTSENTRY_VERSION', '0.1.5' );
define( 'BOTSENTRY_PLUGIN_FILE', __FILE__ );
define( 'BOTSENTRY_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );
define( 'BOTSENTRY_PLUGIN_URL', plugin_dir_url( __FILE__ ) );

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
	?>
	<div class="wrap botsentry-wp-wrap">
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
	</div>
	<?php
}
