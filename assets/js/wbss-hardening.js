(function () {
	'use strict';

	function getConfig() {
		return window.wbssHardening || { ajaxUrl: '', strings: {} };
	}

	function getString(key, fallback) {
		var cfg = getConfig();
		return (cfg.strings && cfg.strings[key]) || fallback;
	}

	var MODULES = {
		'wbss-hardening-xmlrpc-form': {
			module: 'xmlrpc',
			badge: 'wbss-hardening-xmlrpc-badge',
			savedKey: 'savedXmlrpc'
		},
		'wbss-hardening-headers-form': {
			module: 'headers',
			badge: 'wbss-hardening-headers-badge',
			savedKey: 'savedHeaders',
			detected: 'wbss-hardening-headers-detected'
		},
		'wbss-hardening-file-editor-form': {
			module: 'file_editor',
			badge: 'wbss-hardening-file-editor-badge',
			savedKey: 'savedFileEditor'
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
		mountForm('wbss-hardening-xmlrpc-form', 'bs-hardening-xmlrpc-live', 'wbss-hardening-xmlrpc-template');
		mountForm('wbss-hardening-headers-form', 'bs-hardening-headers-live', 'wbss-hardening-headers-template');
		mountForm('wbss-hardening-file-editor-form', 'bs-hardening-file-editor-live', 'wbss-hardening-file-editor-template');
	}

	window.wbssMountHardening = mount;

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
		var fields = form.querySelectorAll('input[name], select[name]');
		Array.prototype.forEach.call(fields, function (field) {
			if (field.name && field.name !== '_wpnonce') {
				params[field.name] = field.value;
			}
		});
		return params;
	}

	function handleFormSubmit(event) {
		var form = event.target;
		var config = form && form.id ? MODULES[form.id] : null;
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
		params.module = config.module;

		post('wbss_save_hardening', params).then(function (json) {
			if (json && json.success && json.data) {
				var badge = document.getElementById(config.badge);
				if (badge && typeof json.data.badge_html === 'string') {
					badge.innerHTML = json.data.badge_html;
				}
				if (config.detected && typeof json.data.detected_html === 'string') {
					var detected = document.getElementById(config.detected);
					if (detected) {
						detected.innerHTML = json.data.detected_html;
					}
				}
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

	document.addEventListener('submit', handleFormSubmit);

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', mount);
	} else {
		mount();
	}
})();