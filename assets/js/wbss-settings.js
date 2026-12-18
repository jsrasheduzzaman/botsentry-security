(function () {
	'use strict';

	function getConfig() {
		return window.wbssSettings || { ajaxUrl: '', nonce: '', strings: {} };
	}

	function getString(key, fallback) {
		var cfg = getConfig();
		return (cfg.strings && cfg.strings[key]) || fallback;
	}

	var SECTIONS = {
		'wbss-settings-general-form': {
			section: 'general',
			badge: 'wbss-settings-general-badge',
			savedKey: 'saved'
		},
		'wbss-settings-privacy-form': {
			section: 'privacy',
			badge: 'wbss-settings-privacy-badge',
			savedKey: 'saved'
		},
		'wbss-settings-advanced-form': {
			section: 'advanced',
			badge: 'wbss-settings-advanced-badge',
			savedKey: 'saved'
		}
	};

	function mountForm(formId, holderId, templateId) {
		var holder = document.getElementById(holderId);
		var template = document.getElementById(templateId);
		if (!holder || !template || holder.querySelector('#' + formId)) {
			return;
		}
		holder.replaceChildren(template.content.cloneNode(true));
	}

	function mount() {
		mountForm('wbss-settings-general-form', 'bs-settings-general-live', 'wbss-settings-general-template');
		mountForm('wbss-settings-privacy-form', 'bs-settings-privacy-live', 'wbss-settings-privacy-template');
		mountForm('wbss-settings-advanced-form', 'bs-settings-advanced-live', 'wbss-settings-advanced-template');
	}

	window.wbssMountSettings = mount;

	function setStatus(form, text, isError) {
		var el = form ? form.querySelector('.wbss-save-status') : null;
		if (!el) {
			return;
		}
		el.textContent = text || '';
		el.className = 'wbss-save-status' + (isError ? ' wbss-save-status-error' : (text ? ' wbss-save-status-success' : ''));
	}

	function post(action, params) {
		var cfg = getConfig();
		var body = new window.URLSearchParams();
		body.append('action', action);
		body.append('_wpnonce', cfg.nonce || '');
		Object.keys(params || {}).forEach(function (key) {
			body.append(key, params[key]);
		});

		return window.fetch(cfg.ajaxUrl, {
			method: 'POST',
			credentials: 'same-origin',
			headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
			body: body.toString()
		}).then(function (response) {
			return response.json().catch(function () {
				return null;
			});
		});
	}

	function collectFields(form) {
		var params = {};
		var fields = form.querySelectorAll('input[name], select[name], textarea[name]');
		Array.prototype.forEach.call(fields, function (field) {
			if (field.name && field.name !== '_wpnonce') {
				params[field.name] = field.type === 'checkbox' ? (field.checked ? '1' : '0') : field.value;
			}
		});
		return params;
	}

	function updateBadges(data) {
		if (!data) {
			return;
		}
		if (typeof data.badge_html === 'string') {
			var generalBadge = document.getElementById('wbss-settings-general-badge');
			if (generalBadge) {
				generalBadge.innerHTML = data.badge_html;
			}
		}
		if (typeof data.privacy_badge_html === 'string') {
			var privacyBadge = document.getElementById('wbss-settings-privacy-badge');
			if (privacyBadge) {
				privacyBadge.innerHTML = data.privacy_badge_html;
			}
		}
		if (typeof data.advanced_badge_html === 'string') {
			var advancedBadge = document.getElementById('wbss-settings-advanced-badge');
			if (advancedBadge) {
				advancedBadge.innerHTML = data.advanced_badge_html;
			}
		}
	}

	function syncFormFromResponse(form, scope, data) {
		var settings = data && data.settings ? data.settings[scope] : null;
		if (!settings) {
			return;
		}
		Object.keys(settings).forEach(function (key) {
			var field = form.querySelector('[name="' + key + '"]');
			if (field && settings[key] !== null && typeof settings[key] !== 'undefined') {
				if (field.type === 'checkbox') {
					field.checked = Boolean(settings[key]);
				} else {
					field.value = typeof settings[key] === 'boolean' ? (settings[key] ? '1' : '0') : String(settings[key]);
				}
			}
		});
	}

	function handleFormSubmit(event) {
		var form = event.target;
		var config = form && form.id ? SECTIONS[form.id] : null;
		if (!config) {
			return;
		}
		event.preventDefault();

		var submitBtn = form.querySelector('button[type="submit"]');

		setStatus(form, getString('saving', 'Saving…'));
		if (submitBtn) {
			submitBtn.disabled = true;
		}

		var params = collectFields(form);
		params.section = config.section;

		post('wbss_save_settings', params).then(function (json) {
			if (json && json.success && json.data) {
				updateBadges(json.data);
				setStatus(form, json.data.message || getString(config.savedKey, 'Saved.'));
			} else {
				setStatus(form, (json && json.data && json.data.message) ? json.data.message : getString('requestFailed', 'The request failed.'), true);
			}
		}).catch(function () {
			setStatus(form, getString('requestFailed', 'The request failed.'), true);
		}).finally(function () {
			if (submitBtn) {
				submitBtn.disabled = false;
			}
		});
	}

	function handleResetClick(event) {
		var target = event.target;
		var button = target && target.closest ? target.closest('[data-wbss-reset-settings]') : null;
		if (!button) {
			return;
		}

		var scope = button.getAttribute('data-wbss-reset-settings');
		var form = button.closest('form');
		if (!scope || !form) {
			return;
		}
		if (!window.confirm(getString('confirmReset', 'Restore the safe default settings for this section?'))) {
			return;
		}

		setStatus(form, getString('restoring', 'Restoring defaults…'));

		post('wbss_reset_settings', { scope: scope }).then(function (json) {
			if (json && json.success && json.data) {
				updateBadges(json.data);
				syncFormFromResponse(form, scope, json.data);
				setStatus(form, json.data.message || getString('restored', 'Settings restored to their defaults.'));
			} else {
				setStatus(form, (json && json.data && json.data.message) ? json.data.message : getString('requestFailed', 'The request failed.'), true);
			}
		}).catch(function () {
			setStatus(form, getString('requestFailed', 'The request failed.'), true);
		});
	}

	function handleAdvancedToggleClick(event) {
		var target = event.target;
		var button = target && target.closest ? target.closest('[data-wbss-advanced-toggle]') : null;
		if (!button) {
			return;
		}

		var drawerId = button.getAttribute('aria-controls');
		var drawer = drawerId ? document.getElementById(drawerId) : null;
		if (!drawer) {
			return;
		}

		drawer.hidden = !drawer.hidden;
		button.setAttribute('aria-expanded', drawer.hidden ? 'false' : 'true');
	}

	document.addEventListener('submit', handleFormSubmit);
	document.addEventListener('click', handleResetClick);
	document.addEventListener('click', handleAdvancedToggleClick);

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', mount);
	} else {
		mount();
	}
})();