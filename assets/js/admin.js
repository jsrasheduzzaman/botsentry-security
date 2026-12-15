/* global document, window, URLSearchParams */
(function () {
	'use strict';

	var app = document.getElementById('botsentry-app');
	if (!app) {
		return;
	}

	var state = {
		view: 'overview',
		crawlerTab: 'ai',
		loginTab: '2fa',
		trafficTab: 'rate',
		hardeningTab: 'xmlrpc',
		settingsTab: 'general',
		activityFilter: 'all',
		crawlerSearch: '',
		crawlerCategory: 'all',
		selected: {},
		toast: '',
		chartMetric: 'requests',
		chartPeriod: '7',
		pendingBulkAction: '',
		pendingProviderBlock: ''
	};
	var toastTimeout = null;

	var aiProviders = [
		{ id: 'openai', name: 'OpenAI', category: 'AI assistants & search', description: 'OpenAI crawler families. Training, search and user-triggered access should be treated as separate purposes.', agents: 'GPTBot · OAI-SearchBot · ChatGPT-User', action: 'Monitor', status: 'Catalogue example' },
		{ id: 'anthropic', name: 'Anthropic', category: 'AI assistants & search', description: 'Anthropic crawler families used for different product and content discovery purposes.', agents: 'ClaudeBot · Claude-SearchBot · Claude-User', action: 'Monitor', status: 'Catalogue example' },
		{ id: 'google-extended', name: 'Google-Extended', category: 'AI training controls', description: 'A distinct control token. It is not the same as Googlebot Search.', agents: 'Google-Extended', action: 'Monitor', status: 'Special policy token' },
		{ id: 'perplexity', name: 'Perplexity', category: 'AI assistants & search', description: 'Perplexity crawler family. Review the provider documentation before choosing a policy.', agents: 'PerplexityBot', action: 'Monitor', status: 'Catalogue example' },
		{ id: 'meta', name: 'Meta', category: 'AI assistants & search', description: 'Meta crawler family. Do not assume every Meta request has the same purpose.', agents: 'Meta-ExternalAgent', action: 'Monitor', status: 'Catalogue example' },
		{ id: 'apple-extended', name: 'Applebot-Extended', category: 'AI training controls', description: 'Keep Applebot-Extended distinct from standard Applebot.', agents: 'Applebot-Extended', action: 'Monitor', status: 'Special policy token' },
		{ id: 'bytedance', name: 'ByteDance', category: 'AI assistants & search', description: 'Example entry for ByteDance-associated crawler traffic.', agents: 'Bytespider', action: 'Monitor', status: 'Catalogue example' },
		{ id: 'common-crawl', name: 'Common Crawl', category: 'Data collection', description: 'A web-crawl dataset project. Review its published crawler identity and policy documentation.', agents: 'CCBot', action: 'Monitor', status: 'Catalogue example' },
		{ id: 'cohere', name: 'Cohere', category: 'AI assistants & search', description: 'Example entry for Cohere-associated crawler traffic.', agents: 'cohere-ai', action: 'Monitor', status: 'Catalogue example' },
		{ id: 'amazon', name: 'Amazon', category: 'AI assistants & search', description: 'Example entry for Amazon-associated crawler traffic.', agents: 'Amazonbot', action: 'Monitor', status: 'Catalogue example' }
	];

	var searchProviders = [
		{ id: 'googlebot', name: 'Googlebot', category: 'Core search engines', description: 'Google Search crawler. Keep verified search access safe by default.', agents: 'Googlebot', action: 'Allow', status: 'Protected core crawler', protected: true },
		{ id: 'bingbot', name: 'Bingbot', category: 'Core search engines', description: 'Microsoft Bing search crawler.', agents: 'bingbot', action: 'Allow', status: 'Protected core crawler', protected: true },
		{ id: 'yahoo-slurp', name: 'Yahoo Slurp', category: 'Core search engines', description: 'Yahoo search crawler. Keep verified core search access safe by default.', agents: 'Slurp', action: 'Allow', status: 'Protected core crawler', protected: true },
		{ id: 'baidu', name: 'Baidu', category: 'Regional search engines', description: 'Regional search crawler example.', agents: 'Baiduspider', action: 'Monitor', status: 'Catalogue example' },
		{ id: 'yandex', name: 'Yandex', category: 'Regional search engines', description: 'Regional search crawler example.', agents: 'YandexBot', action: 'Monitor', status: 'Catalogue example' },
		{ id: 'duckduckgo', name: 'DuckDuckGo', category: 'Regional and alternative search engines', description: 'Search-related crawler example; verify current provider documentation.', agents: 'DuckDuckBot', action: 'Monitor', status: 'Catalogue example' },
		{ id: 'facebook', name: 'Facebook link preview', category: 'Social preview crawlers', description: 'Fetches page metadata for link previews.', agents: 'facebookexternalhit', action: 'Allow', status: 'Catalogue example' },
		{ id: 'x-twitter', name: 'X link preview', category: 'Social preview crawlers', description: 'Fetches page metadata for social previews.', agents: 'Twitterbot', action: 'Allow', status: 'Catalogue example' },
		{ id: 'linkedin', name: 'LinkedIn preview', category: 'Social preview crawlers', description: 'Fetches page metadata for LinkedIn link previews.', agents: 'LinkedInBot', action: 'Allow', status: 'Catalogue example' },
		{ id: 'ahrefs', name: 'Ahrefs', category: 'SEO & monitoring tools', description: 'SEO audit crawler. Blocking may affect external SEO audits.', agents: 'AhrefsBot', action: 'Monitor', status: 'Catalogue example' },
		{ id: 'semrush', name: 'Semrush', category: 'SEO & monitoring tools', description: 'SEO audit crawler. Blocking may affect external SEO audits.', agents: 'SemrushBot', action: 'Monitor', status: 'Catalogue example' },
		{ id: 'uptimerobot', name: 'UptimeRobot', category: 'SEO & monitoring tools', description: 'Monitoring service example. Blocking may affect uptime checks.', agents: 'UptimeRobot', action: 'Allow', status: 'Catalogue example' }
	];

	var allCrawlerProviders = aiProviders.concat(searchProviders);
	allCrawlerProviders.forEach(function (provider) {
		provider.enabled = true;
		provider.defaultAction = provider.action;
	});

	var events = [
		{ time: '2 min ago', type: 'AI crawler', source: 'GPTBot', outcome: 'Monitored', reason: 'Provider policy is set to Monitor', ip: '203.0.113.24', path: '/articles/example/' },
		{ time: '8 min ago', type: 'Firewall', source: 'Suspicious request pattern', outcome: 'Monitored', reason: 'Demo rule matched a sample request', ip: '198.51.100.17', path: '/wp-login.php' },
		{ time: '21 min ago', type: 'Search engine', source: 'Googlebot', outcome: 'Allowed', reason: 'Core search crawler default', ip: '192.0.2.42', path: '/' },
		{ time: '39 min ago', type: 'Rate limiting', source: 'Repeated requests', outcome: 'Blocked', reason: 'Illustrative rate-limit event', ip: '203.0.113.88', path: '/search/' },
		{ time: '1 hr ago', type: 'Social preview', source: 'facebookexternalhit', outcome: 'Allowed', reason: 'Social preview policy', ip: '198.51.100.45', path: '/product/demo/' },
		{ time: '3 hrs ago', type: 'Login protection', source: 'Repeated login attempts', outcome: 'Blocked', reason: 'Illustrative login protection event', ip: '192.0.2.91', path: '/wp-login.php' }
	];

	function escapeHtml(value) {
		return String(value).replace(/[&<>"']/g, function (character) {
			return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[character];
		});
	}

	function icon(name) {
		return '<span class="dashicons ' + escapeHtml(name) + '" aria-hidden="true"></span>';
	}

	function toast(message) {
		state.toast = message;
		if (toastTimeout) {
			window.clearTimeout(toastTimeout);
			toastTimeout = null;
		}
		renderToast();
	}

	function renderToast() {
		var oldToast = app.querySelector('.botsentry-toast');
		if (oldToast) {
			oldToast.remove();
		}
		if (!state.toast) {
			return;
		}
		var element = document.createElement('div');
		element.className = 'botsentry-toast';
		element.setAttribute('role', 'status');
		element.textContent = state.toast;
		app.appendChild(element);
		if (!toastTimeout) {
			toastTimeout = window.setTimeout(function () {
				state.toast = '';
				toastTimeout = null;
				renderToast();
			}, 4000);
		}
	}

	function soonTag() {
		return '<span class="bs-soon-tag">(Soon)</span>';
	}

	function statusBadge(label) {
		var css = 'neutral';
		if (label === 'Allowed' || label === 'Allow' || label === 'Enabled') css = 'green';
		if (label === 'Blocked' || label === 'Block' || label === 'Needs attention') css = 'red';
		if (label === 'Monitored' || label === 'Monitor' || label === 'Demo') css = 'amber';
		return '<span class="bs-badge bs-badge-' + css + '">' + escapeHtml(label) + '</span>';
	}

	function shell() {
		return '' +
			'<div class="bs-topbar">' +
				'<div class="bs-brand">' +
					'<span class="bs-brand-mark">' + icon('dashicons-shield-alt') + '</span>' +
					'<span><strong>BotSentry</strong><small>SECURITY</small></span>' +
					'<span class="bs-version">v1.1.0</span>' +
				'</div>' +
				'<div class="bs-topbar-right"><span class="bs-demo-pill">' + icon('dashicons-visibility') + ' DEMO MODE</span><span class="bs-admin-label">Free Edition Preview</span></div>' +
			'</div>' +
			'<div class="bs-demo-warning" role="note">' + icon('dashicons-info-outline') + '<div><strong>Demo dashboard — most modules are previews.</strong><span>AI Crawler Rules are live and apply saved provider policies. Other dashboard metrics and activity use sample data; “Soon” labels mark features that are planned but not yet available.</span></div></div>' +
			'<div class="bs-layout">' +
				'<aside class="bs-sidebar" aria-label="BotSentry navigation">' +
					'<div class="bs-nav-group"><div class="bs-nav-label">WORKSPACE</div>' +
						navItem('overview', 'dashicons-dashboard', 'Overview') + '</div>' +
					'<div class="bs-nav-group"><div class="bs-nav-label">PROTECTION</div>' +
						navItem('crawlers', 'dashicons-search', 'Crawler Management') +
						navItem('firewall', 'dashicons-shield', 'Firewall') +
						navItem('login', 'dashicons-lock', 'Login Security') +
						navItem('traffic', 'dashicons-performance', 'Traffic Control') +
						navItem('malware', 'dashicons-shield-alt', 'Malware Scanner') +
						navItem('hardening', 'dashicons-admin-tools', 'WordPress Hardening') + '</div>' +
					'<div class="bs-nav-group"><div class="bs-nav-label">MONITORING</div>' +
						navItem('activity', 'dashicons-list-view', 'Activity') + '</div>' +
					'<div class="bs-nav-group"><div class="bs-nav-label">PREFERENCES</div>' +
						navItem('settings', 'dashicons-admin-settings', 'Settings') + '</div>' +
					'<div class="bs-sidebar-divider"></div>' +
					'<div class="bs-nav-group bs-plan-nav"><div class="bs-nav-label">PLAN & BILLING</div>' +
						navItem('upgrade', 'dashicons-star-filled', 'Upgrade to Pro', 'PRO', 'bs-nav-item-pro') + '</div>' +
					'<div class="bs-pro-card"><span class="bs-pro-icon">' + icon('dashicons-star-filled') + '</span><strong>Need more protection?</strong><p>Explore smart detection, advanced firewall, scheduled scans and safe cleanup.</p><button type="button" class="bs-link-button" data-view="upgrade">Explore Pro ' + icon('dashicons-arrow-right-alt2') + '</button></div>' +
					'<div class="bs-sidebar-footer">' + icon('dashicons-book') + '<span>Demo documentation</span></div>' +
				'</aside>' +
				'<main class="bs-main" id="bs-main-content" tabindex="-1"></main>' +
			'</div>';
	}
	function navItem(view, dashicon, label, badge, extraClass) {
		return '<button type="button" class="bs-nav-item ' + (state.view === view ? 'is-active ' : '') + (extraClass || '') + '" data-view="' + view + '"' + (state.view === view ? ' aria-current="page"' : '') + '>' + icon(dashicon) + '<span class="bs-nav-text">' + label + '</span>' + (badge ? '<span class="bs-nav-badge">' + badge + '</span>' : '') + (state.view === view ? '<span class="bs-nav-active-dot"></span>' : '') + '</button>';
	}
	function pageHeader(eyebrow, title, description, action) {
		return '<div class="bs-page-header"><div><div class="bs-eyebrow">' + escapeHtml(eyebrow) + '</div><h1>' + escapeHtml(title) + '</h1><p>' + escapeHtml(description) + '</p></div>' + (action || '') + '</div>';
	}

	function sectionTitle(title, description, right) {
		return '<div class="bs-section-title"><div><h2>' + escapeHtml(title) + '</h2>' + (description ? '<p>' + escapeHtml(description) + '</p>' : '') + '</div>' + (right || '') + '</div>';
	}

	function metricCard(label, value, note, iconName, tone) {
		return '<div class="bs-metric-card"><div class="bs-metric-top"><span>' + escapeHtml(label) + '</span><span class="bs-metric-icon ' + (tone || '') + '">' + icon(iconName) + '</span></div><strong>' + escapeHtml(value) + '</strong><small>' + escapeHtml(note) + '</small></div>';
	}

	var dashboardBlockedSamples = {
		'7':  [18, 23, 20, 31, 27, 38, 27],
		'14': [12, 15, 14, 18, 17, 21, 19, 23, 20, 25, 22, 31, 27, 27],
		'30': [8, 10, 12, 9, 11, 13, 15, 14, 12, 16, 18, 17, 15, 20, 18, 22, 19, 23, 21, 24, 20, 25, 27, 23, 28, 30, 26, 32, 29, 27]
	};
	var bandwidthPerBlockedRequestMb = 0.35;
	var crawlerBreakdown = [
		{ label: 'AI & data crawlers', share: 67, color: '#376fe2' },
		{ label: 'Search & SEO tools', share: 17, color: '#18a58a' },
		{ label: 'Social previews', share: 10, color: '#e6a23c' },
		{ label: 'Other automated traffic', share: 6, color: '#9a83d7' }
	];
	var topScraperSamples = [
		{ name: 'GPTBot', share: 37, note: 'OpenAI crawler family' },
		{ name: 'ClaudeBot', share: 24, note: 'Anthropic crawler family' },
		{ name: 'PerplexityBot', share: 17, note: 'Perplexity crawler family' },
		{ name: 'Bytespider', share: 13, note: 'ByteDance crawler family' },
		{ name: 'CCBot', share: 9, note: 'Common Crawl' }
	];
	var interceptedThreatSamples = [
		{ time: '2 min ago', name: 'GPTBot', path: '/guides/wordpress-security/', reason: 'AI crawler policy', ip: '203.0.113.24' },
		{ time: '8 min ago', name: 'ClaudeBot', path: '/blog/security-basics/', reason: 'AI crawler policy', ip: '198.51.100.17' },
		{ time: '21 min ago', name: 'Bytespider', path: '/products/example/', reason: 'Known crawler signature', ip: '203.0.113.88' },
		{ time: '39 min ago', name: 'CCBot', path: '/resources/', reason: 'Crawler policy', ip: '192.0.2.42' },
		{ time: '1 hr ago', name: 'PerplexityBot', path: '/articles/research/', reason: 'AI crawler policy', ip: '198.51.100.45' }
	];

	function getDashboardSeries() {
		var days = state.chartPeriod;
		var values = dashboardBlockedSamples[days] || dashboardBlockedSamples['7'];
		var labels = values.map(function (value, index) {
			if (days === '7') return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][index];
			return 'Day ' + (index + 1);
		});
		var bandwidth = values.map(function (value) { return value * bandwidthPerBlockedRequestMb; });
		return { labels: labels, requests: values, bandwidth: bandwidth, days: parseInt(days, 10) };
	}

	function sumValues(values) {
		return values.reduce(function (total, value) { return total + value; }, 0);
	}

	function formatBandwidth(mb) {
		if (mb >= 1024) return (mb / 1024).toFixed(2) + ' GB';
		return mb.toFixed(1) + ' MB';
	}

	function lineChartSvg(values, labels, metric) {
		var width = 760;
		var height = 258;
		var left = 54;
		var right = 18;
		var top = 18;
		var bottom = 42;
		var chartWidth = width - left - right;
		var chartHeight = height - top - bottom;
		var maxValue = Math.max.apply(null, values);
		var step = Math.max(1, Math.ceil(maxValue / 4));
		var maxY = step * 4;
		var points = values.map(function (value, index) {
			return {
				x: left + (values.length === 1 ? chartWidth / 2 : (index / (values.length - 1)) * chartWidth),
				y: top + chartHeight - (value / maxY) * chartHeight,
				value: value,
				label: labels[index]
			};
		});
		var linePath = points.map(function (point, index) {
			return (index === 0 ? 'M ' : ' L ') + point.x.toFixed(1) + ' ' + point.y.toFixed(1);
		}).join('');
		var areaPath = linePath + ' L ' + points[points.length - 1].x.toFixed(1) + ' ' + (top + chartHeight) + ' L ' + points[0].x.toFixed(1) + ' ' + (top + chartHeight) + ' Z';
		var grid = '';
		for (var tick = 0; tick <= 4; tick++) {
			var y = top + (chartHeight / 4) * tick;
			var tickValue = maxY - step * tick;
			grid += '<line class="bs-chart-gridline" x1="' + left + '" y1="' + y.toFixed(1) + '" x2="' + (width - right) + '" y2="' + y.toFixed(1) + '"></line>';
			grid += '<text class="bs-chart-axis-label" x="' + (left - 11) + '" y="' + (y + 3).toFixed(1) + '" text-anchor="end">' + (metric === 'bandwidth' ? tickValue.toFixed(0) : tickValue) + '</text>';
		}
		var labelIndexes = [];
		var labelCount = Math.min(7, labels.length);
		for (var labelIndex = 0; labelIndex < labelCount; labelIndex++) {
			labelIndexes.push(Math.round(labelIndex * (labels.length - 1) / Math.max(1, labelCount - 1)));
		}
		var xLabels = labelIndexes.map(function (index) {
			var point = points[index];
			return '<text class="bs-chart-axis-label bs-chart-x-label" x="' + point.x.toFixed(1) + '" y="' + (height - 13) + '" text-anchor="middle">' + escapeHtml(labels[index]) + '</text>';
		}).join('');
		var dots = points.map(function (point, index) {
			return '<circle class="bs-chart-point" cx="' + point.x.toFixed(1) + '" cy="' + point.y.toFixed(1) + '" r="3.5"><title>' + escapeHtml(point.label) + ': ' + (metric === 'bandwidth' ? point.value.toFixed(1) : point.value) + (metric === 'bandwidth' ? ' MB estimated' : ' blocked requests') + '</title></circle>';
		}).join('');
		var metricLabel = metric === 'bandwidth' ? 'estimated bandwidth saved in megabytes' : 'blocked requests';
		return '<svg class="bs-line-chart" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Trend chart showing ' + metricLabel + '">' +
			'<defs><linearGradient id="bs-chart-area-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#3c73e4" stop-opacity=".20"></stop><stop offset="100%" stop-color="#3c73e4" stop-opacity=".015"></stop></linearGradient></defs>' +
			grid + '<path class="bs-chart-area" d="' + areaPath + '"></path><path class="bs-chart-line" d="' + linePath + '"></path>' + dots + xLabels + '</svg>';
	}

	function donutChartSvg(total) {
		var radius = 69;
		var circumference = 2 * Math.PI * radius;
		var offset = 0;
		var segments = crawlerBreakdown.map(function (item) {
			var length = circumference * item.share / 100;
			var visibleLength = Math.max(0, length - 3);
			var segment = '<circle cx="110" cy="110" r="' + radius + '" fill="none" stroke="' + item.color + '" stroke-width="19" stroke-linecap="butt" stroke-dasharray="' + visibleLength.toFixed(2) + ' ' + (circumference - visibleLength).toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '"></circle>';
			offset += length;
			return segment;
		}).join('');
		return '<svg class="bs-donut-chart" viewBox="0 0 220 220" role="img" aria-label="Crawler activity breakdown for ' + total + ' sample blocked requests"><circle cx="110" cy="110" r="' + radius + '" fill="none" stroke="#edf1f6" stroke-width="19"></circle><g transform="rotate(-90 110 110)">' + segments + '</g><text x="110" y="103" class="bs-donut-total" text-anchor="middle">' + total.toLocaleString('en-US') + '</text><text x="110" y="124" class="bs-donut-caption" text-anchor="middle">blocked</text></svg>';
	}

	function dashboardSummary(series) {
		var totalBlocked = sumValues(series.requests);
		var totalBandwidth = sumValues(series.bandwidth);
		var peak = Math.max.apply(null, series.requests);
		var peakIndex = series.requests.indexOf(peak);
		return '<div class="bs-chart-summary">' +
			'<div><span>Period total</span><strong>' + totalBlocked.toLocaleString('en-US') + ' blocks</strong></div>' +
			'<div><span>Daily average</span><strong>' + (totalBlocked / series.days).toFixed(1) + ' blocks</strong></div>' +
			'<div><span>Bandwidth saved</span><strong>' + formatBandwidth(totalBandwidth) + '</strong></div>' +
			'<div><span>Peak activity</span><strong>' + peak + ' · ' + escapeHtml(series.labels[peakIndex]) + '</strong></div>' +
			'</div>';
	}

	function dashboardDonutPanel(totalBlocked) {
		var allocated = 0;
		var legend = crawlerBreakdown.map(function (item, index) {
			var count = index === crawlerBreakdown.length - 1 ? totalBlocked - allocated : Math.round(totalBlocked * item.share / 100);
			allocated += count;
			return '<div class="bs-donut-legend-row"><span class="bs-donut-legend-dot" style="--legend-color:' + item.color + '"></span><span>' + escapeHtml(item.label) + '</span><strong>' + count.toLocaleString('en-US') + '</strong><small>' + item.share + '%</small></div>';
		}).join('');
		return '<section class="bs-panel bs-donut-panel"><div class="bs-section-title"><div><h2>Traffic breakdown</h2><p>Sample blocked traffic by category</p></div><span class="bs-mini-tag">DEMO</span></div><div class="bs-donut-wrap">' + donutChartSvg(totalBlocked) + '</div><div class="bs-donut-legend">' + legend + '</div></section>';
	}

	function topScrapersPanel(totalBlocked) {
		var rows = topScraperSamples.map(function (item) {
			var count = Math.round(totalBlocked * item.share / 100);
			return '<div class="bs-leaderboard-row"><div class="bs-leaderboard-top"><span><strong>' + escapeHtml(item.name) + '</strong><small>' + escapeHtml(item.note) + '</small></span><b>' + count + '<small> blocks</small></b></div><div class="bs-progress-track"><span style="width:' + item.share + '%"></span></div></div>';
		}).join('');
		return '<section class="bs-panel"><div class="bs-section-title"><div><h2>Top scrapers</h2><p>Most frequently blocked sample crawlers</p></div><span class="bs-mini-tag">TOP 5</span></div><div class="bs-leaderboard">' + rows + '</div></section>';
	}

	function bandwidthReportPanel(series) {
		var totalBlocked = sumValues(series.requests);
		var totalBandwidth = sumValues(series.bandwidth);
		var rows = topScraperSamples.map(function (item) {
			var requests = Math.round(totalBlocked * item.share / 100);
			var saved = requests * bandwidthPerBlockedRequestMb;
			return '<tr><td><strong>' + escapeHtml(item.name) + '</strong></td><td>' + requests.toLocaleString('en-US') + '</td><td><strong>' + formatBandwidth(saved) + '</strong></td></tr>';
		}).join('');
		return '<section class="bs-panel bs-bandwidth-report"><div class="bs-section-title"><div><h2>Bandwidth saved report</h2><p>Estimated bandwidth avoided by blocked sample requests</p></div><span class="bs-badge bs-badge-green">ESTIMATED</span></div>' +
			'<div class="bs-bandwidth-highlight"><div><span>Estimated total saved</span><strong>' + formatBandwidth(totalBandwidth) + '</strong><small>Last ' + series.days + ' days · demo data</small></div><div class="bs-bandwidth-mini-metric"><span>Blocked requests</span><strong>' + totalBlocked.toLocaleString('en-US') + '</strong></div><div class="bs-bandwidth-mini-metric"><span>Assumed response size</span><strong>350 KB</strong></div></div>' +
			'<div class="bs-report-table-wrap"><table class="bs-report-table"><thead><tr><th>CRAWLER</th><th>BLOCKED</th><th>EST. SAVED</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
			'<div class="bs-estimate-note">' + icon('dashicons-info-outline') + '<span>Estimate only. Demo uses 350 KB of assumed response data per blocked request. A live report must disclose its calculation method and must not present this estimate as measured network egress.</span></div>' +
			'<div class="bs-report-actions"><button type="button" class="bs-outline-button" data-demo-action="export-bandwidth">Export bandwidth report ' + soonTag() + '</button><span>Report export will be available after analytics implementation.</span></div></section>';
	}

	function interceptedThreatsPanel() {
		var rows = interceptedThreatSamples.map(function (item) {
			return '<div class="bs-threat-row"><span class="bs-threat-icon">' + icon('dashicons-shield') + '</span><div class="bs-threat-main"><strong>' + escapeHtml(item.name) + '</strong><small>' + escapeHtml(item.path) + '</small></div><div class="bs-threat-meta"><span>' + escapeHtml(item.time) + '</span><small>' + escapeHtml(item.reason) + '</small></div></div>';
		}).join('');
		return '<section class="bs-panel"><div class="bs-section-title"><div><h2>Intercepted threats feed</h2><p>Latest sample blocked crawler activity</p></div><span class="bs-badge bs-badge-amber">DEMO FEED</span></div><div class="bs-threat-feed">' + rows + '</div><div class="bs-panel-footer-note">Sample activity only · no live requests are being blocked.</div></section>';
	}

	function overviewView() {
		var series = getDashboardSeries();
		var totalBlocked = sumValues(series.requests);
		var totalBandwidth = sumValues(series.bandwidth);
		var values = state.chartMetric === 'bandwidth' ? series.bandwidth : series.requests;
		var chartTitle = state.chartMetric === 'bandwidth' ? 'Estimated bandwidth saved' : 'Blocked requests trend';
		var chartUnit = state.chartMetric === 'bandwidth' ? 'MB saved' : 'requests blocked';
		var metricButtons = '<div class="bs-chart-metric-switch" role="group" aria-label="Chart metric">' +
			'<button type="button" data-chart-metric="requests" class="' + (state.chartMetric === 'requests' ? 'is-active' : '') + '" aria-pressed="' + (state.chartMetric === 'requests' ? 'true' : 'false') + '">Blocked requests</button>' +
			'<button type="button" data-chart-metric="bandwidth" class="' + (state.chartMetric === 'bandwidth' ? 'is-active' : '') + '" aria-pressed="' + (state.chartMetric === 'bandwidth' ? 'true' : 'false') + '">Bandwidth saved</button></div>';
		var periods = ['7', '14', '30'].map(function (period) {
			return '<button type="button" data-chart-period="' + period + '" class="' + (state.chartPeriod === period ? 'is-active' : '') + '" aria-pressed="' + (state.chartPeriod === period ? 'true' : 'false') + '">' + period + ' days</button>';
		}).join('');
		var recent = events.slice(0, 4).map(function (event) {
			return '<tr><td><span class="bs-event-type">' + escapeHtml(event.type) + '</span><small>' + escapeHtml(event.time) + '</small></td><td><strong>' + escapeHtml(event.source) + '</strong><small>' + escapeHtml(event.path) + '</small></td><td>' + statusBadge(event.outcome) + '</td><td class="bs-muted-cell">' + escapeHtml(event.reason) + '</td></tr>';
		}).join('');
		return pageHeader('OVERVIEW', 'Your website at a glance', 'Understand crawler activity, blocked traffic and estimated bandwidth savings.', '<button type="button" class="button button-primary bs-wp-button" data-view="crawlers">' + icon('dashicons-shield') + ' Review crawler rules</button>') +
			'<div class="bs-protection-status"><div class="bs-status-icon">' + icon('dashicons-shield-alt') + '</div><div class="bs-status-copy"><strong>Demo analytics preview</strong><span>All charts and reports below use illustrative data. No live requests are inspected or blocked.</span></div><div class="bs-status-right">' + statusBadge('Demo') + '<small>Sample dashboard</small></div></div>' +
			'<div class="bs-metrics-grid bs-dashboard-kpis">' +
				metricCard('Requests checked', '12,480', 'Sample · last 24 hours', 'dashicons-chart-area', 'blue') +
				metricCard('Requests blocked', totalBlocked.toLocaleString('en-US'), 'Sample · selected period', 'dashicons-shield', 'red') +
				metricCard('Estimated bandwidth saved', formatBandwidth(totalBandwidth), 'Estimate · selected period', 'dashicons-download', 'green') +
				metricCard('Blocked today', '27', 'Sample · today', 'dashicons-calendar-alt', 'amber') +
				metricCard('Active AI policies', String(aiProviders.length), 'Illustrative catalogue entries', 'dashicons-admin-tools', 'blue') +
				metricCard('Top scraper', 'GPTBot', 'Most active sample source', 'dashicons-visibility', 'amber') +
			'</div>' +
			'<div class="bs-dashboard-chart-layout">' +
				'<section class="bs-panel bs-trend-panel"><div class="bs-chart-panel-header"><div><div class="bs-section-title"><div><h2>' + chartTitle + '</h2><p>Daily activity · ' + state.chartPeriod + '-day view · ' + chartUnit + '</p></div><span class="bs-mini-tag">DEMO DATA</span></div></div><div class="bs-chart-controls">' + metricButtons + '<div class="bs-chart-period-switch" role="group" aria-label="Chart period">' + periods + '</div></div></div>' +
					'<div class="bs-chart-plot">' + lineChartSvg(values, series.labels, state.chartMetric) + '</div>' + dashboardSummary(series) +
				'</section>' + dashboardDonutPanel(totalBlocked) +
			'</div>' +
			'<div class="bs-dashboard-lower-grid">' + bandwidthReportPanel(series) + topScrapersPanel(totalBlocked) + '</div>' +
			'<div class="bs-dashboard-lower-grid bs-dashboard-feed-grid">' + interceptedThreatsPanel() +
				'<section class="bs-panel"><div class="bs-section-title"><div><h2>Protection checklist</h2><p>Feature availability in this demo</p></div><span class="bs-mini-tag">FREE</span></div>' +
					checkItem('AI Crawler Rules', 'Full Free interface preview', 'done') +
					checkItem('Search Engine Rules', 'Full Free interface preview', 'done') +
					checkItem('Firewall & Login Security', 'Basic protection and 2FA preview', 'demo') +
					checkItem('Traffic Control & IPs', 'Rate-limit and IP management preview', 'demo') +
					checkItem('Malware Scanner', 'Manual non-destructive scan preview', 'demo') +
					'<button type="button" class="bs-outline-button bs-full-button" data-view="activity">View activity log</button>' +
				'</section>' +
			'</div>' +
			'<div class="bs-tip"><span>' + icon('dashicons-lightbulb') + '</span><div><strong>How bandwidth savings are estimated</strong><p>The live report will use a disclosed, configurable estimate per blocked request. It will be labelled as estimated bandwidth avoided, not measured network transfer.</p></div></div>' + upgradePromo();
	}

	function checkItem(title, description, stateName) {
		var mark = stateName === 'done' ? 'dashicons-yes' : 'dashicons-minus';
		return '<div class="bs-check-item"><span class="bs-check-icon ' + stateName + '">' + icon(mark) + '</span><div><strong>' + escapeHtml(title) + '</strong><small>' + escapeHtml(description) + '</small></div>' + statusBadge('Demo') + '</div>';
	}

	function moduleLayout(tabs, current, dataName, ariaLabel, content) {
		var tabMarkup = tabs.map(function (tab) {
			var isLiveCrawlerTab = dataName === 'crawler-tab' && (tab[0] === 'ai' || tab[0] === 'search' || tab[0] === 'robots');
			return '<button type="button" class="bs-settings-tab ' + (current === tab[0] ? 'is-active' : '') + '" data-' + dataName + '="' + tab[0] + '">' + tab[1] + (isLiveCrawlerTab ? '' : ' ' + soonTag()) + '</button>';
		}).join('');
		return '<div class="bs-settings-layout bs-module-layout"><nav class="bs-settings-nav" aria-label="' + escapeHtml(ariaLabel) + '">' + tabMarkup + '</nav><div class="bs-settings-content">' + content + '</div></div>';
	}

	function aiCrawlerRulesLiveView() {
		// The live, server-rendered AI Crawler Rules form is printed by
		// PHP inside #wbss-ai-crawler-template on this dashboard screen
		// and cloned into this exact demo position by
		// window.wbssMountAiCrawlerRules (wbss-ai-crawler-rules.js).
		return '<div id="bs-ai-crawler-live"></div>' +
			'<div class="bs-tip bs-tip-compact"><span>' + icon('dashicons-shield-alt') + '</span><div><strong>Protect legitimate search traffic</strong><p>Core search engines stay allowed by default. Review the impact before blocking regional search, social preview or SEO crawlers.</p></div></div>';
	}

	function searchEngineRulesLiveView() {
		// The live, server-rendered Search Engine Rules form is printed by
		// PHP inside #wbss-search-engine-template on this dashboard screen
		// and cloned into this exact demo position by
		// window.wbssMountSearchEngineRules (wbss-search-engine-rules.js).
		return '<div id="bs-search-engine-live"></div>' +
			'<div class="bs-tip bs-tip-compact"><span>' + icon('dashicons-shield-alt') + '</span><div><strong>Core search engines stay protected</strong><p>Googlebot, Bingbot and Yahoo Slurp are always allowed and can never be blocked from this panel.</p></div></div>';
	}

	function crawlerManagementView() {
		var tabs = [['ai', 'AI Crawler Rules'], ['search', 'Search Engine Rules'], ['custom', 'Custom User-Agent'], ['robots', 'robots.txt']];
		var content = state.crawlerTab === 'ai' ? aiCrawlerRulesLiveView() : state.crawlerTab === 'search' ? searchEngineRulesLiveView() : state.crawlerTab === 'custom' ? customUserAgentView() : crawlerSettings();
		return pageHeader('CRAWLER MANAGEMENT', 'Crawler Management', 'Manage AI crawlers, search engines, custom bot rules and robots.txt policies. All standard crawler controls are Free.') + moduleLayout(tabs, state.crawlerTab, 'crawler-tab', 'Crawler management sections', content);
	}

	function customUserAgentView() {
		// Live server-rendered form + preview box (#wbss-custom-user-agent-template)
		// is cloned into this exact demo position by
		// window.wbssMountCustomUserAgentRules (wbss-custom-user-agent-rules.js).
		return '<div id="bs-custom-ua-live"></div>' +
			'<div class="bs-panel bs-panel-spaced">' + sectionTitle('Rule safety checklist', 'How BotSentry validates custom entries.') +
			customSafetyItem('signature', 'Validate the signature', 'Checks length and broad generic prefixes.') +
			customSafetyItem('preview', 'Preview matching requests', 'Shows possible catalogue and enabled-rule overlaps.') +
			customSafetyItem('protected', 'Protect verified search crawlers', 'Custom rules cannot override protected core crawler safeguards.') +
			customSafetyItem('block', 'Confirm blocking actions', 'Block rules require confirmation before they are saved.') + '</div>';
	}

	function customSafetyItem(key, title, description) {
		return '<div class="bs-check-item" data-wbss-safety-check="' + escapeHtml(key) + '">' +
			'<span class="bs-check-icon demo"><span class="dashicons dashicons-minus" aria-hidden="true"></span></span>' +
			'<div><strong>' + escapeHtml(title) + '</strong><small data-wbss-safety-detail aria-live="polite">' + escapeHtml(description) + '</small></div>' +
			'<span class="bs-badge bs-badge-neutral">Waiting for input</span></div>';
	}
	function crawlerConfirmationDialog() {
		if (state.pendingProviderBlock) {
			var provider = allCrawlerProviders.find(function (item) { return item.id === state.pendingProviderBlock; });
			if (!provider) return '';
			var warning = provider.category.indexOf('search') !== -1 || provider.category.indexOf('Social') !== -1 || provider.category.indexOf('SEO') !== -1;
			return '<div class="bs-confirm-overlay" role="presentation"><section class="bs-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="bs-confirm-title"><span class="bs-confirm-icon">' + icon('dashicons-warning') + '</span><h2 id="bs-confirm-title">Block ' + escapeHtml(provider.name) + '?</h2><p>' + (warning ? 'Blocking this crawler may affect search visibility, social link previews, SEO audits or uptime monitoring. Confirm only if you understand the impact.' : 'This provider will be marked for blocking in the demo preview.') + '</p><div class="bs-confirm-actions"><button type="button" class="bs-outline-button" data-cancel-provider-block>Cancel</button><button type="button" class="bs-danger-button" data-confirm-provider-block>Confirm block</button></div></section></div>';
		}
		if (state.pendingBulkAction === 'Block') {
			return '<div class="bs-confirm-overlay" role="presentation"><section class="bs-confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="bs-confirm-title"><span class="bs-confirm-icon">' + icon('dashicons-warning') + '</span><h2 id="bs-confirm-title">Block selected crawlers?</h2><p>Blocking search, social-preview or SEO crawlers can affect indexing, link previews and monitoring. Protected core search crawlers will be skipped. This is a demo action only.</p><div class="bs-confirm-actions"><button type="button" class="bs-outline-button" data-cancel-bulk>Cancel</button><button type="button" class="bs-danger-button" data-confirm-bulk>Confirm block</button></div></section></div>';
		}
		return '';
	}

	function crawlerView(type) {
		var isAI = type === 'ai';
		var providers = isAI ? aiProviders : searchProviders;
		var title = isAI ? 'AI Crawler Rules' : 'Search Engine Rules';
		var description = isAI ? 'Choose how supported AI and data-collection crawlers should interact with your content.' : 'Manage search engines, social previews, SEO audit tools and monitoring crawlers.';
		var categories = ['all'];
		providers.forEach(function (provider) { if (categories.indexOf(provider.category) === -1) categories.push(provider.category); });
		var visible = providers.filter(function (provider) {
			var matchesSearch = (provider.name + ' ' + provider.description + ' ' + provider.agents).toLowerCase().indexOf(state.crawlerSearch.toLowerCase()) !== -1;
			var matchesCategory = state.crawlerCategory === 'all' || provider.category === state.crawlerCategory;
			return matchesSearch && matchesCategory;
		});
		var selectedCount = providers.filter(function (provider) { return !!state.selected[provider.id]; }).length;
		var blockableSelectedCount = providers.filter(function (provider) { return !!state.selected[provider.id] && !provider.protected; }).length;
		var allVisibleSelected = visible.length > 0 && visible.every(function (provider) { return !!state.selected[provider.id]; });
		var rows = visible.map(function (provider) {
			var checked = state.selected[provider.id] ? ' checked' : '';
			var enabled = provider.enabled !== false ? ' checked' : '';
			var protectedCore = !!provider.protected;
			var action = provider.action || 'Monitor';
			var categoryLabel = isAI && provider.id === 'google-extended' ? 'Google' : (isAI ? provider.name : provider.category);
			var agentTokens = provider.agents.split('·').map(function (agent) {
				return '<code class="wbss-agent-token">' + escapeHtml(agent.replace(/^\s+|\s+$/g, '')) + '</code>';
			}).join('');
			var actionControl = protectedCore ? '<div class="bs-protected-policy"><span class="bs-badge bs-badge-green">Always allowed</span><small>Protected core search crawler</small></div>' :
				'<label class="bs-policy-select"><select class="bs-action-select" aria-label="Action for ' + escapeHtml(provider.name) + '" data-provider-action="' + escapeHtml(provider.id) + '"' + (provider.enabled === false ? ' disabled' : '') + '><option' + (action === 'Allow' ? ' selected' : '') + '>Allow</option><option' + (action === 'Monitor' ? ' selected' : '') + '>Monitor</option><option' + (action === 'Block' ? ' selected' : '') + '>Block</option></select></label>';
			return '<article class="bs-provider-card' + (protectedCore ? ' is-protected' : '') + '">' +
				'<div class="bs-provider-card-head">' +
					'<label class="bs-select-box" title="Select ' + escapeHtml(provider.name) + ' for a bulk action"><input type="checkbox" aria-label="Select ' + escapeHtml(provider.name) + ' for bulk action" data-select-provider="' + escapeHtml(provider.id) + '"' + checked + '><span aria-hidden="true"></span></label>' +
					'<span class="wbss-provider-category">' + escapeHtml(categoryLabel) + '</span>' +
					'<label class="bs-rule-switch"><input type="checkbox" data-provider-enabled="' + escapeHtml(provider.id) + '" aria-label="Rule status for ' + escapeHtml(provider.name) + '"' + enabled + (protectedCore ? ' disabled' : '') + '><span class="bs-rule-switch-track" aria-hidden="true"></span></label>' +
				'</div>' +
				'<div class="bs-provider-identity-name"><strong>' + escapeHtml(provider.name) + '</strong></div>' +
				'<p class="bs-provider-description">' + escapeHtml(provider.description) + '</p>' +
				'<div class="bs-provider-identifiers" role="group" aria-label="Known User-Agent identifiers">' + agentTokens + '</div>' +
				'<div class="bs-provider-card-footer">' + actionControl + '<div class="bs-provider-policy-status">' + statusBadge(protectedCore ? 'Protected' : (provider.enabled === false ? 'Paused' : action)) + '</div></div>' +
			'</article>';
		}).join('');
		var categoryOptions = categories.map(function (category) { return '<option value="' + escapeHtml(category) + '"' + (state.crawlerCategory === category ? ' selected' : '') + '>' + (category === 'all' ? 'All categories' : escapeHtml(category)) + '</option>'; }).join('');
		return '<div class="bs-panel bs-crawler-panel">' +
			'<div class="bs-crawler-intro"><div><div class="bs-inline-title"><h2>' + title + '</h2>' + soonTag() + statusBadge('Free') + '</div><p>' + description + '</p></div><div class="bs-crawler-count"><strong>' + providers.length + '</strong><span>catalogue entries</span></div></div>' +
			'<div class="bs-info-note">' + icon('dashicons-info-outline') + '<span>These are demo catalogue entries. The switch enables or pauses the rule; the action selector chooses Allow, Monitor or Block. Live crawler signatures and verification sources must be reviewed and maintained. A User-Agent string alone does not prove crawler identity.</span></div>' +
			'<div class="bs-toolbar"><label class="bs-search"><span class="screen-reader-text">Search crawler providers</span>' + icon('dashicons-search') + '<input type="search" id="bs-crawler-search" placeholder="Search providers or User-Agent…" value="' + escapeHtml(state.crawlerSearch) + '"></label><label class="bs-filter-label"><span>Category</span><select id="bs-crawler-category">' + categoryOptions + '</select></label><button type="button" class="bs-outline-button" data-demo-action="reset-crawlers">' + icon('dashicons-update') + ' Reset demo</button></div>' +
			'<div class="bs-bulkbar"><label class="bs-select-all-label"><span class="bs-select-box"><input type="checkbox" id="bs-select-all"' + (allVisibleSelected ? ' checked' : '') + '><span aria-hidden="true"></span></span><span>Select visible</span></label><div><span class="bs-selected-count" id="bs-selected-count">' + selectedCount + ' selected</span><button type="button" class="bs-small-button" data-bulk="Allow"' + (selectedCount ? '' : ' disabled') + '>Allow selected</button><button type="button" class="bs-small-button" data-bulk="Monitor"' + (selectedCount ? '' : ' disabled') + '>Monitor</button><button type="button" class="bs-small-button bs-danger-outline" data-bulk="Block"' + (blockableSelectedCount ? '' : ' disabled title="Select a configurable crawler to block"') + '>Block selected</button></div></div>' +
			'<div class="bs-crawler-grid">' + (rows || '<div class="bs-crawler-empty">' + icon('dashicons-search') + '<strong>No matching crawlers</strong><span>Try another search term or category.</span></div>') + '</div>' +
			'<div class="bs-table-foot"><span>Showing ' + visible.length + ' of ' + providers.length + ' catalogue entries</span><span>Demo changes are not saved</span></div>' +
			'</div>' +
			(isAI ? '' : '<div class="bs-panel bs-panel-spaced"><div class="bs-panel-heading"><div><h2>Trusted crawler verification ' + soonTag() + '</h2><p>Keep legitimate search traffic safe.</p></div>' + statusBadge('Important') + '</div><div class="bs-info-note bs-info-note-inset">' + icon('dashicons-shield-alt') + '<span>Core search crawlers such as Googlebot, Bingbot and Yahoo Slurp are protected in this interface. The live plugin must verify crawler identity using supported methods or maintained official IP ranges where feasible.</span></div></div>') +
			'<div class="bs-tip bs-tip-compact"><span>' + icon('dashicons-shield-alt') + '</span><div><strong>Protect legitimate search traffic</strong><p>Core search engines stay allowed by default. Review the impact before blocking regional search, social preview or SEO crawlers.</p></div></div>' + crawlerConfirmationDialog();
	}

	function firewallView() {
		return '<div class="bs-feature-grid">' +
			featureCard('Basic Firewall', 'dashicons-shield', 'Inspect supported requests for clearly suspicious patterns.', '<div class="bs-setting-row"><div><strong>Firewall status</strong><small>Demo switch only</small></div><label class="bs-switch"><input type="checkbox" checked data-demo-toggle="firewall"><span></span></label></div><div class="bs-setting-row"><div><strong>Request pattern checks</strong><small>Malformed or suspicious request patterns</small></div>' + statusBadge('Demo') + '</div><div class="bs-setting-row"><div><strong>Uncertain matches</strong><small>Recommended live behaviour</small></div>' + statusBadge('Monitor') + '</div>') +
			featureCard('Basic request protection', 'dashicons-filter', 'Use conservative application-layer checks for suspicious request patterns.', '<div class="bs-setting-row"><div><strong>Suspicious request methods</strong><small>Monitor unsupported or unexpected methods</small></div>' + statusBadge('Soon') + '</div><div class="bs-setting-row"><div><strong>Malformed request patterns</strong><small>Inspect clearly malformed request structures</small></div>' + statusBadge('Soon') + '</div><div class="bs-setting-row"><div><strong>Uncertain matches</strong><small>Recommended live behaviour</small></div>' + statusBadge('Monitor') + '</div>') +
			'</div><div class="bs-panel bs-panel-spaced">' + sectionTitle('Recent firewall matches (Soon)', 'Sample events showing how the live interface will explain a rule match.') +
			'<div class="bs-table-wrap"><table class="bs-table"><thead><tr><th>RULE</th><th>WHAT IT CHECKS</th><th>DEFAULT ACTION</th><th>STATUS</th></tr></thead><tbody>' +
			'<tr><td><strong>Suspicious request method</strong></td><td>Unexpected or unsupported request methods</td><td>Monitor</td><td>' + statusBadge('Demo') + '</td></tr>' +
			'<tr><td><strong>Malformed request pattern</strong></td><td>Clearly malformed request structures</td><td>Monitor</td><td>' + statusBadge('Demo') + '</td></tr>' +
			'<tr><td><strong>Suspicious path pattern</strong></td><td>Requests to known sensitive or malformed paths</td><td>Monitor</td><td>' + statusBadge('Demo') + '</td></tr>' +
			'</tbody></table></div></div>';
	}

	function loginSecurityView() {
		var tabs = [['2fa', 'Two-Factor Authentication'], ['custom-url', 'Custom Login URL'], ['brute-force', 'Brute Force Protection'], ['honeypot', 'Login Honeypot'], ['sessions', 'Session Management']];
		var content = state.loginTab === '2fa' ? twoFactorView() : state.loginTab === 'custom-url' ? customLoginUrlView() : state.loginTab === 'brute-force' ? bruteForceView() : state.loginTab === 'honeypot' ? loginHoneypotView() : sessionsView();
		return pageHeader('ACCOUNT SECURITY', 'Login Security', 'Protect WordPress accounts with stronger sign-in controls and safe recovery options.') +
			'<div class="bs-info-note bs-info-note-inset"><span class="dashicons dashicons-info-outline" aria-hidden="true"></span><span>All login-security features are planned for Free. This demo does not create 2FA secrets, change login URLs, or manage real sessions.</span></div>' +
			moduleLayout(tabs, state.loginTab, 'login-tab', 'Login security sections', content);
	}

	function twoFactorView() {
		return '<div class="bs-feature-grid"><section class="bs-panel bs-feature-card">' +
			'<div class="bs-feature-card-heading"><span class="bs-feature-icon">' + icon('dashicons-shield-alt') + '</span><div><h2>Two-Factor Authentication (2FA) ' + soonTag() + '</h2><p>Add a second sign-in step using a standard authenticator app.</p></div></div>' +
			'<div class="bs-setting-row"><div><strong>Authenticator app status</strong><small>TOTP setup preview</small></div>' + statusBadge('Not configured') + '</div>' +
			'<div class="bs-setting-row"><div><strong>Enable authenticator-app 2FA</strong><small>Users scan a locally generated QR code or enter a setup key.</small></div>' + demoSwitch('2fa', false) + '</div>' +
			'<div class="bs-setting-row"><div><strong>Require 2FA for Administrators</strong><small>Role-based enforcement after enrollment and recovery setup.</small></div>' + demoSwitch('2fa-admin', true) + '</div>' +
			'<div class="bs-setting-row"><div><strong>Enrollment grace period</strong><small>Give administrators time to complete setup.</small></div><strong>7 days (sample)</strong></div>' +
			'<div class="bs-login-actions"><button type="button" class="button button-primary bs-wp-button" data-demo-action="2fa-setup">Preview 2FA setup</button><button type="button" class="bs-outline-button" data-demo-action="recovery-codes">Recovery codes preview</button></div>' +
			'<div class="bs-mini-note">Planned safeguards: RFC 6238 TOTP, encrypted secrets, hashed one-time recovery codes, and a documented administrator recovery process.</div></section></div>';
	}

	function customLoginUrlView() {
		return '<div class="bs-feature-grid"><section class="bs-panel bs-feature-card">' +
			'<div class="bs-feature-card-heading"><span class="bs-feature-icon">' + icon('dashicons-admin-links') + '</span><div><h2>Custom Login URL ' + soonTag() + '</h2><p>Replace the public default login path with a site-specific slug.</p></div></div>' +
			'<div class="bs-setting-row"><div><strong>Enable custom login URL</strong><small>Optional extra obscurity; not a replacement for 2FA.</small></div>' + demoSwitch('custom-login-url', false) + '</div>' +
			'<label class="bs-login-url-label">Custom login slug<input type="text" id="bs-custom-login-slug" value="member-access" autocomplete="off"></label>' +
			'<div class="bs-url-preview"><small>Preview URL (sample domain)</small><code>https://example.com/member-access/</code></div>' +
			'<div class="bs-login-actions"><button type="button" class="button button-primary bs-wp-button" data-demo-action="login-url">Preview URL validation</button></div>' +
			'<div class="bs-mini-note">The live feature must preserve password reset, logout, registration and supported integrations, avoid cache conflicts, and provide documented WP-CLI/FTP recovery instructions before hiding wp-login.php.</div></section></div>';
	}

	function bruteForceView() {
		return '<div class="bs-feature-grid"><section class="bs-panel bs-feature-card">' +
			'<div class="bs-feature-card-heading"><span class="bs-feature-icon">' + icon('dashicons-lock') + '</span><div><h2>Brute Force Protection ' + soonTag() + '</h2><p>Reduce repeated login abuse with temporary restrictions and safe recovery.</p></div></div>' +
			'<div class="bs-setting-row"><div><strong>Login attempt protection</strong><small>Demo switch only</small></div>' + demoSwitch('login', true) + '</div>' +
			'<div class="bs-setting-row"><div><strong>Failed attempts window</strong><small>Illustrative threshold</small></div><strong>5 attempts / 15 min</strong></div>' +
			'<div class="bs-setting-row"><div><strong>Temporary cooldown</strong><small>Illustrative duration</small></div><strong>15 minutes</strong></div>' +
			'<div class="bs-setting-row"><div><strong>Generic login error messages</strong><small>Avoid revealing whether a username exists.</small></div>' + demoSwitch('generic-login-errors', true) + '</div>' +
			'<div class="bs-mini-note">The live implementation must avoid permanent lockouts, protect recovery routes and avoid storing passwords or authentication payloads.</div></section></div>';
	}

	function loginHoneypotView() {
		return '<div class="bs-feature-grid"><section class="bs-panel bs-feature-card">' +
			'<div class="bs-feature-card-heading"><span class="bs-feature-icon">' + icon('dashicons-hidden') + '</span><div><h2>Login Honeypot ' + soonTag() + '</h2><p>Use a hidden form field to help identify simple automated login submissions.</p></div></div>' +
			'<div class="bs-setting-row"><div><strong>Enable login honeypot</strong><small>Must not interfere with password managers or assistive technology.</small></div>' + demoSwitch('login-honeypot', false) + '</div>' +
			'<div class="bs-setting-row"><div><strong>Detection mode</strong><small>Start with monitoring before blocking.</small></div>' + statusBadge('Monitor first') + '</div>' +
			'<div class="bs-mini-note">The live version must use accessible form handling and must not rely on honeypot detection as the only login protection.</div></section></div>';
	}

	function sessionsView() {
		return '<div class="bs-feature-grid"><section class="bs-panel bs-feature-card">' +
			'<div class="bs-feature-card-heading"><span class="bs-feature-icon">' + icon('dashicons-admin-users') + '</span><div><h2>Session Management ' + soonTag() + '</h2><p>Review and revoke active WordPress login sessions.</p></div></div>' +
			'<div class="bs-ip-summary"><div><strong>3</strong><small>Active sessions (sample)</small></div><div><strong>1</strong><small>Other devices (sample)</small></div></div>' +
			'<div class="bs-setting-row"><div><strong>View active sessions</strong><small>Show device and last-activity details, never session tokens.</small></div>' + statusBadge('Soon') + '</div>' +
			'<div class="bs-login-actions"><button type="button" class="bs-outline-button" data-demo-action="sessions">View sessions preview</button><button type="button" class="bs-outline-button" data-demo-action="revoke-sessions">Revoke other sessions preview</button></div>' +
			'<div class="bs-mini-note">The live feature will use WordPress session APIs and must never expose session tokens in the admin UI or logs.</div></section></div>';
	}
	function hardeningView() {
		var tabs = [['xmlrpc', 'XML-RPC & Pingbacks'], ['headers', 'Security Headers'], ['editor', 'File Editor']];
		var content = state.hardeningTab === 'xmlrpc' ? xmlrpcHardeningView() : state.hardeningTab === 'headers' ? securityHeadersView() : fileEditorView();
		return pageHeader('SITE HARDENING', 'WordPress Hardening', 'Review optional, reversible hardening controls for your WordPress installation.') +
			'<div class="bs-info-note bs-info-note-inset"><span class="dashicons dashicons-info-outline" aria-hidden="true"></span><span>Hardening controls are compatibility-aware. The live plugin must explain possible plugin, hosting and integration conflicts before applying changes.</span></div>' +
			moduleLayout(tabs, state.hardeningTab, 'hardening-tab', 'WordPress hardening sections', content);
	}

	function xmlrpcHardeningView() {
		return '<div class="bs-feature-grid"><section class="bs-panel bs-feature-card"><div class="bs-feature-card-heading"><span class="bs-feature-icon">' + icon('dashicons-admin-tools') + '</span><div><h2>XML-RPC Controls ' + soonTag() + '</h2><p>Reduce XML-RPC abuse when your site does not rely on XML-RPC integrations.</p></div></div>' +
			'<div class="bs-setting-row"><div><strong>Restrict XML-RPC methods</strong><small>May affect Jetpack, mobile apps and remote publishing.</small></div>' + demoSwitch('xmlrpc', false) + '</div>' +
			'<div class="bs-setting-row"><div><strong>Disable pingbacks</strong><small>Separate control from XML-RPC authentication.</small></div>' + demoSwitch('pingbacks', false) + '</div>' +
			'<div class="bs-mini-note">The live plugin must distinguish disabling authenticated XML-RPC methods from disabling pingbacks; these are not the same control.</div></section></div>';
	}

	function securityHeadersView() {
		return '<div class="bs-feature-grid"><section class="bs-panel bs-feature-card"><div class="bs-feature-card-heading"><span class="bs-feature-icon">' + icon('dashicons-shield') + '</span><div><h2>Basic Security Headers ' + soonTag() + '</h2><p>Enable a small set of compatible browser security headers.</p></div></div>' +
			'<div class="bs-setting-row"><div><strong>X-Content-Type-Options: nosniff</strong><small>Reduce MIME-type sniffing.</small></div>' + demoSwitch('header-nosniff', true) + '</div>' +
			'<div class="bs-setting-row"><div><strong>Referrer-Policy</strong><small>Use a privacy-conscious default.</small></div>' + demoSwitch('header-referrer', true) + '</div>' +
			'<div class="bs-setting-row"><div><strong>X-Frame-Options</strong><small>Optional same-origin framing protection; test embedded admin/content use.</small></div>' + demoSwitch('header-frame', false) + '</div>' +
			'<div class="bs-mini-note">Do not automatically enable HSTS or a restrictive Content-Security-Policy. Detect existing headers and avoid overwriting another security plugin or CDN configuration.</div></section></div>';
	}

	function fileEditorView() {
		return '<div class="bs-feature-grid"><section class="bs-panel bs-feature-card"><div class="bs-feature-card-heading"><span class="bs-feature-icon">' + icon('dashicons-edit') + '</span><div><h2>Disable Plugin & Theme File Editor ' + soonTag() + '</h2><p>Reduce the risk of code edits from the WordPress dashboard.</p></div></div>' +
			'<div class="bs-setting-row"><div><strong>Disable built-in file editor</strong><small>Respect an existing DISALLOW_FILE_EDIT setting in wp-config.php.</small></div>' + demoSwitch('file-editor', true) + '</div>' +
			'<div class="bs-setting-row"><div><strong>Configuration status</strong><small>Live version will explain if wp-config.php already controls this setting.</small></div>' + statusBadge('Demo') + '</div>' +
			'<div class="bs-mini-note">The live implementation must not overwrite wp-config.php automatically. If the constant is already defined, show its current state and explain the required manual change.</div></section></div>';
	}
	function featureCard(title, dashicon, description, body) {
		return '<section class="bs-panel bs-feature-card"><div class="bs-feature-card-heading"><span class="bs-feature-icon">' + icon(dashicon) + '</span><div><h2>' + escapeHtml(title) + ' ' + soonTag() + '</h2><p>' + escapeHtml(description) + '</p></div></div>' + body + '</section>';
	}

	function trafficControlView() {
		var tabs = [['rate', 'Rate Limiting'], ['ips', 'IP Management']];
		var content = state.trafficTab === 'rate' ? rateLimitingView() : ipManagementView();
		return pageHeader('TRAFFIC CONTROL', 'Traffic Control', 'Manage request-rate protection and manual IP allow/block rules.') +
			moduleLayout(tabs, state.trafficTab, 'traffic-tab', 'Traffic control sections', content);
	}

	function rateLimitingView() {
		return '<div class="bs-feature-grid"><section class="bs-panel bs-feature-card"><div class="bs-feature-card-heading"><span class="bs-feature-icon">' + icon('dashicons-performance') + '</span><div><h2>Basic Rate Limiting ' + soonTag() + '</h2><p>Use conservative limits to help manage excessive repeated requests.</p></div></div>' +
			'<div class="bs-setting-row"><div><strong>Rate limiting</strong><small>Demo switch only</small></div><label class="bs-switch"><input type="checkbox" checked data-demo-toggle="rate"><span></span></label></div>' +
			'<div class="bs-setting-row"><div><strong>Protection preset</strong><small>Illustrative configuration</small></div><select class="bs-inline-select"><option>Recommended</option><option>Relaxed</option></select></div>' +
			'<div class="bs-setting-row"><div><strong>Request window</strong><small>Sample value</small></div><strong>60 seconds</strong></div>' +
			'<div class="bs-setting-row"><div><strong>Enforcement</strong><small>Live default recommendation</small></div>' + statusBadge('Monitor') + '</div>' +
			'<div class="bs-mini-note">The live limiter must use concurrency-safe counters and exempt essential WordPress routes, payment callbacks and verified integrations.</div></section></div>';
	}

	function ipManagementView() {
		return '<div class="bs-feature-grid"><section class="bs-panel bs-feature-card"><div class="bs-feature-card-heading"><span class="bs-feature-icon">' + icon('dashicons-admin-site-alt3') + '</span><div><h2>IP Management ' + soonTag() + '</h2><p>Review manual allow and block rules for IPv4 and IPv6 addresses.</p></div></div>' +
			'<div class="bs-ip-summary"><div><strong>3</strong><small>Allowed (sample)</small></div><div><strong>7</strong><small>Blocked (sample)</small></div></div>' +
			'<div class="bs-setting-row"><div><strong>Manual IP rules</strong><small>Demo list below</small></div>' + statusBadge('Demo') + '</div>' +
			'<div class="bs-ip-add-form"><label>IP address<input type="text" placeholder="e.g. 192.0.2.10" id="bs-ip-value"></label><label>Rule type<select id="bs-ip-type"><option>Block</option><option>Allow</option></select></label><button type="button" class="bs-outline-button" data-demo-action="add-ip">' + icon('dashicons-plus-alt2') + ' Add preview</button></div></section></div>' +
			'<div class="bs-panel bs-panel-spaced">' + sectionTitle('Example IP rules (Soon)', 'Reserved documentation IP ranges are used in this demo.') +
			'<div class="bs-table-wrap"><table class="bs-table"><thead><tr><th>IP ADDRESS</th><th>TYPE</th><th>NOTE</th><th>STATUS</th></tr></thead><tbody>' +
			'<tr><td><code>192.0.2.25</code></td><td>Allowlist</td><td>Office connection (sample)</td><td>' + statusBadge('Allowed') + '</td></tr>' +
			'<tr><td><code>198.51.100.17</code></td><td>Blocklist</td><td>Repeated abuse (sample)</td><td>' + statusBadge('Blocked') + '</td></tr>' +
			'<tr><td><code>203.0.113.88</code></td><td>Blocklist</td><td>Manual demo rule</td><td>' + statusBadge('Blocked') + '</td></tr>' +
			'</tbody></table></div></div>';
	}
	function malwareView() {
		return '<div class="bs-panel bs-scanner-panel"><div class="bs-scanner-top"><div class="bs-scanner-icon">' + icon('dashicons-search') + '</div><div><div class="bs-inline-title"><h2>Manual Malware Scanner ' + soonTag() + '</h2>' + statusBadge('Demo') + '</div><p>Preview the planned non-destructive scanner experience. No files are accessed or scanned in this demo.</p></div></div>' +
			'<div class="bs-scan-summary"><div><span>Last scan</span><strong>Demo sample · Today</strong></div><div><span>Files checked</span><strong>2,486</strong></div><div><span>Findings</span><strong>3 sample</strong></div></div>' +
			'<div class="bs-scan-actions"><button type="button" class="button button-primary bs-wp-button" data-demo-action="scan">' + icon('dashicons-search') + ' Preview scan action</button><span>Live scanning will be manual, batched and non-destructive in Free.</span></div></div>' +
			'<div class="bs-panel bs-panel-spaced">' + sectionTitle('Example scan findings (Soon)', 'Illustrative results only. These are not detections from your website.') +
			'<div class="bs-table-wrap"><table class="bs-table"><thead><tr><th>FINDING</th><th>FILE PATH</th><th>SEVERITY</th><th>STATUS</th></tr></thead><tbody>' +
			'<tr><td><strong>Unusual PHP pattern</strong><small>Example heuristic finding</small></td><td><code>/wp-content/uploads/sample.php</code></td><td>' + statusBadge('Needs attention') + '</td><td>Review</td></tr>' +
			'<tr><td><strong>Core file checksum mismatch</strong><small>Example integrity finding</small></td><td><code>/wp-includes/sample.php</code></td><td>' + statusBadge('Needs attention') + '</td><td>Review</td></tr>' +
			'<tr><td><strong>Suspicious script fragment</strong><small>Example heuristic finding</small></td><td><code>/wp-content/themes/demo/app.js</code></td><td>' + statusBadge('Monitor') + '</td><td>Unreviewed</td></tr>' +
			'</tbody></table></div><div class="bs-info-note">' + icon('dashicons-lock') + '<span>Free scanner policy: findings only. It will never automatically delete, modify or quarantine files. Heuristic matches must be labelled as potentially suspicious.</span></div></div>';
	}

	function upgradePromo() {
		return '<section class="bs-upgrade-banner"><div class="bs-upgrade-banner-icon">' + icon('dashicons-star-filled') + '</div><div class="bs-upgrade-banner-copy"><span class="bs-upgrade-eyebrow">OPTIONAL PAID ADD-ON</span><strong>Need more advanced protection?</strong><p>BotSentry Pro adds smart bot scoring, advanced firewall rules, country blocking, scheduled malware scans and safe remediation. Your Free features stay included.</p></div><button type="button" class="bs-outline-button bs-upgrade-banner-button" data-view="upgrade">Explore Pro ' + icon('dashicons-arrow-right-alt2') + '</button></section>';
	}

	function upgradeView() {
		var proFeatures = [
			['dashicons-visibility', 'Smart Bot Detection', 'Behaviour signals, explainable bot scores and confidence levels.'],
			['dashicons-shield', 'Advanced Firewall Rules', 'Structured conditions, route rules, rule priorities and conflict checks.'],
			['dashicons-performance', 'Advanced Rate Limiting', 'Burst controls, route-specific limits and score-aware actions.'],
			['dashicons-admin-site-alt3', 'Advanced IP Management', 'Temporary bans, expiry controls, IP history and bulk management.'],
			['dashicons-admin-site-alt3', 'Country Blocking', 'Country allow/block rules using a maintained GeoIP source.'],
			['dashicons-search', 'Advanced Malware Scanning', 'Deeper signatures, file integrity checks and scan history.'],
			['dashicons-clock', 'Scheduled Scanning', 'Daily, weekly or monthly scans with resumable jobs.'],
			['dashicons-lock', 'Quarantine & Safe Cleanup', 'Recoverable quarantine, guided remediation and restore workflow.'],
			['dashicons-chart-area', 'Advanced Security Reports', 'Extended history, malware trends and detailed security reports.'],
			['dashicons-email-alt', 'Alerts & Webhooks', 'Configurable notifications, digests and signed webhook events.'],
			['dashicons-editor-help', 'Priority Support', 'A defined priority support channel under published support terms.'],
			['dashicons-admin-site-alt3', 'Advanced Threat Intelligence', 'IP reputation, ASN context, proxy and Tor signals, and maintained threat-feed updates.'],
			['dashicons-shield', 'Smart Browser Challenge', 'Verify suspicious visitors with supported JavaScript or CAPTCHA challenge integrations.'],
			['dashicons-search', 'Vulnerability Intelligence', 'Check WordPress core, plugins and themes against maintained vulnerability information.'],
			['dashicons-visibility', 'Live Traffic Inspector', 'Review request timelines, visitor signals, routes and matched security decisions.'],
			['dashicons-rest-api', 'Advanced REST API Protection', 'Apply endpoint-aware access policies, API rate limits and abuse monitoring.'],
			['dashicons-cart', 'WooCommerce Protection', 'Add controls for suspicious account creation, checkout abuse and product scraping.'],
			['dashicons-clipboard', 'Advanced Audit Trail', 'Track administrator actions, role changes, plugin updates and security-setting changes.'],
			['dashicons-admin-site', 'Infrastructure Monitoring', 'Monitor uptime, SSL expiry, DNS changes and domain-related security signals.'],
			['dashicons-lock', 'Emergency Security Mode', 'Apply a reviewed temporary lockdown profile and provide a clear recovery path.'],
			['dashicons-networking', 'Multi-site Security Management', 'View multiple connected WordPress sites and manage approved policy templates centrally.'],
			['dashicons-admin-plugins', 'Professional Integrations', 'Connect supported Cloudflare, Slack, Telegram, Discord, SIEM, WP-CLI and developer workflows.']
		];
		var cards = proFeatures.map(function (feature) {
			return '<article class="bs-upgrade-feature"><span class="bs-upgrade-feature-icon">' + icon(feature[0]) + '</span><div><strong>' + escapeHtml(feature[1]) + '</strong><p>' + escapeHtml(feature[2]) + '</p></div><span class="bs-pro-only-pill">PRO · SOON</span></article>';
		}).join('');
		var comparison = [
			['AI Crawler Rules', 'Full catalogue', 'Included'],
			['Search Engine Rules', 'Full catalogue', 'Included'],
			['Custom User-Agent & robots.txt', 'Included', 'Included'],
			['Basic Firewall & Brute Force', 'Included', 'Advanced controls'],
			['Login Security & 2FA', 'Included', 'Included'],
			['Rate Limiting & IP Rules', 'Basic', 'Advanced'],
			['Malware Scanner', 'Manual basic scan', 'Advanced + scheduled'],
			['Quarantine & Safe Cleanup', '—', 'Included'],
			['Security Logs', '24-hour detail', 'Extended retention'],
			['Advanced Reports & Alerts', '—', 'Included'],
			['Threat Intelligence & IP Reputation', '—', 'Advanced feeds and reputation context'],
			['Browser Challenge', '—', 'Risk-based visitor verification'],
			['Vulnerability Intelligence', '—', 'Core, plugin and theme advisories'],
			['Live Traffic Inspector', '—', 'Detailed request timeline'],
			['REST API Protection', '—', 'Endpoint-aware policies'],
			['WooCommerce Protection', '—', 'Checkout and account-abuse controls'],
			['Advanced Audit Trail', '—', 'Administrator and configuration history'],
			['Infrastructure Monitoring', '—', 'Uptime, SSL and DNS monitoring'],
			['Emergency Security Mode', '—', 'Temporary lockdown and recovery'],
			['Multi-site Management', '—', 'Centralized site overview'],
			['Professional Integrations', '—', 'Cloud, chat, SIEM and developer tools']
		];
		var rows = comparison.map(function (row) {
			return '<tr><td><strong>' + escapeHtml(row[0]) + '</strong></td><td>' + escapeHtml(row[1]) + '</td><td>' + escapeHtml(row[2]) + '</td></tr>';
		}).join('');
		return pageHeader('OPTIONAL ADD-ON', 'Upgrade to BotSentry Pro', 'Get advanced security capabilities while keeping every Free feature you already use.') +
			'<section class="bs-upgrade-hero"><div class="bs-upgrade-hero-copy"><span class="bs-upgrade-eyebrow">BOTSENTRY SECURITY PRO</span><h2>More control. Deeper visibility. Safer remediation.</h2><p>Pro is a separate add-on for BotSentry Security Free. It extends the same plugin experience; it does not replace your Free installation.</p><div class="bs-upgrade-hero-points"><span>' + icon('dashicons-yes') + ' Everything in Free included</span><span>' + icon('dashicons-yes') + ' One shared BotSentry dashboard</span><span>' + icon('dashicons-yes') + ' Free protection continues without Pro</span></div><div class="bs-upgrade-actions"><button type="button" class="button button-primary bs-wp-button" data-demo-action="purchase-pro">Purchase Pro ' + soonTag() + '</button><span>Pricing and checkout will be configured before launch.</span></div></div><div class="bs-upgrade-hero-art"><div class="bs-upgrade-shield">' + icon('dashicons-shield-alt') + '</div><span class="bs-upgrade-orbit bs-orbit-one"></span><span class="bs-upgrade-orbit bs-orbit-two"></span><span class="bs-upgrade-art-label">ADVANCED SECURITY ADD-ON</span></div></section>' +
			'<div class="bs-upgrade-section-heading"><div><span class="bs-upgrade-eyebrow">WHAT PRO ADDS</span><h2>Advanced features for growing websites</h2><p>Advanced detection, response, intelligence and management tools for growing websites. Every item remains (Soon) until its implementation and security tests are complete.</p></div></div>' +
			'<div class="bs-upgrade-grid">' + cards + '</div>' +
			'<section class="bs-panel bs-upgrade-comparison"><div class="bs-panel-heading"><div><h2>Free vs Pro</h2><p>AI Crawler Rules and Search Engine Rules remain fully available in Free.</p></div>' + statusBadge('Free + Add-on') + '</div><div class="bs-table-wrap"><table class="bs-table bs-comparison-table"><thead><tr><th>FEATURE</th><th>FREE</th><th>PRO ADD-ON</th></tr></thead><tbody>' + rows + '</tbody></table></div></section>' +
			'<div class="bs-upgrade-free-note"><span>' + icon('dashicons-shield-alt') + '</span><div><strong>Free stays useful. Pro adds more.</strong><p>You will never need a Pro license for standard AI Crawler Rules, Search Engine Rules, custom User-Agent rules, robots.txt integration, TOTP 2FA or Custom Login URL.</p></div></div>' +
			'<section class="bs-upgrade-bottom-cta"><div><strong>Ready for more advanced protection?</strong><p>Purchase and license activation will be available when the Pro add-on is released.</p></div><button type="button" class="button button-primary bs-wp-button" data-demo-action="purchase-pro">Purchase Pro ' + soonTag() + '</button></section>';
	}

	function activityView() {
		var filtered = events.filter(function (event) {
			return state.activityFilter === 'all' || event.outcome.toLowerCase() === state.activityFilter;
		});
		var rows = filtered.map(function (event) {
			return '<tr><td><strong>' + escapeHtml(event.time) + '</strong><small>Sample timestamp</small></td><td><strong>' + escapeHtml(event.type) + '</strong><small>' + escapeHtml(event.source) + '</small></td><td><code>' + escapeHtml(event.ip) + '</code></td><td><code>' + escapeHtml(event.path) + '</code></td><td>' + statusBadge(event.outcome) + '</td><td>' + escapeHtml(event.reason) + '</td></tr>';
		}).join('');
		return pageHeader('ACTIVITY', 'Security activity', 'Review sample events and see how BotSentry will explain each decision.', '<button type="button" class="bs-outline-button" data-demo-action="export">' + icon('dashicons-download') + ' Export CSV preview</button>') +
			'<div class="bs-activity-summary"><div><strong>6</strong><span>Sample events</span></div><div><strong>2</strong><span>Blocked</span></div><div><strong>2</strong><span>Allowed</span></div><div><strong>2</strong><span>Monitored</span></div></div>' +
			'<div class="bs-panel"><div class="bs-activity-toolbar"><div><h2>Event history</h2><p>Demo data · Detailed event retention target for Free: 24 hours</p></div><div class="bs-activity-filters"><label class="bs-filter-label"><span>Period</span><select id="bs-activity-period"><option>24 hours</option><option>7 days</option><option>30 days</option></select></label><label class="bs-filter-label"><span>Outcome</span><select id="bs-activity-filter"><option value="all">All outcomes</option><option value="allowed"' + (state.activityFilter === 'allowed' ? ' selected' : '') + '>Allowed</option><option value="monitored"' + (state.activityFilter === 'monitored' ? ' selected' : '') + '>Monitored</option><option value="blocked"' + (state.activityFilter === 'blocked' ? ' selected' : '') + '>Blocked</option></select></label></div></div>' +
			'<div class="bs-table-wrap"><table class="bs-table bs-activity-table"><thead><tr><th>TIME</th><th>EVENT</th><th>IP ADDRESS</th><th>REQUEST PATH</th><th>OUTCOME</th><th>REASON</th></tr></thead><tbody>' + (rows || '<tr><td colspan="6" class="bs-empty">No sample events match this filter.</td></tr>') + '</tbody></table></div><div class="bs-table-foot"><span>Showing ' + filtered.length + ' sample events</span><span>Real event logging is not active</span></div></div>' +
			'<div class="bs-info-note bs-info-spaced">' + icon('dashicons-privacy') + '<span>Live event logs will be privacy-aware. Passwords, cookies, authorization headers and full request bodies will never be included in exports.</span></div>';
	}

	function settingsView() {
		var tabs = [['general', 'General'], ['privacy', 'Privacy & Logs'], ['crawler', 'Crawler & robots.txt'], ['advanced', 'Advanced'], ['tools', 'Tools']];
		var tabMarkup = tabs.map(function (tab) { return '<button type="button" class="bs-settings-tab ' + (state.settingsTab === tab[0] ? 'is-active' : '') + '" data-settings-tab="' + tab[0] + '">' + tab[1] + (tab[0] === 'crawler' ? '' : ' ' + soonTag()) + '</button>'; }).join('');
		var content = state.settingsTab === 'general' ? generalSettings() : state.settingsTab === 'privacy' ? privacySettings() : state.settingsTab === 'crawler' ? crawlerSettings() : state.settingsTab === 'advanced' ? advancedSettings() : toolsSettings();
		return pageHeader('SETTINGS', 'Settings', 'Configure how the live plugin will behave. Demo controls do not save changes.') +
			'<div class="bs-settings-layout"><nav class="bs-settings-nav" aria-label="Settings sections">' + tabMarkup + '</nav><div class="bs-settings-content">' + content + '</div></div>';
	}

	function settingRow(title, description, control) {
		return '<div class="bs-setting-row"><div><strong>' + escapeHtml(title) + '</strong><small>' + escapeHtml(description) + '</small></div>' + control + '</div>';
	}

	function demoSwitch(name, checked) {
		return '<label class="bs-switch"><input type="checkbox" data-demo-toggle="' + escapeHtml(name) + '"' + (checked ? ' checked' : '') + '><span></span></label>';
	}

	function generalSettings() {
		return '<div class="bs-panel"><div class="bs-panel-heading"><div><h2>General settings</h2><p>Basic plugin behaviour and default protection preferences.</p></div>' + statusBadge('Demo') + '</div>' +
			settingRow('Enable BotSentry protection', 'Master switch for request protection in the live version.', demoSwitch('master', true)) +
			settingRow('Default protection mode', 'Choose how uncertain activity should be handled.', '<select class="bs-inline-select"><option>Recommended</option><option>Monitor only</option><option>Strict</option></select>') +
			settingRow('Show admin notices', 'Display important protection and compatibility messages.', demoSwitch('notices', true)) +
			'<div class="bs-settings-actions"><button type="button" class="button button-primary bs-wp-button" data-demo-action="save">Save changes preview</button><button type="button" class="bs-outline-button" data-demo-action="reset">Restore safe defaults preview</button></div></div>';
	}

	function privacySettings() {
		return '<div class="bs-panel"><div class="bs-panel-heading"><div><h2>Privacy & Logs</h2><p>Choose what security activity information the live plugin may retain.</p></div>' + statusBadge('Demo') + '</div>' +
			settingRow('Enable security event logging', 'Store security events for review in the Activity screen.', demoSwitch('logging', true)) +
			settingRow('Detailed event retention', 'Free edition target: 24-hour detailed event history.', '<strong>24 hours</strong>') +
			settingRow('Aggregate dashboard statistics', 'Privacy-conscious aggregate counters may be retained separately.', '<strong>Up to 30 days</strong>') +
			settingRow('IP storage preference', 'Choose a privacy-conscious storage approach.', '<select class="bs-inline-select"><option>Masked IP</option><option>Full IP (admin only)</option><option>Privacy-preserving hash</option></select>') +
			'<div class="bs-settings-actions"><button type="button" class="button button-primary bs-wp-button" data-demo-action="save">Save preferences preview</button><button type="button" class="bs-outline-button" data-demo-action="clear-logs">Clear logs preview</button></div></div>';
	}

	function crawlerSettings() {
		return '<div id="bs-robots-txt-live"></div>';
	}

	function advancedSettings() {
		return '<div class="bs-panel"><div class="bs-panel-heading"><div><h2>Advanced settings</h2><p>Technical options are hidden from beginners by default in the live plugin.</p></div>' + statusBadge('Demo') + '</div>' +
			settingRow('Trusted proxy configuration', 'Only trust forwarded IP headers from explicitly configured proxies.', '<button type="button" class="bs-small-button" data-demo-action="proxy">Configure preview</button>') +
			settingRow('Debug logging', 'Keep disabled unless troubleshooting. Sensitive data must be redacted.', demoSwitch('debug', false)) +
			settingRow('Developer hooks', 'Public extension hooks and integration documentation.', '<a href="#" class="bs-text-button" data-demo-action="docs">View docs</a>') + '</div>';
	}

	function toolsSettings() {
		return '<div class="bs-panel"><div class="bs-panel-heading"><div><h2>Tools</h2><p>Utilities for maintaining and troubleshooting BotSentry.</p></div>' + statusBadge('Demo') + '</div>' +
			'<div class="bs-tool-list">' +
			toolItem('Export settings', 'Download a validated settings backup in the live version.', 'Export preview', 'export-settings') +
			toolItem('Import settings', 'Import a schema-validated BotSentry configuration.', 'Choose file preview', 'import-settings') +
			toolItem('Compatibility check', 'Review common WordPress, cache, SEO and ecommerce integration points.', 'Run check preview', 'compat') +
			toolItem('Restore safe defaults', 'Reset plugin preferences after an explicit confirmation.', 'Restore preview', 'reset') +
			'</div></div>';
	}

	function toolItem(title, description, button, action) {
		return '<div class="bs-tool-item"><div><strong>' + escapeHtml(title) + '</strong><small>' + escapeHtml(description) + '</small></div><button type="button" class="bs-outline-button" data-demo-action="' + escapeHtml(action) + '">' + escapeHtml(button) + '</button></div>';
	}

	function applyBulkCrawlerAction(action) {
		var ids = Object.keys(state.selected).filter(function (id) { return state.selected[id]; });
		var changed = 0;
		var skipped = 0;
		allCrawlerProviders.forEach(function (provider) {
			if (ids.indexOf(provider.id) === -1) return;
			if (provider.protected && action !== 'Allow') { skipped++; return; }
			provider.action = action;
			provider.enabled = true;
			changed++;
		});
		state.selected = {};
		state.pendingBulkAction = '';
		toast('Demo only: ' + action + ' applied to ' + changed + ' provider(s).' + (skipped ? ' ' + skipped + ' protected core search crawler(s) were skipped.' : '') + ' Nothing was saved.');
		render();
	}

	function render() {
		app.innerHTML = shell();
		var main = app.querySelector('#bs-main-content');
		if (state.view === 'overview') main.innerHTML = overviewView();
		if (state.view === 'crawlers') main.innerHTML = crawlerManagementView();
		if (state.view === 'firewall') main.innerHTML = pageHeader('PROTECTION', 'Firewall', 'Review the baseline application-layer firewall included in Free.') + firewallView();
		if (state.view === 'login') main.innerHTML = loginSecurityView();
		if (state.view === 'traffic') main.innerHTML = trafficControlView();
		if (state.view === 'malware') main.innerHTML = pageHeader('PROTECTION', 'Malware Scanner', 'Review the planned manual, non-destructive malware scanning experience.') + malwareView();
		if (state.view === 'hardening') main.innerHTML = hardeningView();
		if (state.view === 'activity') main.innerHTML = activityView();
		if (state.view === 'settings') main.innerHTML = settingsView();
		if (state.view === 'upgrade') main.innerHTML = upgradeView();
		if (state.view === 'crawlers' && state.crawlerTab === 'ai' && window.wbssMountAiCrawlerRules) {
			window.wbssMountAiCrawlerRules();
		}
		if (state.view === 'crawlers' && state.crawlerTab === 'search' && window.wbssMountSearchEngineRules) {
			window.wbssMountSearchEngineRules();
		}
		if (state.view === 'crawlers' && state.crawlerTab === 'custom' && window.wbssMountCustomUserAgentRules) {
			window.wbssMountCustomUserAgentRules();
		}
		if (((state.view === 'crawlers' && state.crawlerTab === 'robots') || (state.view === 'settings' && state.settingsTab === 'crawler')) && window.wbssMountRobotsTxt) {
			window.wbssMountRobotsTxt();
		}
		renderToast();
	}
	function demoAction(action) {
		if (action === 'reset-crawlers') {
			allCrawlerProviders.forEach(function (provider) { provider.enabled = true; provider.action = provider.defaultAction; });
			state.selected = {};
			state.crawlerSearch = '';
			state.crawlerCategory = 'all';
			toast('Demo crawler policies were reset. No live settings were changed.');
			render();
			return;
		}
		var messages = {
			'pro': 'Opening the BotSentry Pro add-on overview.',
			'purchase-pro': 'Demo only: Pro checkout and license purchase are not configured yet. The purchase button will connect to the official checkout when the add-on is released.',
			'save': 'Demo only: changes are not saved. Settings persistence will be implemented later.',
			'scan': 'Demo only: no files were accessed or scanned. The real scanner will be implemented separately.',
			'export': 'Demo only: no real activity data is available to export.',
			'export-bandwidth': 'Demo only: bandwidth values are illustrative estimates. Report export will be implemented with analytics.',
			'export-settings': 'Demo only: no settings have been stored or exported.',
			'import-settings': 'Demo only: settings import is not active yet.',
			'compat': 'Demo only: compatibility checks are not running yet.',
			'reset': 'Demo only: no settings were changed or reset.',
			'clear-logs': 'Demo only: no logs are stored.',
			'robots': 'Demo only: the live robots.txt file was not changed.',
			'proxy': 'Demo only: trusted proxy settings are not active.',
			'docs': 'Developer documentation will be added with the implementation milestones.',
			'add-ip': 'Demo only: IP rules are illustrative and cannot be added yet.',
			'add-ua': 'Demo only: custom User-Agent rules are not saved or enforced yet.',
			'reset-crawlers': 'Demo crawler policies were reset to their recommended sample defaults.',
			'2fa-setup': 'Demo only: no TOTP secret or QR code was generated. Real 2FA setup and recovery safeguards are still (Soon).',
			'recovery-codes': 'Demo only: no recovery codes were generated or stored.',
			'login-url': 'Demo only: the custom login slug was not validated, saved or activated. Keep your current wp-login.php address.',
			'sessions': 'Demo only: no real WordPress sessions were read.',
			'revoke-sessions': 'Demo only: no user sessions were revoked.',
			'xmlrpc-check': 'Demo only: XML-RPC settings were not changed.',
			'hardening-check': 'Demo only: no security headers or WordPress hardening settings were applied.'
		};
		toast(messages[action] || 'This control is part of the UI demo. Live functionality will be implemented in a later milestone.');
	}

	app.addEventListener('click', function (event) {
		var viewButton = event.target.closest('[data-view]');
		if (viewButton) {
			state.view = viewButton.getAttribute('data-view');
			if (viewButton.getAttribute('data-crawler-tab')) state.crawlerTab = viewButton.getAttribute('data-crawler-tab');
			render();
			return;
		}
		var chartMetricButton = event.target.closest('[data-chart-metric]');
		if (chartMetricButton) {
			state.chartMetric = chartMetricButton.getAttribute('data-chart-metric');
			render();
			return;
		}
		var chartPeriodButton = event.target.closest('[data-chart-period]');
		if (chartPeriodButton) {
			state.chartPeriod = chartPeriodButton.getAttribute('data-chart-period');
			render();
			return;
		}
		var moduleTabs = [
			{ selector: '[data-crawler-tab]', attr: 'data-crawler-tab', state: 'crawlerTab' },
			{ selector: '[data-login-tab]', attr: 'data-login-tab', state: 'loginTab' },
			{ selector: '[data-traffic-tab]', attr: 'data-traffic-tab', state: 'trafficTab' },
			{ selector: '[data-hardening-tab]', attr: 'data-hardening-tab', state: 'hardeningTab' }
		];
		for (var moduleIndex = 0; moduleIndex < moduleTabs.length; moduleIndex++) {
			var moduleButton = event.target.closest(moduleTabs[moduleIndex].selector);
			if (moduleButton) {
				state[moduleTabs[moduleIndex].state] = moduleButton.getAttribute(moduleTabs[moduleIndex].attr);
				if (moduleTabs[moduleIndex].state === 'crawlerTab') { state.crawlerSearch = ''; state.crawlerCategory = 'all'; state.selected = {}; state.pendingBulkAction = ''; state.pendingProviderBlock = ''; }
				render();
				return;
			}
		}
		var settingsButton = event.target.closest('[data-settings-tab]');
		if (settingsButton) {
			state.settingsTab = settingsButton.getAttribute('data-settings-tab');
			render();
			return;
		}
		var confirmBulkButton = event.target.closest('[data-confirm-bulk]');
		if (confirmBulkButton) {
			applyBulkCrawlerAction('Block');
			return;
		}
		var cancelBulkButton = event.target.closest('[data-cancel-bulk]');
		if (cancelBulkButton) {
			state.pendingBulkAction = '';
			render();
			return;
		}
		var confirmProviderBlock = event.target.closest('[data-confirm-provider-block]');
		if (confirmProviderBlock) {
			var pendingProvider = allCrawlerProviders.find(function (item) { return item.id === state.pendingProviderBlock; });
			if (pendingProvider && !pendingProvider.protected) pendingProvider.action = 'Block';
			state.pendingProviderBlock = '';
			toast('Demo only: the crawler policy was set to Block. Nothing was saved.');
			render();
			return;
		}
		var cancelProviderBlock = event.target.closest('[data-cancel-provider-block]');
		if (cancelProviderBlock) {
			state.pendingProviderBlock = '';
			render();
			return;
		}
		var bulkButton = event.target.closest('[data-bulk]');
		if (bulkButton) {
			var action = bulkButton.getAttribute('data-bulk');
			var ids = Object.keys(state.selected).filter(function (id) { return state.selected[id]; });
			if (!ids.length) {
				toast('Select at least one demo provider first.');
				return;
			}
			if (action === 'Block') {
				state.pendingBulkAction = 'Block';
				render();
				return;
			}
			applyBulkCrawlerAction(action);
			return;
		}
		var actionButton = event.target.closest('[data-demo-action]');
		if (actionButton) {
			demoAction(actionButton.getAttribute('data-demo-action'));
		}
	});

	app.addEventListener('change', function (event) {
		var providerEnabled = event.target.closest('[data-provider-enabled]');
		if (providerEnabled) {
			var enabledId = providerEnabled.getAttribute('data-provider-enabled');
			var enabledProvider = allCrawlerProviders.find(function (item) { return item.id === enabledId; });
			if (enabledProvider && !enabledProvider.protected) {
				enabledProvider.enabled = providerEnabled.checked;
				toast('Demo only: ' + enabledProvider.name + ' rule ' + (providerEnabled.checked ? 'enabled' : 'paused') + '. Nothing was saved.');
				render();
			}
			return;
		}
		var providerSelect = event.target.closest('[data-provider-action]');
		if (providerSelect) {
			var providerId = providerSelect.getAttribute('data-provider-action');
			var provider = allCrawlerProviders.find(function (item) { return item.id === providerId; });
			if (provider && !provider.protected && providerSelect.value === 'Block') {
				state.pendingProviderBlock = provider.id;
				render();
			} else if (provider && !provider.protected) {
				provider.action = providerSelect.value;
				var policyStatus = providerSelect.closest('.bs-provider-card').querySelector('.bs-provider-policy-status');
				if (policyStatus) policyStatus.innerHTML = statusBadge(provider.action);
				toast('Demo only: ' + provider.name + ' policy set to ' + providerSelect.value + '. Nothing was saved.');
			} else if (provider && provider.protected) {
				providerSelect.value = 'Allow';
				toast('Core search crawlers remain protected and cannot be blocked from this screen.');
			}
			return;
		}
		var selectAll = event.target.closest('#bs-select-all');
		if (selectAll) {
			var visibleProviders = (state.crawlerTab === 'ai' ? aiProviders : searchProviders).filter(function (provider) {
				var matchesSearch = (provider.name + ' ' + provider.description + ' ' + provider.agents).toLowerCase().indexOf(state.crawlerSearch.toLowerCase()) !== -1;
				var matchesCategory = state.crawlerCategory === 'all' || provider.category === state.crawlerCategory;
				return matchesSearch && matchesCategory;
			});
			visibleProviders.forEach(function (provider) { state.selected[provider.id] = selectAll.checked; });
			render();
			return;
		}
		var providerCheckbox = event.target.closest('[data-select-provider]');
		if (providerCheckbox) {
			state.selected[providerCheckbox.getAttribute('data-select-provider')] = providerCheckbox.checked;
			var count = Object.keys(state.selected).filter(function (id) { return state.selected[id]; }).length;
			var countElement = app.querySelector('#bs-selected-count');
			if (countElement) countElement.textContent = count + ' selected';
			var currentProviders = state.crawlerTab === 'ai' ? aiProviders : searchProviders;
			var blockableCount = currentProviders.filter(function (provider) { return !!state.selected[provider.id] && !provider.protected; }).length;
			var bulkButtons = app.querySelectorAll ? app.querySelectorAll('[data-bulk]') : [];
			Array.prototype.forEach.call(bulkButtons, function (button) {
				var action = button.getAttribute('data-bulk');
				button.disabled = action === 'Block' ? blockableCount === 0 : count === 0;
			});
			return;
		}
		if (event.target.id === 'bs-crawler-category') {
			state.crawlerCategory = event.target.value;
			render();
			return;
		}
		if (event.target.id === 'bs-activity-filter') {
			state.activityFilter = event.target.value;
			render();
		}
	});

	app.addEventListener('input', function (event) {
		if (event.target.id === 'bs-crawler-search') {
			var cursor = event.target.selectionStart;
			state.crawlerSearch = event.target.value;
			render();
			var input = app.querySelector('#bs-crawler-search');
			if (input) {
				input.focus();
				input.setSelectionRange(cursor, cursor);
			}
		}
	});

	app.addEventListener('change', function (event) {
		if (event.target.matches('[data-demo-toggle]')) {
			var label = event.target.closest('.bs-setting-row');
			var setting = label ? label.querySelector('strong') : 'Setting';
			toast('Demo only: ' + (setting ? setting.textContent : 'Setting') + ' ' + (event.target.checked ? 'enabled' : 'disabled') + ' in this preview. Nothing was saved.');
		}
	});

	// Preserve tab position after live saves redirect back here:
	// Settings API (AI tab) or custom-rule admin-post flags (custom tab).
	try {
		var wbssParams = new URLSearchParams(window.location.search);
		if (wbssParams.get('wbss_ua_msg') || wbssParams.get('wbss_ua_error') || wbssParams.get('wbss_ua_edit')) {
			state.view = 'crawlers';
			state.crawlerTab = 'custom';
			toast(wbssParams.get('wbss_ua_error') ? 'Please review the highlighted rule error above.' : 'Custom User-Agent rule updated.');
		} else if (wbssParams.get('settings-updated') === 'true') {
			state.view = 'crawlers';
			state.crawlerTab = 'ai';
			toast('AI crawler rules saved.');
		}
		if (wbssParams.has('wbss_ua_msg') || wbssParams.has('wbss_ua_error') || wbssParams.has('wbss_ua_edit') || wbssParams.has('settings-updated')) {
			wbssParams.delete('wbss_ua_msg');
			wbssParams.delete('wbss_ua_error');
			wbssParams.delete('wbss_ua_edit');
			wbssParams.delete('settings-updated');
			var cleanQuery = wbssParams.toString();
			window.history.replaceState(window.history.state, '', window.location.pathname + (cleanQuery ? '?' + cleanQuery : '') + window.location.hash);
		}
	} catch (e) {
		// URL parsing is a progressive enhancement only.
	}

	render();
})();
