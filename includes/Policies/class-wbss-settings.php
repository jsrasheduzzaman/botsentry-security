<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Wbss_Settings {

	const OPTION_GENERAL = 'wbss_settings_general';
	const OPTION_PRIVACY = 'wbss_settings_privacy';

	public static function get_general_defaults() {
		return array(
			'enabled'      => true,
			'default_mode' => 'recommended',
			'show_notices' => true,
		);
	}

	public static function get_privacy_defaults() {
		return array(
			'logging_enabled'          => true,
			'event_retention_hours'    => 24,
			'aggregate_retention_days' => 30,
			'ip_storage'               => 'masked',
		);
	}

	public static function get_default_modes() {
		return array(
			'recommended' => __( 'Recommended — decide per signal', 'webfydev-botsentry-security' ),
			'monitor'     => __( 'Monitor only — never block, always record', 'webfydev-botsentry-security' ),
			'strict'      => __( 'Strict — block uncertain activity', 'webfydev-botsentry-security' ),
		);
	}

	public static function get_event_retention_options() {
		return array(
			1   => __( '1 hour — minimal footprint', 'webfydev-botsentry-security' ),
			24  => __( '24 hours — Free edition target', 'webfydev-botsentry-security' ),
			168 => __( '7 days — troubleshooting', 'webfydev-botsentry-security' ),
			720 => __( '30 days — incident review', 'webfydev-botsentry-security' ),
		);
	}

	public static function get_aggregate_retention_options() {
		return array(
			7  => __( '7 days', 'webfydev-botsentry-security' ),
			30 => __( '30 days', 'webfydev-botsentry-security' ),
			90 => __( '90 days', 'webfydev-botsentry-security' ),
		);
	}

	public static function get_ip_storage_options() {
		return array(
			'masked' => __( 'Masked IP — privacy-conscious default', 'webfydev-botsentry-security' ),
			'full'   => __( 'Full IP — admin-only visibility, weaker privacy', 'webfydev-botsentry-security' ),
			'hash'   => __( 'Privacy-preserving hash — no recoverable IP', 'webfydev-botsentry-security' ),
		);
	}

	public static function get_general_settings() {
		$stored = get_option( self::OPTION_GENERAL, array() );
		if ( ! is_array( $stored ) ) {
			$stored = array();
		}

		$defaults = self::get_general_defaults();
		$modes    = array_keys( self::get_default_modes() );

		$default_mode = isset( $stored['default_mode'] ) && is_string( $stored['default_mode'] ) ? $stored['default_mode'] : $defaults['default_mode'];
		if ( ! in_array( $default_mode, $modes, true ) ) {
			$default_mode = $defaults['default_mode'];
		}

		return array(
			'enabled'      => array_key_exists( 'enabled', $stored ) ? ! empty( $stored['enabled'] ) : $defaults['enabled'],
			'default_mode' => $default_mode,
			'show_notices' => array_key_exists( 'show_notices', $stored ) ? ! empty( $stored['show_notices'] ) : $defaults['show_notices'],
		);
	}

	public static function sanitize_general_settings( $input ) {
		$input = is_array( $input ) ? $input : array();
		$modes = array_keys( self::get_default_modes() );

		$default_mode = isset( $input['default_mode'] ) && is_string( $input['default_mode'] ) ? $input['default_mode'] : 'recommended';
		if ( ! in_array( $default_mode, $modes, true ) ) {
			$default_mode = 'recommended';
		}

		return array(
			'enabled'      => ! empty( $input['enabled'] ),
			'default_mode' => $default_mode,
			'show_notices' => ! empty( $input['show_notices'] ),
		);
	}

	public static function save_general_settings( $settings ) {
		update_option( self::OPTION_GENERAL, self::sanitize_general_settings( $settings ) );
		return self::get_general_settings();
	}

	public static function get_privacy_settings() {
		$stored = get_option( self::OPTION_PRIVACY, array() );
		if ( ! is_array( $stored ) ) {
			$stored = array();
		}

		$defaults          = self::get_privacy_defaults();
		$event_options     = array_map( 'strval', array_keys( self::get_event_retention_options() ) );
		$aggregate_options = array_map( 'strval', array_keys( self::get_aggregate_retention_options() ) );
		$ip_options        = array_keys( self::get_ip_storage_options() );

		$event_retention = isset( $stored['event_retention_hours'] ) ? (string) absint( $stored['event_retention_hours'] ) : (string) $defaults['event_retention_hours'];
		if ( ! in_array( $event_retention, $event_options, true ) ) {
			$event_retention = (string) $defaults['event_retention_hours'];
		}

		$aggregate_retention = isset( $stored['aggregate_retention_days'] ) ? (string) absint( $stored['aggregate_retention_days'] ) : (string) $defaults['aggregate_retention_days'];
		if ( ! in_array( $aggregate_retention, $aggregate_options, true ) ) {
			$aggregate_retention = (string) $defaults['aggregate_retention_days'];
		}

		$ip_storage = isset( $stored['ip_storage'] ) && is_string( $stored['ip_storage'] ) ? $stored['ip_storage'] : $defaults['ip_storage'];
		if ( ! in_array( $ip_storage, $ip_options, true ) ) {
			$ip_storage = $defaults['ip_storage'];
		}

		return array(
			'logging_enabled'          => array_key_exists( 'logging_enabled', $stored ) ? ! empty( $stored['logging_enabled'] ) : $defaults['logging_enabled'],
			'event_retention_hours'    => (int) $event_retention,
			'aggregate_retention_days' => (int) $aggregate_retention,
			'ip_storage'               => $ip_storage,
		);
	}

	public static function sanitize_privacy_settings( $input ) {
		$input             = is_array( $input ) ? $input : array();
		$event_options     = array_map( 'strval', array_keys( self::get_event_retention_options() ) );
		$aggregate_options = array_map( 'strval', array_keys( self::get_aggregate_retention_options() ) );
		$ip_options        = array_keys( self::get_ip_storage_options() );

		$event_retention = isset( $input['event_retention_hours'] ) ? (string) absint( $input['event_retention_hours'] ) : '24';
		if ( ! in_array( $event_retention, $event_options, true ) ) {
			$event_retention = '24';
		}

		$aggregate_retention = isset( $input['aggregate_retention_days'] ) ? (string) absint( $input['aggregate_retention_days'] ) : '30';
		if ( ! in_array( $aggregate_retention, $aggregate_options, true ) ) {
			$aggregate_retention = '30';
		}

		$ip_storage = isset( $input['ip_storage'] ) && is_string( $input['ip_storage'] ) ? $input['ip_storage'] : 'masked';
		if ( ! in_array( $ip_storage, $ip_options, true ) ) {
			$ip_storage = 'masked';
		}

		return array(
			'logging_enabled'          => ! empty( $input['logging_enabled'] ),
			'event_retention_hours'    => (int) $event_retention,
			'aggregate_retention_days' => (int) $aggregate_retention,
			'ip_storage'               => $ip_storage,
		);
	}

	public static function save_privacy_settings( $settings ) {
		update_option( self::OPTION_PRIVACY, self::sanitize_privacy_settings( $settings ) );
		return self::get_privacy_settings();
	}

	public static function reset_general() {
		delete_option( self::OPTION_GENERAL );
		return self::get_general_settings();
	}

	public static function reset_privacy() {
		delete_option( self::OPTION_PRIVACY );
		return self::get_privacy_settings();
	}

	public static function reset_all() {
		self::reset_general();
		self::reset_privacy();

		return array(
			'general' => self::get_general_settings(),
			'privacy' => self::get_privacy_settings(),
		);
	}
}