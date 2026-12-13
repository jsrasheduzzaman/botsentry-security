/* BotSentry live AI Crawler Rules panel (inside the demo dashboard's
 * Crawler Management > AI Crawler Rules tab). All ids/data attributes
 * are wbss-prefixed; card markup uses the demo's bs- design classes.
 * Event delegation is used throughout because the demo SPA re-renders
 * the tab content on navigation. */
/* global document, window */
(function () {
	'use strict';

	var AJAX_ACTION = 'wbss_save_ai_crawler_rules';
	var ACTION_LABELS = {
		allow: 'Allow',
		monitor: 'Monitor',
		block: 'Block'
	};
	var unsavedChangeVersion = 0;

	function getMessage(key, fallback) {
		var config = window.wbssAiCrawlerRules;
		return config && config.messages && config.messages[key] ? config.messages[key] : fallback;
	}

	function getForm() {
		return document.getElementById('wbss-ai-crawler-form');
	}

	function getCards() {
		return Array.prototype.slice.call(document.querySelectorAll('.bs-provider-card[data-wbss-provider]'));
	}

	function getVisibleCards() {
		return getCards().filter(function (card) {
			return !card.hidden;
		});
	}

	function setBadge(card, action, enabled) {
		var badge = card.querySelector('[data-wbss-status-for]');
		if (!badge) {
			return;
		}
		var css = 'amber';
		if (!enabled) {
			css = 'neutral';
		} else if (action === 'allow') {
			css = 'green';
		} else if (action === 'block') {
			css = 'red';
		}
		badge.textContent = enabled ? (ACTION_LABELS[action] || action) : 'Paused';
		badge.className = 'bs-badge bs-badge-' + css;
	}

	function isCardEnabled(card) {
		var toggle = card.querySelector('.wbss-provider-enabled');
		return !toggle || toggle.checked;
	}

	function getCardAction(card) {
		var select = card.querySelector('.wbss-card-action');
		return select ? select.value : card.getAttribute('data-wbss-action');
	}

	function applyActionToCard(card, action) {
		var select = card.querySelector('.wbss-card-action');
		card.setAttribute('data-wbss-action', action);
		if (select) {
			select.value = action;
			select.setAttribute('data-wbss-original', action);
			var mirror = card.querySelector('[data-wbss-action-mirror]');
			if (mirror) {
				mirror.value = action;
			}
		}
		setBadge(card, action, isCardEnabled(card));
	}

	function updateCounts() {
		var counts = { allow: 0, monitor: 0, block: 0 };
		getCards().forEach(function (card) {
			var action = card.getAttribute('data-wbss-action');
			if (counts[action] !== undefined) {
				counts[action] += 1;
			}
		});
		var el = document.getElementById('wbss-policy-counts');
		if (el) {
			el.textContent = 'Allowed ' + counts.allow + ' · Monitored ' + counts.monitor + ' · Blocked ' + counts.block;
		}
	}

	function updateVisibleCount() {
		var el = document.getElementById('wbss-visible-count');
		if (el) {
			el.textContent = 'Showing ' + getVisibleCards().length + ' of ' + getCards().length + ' catalogue entries';
		}
	}

	function markDirty() {
		unsavedChangeVersion += 1;
		var status = document.getElementById('wbss-save-status');
		if (status) {
			status.className = '';
			status.textContent = getMessage('dirty', 'Unsaved changes — press “Save AI crawler rules”.');
		}
	}

	function saveForm(form) {
		var status = document.getElementById('wbss-save-status');
		var button = document.getElementById('wbss-save-rules');
		var config = window.wbssAiCrawlerRules;
		var submittedVersion = unsavedChangeVersion;

		if (!button || button.disabled) {
			return;
		}

		if (!config || !config.ajaxUrl || typeof window.fetch !== 'function') {
			if (status) {
				status.className = 'wbss-save-status-error';
				status.textContent = getMessage('error', 'Could not save AI crawler rules. Please try again.');
			}
			return;
		}

		var formData = new window.FormData(form);
		formData.set('action', AJAX_ACTION);
		button.disabled = true;
		if (status) {
			status.className = 'wbss-save-status-saving';
			status.textContent = getMessage('saving', 'Saving…');
		}

		window.fetch(config.ajaxUrl, {
			method: 'POST',
			credentials: 'same-origin',
			body: formData
		}).then(function (response) {
			return response.json().then(function (payload) {
				if (!response.ok || !payload.success) {
					var message = payload && payload.data && payload.data.message;
					throw new Error(message || getMessage('error', 'Could not save AI crawler rules. Please try again.'));
				}
				if (status) {
					if (unsavedChangeVersion === submittedVersion) {
						status.className = 'wbss-save-status-success';
						status.textContent = payload.data.message || getMessage('saved', 'AI crawler rules saved.');
					} else {
						status.className = '';
						status.textContent = getMessage('dirty', 'Unsaved changes — press “Save AI crawler rules”.');
					}
				}
			});
		}).catch(function (error) {
			if (status) {
				status.className = 'wbss-save-status-error';
				status.textContent = error.message || getMessage('error', 'Could not save AI crawler rules. Please try again.');
			}
			if (window.console && typeof window.console.error === 'function') {
				window.console.error('BotSentry could not save AI crawler rules.', error);
			}
		}).then(function () {
			button.disabled = false;
		});
	}

	function applyFilters() {
		var searchInput = document.getElementById('wbss-ai-crawler-search');
		var groupFilter = document.getElementById('wbss-ai-crawler-group-filter');
		var actionFilter = document.getElementById('wbss-ai-crawler-action-filter');
		var term = searchInput ? searchInput.value.trim().toLowerCase() : '';
		var group = groupFilter ? groupFilter.value : 'all';
		var action = actionFilter ? actionFilter.value : 'all';
		var visibleTotal = 0;

		getCards().forEach(function (card) {
			var searchableElements = [
				card.querySelector('.wbss-provider-category'),
				card.querySelector('.bs-provider-identity-name'),
				card.querySelector('.bs-provider-description'),
				card.querySelector('.bs-provider-identifiers')
			];
			var searchableText = searchableElements.map(function (element) {
				return element ? element.textContent : '';
			}).join(' ').toLowerCase();
			var matchesTerm = !term || searchableText.indexOf(term) !== -1;
			var matchesGroup = group === 'all' || card.getAttribute('data-wbss-group') === group;
			var enabled = isCardEnabled(card);
			var matchesAction = action === 'all' || (action === 'paused' ? !enabled : enabled && getCardAction(card) === action);
			card.hidden = !(matchesTerm && matchesGroup && matchesAction);
			if (!card.hidden) {
				visibleTotal += 1;
			}
		});

		var empty = document.getElementById('wbss-no-results');
		if (empty) {
			empty.hidden = visibleTotal > 0;
		}

		updateVisibleCount();
	}

	function handleBulk(action) {
		var targets = getCards();

		if (!targets.length) {
			return;
		}

		if (action === 'block') {
			var newBlocks = targets.filter(function (card) {
				var select = card.querySelector('.wbss-card-action');
				return select && select.value !== 'block';
			}).length;
			if (newBlocks > 0 && !window.confirm('Block ' + newBlocks + ' AI crawler provider(s)? Requests whose User-Agent matches them will receive a 403 response. Press “Save AI crawler rules” to apply.')) {
				return;
			}
		}

		targets.forEach(function (card) {
			applyActionToCard(card, action);
		});

		updateCounts();
		applyFilters();
		markDirty();
	}

	function handleReset() {
		if (!window.confirm('Reset all AI crawler rules to their recommended defaults (Monitor), reactivate paused rules, and clear the search and filters?')) {
			return;
		}
		getCards().forEach(function (card) {
			var toggle = card.querySelector('.wbss-provider-enabled');
			if (toggle && !toggle.checked) {
				toggle.checked = true;
				toggle.dispatchEvent(new window.Event('change', { bubbles: true }));
			}
			applyActionToCard(card, card.getAttribute('data-wbss-default') || 'monitor');
		});

		var searchInput = document.getElementById('wbss-ai-crawler-search');
		var groupFilter = document.getElementById('wbss-ai-crawler-group-filter');
		var actionFilter = document.getElementById('wbss-ai-crawler-action-filter');
		if (searchInput) {
			searchInput.value = '';
		}
		if (groupFilter) {
			groupFilter.value = 'all';
		}
		if (actionFilter) {
			actionFilter.value = 'all';
		}

		updateCounts();
		applyFilters();
		var form = getForm();
		if (form) {
			markDirty();
			if (typeof form.requestSubmit === 'function') {
				form.requestSubmit();
			} else {
				var saveButton = document.getElementById('wbss-save-rules');
				if (saveButton) {
					saveButton.click();
				}
			}
		}
	}

	function syncSwitch(card) {
		var toggle = card.querySelector('.wbss-provider-enabled');
		var select = card.querySelector('.wbss-card-action');
		var state = card.querySelector('[data-wbss-switch-state]');
		var enabled = isCardEnabled(card);
		var providerId = card.getAttribute('data-wbss-provider');

		if (state) {
			state.textContent = enabled ? 'Active' : 'Paused';
		}

		if (select) {
			select.disabled = !enabled;
			var mirror = card.querySelector('[data-wbss-action-mirror]');
			if (!enabled && !mirror) {
				mirror = document.createElement('input');
				mirror.type = 'hidden';
				mirror.name = select.name;
				mirror.value = select.value;
				mirror.setAttribute('data-wbss-action-mirror', providerId);
				select.parentNode.appendChild(mirror);
			} else if (enabled && mirror) {
				mirror.remove();
			}
		}

		setBadge(card, card.getAttribute('data-wbss-action'), enabled);
		applyFilters();
		markDirty();
	}

	function mount() {
		var holder = document.getElementById('bs-ai-crawler-live');
		var template = document.getElementById('wbss-ai-crawler-template');
		if (!holder || !template || holder.querySelector('#wbss-ai-crawler-form')) {
			return;
		}
		holder.replaceChildren(template.content.cloneNode(true));
		updateCounts();
		applyFilters();
	}

	// Mounted by the demo dashboard after it renders the AI tab, and
	// once here in case the tab was the initially rendered view.
	window.wbssMountAiCrawlerRules = mount;

	document.addEventListener('input', function (event) {
		if (event.target.id === 'wbss-ai-crawler-search') {
			applyFilters();
		}
	});

	document.addEventListener('change', function (event) {
		var target = event.target;

		if (target.id === 'wbss-ai-crawler-group-filter' || target.id === 'wbss-ai-crawler-action-filter') {
			applyFilters();
			return;
		}

		if (target.classList.contains('wbss-provider-enabled')) {
			var switchCard = target.closest('.bs-provider-card');
			if (switchCard) {
				syncSwitch(switchCard);
			}
			return;
		}

		if (target.classList.contains('wbss-card-action')) {
			var card = target.closest('.bs-provider-card');
			if (!card) {
				return;
			}
			if (target.value === 'block' && target.getAttribute('data-wbss-original') !== 'block') {
				var nameEl = card.querySelector('.bs-provider-identity-name strong');
				var providerName = nameEl ? nameEl.textContent : 'this crawler';
				if (!window.confirm('Block ' + providerName + '? Requests whose User-Agent matches it will receive a 403 response.')) {
					target.value = target.getAttribute('data-wbss-original') || 'monitor';
					return;
				}
			}
			applyActionToCard(card, target.value);
			updateCounts();
			applyFilters();
			markDirty();
		}
	});

	document.addEventListener('click', function (event) {
		var bulk = event.target.closest('[data-wbss-bulk]');
		if (bulk) {
			handleBulk(bulk.getAttribute('data-wbss-bulk'));
			return;
		}
		if (event.target.closest('#wbss-reset-defaults')) {
			handleReset();
		}
	});

	document.addEventListener('submit', function (event) {
		if (event.target.id === 'wbss-ai-crawler-form') {
			event.preventDefault();
			saveForm(event.target);
		}
	});

	mount();
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', mount);
	}
})();
