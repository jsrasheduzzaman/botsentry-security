(function () {
	'use strict';

	function getConfig() {
		return window.wbssRobotsTxt || { ajaxUrl: '', messages: {} };
	}

	function mount() {
		var holder = document.getElementById('bs-robots-txt-live');
		var template = document.getElementById('wbss-robots-txt-template');
		if (!holder || !template || holder.querySelector('#wbss-robots-txt-form')) {
			return;
		}
		holder.replaceChildren(template.content.cloneNode(true));
	}

	window.wbssMountRobotsTxt = mount;

	function getFormSettings(form) {
		return {
			enabled: form.querySelector('#wbss-robots-enabled') && form.querySelector('#wbss-robots-enabled').checked ? '1' : '0',
			include_ai: form.querySelector('#wbss-robots-include-ai') && form.querySelector('#wbss-robots-include-ai').checked ? '1' : '0',
			include_search: form.querySelector('#wbss-robots-include-search') && form.querySelector('#wbss-robots-include-search').checked ? '1' : '0',
			include_custom_ua: form.querySelector('#wbss-robots-include-custom-ua') && form.querySelector('#wbss-robots-include-custom-ua').checked ? '1' : '0',
			include_allow_directives: form.querySelector('#wbss-robots-include-allow') && form.querySelector('#wbss-robots-include-allow').checked ? '1' : '0'
		};
	}

	function syncTemplateFromForm(form) {
		var template = document.getElementById('wbss-robots-txt-template');
		if (!template || !template.content) {
			return;
		}
		[
			'wbss-robots-enabled',
			'wbss-robots-include-ai',
			'wbss-robots-include-search',
			'wbss-robots-include-custom-ua',
			'wbss-robots-include-allow'
		].forEach(function (id) {
			var src = form.querySelector('#' + id);
			var dst = template.content.querySelector('#' + id);
			if (src && dst) {
				dst.checked = src.checked;
			}
		});
	}

	function updatePreviewDom(data) {
		var pre = document.getElementById('wbss-robots-preview-code');
		var countEl = document.getElementById('wbss-robots-directive-count');
		var badge = document.getElementById('wbss-robots-status-badge');
		if (pre && typeof data.output === 'string') {
			pre.textContent = data.output;
		}
		if (countEl && typeof data.directive_label === 'string') {
			countEl.textContent = data.directive_label;
		}
		if (badge && typeof data.status_label === 'string') {
			badge.textContent = data.status_label;
			badge.className = 'bs-badge ' + (data.enabled ? 'bs-badge-green' : 'bs-badge-neutral');
		}
		var template = document.getElementById('wbss-robots-txt-template');
		if (template && template.content) {
			var tPre = template.content.querySelector('#wbss-robots-preview-code');
			var tCount = template.content.querySelector('#wbss-robots-directive-count');
			var tBadge = template.content.querySelector('#wbss-robots-status-badge');
			if (tPre && typeof data.output === 'string') {
				tPre.textContent = data.output;
			}
			if (tCount && typeof data.directive_label === 'string') {
				tCount.textContent = data.directive_label;
			}
			if (tBadge && typeof data.status_label === 'string') {
				tBadge.textContent = data.status_label;
				tBadge.className = 'bs-badge ' + (data.enabled ? 'bs-badge-green' : 'bs-badge-neutral');
			}
		}
	}
	function sendRequest(form, action, onSuccess) {
		var cfg = getConfig();
		var status = document.getElementById('wbss-robots-save-status');
		var saveBtn = document.getElementById('wbss-robots-save');
		var previewBtn = document.getElementById('wbss-robots-preview-btn');
		var nonceInput = form.querySelector('input[name="_wpnonce"]');
		var body = new window.URLSearchParams();
		var settings = getFormSettings(form);

		body.append('action', action);
		body.append('option_page', 'wbss_robots_txt');
		body.append('_wpnonce', nonceInput ? nonceInput.value : '');
		Object.keys(settings).forEach(function (key) {
			body.append('wbss_robots_txt_settings[' + key + ']', settings[key]);
		});

		if (status) {
			status.textContent = action === 'wbss_preview_robots_txt' ? (cfg.messages.previewing || 'Updating preview…') : (cfg.messages.saving || 'Saving…');
		}
		if (saveBtn) {
			saveBtn.disabled = true;
		}
		if (previewBtn) {
			previewBtn.disabled = true;
		}

		window.fetch(cfg.ajaxUrl, {
			method: 'POST',
			credentials: 'same-origin',
			headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8' },
			body: body.toString()
		})
			.then(function (response) { return response.json(); })
			.then(function (json) {
				if (json && json.success && json.data) {
					updatePreviewDom(json.data);
					if (typeof onSuccess === 'function') {
						onSuccess(json.data);
					}
					if (status) {
						status.textContent = json.data.message || cfg.messages.saved || 'Saved.';
					}
				} else if (status) {
					status.textContent = (json && json.data && json.data.message) ? json.data.message : (cfg.messages.error || 'Could not save settings.');
				}
			})
			.catch(function () {
				if (status) {
					status.textContent = cfg.messages.error || 'Could not save settings.';
				}
			})
			.finally(function () {
				if (saveBtn) {
					saveBtn.disabled = false;
				}
				if (previewBtn) {
					previewBtn.disabled = false;
				}
			});
	}

	document.addEventListener('submit', function (event) {
		var form = event.target;
		if (!form || form.id !== 'wbss-robots-txt-form') {
			return;
		}
		event.preventDefault();
		sendRequest(form, 'wbss_save_robots_txt', function () {
			syncTemplateFromForm(form);
		});
	});

	document.addEventListener('click', function (event) {
		var previewBtn = event.target.closest ? event.target.closest('#wbss-robots-preview-btn') : null;
		if (previewBtn) {
			var form = document.getElementById('wbss-robots-txt-form');
			if (form) {
				sendRequest(form, 'wbss_preview_robots_txt');
			}
			return;
		}
		var resetBtn = event.target.closest ? event.target.closest('#wbss-robots-reset-btn') : null;
		if (resetBtn) {
			var resetForm = document.getElementById('wbss-robots-txt-form');
			if (!resetForm) {
				return;
			}
			var cfg = getConfig();
			if (!window.confirm(cfg.messages.resetConfirm || 'Reset robots.txt settings to safe defaults and save?')) {
				return;
			}
			resetForm.querySelector('#wbss-robots-enabled').checked = false;
			resetForm.querySelector('#wbss-robots-include-ai').checked = true;
			resetForm.querySelector('#wbss-robots-include-search').checked = true;
			resetForm.querySelector('#wbss-robots-include-custom-ua').checked = true;
			resetForm.querySelector('#wbss-robots-include-allow').checked = false;
			sendRequest(resetForm, 'wbss_save_robots_txt', function () {
				syncTemplateFromForm(resetForm);
			});
		}
	});

	mount();
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', mount);
	}
})();