<?php
/**
 * Search engine request enforcement for BotSentry Security.
 *
 * Runs on `init` so policies can be enforced before page rendering.
 * Only an explicit Block policy, with the Search Engine Rules master
 * switch enabled, stops a request. Allow and Monitor pass through.
 *
 * A matched User-Agent is a claim, not proof of identity (spec §6.5);
 * this is why the safe default is Monitor and why blocking is opt-in.
 *
 * Protected core search crawlers (Googlebot, Bingbot, Yahoo Slurp) are
 * never blocked, even if some other code path stored 'block' for them.
 *
 * @package Webfydev\BotSentrySecurity
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Match request User-Agents against the catalogue and enforce Block.
 */
class Wbss_Search_Engine_Enforcement {

	/**
	 * Hook the request check.
	 *
	 * @return void
	 */
	public static function init() {
		add_action( 'init', array( __CLASS__, 'maybe_block_request' ), 0 );
	}

	/**
	 * Identify the catalogue provider matching a User-Agent, if any.
	 *
	 * When several signatures match, the longest signature wins so the
	 * most specific identity is used. Matching is substring,
	 * case-insensitive, using the exact documented tokens in the
	 * catalogue.
	 *
	 * @param string $user_agent Raw User-Agent string.
	 * @return array<string,mixed>|null Catalogue entry or null.
	 */
	public static function match_user_agent( $user_agent ) {
		if ( ! is_string( $user_agent ) || '' === trim( $user_agent ) ) {
			return null;
		}

		$best        = null;
		$best_length = 0;
		foreach ( Wbss_Search_Engine_Catalog::get_catalogue() as $entry ) {
			foreach ( $entry['signatures'] as $signature ) {
				if ( false !== stripos( $user_agent, $signature ) && strlen( $signature ) > $best_length ) {
					$best        = $entry;
					$best_length = strlen( $signature );
				}
			}
		}

		return $best;
	}

	/**
	 * Block the current request when its User-Agent matches a provider
	 * whose policy is Block.
	 *
	 * Exemptions (spec §11.6): wp-admin, AJAX, REST, WP-Cron, the login
	 * screen, WP-CLI, and logged-in administrators.
	 *
	 * @return void
	 */
	public static function maybe_block_request() {
		if ( ! Wbss_Search_Engine_Policies::is_enabled() ) {
			return;
		}
		if ( self::is_exempt_request() ) {
			return;
		}

		$user_agent = self::get_request_user_agent();
		if ( '' === $user_agent ) {
			return;
		}

		$provider = self::match_user_agent( $user_agent );
		if ( null === $provider ) {
			return;
		}

		// Protected core search crawlers are never blocked (spec §6.4).
		if ( ! empty( $provider['protected_core'] ) ) {
			return;
		}

		// A paused rule never acts, whatever its stored action is.
		if ( ! Wbss_Search_Engine_Policies::is_provider_enabled( $provider['id'] ) ) {
			return;
		}

		$action = Wbss_Search_Engine_Policies::get_action( $provider['id'] );
		if ( 'block' !== $action ) {
			return;
		}

		self::block_request( $provider );
	}

	/**
	 * Whether this request must never be blocked by search engine rules.
	 *
	 * @return bool
	 */
	private static function is_exempt_request() {
		if ( 'cli' === PHP_SAPI ) {
			return true;
		}
		if ( is_admin() ) {
			return true;
		}
		if ( defined( 'DOING_CRON' ) && DOING_CRON ) {
			return true;
		}
		if ( defined( 'DOING_AJAX' ) && DOING_AJAX ) {
			return true;
		}
		if ( defined( 'REST_REQUEST' ) && REST_REQUEST ) {
			return true;
		}
		if ( isset( $GLOBALS['pagenow'] ) && 'wp-login.php' === $GLOBALS['pagenow'] ) {
			return true;
		}
		// Never block a logged-in administrator (spec §11.6).
		if ( is_user_logged_in() && current_user_can( 'manage_options' ) ) {
			return true;
		}

		return false;
	}

	/**
	 * Read and sanitize the request User-Agent.
	 *
	 * The header is truncated to a sane length before matching so an
	 * oversized header cannot cause expensive string work (spec §12).
	 *
	 * @return string
	 */
	private static function get_request_user_agent() {
		if ( ! isset( $_SERVER['HTTP_USER_AGENT'] ) || ! is_string( $_SERVER['HTTP_USER_AGENT'] ) ) { // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- Sanitized below.
			return '';
		}

		$user_agent = sanitize_text_field( wp_unslash( $_SERVER['HTTP_USER_AGENT'] ) ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- Checked is_string above, sanitized here.
		if ( strlen( $user_agent ) > 512 ) {
			$user_agent = substr( $user_agent, 0, 512 );
		}

		return $user_agent;
	}

	/**
	 * Stop the request with a 403 response.
	 *
	 * @param array<string,mixed> $provider Matched catalogue entry.
	 * @return void Never returns.
	 */
	private static function block_request( $provider ) {
		/**
		 * Fires when a search engine crawler request is blocked by policy.
		 *
		 * Lets future logging modules record the event without this
		 * class knowing about storage.
		 *
		 * @param string $provider_id Catalogue provider ID.
		 * @param string $reason_code Machine-readable reason code.
		 */
		do_action( 'wbss_search_engine_request_blocked', $provider['id'], 'search_engine_policy_block' );

		status_header( 403 );
		header( 'X-Robots-Tag: noindex, nofollow' );
		header( 'X-Wbss-Search-Engine: blocked' );
		header( 'Content-Type: text/plain; charset=UTF-8' );

		// No theme, no scripts: a blocked crawler gets a minimal body.
		echo "403 Forbidden\n\nThis request was blocked by a BotSentry Search Engine policy.\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Static literal, no variables.
		exit;
	}
}