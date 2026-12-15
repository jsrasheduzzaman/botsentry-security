/* BotSentry live Search Engine Rules panel (inside the demo dashboard's
 * Crawler Management > Search Engine Rules tab). All ids/data attributes
 * are wbss-search-prefixed so they never collide with the AI Crawler Rules
 * panel; card markup uses the demo's bs- design classes. Event delegation
 * is used throughout because the demo SPA re-renders the tab content on
 * navigation. */
/* global document, window */
(function () {
	'use strict';

	var AJAX_ACTION = 'wbss_save_search_engine_rules';
	var ACTION_LABELS = {
		allow: 'Allow',
		monitor: 'Monitor',
		block: 'Block'
	};
	var unsavedChangeVersion = 0;

	function getMessage(key, fallback) {
		var config = window.wbssSearchEngineRules;
		return config && config.messages && config.messages[key] ? config.messages[key] : fallback;
	}

	function getForm() {
		return document.getElementById('wbss-search-engine-form');
	}

	function getCards() {
		return Array.prototype.slice.call(document.querySelectorAll('.bs-provider-card[data-wbss-search-provider]'));
	}

	function getVisibleCards() {
		return getCards().filter(function (card) {
			return !card.hidden;
		});
	}

	function isProtectedCard(card) {
		return card.getAttribute('data-wbss-search-protected') === '1';
	}

	function getSelectedCards() {
		return getCards().filter(function (card) {
			var select = card.querySelector('.wbss-search-select');
			return select && select.checked;
		});
	}

	function setBadge(card, action, enabled) {
		var badge = card.querySelector('[data-wbss-search-status-for]');
		if (!badge || isProtectedCard(card)) {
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
		var toggle = card.querySelector('.wbss-search-enabled');
		return !toggle || toggle.checked;
	}

	function getCardAction(card) {
		if (isProtectedCard(card)) {
			return 'allow';
		}
		var select = card.querySelector('.wbss-search-action');
		return select ? select.value : card.getAttribute('data-wbss-search-action');
	}

	function applyActionToCard(card, action) {
		if (isProtectedCard(card)) {
			return;
		}
		var select = card.querySelector('.wbss-search-action');
		card.setAttribute('data-wbss-search-action', action);
		if (select) {
			select.value = action;
			select.setAttribute('data-wbss-search-original', action);
			var mirror = card.querySelector('[data-wbss-search-action-mirror]');
			if (mirror) {
				mirror.value = action;
			}
		}
		setBadge(card, action, isCardEnabled(card));
	}
	function updateCounts() {
		var counts = { allow: 0, monitor: 0, block: 0 };
		getCards().forEach(function (card) {
			var action = card.getAttribute('data-wbss-search-action');
			if (counts[action] !== undefined) {
				counts[action] += 1;
			}
		});
		var el = document.getElementById('wbss-search-policy-counts');
		if (el) {
			el.textContent = 'Allowed ' + counts.allow + ' · Monitored ' + counts.monitor + ' · Blocked ' + counts.block;
		}
	}

	function updateVisibleCount() {
		var el = document.getElementById('wbss-search-visible-count');
		if (el) {
			el.textContent = 'Showing ' + getVisibleCards().length + ' of ' + getCards().length + ' catalogue entries';
		}
	}

	function updateSelectionCount() {
		var el = document.getElementById('wbss-search-selection-count');
		var count = getSelectedCards().length;
		if (el) {
			el.textContent = count ? count + ' selected' : '';
		}
		var bulkAllow = document.querySelector('[data-wbss-search-bulk="allow"]');
		var bulkMonitor = document.querySelector('[data-wbss-search-bulk="monitor"]');
		var bulkBlock = document.querySelector('[data-wbss-search-bulk="block"]');
		var selectable = getSelectedCards().filter(function (card) {
			return !isProtectedCard(card);
		}).length;
		if (bulkAllow) {
			bulkAllow.disabled = count === 0;
		}
		if (bulkMonitor) {
			bulkMonitor.disabled = count === 0;
		}
		if (bulkBlock) {
			bulkBlock.disabled = selectable === 0;
			bulkBlock.title = selectable === 0 ? getMessage('noneBlocked', 'No non-core crawlers are selected to block.') : '';
		}
	}

	function syncSelectAll() {
		var master = document.getElementById('wbss-search-select-all');
		if (!master) {
			return;
		}
		var visible = getVisibleCards().filter(function (card) {
			return !isProtectedCard(card);
		});
		var selectedVisible = visible.filter(function (card) {
			var select = card.querySelector('.wbss-search-select');
			return select && select.checked;
		}).length;
		master.checked = visible.length > 0 && selectedVisible === visible.length;
		master.indeterminate = selectedVisible > 0 && selectedVisible < visible.length;
		master.disabled = visible.length === 0;
	}

	function markDirty() {
		unsavedChangeVersion += 1;
		var status = document.getElementById('wbss-search-save-status');
		if (status) {
			status.className = '';
			status.textContent = getMessage('dirty', 'Unsaved changes — press “Save search engine rules”.');
		}
	}

	function saveForm(form) {
		var status = document.getElementById('wbss-search-save-status');
		var button = document.getElementById('wbss-search-save-rules');
		var config = window.wbssSearchEngineRules;
		var submittedVersion = unsavedChangeVersion;

		if (!button || button.disabled) {
			return;
		}

		if (!config || !config.ajaxUrl || typeof window.fetch !== 'function') {
			if (status) {
				status.className = 'wbss-save-status-error';
				status.textContent = getMessage('error', 'Could not save search engine rules. Please try again.');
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
					throw new Error(message || getMessage('error', 'Could not save search engine rules. Please try again.'));
				}
				if (status) {
					if (unsavedChangeVersion === submittedVersion) {
						status.className = 'wbss-save-status-success';
						status.textContent = payload.data.message || getMessage('saved', 'Search engine rules saved.');
					} else {
						status.className = '';
						status.textContent = getMessage('dirty', 'Unsaved changes — press “Save search engine rules”.');
					}
				}
			});
		}).catch(function (error) {
			if (status) {
				status.className = 'wbss-save-status-error';
				status.textContent = error.message || getMessage('error', 'Could not save search engine rules. Please try again.');
			}
			if (window.console && typeof window.console.error === 'function') {
				window.console.error('BotSentry could not save search engine rules.', error);
			}
		}).then(function () {
			button.disabled = false;
		});
	}
	function applyFilters() {
		var search = document.getElementById('wbss-search-engine-search');
		var groupFilter = document.getElementById('wbss-search-engine-group-filter');
		var actionFilter = document.getElementById('wbss-search-engine-action-filter');
		var query = search && search.value ? search.value.trim().toLowerCase() : '';
		var group = groupFilter ? groupFilter.value : 'all';
		var action = actionFilter ? actionFilter.value : 'all';
		var visibleCount = 0;

		getCards().forEach(function (card) {
			var matchesQuery = true;
			if (query) {
				matchesQuery = card.getAttribute('data-wbss-search-provider-text').indexOf(query) !== -1 ||
					card.getAttribute('data-wbss-search-agents-text').indexOf(query) !== -1;
			}
			var matchesGroup = group === 'all' || card.getAttribute('data-wbss-search-group') === group;
			var matchesAction = action === 'all' || (action === 'paused' ? !isCardEnabled(card) : isCardEnabled(card) && card.getAttribute('data-wbss-search-action') === action);
			var show = matchesQuery && matchesGroup && matchesAction;
			card.hidden = !show;
			if (show) {
				visibleCount += 1;
			}
		});

		var empty = document.getElementById('wbss-search-no-results');
		if (empty) {
			empty.hidden = visibleCount !== 0;
		}
		updateVisibleCount();
		syncSelectAll();
	}

	function handleBulk(action) {
		var form = getForm();
		var cards = getSelectedCards();
		if (!form || !cards.length || (action !== 'allow' && action !== 'monitor' && action !== 'block')) {
			return;
		}

		if (action === 'block' && !window.confirm(getMessage('blockConfirm', 'Block every selected search crawler? Requests from those User-Agent strings will receive a 403 response. Core search engines (Google, Bing, Yahoo) can never be blocked here.'))) {
			return;
		}

		var applied = 0;
		cards.forEach(function (card) {
			if (isProtectedCard(card)) {
				return;
			}
			applyActionToCard(card, action);
			var select = card.querySelector('.wbss-search-select');
			if (select) {
				select.checked = false;
			}
			applied += 1;
		});

		if (!applied) {
			var status = document.getElementById('wbss-search-save-status');
			if (status) {
				status.className = '';
				status.textContent = getMessage('noneBlocked', 'No non-core crawlers are selected to block.');
			}
			updateSelectionCount();
			return;
		}

		updateCounts();
		applyFilters();
		updateSelectionCount();
		markDirty();
		if (typeof form.requestSubmit === 'function') {
			form.requestSubmit();
		} else {
			saveForm(form);
		}
	}

	function handleReset() {
		var form = getForm();
		if (!form) {
			return;
		}
		if (!window.confirm(getMessage('resetConfirm', 'Reset all search engine rules to the plugin defaults and save?'))) {
			return;
		}
		getCards().forEach(function (card) {
			var toggle = card.querySelector('.wbss-search-enabled');
			if (toggle && !isProtectedCard(card)) {
				toggle.checked = true;
			}
			var select = card.querySelector('.wbss-search-select');
			if (select) {
				select.checked = false;
			}
			if (isProtectedCard(card)) {
				return;
			}
			var actionSelect = card.querySelector('.wbss-search-action');
			var defaultAction = card.getAttribute('data-wbss-search-default');
			if (actionSelect && defaultAction) {
				actionSelect.value = defaultAction;
				actionSelect.setAttribute('data-wbss-search-original', defaultAction);
				var mirror = card.querySelector('[data-wbss-search-action-mirror]');
				if (mirror) {
					mirror.value = defaultAction;
				}
				card.setAttribute('data-wbss-search-action', defaultAction);
				setBadge(card, defaultAction, true);
			}
		});
		var search = document.getElementById('wbss-search-engine-search');
		if (search) {
			search.value = '';
		}
		var groupFilter = document.getElementById('wbss-search-engine-group-filter');
		if (groupFilter) {
			groupFilter.value = 'all';
		}
		var actionFilter = document.getElementById('wbss-search-engine-action-filter');
		if (actionFilter) {
			actionFilter.value = 'all';
		}
		updateCounts();
		applyFilters();
		updateSelectionCount();
		markDirty();
		if (typeof form.requestSubmit === 'function') {
			form.requestSubmit();
		} else {
			saveForm(form);
		}
	}
	function syncSwitch(card) {
		var toggle = card.querySelector('.wbss-search-enabled');
		var select = card.querySelector('.wbss-search-action');
		var state = card.querySelector('[data-wbss-search-switch-state]');
		var enabled = isCardEnabled(card);

		if (state) {
			state.textContent = enabled ? 'Active' : 'Paused';
		}

		if (select) {
			select.disabled = !enabled;
			var mirror = card.querySelector('[data-wbss-search-action-mirror]');
			if (!enabled && !mirror) {
				mirror = document.createElement('input');
				mirror.type = 'hidden';
				mirror.name = select.name;
				mirror.value = select.value;
				mirror.setAttribute('data-wbss-search-action-mirror', card.getAttribute('data-wbss-search-provider'));
				select.parentNode.appendChild(mirror);
			} else if (enabled && mirror) {
				mirror.remove();
			}
		}

		setBadge(card, card.getAttribute('data-wbss-search-action'), enabled);
		applyFilters();
		markDirty();
	}

	function mount() {
		var holder = document.getElementById('bs-search-engine-live');
		var template = document.getElementById('wbss-search-engine-template');
		if (!holder || !template || holder.querySelector('#wbss-search-engine-form')) {
			return;
		}
		holder.replaceChildren(template.content.cloneNode(true));
		updateCounts();
		applyFilters();
		updateSelectionCount();
	}

	// Mounted by the demo dashboard after it renders the Search Engine tab,
	// and once here in case the tab was the initially rendered view.
	window.wbssMountSearchEngineRules = mount;

	document.addEventListener('input', function (event) {
		if (event.target.id === 'wbss-search-engine-search') {
			applyFilters();
		}
	});

	document.addEventListener('change', function (event) {
		var target = event.target;

		if (target.id === 'wbss-search-engine-group-filter' || target.id === 'wbss-search-engine-action-filter') {
			applyFilters();
			return;
		}

		if (target.id === 'wbss-search-select-all') {
			getVisibleCards().forEach(function (card) {
				if (isProtectedCard(card)) {
					return;
				}
				var select = card.querySelector('.wbss-search-select');
				if (select) {
					select.checked = target.checked;
				}
			});
			updateSelectionCount();
			syncSelectAll();
			return;
		}

		if (target.classList.contains('wbss-search-enabled')) {
			var switchCard = target.closest('.bs-provider-card');
			if (switchCard) {
				syncSwitch(switchCard);
			}
			return;
		}

		if (target.classList.contains('wbss-search-select')) {
			updateSelectionCount();
			syncSelectAll();
			return;
		}

		if (target.classList.contains('wbss-search-action')) {
			var card = target.closest('.bs-provider-card');
			if (!card) {
				return;
			}
			if (target.value === 'block' && target.getAttribute('data-wbss-search-original') !== 'block') {
				var nameEl = card.querySelector('.bs-provider-identity-name strong');
				var providerName = nameEl ? nameEl.textContent : 'this crawler';
				if (!window.confirm('Block ' + providerName + '? Requests whose User-Agent matches it will receive a 403 response.')) {
					target.value = target.getAttribute('data-wbss-search-original') || 'monitor';
					return;
				}
			}
			applyActionToCard(card, target.value);
			updateCounts();
			applyFilters();
			updateSelectionCount();
			markDirty();
		}
	});

	document.addEventListener('click', function (event) {
		var bulk = event.target.closest('[data-wbss-search-bulk]');
		if (bulk) {
			handleBulk(bulk.getAttribute('data-wbss-search-bulk'));
			return;
		}
		if (event.target.closest('#wbss-search-reset-defaults')) {
			handleReset();
		}
	});

	document.addEventListener('submit', function (event) {
		if (event.target.id === 'wbss-search-engine-form') {
			event.preventDefault();
			saveForm(event.target);
		}
	});

	mount();
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', mount);
	}
})();