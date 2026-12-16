<?php
if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Wbss_Ip_Rules {

	const MAX_RULES = 500;
	const MAX_NOTE_LENGTH = 200;

	public static function get_list_options() {
		return array(
			'allow' => 'wbss_ip_allow_list',
			'block' => 'wbss_ip_block_list',
		);
	}

	public static function validate_ip( $value ) {
		if ( ! is_string( $value ) ) {
			return '';
		}

		$ip = trim( sanitize_text_field( $value ) );
		$ip = strtok( $ip, '%' );
		$ip = strtolower( $ip );

		if ( '' === $ip || ! filter_var( $ip, FILTER_VALIDATE_IP ) ) {
			return '';
		}

		if ( filter_var( $ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV6 ) ) {
			$binary = @inet_pton( $ip );
			if ( false !== $binary ) {
				$ip = inet_ntop( $binary );
			}
		}

		return $ip;
	}

	public static function get_rules( $type ) {
		$options = self::get_list_options();
		if ( ! isset( $options[ $type ] ) ) {
			return array();
		}

		$stored = get_option( $options[ $type ], array() );
		if ( ! is_array( $stored ) ) {
			return array();
		}

		$rules = array();
		foreach ( $stored as $rule ) {
			if ( is_array( $rule ) && isset( $rule['id'] ) && isset( $rule['ip'] ) ) {
				$rules[] = $rule;
			}
		}

		return $rules;
	}

	public static function count_rules( $type ) {
		return count( self::get_rules( $type ) );
	}

	public static function add_rule( $type, $ip, $note ) {
		$options = self::get_list_options();
		if ( ! isset( $options[ $type ] ) ) {
			return array(
				'success' => false,
				'error'   => 'invalid_list_type',
			);
		}

		$ip = self::validate_ip( $ip );
		if ( '' === $ip ) {
			return array(
				'success' => false,
				'error'   => 'invalid_ip',
			);
		}

		$note = is_string( $note ) ? sanitize_textarea_field( $note ) : '';
		if ( mb_strlen( $note ) > self::MAX_NOTE_LENGTH ) {
			$note = mb_substr( $note, 0, self::MAX_NOTE_LENGTH );
		}

		$rules = self::get_rules( $type );
		foreach ( $rules as $rule ) {
			if ( $rule['ip'] === $ip ) {
				return array(
					'success' => false,
					'error'   => 'duplicate_ip',
				);
			}
		}

		if ( count( $rules ) >= self::MAX_RULES ) {
			return array(
				'success' => false,
				'error'   => 'rule_limit_reached',
			);
		}

		$rule = array(
			'id'      => 'wbss_ip_' . strtolower( wp_generate_password( 12, false, false ) ),
			'ip'      => $ip,
			'note'    => $note,
			'created' => time(),
		);

		$rules[] = $rule;
		update_option( $options[ $type ], $rules );

		if ( ! in_array( $rule['id'], array_column( self::get_rules( $type ), 'id' ), true ) ) {
			return array(
				'success' => false,
				'error'   => 'save_failed',
			);
		}

		return array(
			'success' => true,
			'rule'    => $rule,
		);
	}

	public static function delete_rule( $type, $rule_id ) {
		$options = self::get_list_options();
		if ( ! isset( $options[ $type ] ) ) {
			return false;
		}

		$rules = self::get_rules( $type );
		foreach ( $rules as $index => $rule ) {
			if ( $rule['id'] === $rule_id ) {
				unset( $rules[ $index ] );
				update_option( $options[ $type ], array_values( $rules ) );
				return true;
			}
		}

		return false;
	}

	public static function is_listed( $type, $ip ) {
		$ip = self::validate_ip( $ip );
		if ( '' === $ip ) {
			return false;
		}

		foreach ( self::get_rules( $type ) as $rule ) {
			if ( $rule['ip'] === $ip ) {
				return true;
			}
		}

		return false;
	}
}