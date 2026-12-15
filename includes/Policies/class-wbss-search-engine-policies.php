<?php
/**
 * Search engine policy storage for BotSentry Security.
 *
 * Policies are stored in the `wbss_search_engine_policies` option as a map
 * of provider ID => 'allow' | 'monitor' | 'block'. Missing providers fall
 * back to their catalogue default (Allow for protected core search engines,
 * Monitor or Allow elsewhere; nothing is blocked by default).
 *
 * Defense in depth: protected core search crawlers (Googlebot, Bingbot,
 * Yahoo Slurp) are always stored and read back as 'allow', so even a
 * hand-edited option or a future bug can never block core search indexing.
 *
 * @package Webfydev\BotSentrySecurity
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Read, validate and count search engine crawler policies.
 */
class Wbss_Search_Engine_Policies {

	/**
	 * Option holding the provider => action map.
	 */
	const OPTION = 'wbss_search_engine_policies';

	/**
	 * Option holding the provider => '1'|'0' active/paused map.
	 */
	const ENABLED_PROVIDERS_OPTION = 'wbss_search_engine_providers_enabled';

	/**
	 * Option holding the master enable/disable flag ('1' or '0').
	 */
	const ENABLED_OPTION = 'wbss_search_engine_rules_enabled';

	/**
	 * Valid actions.
	 *
	 * @return string[]
	 */
	public static function get_actions() {
		return array( 'allow', 'monitor', 'block' );
	}

	/**
	 * Whether the Search Engine Rules enforcement is enabled.
	 *
	 * Defaults to enabled when the option was never stored (fixes the
	 * 0.1.9-class bug where an unstored default-on master flag appeared
	 * "off" or failed to save). With default policies nothing is blocked
	 * until the site owner explicitly chooses Block.
	 *
	 * @return bool
	 */
	public static function is_enabled() {
		return '1' === (string) get_option( self::ENABLED_OPTION, '1' );
	}

	/**
	 * Effective policies for every catalogue provider: stored value when
	 * present and valid, otherwise the catalogue default. Protected core
	 * search crawlers are always 'allow'.
	 *
	 * @return array<string,string> Provider ID => action.
	 */
	public static function get_policies() {
		$stored   = get_option( self::OPTION, array() );
		$defaults = Wbss_Search_Engine_Catalog::get_default_policies();
		if ( ! is_array( $stored ) ) {
			return $defaults;
		}

		$policies = $defaults;
		foreach ( $defaults as $provider_id => $default_action ) {
			if ( isset( $stored[ $provider_id ] ) && in_array( $stored[ $provider_id ], self::get_actions(), true ) ) {
				$policies[ $provider_id ] = $stored[ $provider_id ];
			}
		}

		// Never allow core search indexing to be blocked, whatever is stored.
		foreach ( Wbss_Search_Engine_Catalog::get_catalogue() as $entry ) {
			if ( ! empty( $entry['protected_core'] ) ) {
				$policies[ $entry['id'] ] = 'allow';
			}
		}

		return $policies;
	}

	/**
	 * Effective action for one provider.
	 *
	 * @param string $provider_id Provider ID.
	 * @return string 'allow', 'monitor' or 'block'; unknown IDs monitor.
	 */
	public static function get_action( $provider_id ) {
		$policies = self::get_policies();
		return isset( $policies[ $provider_id ] ) ? $policies[ $provider_id ] : 'monitor';
	}

	/**
	 * Count effective policies by action.
	 *
	 * @return array<string,int> Keys: allow, monitor, block, total.
	 */
	public static function get_counts() {
		$counts = array(
			'allow'   => 0,
			'monitor' => 0,
			'block'   => 0,
			'total'   => 0,
		);
		foreach ( self::get_policies() as $action ) {
			if ( isset( $counts[ $action ] ) ) {
				++$counts[ $action ];
			}
			++$counts['total'];
		}

		return $counts;
	}

