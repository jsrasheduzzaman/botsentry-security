<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Wbss_Custom_User_Agent_Admin {

	const PARENT_SLUG = 'botsentry-security';

	public function init() {
		add_action( 'admin_post_wbss_custom_user_agent_save', array( $this, 'handle_save_rule' ) );
		add_action( 'admin_post_wbss_custom_user_agent_toggle', array( $this, 'handle_toggle_rule' ) );
		add_action( 'admin_post_wbss_custom_user_agent_delete', array( $this, 'handle_delete_rule' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_assets' ) );
	}

	public function enqueue_assets( $hook_suffix ) {
		if ( 'toplevel_page_' . self::PARENT_SLUG !== $hook_suffix ) {
			return;
		}

		wp_enqueue_script(
			'wbss-custom-user-agent-rules',
			BOTSENTRY_PLUGIN_URL . 'assets/js/wbss-custom-user-agent-rules.js',
			array( 'botsentry-admin' ),
			BOTSENTRY_VERSION,
			true
		);
	}

	public function handle_save_rule() {
		$this->require_manage_options();
		check_admin_referer( 'wbss_custom_user_agent_save' );

		$rule_id = isset( $_POST['wbss_ua_rule_id'] ) && is_string( $_POST['wbss_ua_rule_id'] ) ? sanitize_key( wp_unslash( $_POST['wbss_ua_rule_id'] ) ) : '';
		$input   = array(
			'name'       => isset( $_POST['wbss_ua_name'] ) && is_string( $_POST['wbss_ua_name'] ) ? sanitize_text_field( wp_unslash( $_POST['wbss_ua_name'] ) ) : '',
			'match_type' => isset( $_POST['wbss_ua_match_type'] ) && is_string( $_POST['wbss_ua_match_type'] ) ? sanitize_key( wp_unslash( $_POST['wbss_ua_match_type'] ) ) : '',
			'value'      => isset( $_POST['wbss_ua_value'] ) && is_string( $_POST['wbss_ua_value'] ) ? sanitize_text_field( wp_unslash( $_POST['wbss_ua_value'] ) ) : '',
			'action'     => isset( $_POST['wbss_ua_action'] ) && is_string( $_POST['wbss_ua_action'] ) ? sanitize_key( wp_unslash( $_POST['wbss_ua_action'] ) ) : '',
			'note'       => isset( $_POST['wbss_ua_note'] ) && is_string( $_POST['wbss_ua_note'] ) ? sanitize_textarea_field( wp_unslash( $_POST['wbss_ua_note'] ) ) : '',
		);

		$validated = Wbss_Custom_User_Agent_Rules::validate_and_sanitize( $input );
		if ( ! empty( $validated['errors'] ) ) {
			$args = array( 'wbss_ua_error' => $validated['errors'][0] );
			if ( '' !== $rule_id ) {
				$args['wbss_ua_edit'] = $rule_id;
			}
			$this->redirect_to_dashboard( $args );
		}

		if ( '' !== $rule_id ) {
			$updated = Wbss_Custom_User_Agent_Rules::update_rule( $rule_id, $validated['rule'] );
			$this->redirect_to_dashboard( array( 'wbss_ua_msg' => $updated ? 'updated' : 'rule_not_found' ) );
		}

		$new_id = Wbss_Custom_User_Agent_Rules::add_rule( $validated['rule'] );
		$this->redirect_to_dashboard( array( 'wbss_ua_msg' => false === $new_id ? 'rule_limit_reached' : 'added' ) );
	}

	public function handle_toggle_rule() {
		$this->require_manage_options();
		check_admin_referer( 'wbss_custom_user_agent_toggle' );

		$rule_id = $this->get_post_rule_id();
		$rule    = Wbss_Custom_User_Agent_Rules::get_rule( $rule_id );
		if ( null === $rule ) {
			$this->redirect_to_dashboard( array( 'wbss_ua_error' => 'rule_not_found' ) );
		}

		$now_enabled = empty( $rule['enabled'] );
		Wbss_Custom_User_Agent_Rules::set_enabled( $rule_id, $now_enabled );
		$this->redirect_to_dashboard( array( 'wbss_ua_msg' => $now_enabled ? 'resumed' : 'paused' ) );
	}

	public function handle_delete_rule() {
		$this->require_manage_options();
		check_admin_referer( 'wbss_custom_user_agent_delete' );

		$deleted = Wbss_Custom_User_Agent_Rules::delete_rule( $this->get_post_rule_id() );
		$this->redirect_to_dashboard( array( 'wbss_ua_msg' => $deleted ? 'deleted' : 'rule_not_found' ) );
	}

	public function render_fragment() {
		$rules   = Wbss_Custom_User_Agent_Rules::get_rules();
		$editing = $this->get_editing_rule();

		$form_name       = $editing ? $editing['name'] : '';
		$form_match_type = $editing ? $editing['match_type'] : 'contains';
		$form_value      = $editing ? $editing['value'] : '';
		$form_action     = $editing ? $editing['action'] : 'monitor';
		$form_note       = $editing ? $editing['note'] : '';

		ob_start();
		?>
		<div class="bs-panel">
			<div class="bs-panel-heading">
				<div>
					<h2><?php esc_html_e( 'Custom User-Agent Rules', 'webfydev-botsentry-security' ); ?></h2>
					<p><?php esc_html_e( 'Create simple rules for crawlers or bots that are not included in the standard catalogue.', 'webfydev-botsentry-security' ); ?></p>
				</div>
				<span class="bs-badge bs-badge-green"><?php esc_html_e( 'Free', 'webfydev-botsentry-security' ); ?></span>
			</div>

			<div class="bs-info-note bs-info-note-inset">
				<span class="dashicons dashicons-info-outline" aria-hidden="true"></span>
				<span><?php esc_html_e( 'Use a specific, documented signature. Avoid broad patterns that could accidentally match legitimate browsers or search engines. Matching is literal text only — never a regular expression or code.', 'webfydev-botsentry-security' ); ?></span>
			</div>

			<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" id="wbss-custom-ua-form">
				<input type="hidden" name="action" value="wbss_custom_user_agent_save">
				<?php wp_nonce_field( 'wbss_custom_user_agent_save' ); ?>
				<?php if ( $editing ) : ?>
					<input type="hidden" name="wbss_ua_rule_id" value="<?php echo esc_attr( $editing['id'] ); ?>">
				<?php endif; ?>

				<div class="bs-custom-rule-form">
					<label>
						<span><?php esc_html_e( 'Rule name', 'webfydev-botsentry-security' ); ?></span>
						<input type="text" id="wbss-ua-name" name="wbss_ua_name" maxlength="100" required placeholder="<?php esc_attr_e( 'Example: My SEO crawler', 'webfydev-botsentry-security' ); ?>" value="<?php echo esc_attr( $form_name ); ?>">
					</label>
					<label>
						<span><?php esc_html_e( 'Match type', 'webfydev-botsentry-security' ); ?></span>
						<select id="wbss-ua-match-type" name="wbss_ua_match_type">
							<option value="contains" <?php selected( $form_match_type, 'contains' ); ?>><?php esc_html_e( 'Contains', 'webfydev-botsentry-security' ); ?></option>
							<option value="exact" <?php selected( $form_match_type, 'exact' ); ?>><?php esc_html_e( 'Exact', 'webfydev-botsentry-security' ); ?></option>
						</select>
					</label>
					<label>
						<span><?php esc_html_e( 'User-Agent contains', 'webfydev-botsentry-security' ); ?></span>
						<input type="text" id="wbss-ua-value" name="wbss_ua_value" maxlength="256" required placeholder="<?php esc_attr_e( 'Enter a User-Agent signature', 'webfydev-botsentry-security' ); ?>" value="<?php echo esc_attr( $form_value ); ?>">
					</label>
					<label>
						<span><?php esc_html_e( 'Action', 'webfydev-botsentry-security' ); ?></span>
						<select id="wbss-ua-action" name="wbss_ua_action">
							<option value="monitor" <?php selected( $form_action, 'monitor' ); ?>><?php esc_html_e( 'Monitor', 'webfydev-botsentry-security' ); ?></option>
							<option value="allow" <?php selected( $form_action, 'allow' ); ?>><?php esc_html_e( 'Allow', 'webfydev-botsentry-security' ); ?></option>
							<option value="block" <?php selected( $form_action, 'block' ); ?>><?php esc_html_e( 'Block', 'webfydev-botsentry-security' ); ?></option>
						</select>
					</label>
					<label>
						<span><?php esc_html_e( 'Note (optional)', 'webfydev-botsentry-security' ); ?></span>
						<input type="text" id="wbss-ua-note" name="wbss_ua_note" maxlength="200" placeholder="<?php esc_attr_e( 'Why this rule exists', 'webfydev-botsentry-security' ); ?>" value="<?php echo esc_attr( $form_note ); ?>">
					</label>
					<button type="submit" class="button button-primary bs-wp-button" id="wbss-ua-submit">
						<span class="dashicons <?php echo $editing ? 'dashicons-yes' : 'dashicons-plus-alt2'; ?>" aria-hidden="true"></span>
						<?php echo $editing ? esc_html__( 'Save changes', 'webfydev-botsentry-security' ) : esc_html__( 'Add rule', 'webfydev-botsentry-security' ); ?>
					</button>
				</div>

				<?php if ( $editing ) : ?>
					<p class="wbss-editing-note">
						<?php esc_html_e( 'Editing an existing rule. Saves replace its current settings.', 'webfydev-botsentry-security' ); ?>
						<a href="<?php echo esc_url( admin_url( 'admin.php?page=' . self::PARENT_SLUG ) ); ?>"><?php esc_html_e( 'Cancel editing', 'webfydev-botsentry-security' ); ?></a>
					</p>
				<?php endif; ?>
			</form>

			<div class="bs-table-wrap wbss-rules-table-wrap">
				<table class="bs-table wbss-rules-table" id="wbss-custom-rules-table">
					<thead>
						<tr>
							<th scope="col"><?php esc_html_e( 'Rule name', 'webfydev-botsentry-security' ); ?></th>
							<th scope="col"><?php esc_html_e( 'Status', 'webfydev-botsentry-security' ); ?></th>
							<th scope="col"><?php esc_html_e( 'Action', 'webfydev-botsentry-security' ); ?></th>
							<th scope="col"><?php esc_html_e( 'Operation', 'webfydev-botsentry-security' ); ?></th>
						</tr>
					</thead>
					<tbody>
						<?php if ( empty( $rules ) ) : ?>
							<tr>
								<td colspan="4"><?php esc_html_e( 'No custom rules yet. Add your first rule above.', 'webfydev-botsentry-security' ); ?></td>
							</tr>
						<?php else : ?>
							<?php foreach ( $rules as $rule ) : ?>
								<?php $this->render_rule_row( $rule ); ?>
							<?php endforeach; ?>
						<?php endif; ?>
					</tbody>
				</table>
			</div>

			<div class="bs-table-foot">
				<span id="wbss-rules-count">
					<?php

					echo esc_html( sprintf( __( '%1$s rule(s) · %2$s active', 'webfydev-botsentry-security' ), number_format_i18n( count( $rules ) ), number_format_i18n( $this->count_enabled( $rules ) ) ) );
					?>
				</span>
				<span id="wbss-ua-save-status" role="status" aria-live="polite"></span>
			</div>
		</div>
		<?php
		return ob_get_clean();
	}

	public function render_notices() {

		$message = isset( $_GET['wbss_ua_msg'] ) && is_string( $_GET['wbss_ua_msg'] ) ? sanitize_text_field( wp_unslash( $_GET['wbss_ua_msg'] ) ) : '';
		$error   = isset( $_GET['wbss_ua_error'] ) && is_string( $_GET['wbss_ua_error'] ) ? sanitize_text_field( wp_unslash( $_GET['wbss_ua_error'] ) ) : '';

		$success_messages = array(
			'added'   => __( 'Custom User-Agent rule added.', 'webfydev-botsentry-security' ),
			'updated' => __( 'Custom User-Agent rule updated.', 'webfydev-botsentry-security' ),
			'deleted' => __( 'Custom User-Agent rule deleted.', 'webfydev-botsentry-security' ),
			'paused'  => __( 'Custom User-Agent rule paused. It will not act on requests while paused.', 'webfydev-botsentry-security' ),
			'resumed' => __( 'Custom User-Agent rule resumed.', 'webfydev-botsentry-security' ),
		);
		$error_messages   = array(
			'rule_name_required'  => __( 'Please enter a rule name.', 'webfydev-botsentry-security' ),
			'signature_required'  => __( 'Please enter a User-Agent signature.', 'webfydev-botsentry-security' ),
			'signature_too_short' => __( 'The signature is too short. Use at least 3 characters so it cannot match almost everything.', 'webfydev-botsentry-security' ),
			'signature_too_long'  => __( 'The signature is too long. Maximum 256 characters.', 'webfydev-botsentry-security' ),
			'protected_crawler'   => __( 'This signature looks like a protected core search crawler. Custom rules cannot override Googlebot, Bingbot or Yahoo Slurp.', 'webfydev-botsentry-security' ),
			'invalid_match_type'  => __( 'Please choose a valid match type.', 'webfydev-botsentry-security' ),
			'invalid_action'      => __( 'Please choose a valid action: Allow, Monitor or Block.', 'webfydev-botsentry-security' ),
			'rule_not_found'      => __( 'That custom rule no longer exists. It may have been deleted.', 'webfydev-botsentry-security' ),
			'rule_limit_reached'  => __( 'Custom rule limit reached. Delete a rule before adding another.', 'webfydev-botsentry-security' ),
		);

		if ( isset( $success_messages[ $message ] ) ) {
			echo '<div class="notice notice-success is-dismissible" id="wbss-ua-notice-success"><p>' . esc_html( $success_messages[ $message ] ) . '</p></div>';
		} elseif ( isset( $error_messages[ $error ] ) || isset( $error_messages[ $message ] ) ) {
			$text = isset( $error_messages[ $error ] ) ? $error_messages[ $error ] : $error_messages[ $message ];
			echo '<div class="notice notice-error is-dismissible" id="wbss-ua-notice-error"><p>' . esc_html( $text ) . '</p></div>';
		}
	}

	private function render_rule_row( $rule ) {
		$enabled      = ! empty( $rule['enabled'] );
		$action       = isset( $rule['action'] ) && is_string( $rule['action'] ) ? $rule['action'] : 'monitor';
		$match_prefix = isset( $rule['match_type'] ) && 'exact' === $rule['match_type']
			? __( 'Exact match:', 'webfydev-botsentry-security' )
			: __( 'Contains:', 'webfydev-botsentry-security' );
		$detail       = $match_prefix . ' ' . $rule['value'] . ( ! empty( $rule['note'] ) ? ' · ' . $rule['note'] : '' );

		$edit_label = sprintf( __( 'Edit rule %s', 'webfydev-botsentry-security' ), $rule['name'] );

		$toggle_label = sprintf( $enabled ? __( 'Pause rule %s', 'webfydev-botsentry-security' ) : __( 'Resume rule %s', 'webfydev-botsentry-security' ), $rule['name'] );

		$delete_label = sprintf( __( 'Delete rule %s', 'webfydev-botsentry-security' ), $rule['name'] );
		$edit_url     = add_query_arg(
			array(
				'page'         => self::PARENT_SLUG,
				'wbss_ua_edit' => $rule['id'],
			),
			admin_url( 'admin.php' )
		);
		?>
		<tr>
			<td>
				<strong><?php echo esc_html( $rule['name'] ); ?></strong>
				<small><?php echo esc_html( $detail ); ?></small>
			</td>
			<td>
				<?php
				echo $enabled ? '<span class="bs-badge bs-badge-green">' . esc_html__( 'Active', 'webfydev-botsentry-security' ) . '</span>' : '<span class="bs-badge bs-badge-neutral">' . esc_html__( 'Paused', 'webfydev-botsentry-security' ) . '</span>';
				?>
			</td>
			<td>
				<?php echo $this->action_badge( $action ); ?>
			</td>
			<td>
				<div class="wbss-rule-operation">
					<a class="bs-small-button wbss-operation-button" href="<?php echo esc_url( $edit_url ); ?>" aria-label="<?php echo esc_attr( $edit_label ); ?>" title="<?php echo esc_attr( $edit_label ); ?>">
						<span class="dashicons dashicons-edit" aria-hidden="true"></span>
					</a>

					<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="wbss-operation-form">
						<input type="hidden" name="action" value="wbss_custom_user_agent_toggle">
						<input type="hidden" name="wbss_ua_rule_id" value="<?php echo esc_attr( $rule['id'] ); ?>">
						<?php wp_nonce_field( 'wbss_custom_user_agent_toggle' ); ?>
						<button type="submit" class="bs-small-button wbss-operation-button" aria-label="<?php echo esc_attr( $toggle_label ); ?>" title="<?php echo esc_attr( $toggle_label ); ?>">
							<span class="dashicons <?php echo $enabled ? 'dashicons-controls-pause' : 'dashicons-controls-play'; ?>" aria-hidden="true"></span>
						</button>
					</form>

					<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" class="wbss-operation-form wbss-delete-form">
						<input type="hidden" name="action" value="wbss_custom_user_agent_delete">
						<input type="hidden" name="wbss_ua_rule_id" value="<?php echo esc_attr( $rule['id'] ); ?>">
						<?php wp_nonce_field( 'wbss_custom_user_agent_delete' ); ?>
						<button type="submit" class="bs-small-button bs-danger-outline wbss-operation-button" aria-label="<?php echo esc_attr( $delete_label ); ?>" title="<?php echo esc_attr( $delete_label ); ?>" data-wbss-delete-rule="<?php echo esc_attr( $rule['name'] ); ?>">
							<span class="dashicons dashicons-trash" aria-hidden="true"></span>
						</button>
					</form>
				</div>
			</td>
		</tr>
		<?php
	}

	private function action_badge( $action ) {
		$map   = array(
			'allow'   => array( 'green', __( 'Allow', 'webfydev-botsentry-security' ) ),
			'monitor' => array( 'amber', __( 'Monitor', 'webfydev-botsentry-security' ) ),
			'block'   => array( 'red', __( 'Block', 'webfydev-botsentry-security' ) ),
		);
		$entry = isset( $map[ $action ] ) ? $map[ $action ] : $map['monitor'];

		return '<span class="bs-badge bs-badge-' . esc_attr( $entry[0] ) . '">' . esc_html( $entry[1] ) . '</span>';
	}

	private function get_editing_rule() {

		if ( ! isset( $_GET['wbss_ua_edit'] ) || ! is_string( $_GET['wbss_ua_edit'] ) ) {
			return null;
		}
		$rule_id = sanitize_key( wp_unslash( $_GET['wbss_ua_edit'] ) );

		return Wbss_Custom_User_Agent_Rules::get_rule( $rule_id );
	}

	private function get_post_rule_id() {
		return isset( $_POST['wbss_ua_rule_id'] ) && is_string( $_POST['wbss_ua_rule_id'] ) ? sanitize_key( wp_unslash( $_POST['wbss_ua_rule_id'] ) ) : '';
	}

	private function count_enabled( $rules ) {
		$count = 0;
		foreach ( $rules as $rule ) {
			if ( ! empty( $rule['enabled'] ) ) {
				++$count;
			}
		}

		return $count;
	}

	private function require_manage_options() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'You do not have permission to manage custom User-Agent rules.', 'webfydev-botsentry-security' ) );
		}
	}

	private function redirect_to_dashboard( $args ) {
		wp_safe_redirect(
			add_query_arg(
				$args,
				admin_url( 'admin.php?page=' . self::PARENT_SLUG )
			)
		);
		exit;
	}
}
