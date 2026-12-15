/* BotSentry live Custom User-Agent Rules panel (inside the demo
 * dashboard's Crawler Management > Custom User-Agent tab).
 * All ids/data attributes are wbss-prefixed; markup uses the demo's
 * bs- design classes. Server-side forms do the real work; this script
 * only mounts the fragment, confirms deletes, and shows save state. */
/* global document, window */
(function () {
	'use strict';

	function mount() {
		var holder = document.getElementById('bs-custom-ua-live');
		var template = document.getElementById('wbss-custom-user-agent-template');
		if (!holder || !template || holder.querySelector('#wbss-custom-ua-form')) {
			return;
		}
		holder.replaceChildren(template.content.cloneNode(true));
	}

	window.wbssMountCustomUserAgentRules = mount;

	document.addEventListener('submit', function (event) {
		var form = event.target;

		if (form.classList && form.classList.contains('wbss-delete-form')) {
			var button = form.querySelector('[data-wbss-delete-rule]');
			var name = button ? button.getAttribute('data-wbss-delete-rule') : 'this rule';
			if (!window.confirm('Delete custom User-Agent rule “' + name + '”? This cannot be undone.')) {
				event.preventDefault();
			}
			return;
		}

		if (form.id === 'wbss-custom-ua-form') {
			var status = document.getElementById('wbss-ua-save-status');
			var button = document.getElementById('wbss-ua-submit');
			if (status) {
				status.textContent = 'Saving…';
			}
			if (button) {
				button.disabled = true;
			}
		}
	});

	mount();
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', mount);
	}
})();
