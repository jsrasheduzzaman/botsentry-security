<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Wbss_Settings_Admin {

	const NONCE_ACTION = 'wbss_settings';

	public function init() {
		add_action( 'wp_ajax_wbss_save_settings', array( $this, 'ajax_save_settings' ) );
		add_action( 'wp_ajax_wbss_reset_settings', array( $this, 'ajax_reset_settings' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_assets' ) );
	}

	public function enqueue_assets( $hook_suffix ) {
		if ( 'toplevel_page_botsentry-security' !== $hook_suffix ) {
			return;
		}

		wp_enqueue_script(
			'wbss-settings',
			BOTSENTRY_PLUGIN_URL . 'assets/js/wbss-settings.js',
			array( 'botsentry-admin' ),
			BOTSENTRY_VERSION . '.' . filemtime( BOTSENTRY_PLUGIN_DIR . 'assets/js/wbss-settings.js' ),
			true
		);

		wp_localize_script(
			'wbss-settings',
			'wbssSettings',
			array(
				'ajaxUrl' => admin_url( 'admin-ajax.php' ),
				'nonce'   => wp_create_nonce( self::NONCE_ACTION ),
				'strings' => $this->get_strings(),
			)
		);
	}

	public function ajax_save_settings() {
		if ( ! check_ajax_referer( self::NONCE_ACTION, '_wpnonce', false ) ) {
			$this->send_nonce_error();
		}

		if ( ! current_user_can( 'manage_options' ) ) {
			$this->send_forbidden_error();
		}

		$section = isset( $_POST['section'] ) && is_string( $_POST['section'] ) ? sanitize_key( wp_unslash( $_POST['section'] ) ) : '';

		if ( 'general' === $section ) {
			$saved = Wbss_Settings::save_general_settings(
				array(
					'enabled'      => isset( $_POST['enabled'] ) ? absint( $_POST['enabled'] ) : 0,
					'default_mode' => isset( $_POST['default_mode'] ) && is_string( $_POST['default_mode'] ) ? sanitize_text_field( wp_unslash( $_POST['default_mode'] ) ) : 'recommended',
					'show_notices' => isset( $_POST['show_notices'] ) ? absint( $_POST['show_notices'] ) : 0,
				)
			);

			wp_send_json_success(
				array(
					'message'    => __( 'General settings saved.', 'webfydev-botsentry-security' ),
					'settings'   => $saved,
					'badge_html' => $this->render_general_badge( $saved ),
				)
			);
		}

		if ( 'privacy' === $section ) {
			$saved = Wbss_Settings::save_privacy_settings(
				array(
					'logging_enabled'          => isset( $_POST['logging_enabled'] ) ? absint( $_POST['logging_enabled'] ) : 0,
					'event_retention_hours'   => isset( $_POST['event_retention_hours'] ) ? absint( $_POST['event_retention_hours'] ) : 0,
					'aggregate_retention_days' => isset( $_POST['aggregate_retention_days'] ) ? absint( $_POST['aggregate_retention_days'] ) : 0,
					'ip_storage'               => isset( $_POST['ip_storage'] ) && is_string( $_POST['ip_storage'] ) ? sanitize_text_field( wp_unslash( $_POST['ip_storage'] ) ) : 'hash',
				)
			);

			wp_send_json_success(
				array(
					'message'             => __( 'Privacy & Logs settings saved.', 'webfydev-botsentry-security' ),
					'settings'            => $saved,
					'privacy_badge_html' => $this->render_privacy_badge( $saved ),
				)
			);
		}

		if ( 'advanced' === $section ) {
			$saved = Wbss_Settings::save_advanced_settings(
				array(
					'trusted_proxy_enabled' => isset( $_POST['trusted_proxy_enabled'] ) ? absint( $_POST['trusted_proxy_enabled'] ) : 0,
					'trusted_proxy_header'  => isset( $_POST['trusted_proxy_header'] ) && is_string( $_POST['trusted_proxy_header'] ) ? sanitize_key( wp_unslash( $_POST['trusted_proxy_header'] ) ) : 'x_forwarded_for',
					'trusted_proxies'       => isset( $_POST['trusted_proxies'] ) && is_string( $_POST['trusted_proxies'] ) ? sanitize_textarea_field( wp_unslash( $_POST['trusted_proxies'] ) ) : '',
					'debug_logging'         => isset( $_POST['debug_logging'] ) ? absint( $_POST['debug_logging'] ) : 0,
				)
			);

			wp_send_json_success(
				array(
					'message'             => __( 'Saved', 'webfydev-botsentry-security' ),
					'settings'            => $saved,
					'advanced_badge_html' => $this->render_advanced_badge( $saved ),
				)
			);
		}

		wp_send_json_error(
			array(
				'code'    => 'invalid_section',
				'message' => __( 'Unknown settings section.', 'webfydev-botsentry-security' ),
			),
			400
		);
	}
	public function ajax_reset_settings() {
	if ( ! check_ajax_referer( self::NONCE_ACTION, '_wpnonce', false ) ) {
	$this->send_nonce_error();
	}

	if ( ! current_user_can( 'manage_options' ) ) {
	$this->send_forbidden_error();
	}

	$scope = isset( $_POST['scope'] ) && is_string( $_POST['scope'] ) ? sanitize_key( wp_unslash( $_POST['scope'] ) ) : '';

	if ( 'general' === $scope ) {
	Wbss_Settings::reset_general();
	} elseif ( 'privacy' === $scope ) {
	Wbss_Settings::reset_privacy();
	} elseif ( 'advanced' === $scope ) {
	Wbss_Settings::reset_advanced();
	} elseif ( 'all' === $scope ) {
	Wbss_Settings::reset_all();
	} else {
	wp_send_json_error(
	array(
	'code'    => 'invalid_scope',
	'message' => __( 'Unknown settings scope.', 'webfydev-botsentry-security' ),
	),
	400
	);
	}

	wp_send_json_success(
	array(
	'message'             => __( 'Settings restored to their defaults.', 'webfydev-botsentry-security' ),
	'settings'            => array(
	'general'  => Wbss_Settings::get_general_settings(),
	'privacy'  => Wbss_Settings::get_privacy_settings(),
	'advanced' => Wbss_Settings::get_advanced_settings(),
	),
	'badge_html'          => $this->render_general_badge( Wbss_Settings::get_general_settings() ),
	'privacy_badge_html'  => $this->render_privacy_badge( Wbss_Settings::get_privacy_settings() ),
	'advanced_badge_html' => $this->render_advanced_badge( Wbss_Settings::get_advanced_settings() ),
	)
	);
	}

	public function render_general_fragment() {
	$settings = Wbss_Settings::get_general_settings();
	$modes    = Wbss_Settings::get_default_modes();

	ob_start();
	?>
<div class="bs-panel">
<div class="bs-crawler-intro">
<div>
<div class="bs-inline-title">
<h2><?php esc_html_e( 'General Settings', 'webfydev-botsentry-security' ); ?></h2>
<span class="bs-badge bs-badge-green"><?php esc_html_e( 'Free · Live', 'webfydev-botsentry-security' ); ?></span>
</div>
<p><?php esc_html_e( 'Basic plugin preferences, validated and stored in the WordPress options table.', 'webfydev-botsentry-security' ); ?></p>
</div>
<span id="wbss-settings-general-badge"><?php echo $this->render_general_badge( $settings ); ?></span>
</div>

<div class="bs-info-note">
<span class="dashicons dashicons-info-outline" aria-hidden="true"></span>
<span><?php esc_html_e( 'These preferences are saved and validated, but they are not enforced on their own yet. The enforcement hooks that consume them — master switch behaviour, trusted crawler verification, firewall and rate limiting — arrive in later roadmap steps. The Traffic Control and WordPress Hardening screens already enforce their own saved settings.', 'webfydev-botsentry-security' ); ?></span>
</div>

<form id="wbss-settings-general-form" class="wbss-hardening-form">
<input type="hidden" name="_wpnonce" value="<?php echo esc_attr( wp_create_nonce( self::NONCE_ACTION ) ); ?>">
<div class="wbss-general-settings-form">
<label>
<span><?php esc_html_e( 'Enable BotSentry protection', 'webfydev-botsentry-security' ); ?></span>
<select name="enabled">
<option value="0" <?php selected( empty( $settings['enabled'] ) ); ?>><?php esc_html_e( 'Disabled — master switch off', 'webfydev-botsentry-security' ); ?></option>
<option value="1" <?php selected( ! empty( $settings['enabled'] ) ); ?>><?php esc_html_e( 'Enabled — master switch on', 'webfydev-botsentry-security' ); ?></option>
</select>
</label>
<label>
<span><?php esc_html_e( 'Default protection mode', 'webfydev-botsentry-security' ); ?></span>
<select name="default_mode">
<?php foreach ( $modes as $value => $label ) : ?>
<option value="<?php echo esc_attr( $value ); ?>" <?php selected( $settings['default_mode'], $value ); ?>><?php echo esc_html( $label ); ?></option>
<?php endforeach; ?>
</select>
</label>
<label>
<span><?php esc_html_e( 'Show admin notices', 'webfydev-botsentry-security' ); ?></span>
<select name="show_notices">
<option value="0" <?php selected( empty( $settings['show_notices'] ) ); ?>><?php esc_html_e( 'Hidden', 'webfydev-botsentry-security' ); ?></option>
<option value="1" <?php selected( ! empty( $settings['show_notices'] ) ); ?>><?php esc_html_e( 'Visible', 'webfydev-botsentry-security' ); ?></option>
</select>
</label>
<div class="wbss-rate-limiting-actions">
<button type="submit" class="button button-primary bs-wp-button" id="wbss-settings-general-submit">
<span class="dashicons dashicons-saved" aria-hidden="true"></span>
<?php esc_html_e( 'Save general settings', 'webfydev-botsentry-security' ); ?>
</button>
<button type="button" class="bs-outline-button" data-wbss-reset-settings="general">
<?php esc_html_e( 'Restore safe defaults', 'webfydev-botsentry-security' ); ?>
</button>
<span class="wbss-save-status" role="status" aria-live="polite"></span>
</div>
</div>
</form>
</div>
<?php
	return ob_get_clean();
	}

	public function render_privacy_fragment() {
	$settings = Wbss_Settings::get_privacy_settings();
	$hours    = Wbss_Settings::get_event_retention_options();
	$days     = Wbss_Settings::get_aggregate_retention_options();
	$ip_modes = Wbss_Settings::get_ip_storage_options();

	ob_start();
	?>
<div class="bs-panel">
<div class="bs-crawler-intro">
<div>
<div class="bs-inline-title">
<h2><?php esc_html_e( 'Privacy &amp; Logs', 'webfydev-botsentry-security' ); ?></h2>
<span class="bs-badge bs-badge-green"><?php esc_html_e( 'Free · Live', 'webfydev-botsentry-security' ); ?></span>
</div>
<p><?php esc_html_e( 'Choose what security activity information the plugin may retain. Stored in the WordPress options table.', 'webfydev-botsentry-security' ); ?></p>
</div>
<span id="wbss-settings-privacy-badge"><?php echo $this->render_privacy_badge( $settings ); ?></span>
</div>

<div class="bs-info-note">
<span class="dashicons dashicons-info-outline" aria-hidden="true"></span>
<span><?php esc_html_e( 'These values are saved and validated now, but the security event logger that consumes them arrives in a later roadmap step. Setting them early means retention limits are respected from the day logging is enabled. Passwords, cookies and request bodies are never included in logs.', 'webfydev-botsentry-security' ); ?></span>
</div>

<form id="wbss-settings-privacy-form" class="wbss-hardening-form">
<input type="hidden" name="_wpnonce" value="<?php echo esc_attr( wp_create_nonce( self::NONCE_ACTION ) ); ?>">
<div class="wbss-privacy-settings-form">
<label>
<span><?php esc_html_e( 'Enable security event logging', 'webfydev-botsentry-security' ); ?></span>
<select name="logging_enabled">
<option value="0" <?php selected( empty( $settings['logging_enabled'] ) ); ?>><?php esc_html_e( 'Disabled — log nothing', 'webfydev-botsentry-security' ); ?></option>
<option value="1" <?php selected( ! empty( $settings['logging_enabled'] ) ); ?>><?php esc_html_e( 'Enabled — store security events', 'webfydev-botsentry-security' ); ?></option>
</select>
</label>
<label>
<span><?php esc_html_e( 'Detailed event retention', 'webfydev-botsentry-security' ); ?></span>
<select name="event_retention_hours">
<?php foreach ( $hours as $value => $label ) : ?>
<option value="<?php echo esc_attr( $value ); ?>" <?php selected( (string) $settings['event_retention_hours'], (string) $value ); ?>><?php echo esc_html( $label ); ?></option>
<?php endforeach; ?>
</select>
</label>
<label>
<span><?php esc_html_e( 'Aggregate dashboard statistics retention', 'webfydev-botsentry-security' ); ?></span>
<select name="aggregate_retention_days">
<?php foreach ( $days as $value => $label ) : ?>
<option value="<?php echo esc_attr( $value ); ?>" <?php selected( (string) $settings['aggregate_retention_days'], (string) $value ); ?>><?php echo esc_html( $label ); ?></option>
<?php endforeach; ?>
</select>
</label>
<label>
<span><?php esc_html_e( 'IP storage preference', 'webfydev-botsentry-security' ); ?></span>
<select name="ip_storage">
<?php foreach ( $ip_modes as $value => $label ) : ?>
<option value="<?php echo esc_attr( $value ); ?>" <?php selected( $settings['ip_storage'], $value ); ?>><?php echo esc_html( $label ); ?></option>
<?php endforeach; ?>
</select>
</label>
<div class="wbss-rate-limiting-actions">
<button type="submit" class="button button-primary bs-wp-button" id="wbss-settings-privacy-submit">
<span class="dashicons dashicons-saved" aria-hidden="true"></span>
<?php esc_html_e( 'Save privacy preferences', 'webfydev-botsentry-security' ); ?>
</button>
<button type="button" class="bs-outline-button" data-wbss-reset-settings="privacy">
<?php esc_html_e( 'Restore safe defaults', 'webfydev-botsentry-security' ); ?>
</button>
<span class="wbss-save-status" role="status" aria-live="polite"></span>
</div>
</div>
</form>
</div>
<?php
	return ob_get_clean();
	}

	private function render_general_badge( $settings ) {
	$modes     = Wbss_Settings::get_default_modes();
	$mode      = isset( $settings['default_mode'] ) && is_string( $settings['default_mode'] ) ? $settings['default_mode'] : 'recommended';
	$mode_text = isset( $modes[ $mode ] ) ? $modes[ $mode ] : $mode;
	$mode_text = trim( explode( '—', $mode_text )[0] );
	$enabled   = ! empty( $settings['enabled'] );
	$text      = $enabled
	? __( 'Protection enabled', 'webfydev-botsentry-security' )
	: __( 'Protection disabled', 'webfydev-botsentry-security' );
	$badge_class = $enabled ? 'bs-badge-green' : 'bs-badge-red';

	return '<span class="bs-badge ' . esc_attr( $badge_class ) . '">' . esc_html( $text ) . '</span>'
	. ' <span class="bs-badge bs-badge-neutral">' . esc_html( $mode_text ) . '</span>';
	}

	private function render_privacy_badge( $settings ) {
	$ip_modes = Wbss_Settings::get_ip_storage_options();
	$ip       = isset( $settings['ip_storage'] ) && is_string( $settings['ip_storage'] ) ? $settings['ip_storage'] : 'masked';
	$ip_text  = isset( $ip_modes[ $ip ] ) ? trim( explode( '—', $ip_modes[ $ip ] )[0] ) : $ip;
	$logging  = ! empty( $settings['logging_enabled'] );
	$text     = $logging
	? __( 'Event logging on', 'webfydev-botsentry-security' )
	: __( 'Event logging off', 'webfydev-botsentry-security' );

	return '<span class="bs-badge ' . ( $logging ? 'bs-badge-green' : 'bs-badge-neutral' ) . '">' . esc_html( $text ) . '</span>'
	. ' <span class="bs-badge bs-badge-neutral">' . esc_html( $ip_text ) . '</span>';
	}

	public function render_advanced_fragment() {
		$settings = Wbss_Settings::get_advanced_settings();
		$headers  = Wbss_Settings::get_trusted_proxy_headers();

		ob_start();
		?>
		<div class="bs-panel">
			<div class="bs-panel-heading">
				<div>
					<div class="bs-inline-title">
						<h2><?php esc_html_e( 'Advanced settings', 'webfydev-botsentry-security' ); ?></h2>
						<span class="bs-badge bs-badge-green"><?php esc_html_e( 'Free · Live', 'webfydev-botsentry-security' ); ?></span>
					</div>
					<p><?php esc_html_e( 'Technical options are hidden from beginners by default in the live plugin.', 'webfydev-botsentry-security' ); ?></p>
				</div>
				<span id="wbss-settings-advanced-badge"><?php echo $this->render_advanced_badge( $settings ); ?></span>
			</div>

			<form id="wbss-settings-advanced-form" class="wbss-advanced-settings-form">
				<input type="hidden" name="_wpnonce" value="<?php echo esc_attr( wp_create_nonce( self::NONCE_ACTION ) ); ?>">

				<div class="bs-setting-row">
					<div>
						<strong><?php esc_html_e( 'Trusted proxy configuration', 'webfydev-botsentry-security' ); ?></strong>
						<small><?php esc_html_e( 'Only trust forwarded IP headers from explicitly configured proxies.', 'webfydev-botsentry-security' ); ?></small>
					</div>
					<button type="button" class="bs-small-button" data-wbss-advanced-toggle="proxy" aria-expanded="false" aria-controls="wbss-advanced-proxy-drawer"><?php esc_html_e( 'Configure', 'webfydev-botsentry-security' ); ?></button>
				</div>

				<div id="wbss-advanced-proxy-drawer" class="wbss-advanced-drawer" hidden>
					<div class="wbss-advanced-proxy-fields">
						<label>
							<span><?php esc_html_e( 'Trust forwarded headers from configured proxies', 'webfydev-botsentry-security' ); ?></span>
							<select name="trusted_proxy_enabled">
								<option value="0" <?php selected( empty( $settings['trusted_proxy_enabled'] ) ); ?>><?php esc_html_e( 'Disabled — always use REMOTE_ADDR', 'webfydev-botsentry-security' ); ?></option>
								<option value="1" <?php selected( ! empty( $settings['trusted_proxy_enabled'] ) ); ?>><?php esc_html_e( 'Enabled — only for listed proxy IPs', 'webfydev-botsentry-security' ); ?></option>
							</select>
						</label>
						<label>
							<span><?php esc_html_e( 'Forwarded IP header', 'webfydev-botsentry-security' ); ?></span>
							<select name="trusted_proxy_header">
								<?php foreach ( $headers as $value => $label ) : ?>
									<option value="<?php echo esc_attr( $value ); ?>" <?php selected( $settings['trusted_proxy_header'], $value ); ?>><?php echo esc_html( $label ); ?></option>
								<?php endforeach; ?>
							</select>
						</label>
						<label class="wbss-advanced-proxy-list">
							<span><?php esc_html_e( 'Trusted proxy IP addresses (one IPv4/IPv6 per line, max 50)', 'webfydev-botsentry-security' ); ?></span>
							<textarea name="trusted_proxies" rows="3" placeholder="<?php esc_attr_e( "10.0.0.1\n192.168.1.10", 'webfydev-botsentry-security' ); ?>"><?php echo esc_textarea( $settings['trusted_proxies'] ); ?></textarea>
						</label>
					</div>
				</div>

				<div class="bs-setting-row">
					<div>
						<strong><?php esc_html_e( 'Debug logging', 'webfydev-botsentry-security' ); ?></strong>
						<small><?php esc_html_e( 'Keep disabled unless troubleshooting. Sensitive data is automatically redacted.', 'webfydev-botsentry-security' ); ?></small>
					</div>
					<label class="bs-switch">
						<input type="checkbox" name="debug_logging" value="1" <?php checked( ! empty( $settings['debug_logging'] ) ); ?>>
						<span></span>
					</label>
				</div>

				<div class="bs-setting-row">
					<div>
						<strong><?php esc_html_e( 'Developer hooks', 'webfydev-botsentry-security' ); ?></strong>
						<small><?php esc_html_e( 'Public extension hooks and integration documentation.', 'webfydev-botsentry-security' ); ?></small>
					</div>
					<button type="button" class="bs-text-button" data-wbss-advanced-toggle="hooks" aria-expanded="false" aria-controls="wbss-advanced-hooks-drawer"><?php esc_html_e( 'View docs', 'webfydev-botsentry-security' ); ?></button>
				</div>

				<div id="wbss-advanced-hooks-drawer" class="wbss-advanced-drawer" hidden>
					<div class="wbss-advanced-hooks-list">
						<p><?php esc_html_e( 'Available WordPress action hooks for custom integrations and monitoring:', 'webfydev-botsentry-security' ); ?></p>
						<ul>
							<li><code>wbss_traffic_control_ip_allowed</code> — <?php esc_html_e( 'Fires when a request matches the manual IP allow list.', 'webfydev-botsentry-security' ); ?></li>
							<li><code>wbss_traffic_control_ip_blocked</code> — <?php esc_html_e( 'Fires when a request is blocked by a manual IP rule.', 'webfydev-botsentry-security' ); ?></li>
							<li><code>wbss_traffic_control_rate_limited</code> — <?php esc_html_e( 'Fires when a client IP exceeds the configured rate limit in Enforce mode.', 'webfydev-botsentry-security' ); ?></li>
						</ul>
					</div>
				</div>

				<div class="wbss-rate-limiting-actions wbss-advanced-actions">
					<button type="submit" class="button button-primary bs-wp-button" id="wbss-settings-advanced-submit">
						<span class="dashicons dashicons-saved" aria-hidden="true"></span>
						<?php esc_html_e( 'Save advanced settings', 'webfydev-botsentry-security' ); ?>
					</button>
					<button type="button" class="bs-outline-button" data-wbss-reset-settings="advanced">
						<?php esc_html_e( 'Restore safe defaults', 'webfydev-botsentry-security' ); ?>
					</button>
					<span class="wbss-save-status" role="status" aria-live="polite"></span>
				</div>
			</form>
		</div>
		<?php
		return ob_get_clean();
	}

	private function render_advanced_badge( $settings ) {
		$proxy_on = ! empty( $settings['trusted_proxy_enabled'] ) && '' !== $settings['trusted_proxies'];
		$debug_on = ! empty( $settings['debug_logging'] );

		return '<span class="bs-badge ' . ( $proxy_on ? 'bs-badge-amber' : 'bs-badge-neutral' ) . '">' . esc_html( $proxy_on ? __( 'Trusted proxy on', 'webfydev-botsentry-security' ) : __( 'Direct IP only', 'webfydev-botsentry-security' ) ) . '</span>'
			. ' <span class="bs-badge ' . ( $debug_on ? 'bs-badge-amber' : 'bs-badge-neutral' ) . '">' . esc_html( $debug_on ? __( 'Debug on', 'webfydev-botsentry-security' ) : __( 'Debug off', 'webfydev-botsentry-security' ) ) . '</span>';
	}

	private function send_nonce_error() {
	wp_send_json_error(
	array(
	'code'    => 'bad_nonce',
	'message' => __( 'Security check failed. Refresh the page and try again.', 'webfydev-botsentry-security' ),
	),
	403
	);
	}

	private function send_forbidden_error() {
	wp_send_json_error(
	array(
	'code'    => 'forbidden',
	'message' => __( 'You are not allowed to change these settings.', 'webfydev-botsentry-security' ),
	),
	403
	);
	}

	private function get_strings() {
	return array(
	'saving'        => __( 'Saving…', 'webfydev-botsentry-security' ),
	'saved'         => __( 'Saved.', 'webfydev-botsentry-security' ),
	'restoring'     => __( 'Restoring defaults…', 'webfydev-botsentry-security' ),
	'restored'      => __( 'Settings restored to their defaults.', 'webfydev-botsentry-security' ),
	'confirmReset'  => __( 'Restore the safe default settings for this section?', 'webfydev-botsentry-security' ),
	'requestFailed' => __( 'The request failed. Please try again.', 'webfydev-botsentry-security' ),
	);
	}
}
