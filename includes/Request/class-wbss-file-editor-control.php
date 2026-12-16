<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Wbss_File_Editor_Control {

	private static $defined_by_plugin = false;

	public static function init() {
		$settings = Wbss_Hardening_Settings::get_file_editor_settings();

		if ( ! empty( $settings['enabled'] ) && ! defined( 'DISALLOW_FILE_EDIT' ) ) {
			define( 'DISALLOW_FILE_EDIT', true );
			self::$defined_by_plugin = true;
		}
	}

	public static function is_disallowed_by_constant() {
		return defined( 'DISALLOW_FILE_EDIT' ) && DISALLOW_FILE_EDIT && ! self::$defined_by_plugin;
	}

	public static function is_disallowed_by_plugin() {
		return defined( 'DISALLOW_FILE_EDIT' ) && DISALLOW_FILE_EDIT && self::$defined_by_plugin;
	}
}