	/**
	 * Sanitize callback for the Settings API.
	 *
	 * Accepts only known catalogue IDs and valid actions; anything else
	 * is dropped so stored data always validates against the catalogue.
	 * Protected core search crawlers are forced to 'allow'.
	 *
	 * @param mixed $input Raw option value from the request.
	 * @return array<string,string> Clean provider => action map.
	 */
	public static function sanitize_policies( $input ) {
		if ( ! is_array( $input ) ) {
			return array();
		}

		$clean = array();
		foreach ( $input as $provider_id => $action ) {
			$provider_id = sanitize_key( $provider_id );
			$action      = sanitize_key( $action );
			if ( ! Wbss_Search_Engine_Catalog::has_provider( $provider_id ) ) {
				continue;
			}
			if ( ! in_array( $action, self::get_actions(), true ) ) {
				continue;
			}
			$clean[ $provider_id ] = $action;
		}

		// Force protected core crawlers to allow, even on a crafted request.
		foreach ( Wbss_Search_Engine_Catalog::get_catalogue() as $entry ) {
			if ( ! empty( $entry['protected_core'] ) ) {
				$clean[ $entry['id'] ] = 'allow';
			}
		}

		return $clean;
	}
	/**
	 * Effective active/paused state for every catalogue provider.
	 * Providers default to active.
	 *
	 * @return array<string,bool> Provider ID => active.
	 */
	public static function get_enabled_providers() {
		$stored = get_option( self::ENABLED_PROVIDERS_OPTION, array() );
		$map    = array();
		foreach ( Wbss_Search_Engine_Catalog::get_provider_ids() as $provider_id ) {
			$map[ $provider_id ] = ! is_array( $stored ) || ! isset( $stored[ $provider_id ] ) || '1' === (string) $stored[ $provider_id ];
		}

		// Defense in depth: protected core crawlers are always active.
		foreach ( Wbss_Search_Engine_Catalog::get_catalogue() as $entry ) {
			if ( ! empty( $entry['protected_core'] ) ) {
				$map[ $entry['id'] ] = true;
			}
		}

		return $map;
	}

	/**
	 * Whether one provider rule is active (not paused).
	 *
	 * @param string $provider_id Provider ID.
	 * @return bool
	 */
	public static function is_provider_enabled( $provider_id ) {
		$map = self::get_enabled_providers();
		return isset( $map[ $provider_id ] ) ? (bool) $map[ $provider_id ] : true;
	}

	/**
	 * Sanitize callback for the per-provider active/paused map.
	 * Accepts only known catalogue IDs with '1' or '0' values.
	 *
	 * @param mixed $input Raw option value from the request.
	 * @return array<string,string> Clean provider => '1'|'0' map.
	 */
	public static function sanitize_enabled_providers( $input ) {
		if ( ! is_array( $input ) ) {
			return array();
		}

		$clean = array();
		foreach ( $input as $provider_id => $value ) {
			$provider_id = sanitize_key( $provider_id );
			if ( ! Wbss_Search_Engine_Catalog::has_provider( $provider_id ) ) {
				continue;
			}
			$clean[ $provider_id ] = ( isset( $value ) && (int) $value ) ? '1' : '0';
		}

		// Force protected core crawlers active, even on a crafted request:
		// their switch is disabled in the UI, so only the always-0 hidden
		// input would otherwise be submitted for them.
		foreach ( Wbss_Search_Engine_Catalog::get_catalogue() as $entry ) {
			if ( ! empty( $entry['protected_core'] ) ) {
				$clean[ $entry['id'] ] = '1';
			}
		}

		return $clean;
	}

	/**
	 * Sanitize callback for the enabled flag.
	 *
	 * @param mixed $input Raw option value from the request.
	 * @return string '1' or '0'.
	 */
	public static function sanitize_enabled( $input ) {
		return ( isset( $input ) && (int) $input ) ? '1' : '0';
	}

	/**
	 * Persist a full effective policy map.
	 *
	 * Handles the "no stored option" case explicitly: update_option()
	 * returns false when the value is unchanged, which is not an error,
	 * so the save handler treats unchanged writes as success (fixes the
	 * 0.1.8-class false "option update failed" bug).
	 *
	 * @param array<string,string> $policies Provider ID => action map.
	 * @return bool True when the option is now in the desired state.
	 */
	public static function save_policies( array $policies ) {
		$clean = self::sanitize_policies( $policies );
		if ( update_option( self::OPTION, $clean ) ) {
			return true;
		}
		// update_option() returns false when the value did not change;
		// verify the stored value matches and treat that as success.
		return $clean === self::sanitize_policies( get_option( self::OPTION, array() ) );
	}

	/**
	 * Restore the recommended defaults (core search engines allow,
	 * regional/SEO entries monitor, social previews and uptime allow).
	 *
	 * @return bool
	 */
	public static function reset_defaults() {
		return (bool) update_option( self::OPTION, Wbss_Search_Engine_Catalog::get_default_policies() );
	}
}