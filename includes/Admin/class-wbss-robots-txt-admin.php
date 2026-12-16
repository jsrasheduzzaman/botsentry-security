<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Wbss_Robots_Txt_Admin {

	const PARENT_SLUG = 'botsentry-security';

	const SETTINGS_GROUP = 'wbss_robots_txt';

	public function init() {
		add_action( 'admin_init', array( $this, 'register_settings' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_assets' ) );
		add_action( 'wp_ajax_wbss_save_robots_txt', array( $this, 'ajax_save_settings' ) );
		add_action( 'wp_ajax_wbss_preview_robots_txt', array( $this, 'ajax_preview_settings' ) );
	}

	public function register_settings() {
		register_setting(
			self::SETTINGS_GROUP,
			Wbss_Robots_Txt_Integration::OPTION,
			array(
				'type'              => 'array',
				'sanitize_callback' => array( 'Wbss_Robots_Txt_Integration', 'sanitize_settings' ),
				'default'           => Wbss_Robots_Txt_Integration::get_defaults(),
			)
		);
	}

	public function enqueue_assets( $hook_suffix ) {
		if ( 'toplevel_page_' . self::PARENT_SLUG !== $hook_suffix ) {
			return;
		}

		wp_enqueue_script(
			'wbss-robots-txt',
			BOTSENTRY_PLUGIN_URL . 'assets/js/wbss-robots-txt.js',
			array( 'botsentry-admin' ),
			BOTSENTRY_VERSION,
			true
		);

		wp_localize_script(
			'wbss-robots-txt',
			'wbssRobotsTxt',
			array(
				'ajaxUrl'  => admin_url( 'admin-ajax.php' ),
				'messages' => array(
					'saving'       => __( 'Saving…', 'webfydev-botsentry-security' ),
					'previewing'   => __( 'Updating preview…', 'webfydev-botsentry-security' ),
					'saved'        => __( 'robots.txt settings saved.', 'webfydev-botsentry-security' ),
					'error'        => __( 'Could not save robots.txt settings. Please try again.', 'webfydev-botsentry-security' ),
					'resetConfirm' => __( 'Reset robots.txt integration settings to safe defaults and save?', 'webfydev-botsentry-security' ),
				),
			)
		);
	}

	public function ajax_save_settings() {
		$settings = $this->verify_ajax_and_get_settings();
		$saved    = Wbss_Robots_Txt_Integration::save_settings( $settings );
		$preview  = Wbss_Robots_Txt_Integration::get_preview( $saved );

		wp_send_json_success(
			array(
				'message'         => __( 'robots.txt settings saved.', 'webfydev-botsentry-security' ),
				'enabled'         => ! empty( $saved['enabled'] ),
				'status_label'    => ! empty( $saved['enabled'] ) ? __( 'Active', 'webfydev-botsentry-security' ) : __( 'Inactive', 'webfydev-botsentry-security' ),
				'output'          => $preview['output'],
				'directive_count' => $preview['directive_count'],
				'directive_label' => sprintf( __( '%d directive(s)', 'webfydev-botsentry-security' ), $preview['directive_count'] ),
			)
		);
	}

	public function ajax_preview_settings() {
		$settings = $this->verify_ajax_and_get_settings();
		$preview  = Wbss_Robots_Txt_Integration::get_preview( $settings );

		wp_send_json_success(
			array(
				'message'         => __( 'Preview updated. Save to apply changes.', 'webfydev-botsentry-security' ),
				'enabled'         => ! empty( $settings['enabled'] ),
				'status_label'    => ! empty( $settings['enabled'] ) ? __( 'Active (unsaved)', 'webfydev-botsentry-security' ) : __( 'Inactive', 'webfydev-botsentry-security' ),
				'output'          => $preview['output'],
				'directive_count' => $preview['directive_count'],
				'directive_label' => sprintf( __( '%d directive(s)', 'webfydev-botsentry-security' ), $preview['directive_count'] ),
			)
		);
	}

	private function verify_ajax_and_get_settings() {
		if ( ! check_ajax_referer( self::SETTINGS_GROUP . '-options', '_wpnonce', false ) ) {
			wp_send_json_error(
				array( 'message' => __( 'Your session expired. Reload the page and try again.', 'webfydev-botsentry-security' ) ),
				403
			);
			exit;
		}

		if ( ! current_user_can( 'manage_options' ) ) {
			wp_send_json_error(
				array( 'message' => __( 'You do not have permission to change robots.txt settings.', 'webfydev-botsentry-security' ) ),
				403
			);
			exit;
		}

		$option_page = isset( $_POST['option_page'] ) && is_string( $_POST['option_page'] ) ? sanitize_key( wp_unslash( $_POST['option_page'] ) ) : '';
		if ( self::SETTINGS_GROUP !== $option_page ) {
			wp_send_json_error(
				array( 'message' => __( 'Invalid settings payload.', 'webfydev-botsentry-security' ) ),
				400
			);
			exit;
		}

		$raw = isset( $_POST[ Wbss_Robots_Txt_Integration::OPTION ] ) && is_array( $_POST[ Wbss_Robots_Txt_Integration::OPTION ] )
			? wp_unslash( $_POST[ Wbss_Robots_Txt_Integration::OPTION ] )
			: array();

		return Wbss_Robots_Txt_Integration::sanitize_settings( $raw );
	}

	public function render_fragment() {
		$settings = Wbss_Robots_Txt_Integration::get_settings();
		$compat   = Wbss_Robots_Txt_Integration::get_compatibility_status();
		$preview  = Wbss_Robots_Txt_Integration::get_preview( $settings );

		ob_start();
		?>
		<div class="bs-panel">
			<div class="bs-panel-heading">
				<div class="bs-crawler-intro">
					<div>
						<div class="bs-inline-title">
							<h2><?php esc_html_e( 'Crawler policy & robots.txt', 'webfydev-botsentry-security' ); ?></h2>
							<span class="bs-badge bs-badge-green"><?php esc_html_e( 'Free · Live', 'webfydev-botsentry-security' ); ?></span>
						</div>
						<p><?php esc_html_e( 'Generate policy-specific Allow and Disallow directives for compliant crawlers while preserving existing site and SEO-plugin rules.', 'webfydev-botsentry-security' ); ?></p>
					</div>
				</div>
				<div class="wbss-robots-badges">
					<span class="bs-badge <?php echo ! empty( $settings['enabled'] ) ? 'bs-badge-green' : 'bs-badge-neutral'; ?>" id="wbss-robots-status-badge">
						<?php echo ! empty( $settings['enabled'] ) ? esc_html__( 'Active', 'webfydev-botsentry-security' ) : esc_html__( 'Inactive', 'webfydev-botsentry-security' ); ?>
					</span>
				</div>
			</div>

			<div class="bs-info-note bs-info-note-inset">
				<span class="dashicons dashicons-info-outline" aria-hidden="true"></span>
				<span><?php esc_html_e( 'robots.txt is advisory for compliant crawlers and does not actively block hostile clients. Actual request blocking (403 responses) is performed by BotSentry’s request-protection engine.', 'webfydev-botsentry-security' ); ?></span>
			</div>

			<?php if ( ! empty( $compat['physical_file'] ) ) : ?>
				<div class="bs-info-note bs-info-note-inset wbss-robots-warning">
					<span class="dashicons dashicons-warning" aria-hidden="true"></span>
					<span><?php esc_html_e( 'Compatibility notice: a physical robots.txt file exists in your WordPress root directory. Most web servers serve that static file directly, bypassing WordPress robots.txt filters.', 'webfydev-botsentry-security' ); ?></span>
				</div>
			<?php endif; ?>

			<?php if ( empty( $compat['blog_public'] ) ) : ?>
				<div class="bs-info-note bs-info-note-inset wbss-robots-warning">
					<span class="dashicons dashicons-warning" aria-hidden="true"></span>
					<span><?php esc_html_e( 'Search engine visibility is currently discouraged in WordPress Reading Settings (blog_public = 0). WordPress outputs Disallow: / for all crawlers, so BotSentry does not append extra rules.', 'webfydev-botsentry-security' ); ?></span>
				</div>
			<?php endif; ?>

			<?php if ( ! empty( $compat['other_filter_owners'] ) ) : ?>
				<div class="bs-info-note bs-info-note-inset">
					<span class="dashicons dashicons-admin-plugins" aria-hidden="true"></span>
					<span>
						<?php
						echo esc_html(
							sprintf(
								__( 'Other active robots_txt filter handlers detected (%s). BotSentry preserves existing directives and skips duplicate User-agent blocks.', 'webfydev-botsentry-security' ),
								implode( ', ', $compat['other_filter_owners'] )
							)
						);
						?>
					</span>
				</div>
			<?php endif; ?>

			<form method="post" action="" id="wbss-robots-txt-form">
				<input type="hidden" name="option_page" value="<?php echo esc_attr( self::SETTINGS_GROUP ); ?>">
				<?php wp_nonce_field( self::SETTINGS_GROUP . '-options' ); ?>

				<div class="bs-setting-row">
					<div>
						<strong><?php esc_html_e( 'Enable robots.txt integration', 'webfydev-botsentry-security' ); ?></strong>
						<small><?php esc_html_e( 'Append BotSentry crawler directives to WordPress virtual robots.txt output without overwriting existing rules.', 'webfydev-botsentry-security' ); ?></small>
					</div>
					<label class="bs-switch">
						<input type="checkbox" id="wbss-robots-enabled" name="wbss_robots_txt_settings[enabled]" value="1" <?php checked( ! empty( $settings['enabled'] ) ); ?>>
						<span></span>
					</label>
				</div>

				<div class="bs-setting-row">
					<div>
						<strong><?php esc_html_e( 'Include AI Crawler Rules', 'webfydev-botsentry-security' ); ?></strong>
						<small><?php esc_html_e( 'Emit Disallow: / directives for active AI crawler providers set to Block (Monitor rules are omitted).', 'webfydev-botsentry-security' ); ?></small>
					</div>
					<label class="bs-switch">
						<input type="checkbox" id="wbss-robots-include-ai" name="wbss_robots_txt_settings[include_ai]" value="1" <?php checked( ! empty( $settings['include_ai'] ) ); ?>>
						<span></span>
					</label>
				</div>

				<div class="bs-setting-row">
					<div>
						<strong><?php esc_html_e( 'Include Search Engine Rules', 'webfydev-botsentry-security' ); ?></strong>
						<small><?php esc_html_e( 'Emit Disallow: / directives for active non-core search/SEO crawlers set to Block. Core crawlers (Googlebot, Bingbot, Yahoo Slurp) are never disallowed.', 'webfydev-botsentry-security' ); ?></small>
					</div>
					<label class="bs-switch">
						<input type="checkbox" id="wbss-robots-include-search" name="wbss_robots_txt_settings[include_search]" value="1" <?php checked( ! empty( $settings['include_search'] ) ); ?>>
						<span></span>
					</label>
				</div>

				<div class="bs-setting-row">
					<div>
						<strong><?php esc_html_e( 'Include Custom User-Agent Rules', 'webfydev-botsentry-security' ); ?></strong>
						<small><?php esc_html_e( 'Emit Disallow: / directives for active custom User-Agent rules set to Block. Protected core crawlers are excluded.', 'webfydev-botsentry-security' ); ?></small>
					</div>
					<label class="bs-switch">
						<input type="checkbox" id="wbss-robots-include-custom-ua" name="wbss_robots_txt_settings[include_custom_ua]" value="1" <?php checked( ! empty( $settings['include_custom_ua'] ) ); ?>>
						<span></span>
					</label>
				</div>

				<div class="bs-setting-row">
					<div>
						<strong><?php esc_html_e( 'Include explicit Allow: / directives', 'webfydev-botsentry-security' ); ?></strong>
						<small><?php esc_html_e( 'Also emit Allow: / lines for crawlers set to Allow (including protected core search engines).', 'webfydev-botsentry-security' ); ?></small>
					</div>
					<label class="bs-switch">
						<input type="checkbox" id="wbss-robots-include-allow" name="wbss_robots_txt_settings[include_allow_directives]" value="1" <?php checked( ! empty( $settings['include_allow_directives'] ) ); ?>>
						<span></span>
					</label>
				</div>

				<div class="bs-robots-preview">
					<div class="bs-robots-preview-head">
						<strong><?php esc_html_e( 'robots.txt preview', 'webfydev-botsentry-security' ); ?></strong>
						<span id="wbss-robots-directive-count"><?php echo esc_html( sprintf( __( '%d directive(s)', 'webfydev-botsentry-security' ), $preview['directive_count'] ) ); ?></span>
					</div>
					<pre id="wbss-robots-preview-code"><?php echo esc_html( $preview['output'] ); ?></pre>
					<p>
						<?php esc_html_e( 'Existing WordPress and SEO-plugin directives are preserved. Duplicate User-agent blocks are skipped automatically.', 'webfydev-botsentry-security' ); ?>
						<a href="<?php echo esc_url( home_url( '/robots.txt' ) ); ?>" target="_blank" rel="noopener noreferrer"><?php esc_html_e( 'View live robots.txt', 'webfydev-botsentry-security' ); ?></a>
					</p>
				</div>

				<div class="bs-settings-actions">
					<button type="submit" class="button button-primary bs-wp-button" id="wbss-robots-save">
						<?php esc_html_e( 'Save robots.txt settings', 'webfydev-botsentry-security' ); ?>
					</button>
					<button type="button" class="bs-outline-button" id="wbss-robots-preview-btn">
						<?php esc_html_e( 'Preview policy changes', 'webfydev-botsentry-security' ); ?>
					</button>
					<button type="button" class="bs-outline-button" id="wbss-robots-reset-btn">
						<?php esc_html_e( 'Reset defaults', 'webfydev-botsentry-security' ); ?>
					</button>
					<span id="wbss-robots-save-status" role="status" aria-live="polite"></span>
				</div>
			</form>
		</div>
		<?php
		return ob_get_clean();
	}
}
