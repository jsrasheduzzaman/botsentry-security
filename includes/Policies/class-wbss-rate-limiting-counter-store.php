<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Wbss_Rate_Limiting_Counter_Store {

	const SCHEMA_OPTION = 'wbss_rate_counter_schema';
	const PRUNE_INTERVAL = 86400;

	public static function init() {
		add_action( 'admin_init', array( __CLASS__, 'ensure_table' ) );
	}

	public static function table_name() {
		global $wpdb;
		return $wpdb->prefix . 'wbss_rate_counters';
	}

	public static function ensure_table() {
		if ( get_option( self::SCHEMA_OPTION ) === BOTSENTRY_VERSION ) {
			return;
		}

		global $wpdb;
		$table   = self::table_name();
		$charset = $wpdb->get_charset_collate();

		$sql = "CREATE TABLE {$table} (
			ip_key CHAR(64) NOT NULL,
			window_start BIGINT UNSIGNED NOT NULL,
			hit_count INT UNSIGNED NOT NULL DEFAULT 1,
			PRIMARY KEY  (ip_key),
			KEY window_start (window_start)
		) {$charset};";

		require_once ABSPATH . 'wp-admin/includes/upgrade.php';
		dbDelta( $sql );
		update_option( self::SCHEMA_OPTION, BOTSENTRY_VERSION );
	}

	public static function record_hit( $ip, $window_seconds ) {
		global $wpdb;

		$window_seconds = max( 1, absint( $window_seconds ) );
		$table    = self::table_name();
		$ip_key = hash( 'sha256', $ip );
		$now    = time();
		$cutoff = $now - $window_seconds;

		$sql = "INSERT INTO {$table} (ip_key, window_start, hit_count) VALUES (%s, %d, 1)
			ON DUPLICATE KEY UPDATE
			hit_count = IF(window_start <= %d, 1, hit_count + 1),
			window_start = IF(window_start <= %d, %d, window_start)";

		$wpdb->query( $wpdb->prepare( $sql, $ip_key, $now, $cutoff, $cutoff, $now ) );

		if ( mt_rand( 1, 512 ) === 1 ) {
			self::prune();
		}

		$count = (int) $wpdb->get_var( $wpdb->prepare( "SELECT hit_count FROM {$table} WHERE ip_key = %s", $ip_key ) );

		return max( 1, $count );
	}

	public static function prune() {
		global $wpdb;
		$table = self::table_name();
		$wpdb->query( $wpdb->prepare( "DELETE FROM {$table} WHERE window_start < %d", time() - self::PRUNE_INTERVAL ) );
	}
}