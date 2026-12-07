import { areas, branches, categories, deliveryPartners, meals, occasions, storeDirectory } from './catalog.js';
import { peso, sentiments, topics } from './algorithms.js';

export const features = {
  match: { name: 'JolliMatch', navigation: 'Meal finder', icon: 'fork-knife', action: 'Discover meals', description: 'Find meals that fit your cravings, budget and group size.' },
  near: { name: 'JolliNear', navigation: 'Branch finder', icon: 'map-pin', action: 'Find a branch', description: 'See nearby Jollibee branches and choose where to order.' },
  voice: { name: 'JolliVoice', navigation: 'Feedback', icon: 'chat-circle-text', action: 'Share feedback', description: 'Tell us what went well and what could make your next visit better.' },
};

export const icon = (name) => `<i class="ph-bold ph-${name}" aria-hidden="true"></i>`;

export const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

function brand() {
  return `<a class="brand" href="#home" aria-label="JolliSmart home">
    <span class="brand-mark" aria-hidden="true">${icon('sparkle')}</span>
    <span>Jolli<span class="brand-accent">Smart</span></span>
  </a>`;
}

export function headerView(route) {
  return `<div class="shell header-inner">
    ${brand()}
    <nav id="site-nav" class="site-nav" aria-label="Main navigation">
      ${Object.entries(features).map(([id, feature]) => `
        <a href="#${id}" ${route === id ? 'aria-current="page"' : ''}>${feature.navigation}</a>`).join('')}
    </nav>
    <button class="button button-outline header-about" type="button" data-action="about">${icon('info')} About the demo</button>
    <button class="icon-button mobile-toggle" type="button" data-action="toggle-nav" aria-expanded="false" aria-controls="site-nav" aria-label="Toggle navigation">${icon('list')}</button>
  </div>`;
}

export function footerView() {
  return `<div class="shell footer-inner">
    <div class="footer-brand">${brand()}<p>An independent academic prototype for Jollibee Philippines.</p></div>
    <div class="footer-links">
      <button class="text-button" type="button" data-action="about">Privacy &amp; demo data</button>
      <a href="#dashboard">Feedback dashboard ${icon('arrow-up-right')}</a>
    </div>
  </div>`;
}

export function aboutView() {
  return `<form method="dialog" class="dialog-close"><button class="icon-button" aria-label="Close">${icon('x')}</button></form>
    <span class="feature-icon tone-match">${icon('info')}</span>
    <h2 id="about-title">About JolliSmart</h2>
    <p>JolliSmart is an independent academic prototype based on a proposal for Jollibee Philippines. Meal prices, branch status, and feedback examples are for demonstration.</p>
    <p>Your preferences, optional device location, and feedback stay in this tab and clear when it reloads. Opening a delivery partner takes you to that partner’s site.</p>
    <button type="button" class="button button-outline" data-action="reset-demo">${icon('arrow-counter-clockwise')} Reset my demo data</button>`;
}

export function homeView() {
  return `<div class="shell home-shell">
    <section class="hero" aria-labelledby="page-title">
      <img class="hero-photo" src="./assets/hero.webp" width="1774" height="887" alt="Golden fried chicken in a red and cream bucket with fries and gravy" fetchpriority="high" />
      <div class="hero-copy">
        <p class="hero-tag">${icon('sparkle')} Saya, made for you</p>
        <h1 id="page-title" tabindex="-1">Good food.<br /><span>More saya.</span></h1>
        <p class="hero-description">Find a meal you’ll love, a Jollibee near you, and a place to share how it went.</p>
        <div class="hero-actions">
          <a class="button button-yellow" href="#match">Find my meal ${icon('arrow-right')}</a>
          <a class="button button-on-red" href="#near">${icon('map-pin')} Find a branch</a>
        </div>
      </div>
    </section>

    <section class="home-features" aria-labelledby="feature-heading">
      <h2 id="feature-heading">Your saya starts here.</h2>
      <div class="feature-grid">
        ${Object.entries(features).map(([id, feature]) => `
          <a class="feature-card tone-${id}" href="#${id}" aria-label="${feature.name} — ${feature.action}">
            <span class="feature-icon">${icon(feature.icon)}</span>
            <h3>${feature.name}</h3>
            <p>${feature.description}</p>
            <span class="feature-action">${feature.action}<span class="feature-arrow">${icon('arrow-up-right')}</span></span>
          </a>`).join('')}
      </div>
    </section>
  </div>`;
}

function moduleHeader(featureId, title, description) {
  const feature = features[featureId];
  return `<div class="module-header tone-${featureId}">
    <a class="back-link" href="${featureId === 'voice' && title === 'Feedback dashboard' ? '#voice' : '#home'}">
      ${icon('arrow-left')} ${featureId === 'voice' && title === 'Feedback dashboard' ? 'Back to feedback' : 'Back to home'}
    </a>
    <div class="module-title">
      <span class="module-tag">${icon(feature.icon)} ${feature.name}</span>
      <h1 id="page-title" tabindex="-1">${title}</h1>
      <p>${description}</p>
    </div>
  </div>`;
}

function options(entries, selection) {
  return entries.map(([value, label]) => `<option value="${value}" ${selection === value ? 'selected' : ''}>${label}</option>`).join('');
}

const branchOptions = branches.filter((branch) => branch.status !== 'closed').map(({ id, name }) => [id, name]);

export function matchView(preferences, ranked) {
  return `<div class="shell module-shell">
    ${moduleHeader('match', 'Bida meals, made for you.', 'Find a Jollibee meal that fits what you’re craving and what you want to spend.')}
    <div class="match-layout">
      <form id="meal-form" class="panel preference-panel" aria-labelledby="preferences-title" autocomplete="off">
        <div class="panel-heading">
          <h2 id="preferences-title">Your preferences</h2>
          <button class="text-button" data-action="reset-meals" type="button">Reset</button>
        </div>
        <p class="form-intro">Fill in as much as you like.</p>
        <div class="field">
          <label for="meal-budget">Total budget</label>
          <div class="input-with-icon"><span class="input-prefix" aria-hidden="true">₱</span>
            <input id="meal-budget" name="budget" type="number" inputmode="numeric" min="1" step="1" placeholder="Any budget" value="${preferences.budget}">
          </div>
          <div class="budget-chips" aria-label="Sample budgets">
            ${[180, 350, 650].map((amount) => `<button type="button" class="chip-button" data-action="set-budget" data-amount="${amount}">${peso(amount)}</button>`).join('')}
          </div>
        </div>
        <div class="field"><label for="meal-category">I’m craving</label>
          <select id="meal-category" name="category">${options([['', 'Anything'], ...Object.entries(categories)], preferences.category)}</select>
        </div>
        <div class="form-row">
          <div class="field"><label for="meal-occasion">Occasion</label>
            <select id="meal-occasion" name="occasion">${options([['', 'Any occasion'], ...Object.entries(occasions)], preferences.occasion)}</select>
          </div>
          <div class="field"><label for="meal-diners">Diners</label>
            <input id="meal-diners" name="diners" type="number" inputmode="numeric" min="1" step="1" placeholder="Any" value="${preferences.diners}">
          </div>
        </div>
        <div class="field"><label for="meal-branch">Sample branch</label>
          <select id="meal-branch" name="branch">${options([['', 'Any branch'], ...branchOptions], preferences.branchId)}</select>
        </div>
        <button class="button button-primary form-submit" type="submit">${icon('sparkle')} Find my matches</button>
      </form>
      <section id="meal-results" class="meal-results" aria-label="Meal results">${mealResultsView(ranked, preferences)}</section>
    </div>
  </div>`;
}

function mealCard(meal, index, scored) {
  const [min, max] = meal.servings;
  return `<article class="meal-card">
    <div class="meal-image meal-image--${meal.image}" aria-hidden="true"></div>
    ${scored ? `<div class="match-score">${icon('sparkle')} ${Math.round(meal.score)}% match</div>` : ''}
    <div class="meal-card-content">
      <div class="meal-meta">${scored ? `Rank ${index + 1}<span aria-hidden="true">·</span>` : ''}${min === max ? `Serves ${min}` : `Serves ${min}–${max}`}</div>
      <h3>${meal.name}</h3>
      <p>${meal.description}</p>
      ${meal.reasons?.length ? `<details class="match-reasons">
        <summary>Why this meal?</summary>
        <ul>${meal.reasons.map((reason) => `<li>${reason}</li>`).join('')}</ul>
      </details>` : ''}
      <div class="meal-card-bottom">
        <strong class="meal-price">${peso(meal.price)}</strong>
        <button class="text-button meal-select-button" data-action="select-meal" data-id="${meal.id}" type="button" aria-label="Find a branch for ${meal.name}">Find a branch ${icon('arrow-right')}</button>
      </div>
    </div>
  </article>`;
}

export function mealResultsView(ranked, preferences) {
  const items = ranked ?? meals;
  const scored = Boolean(ranked && (preferences.budget || preferences.category || preferences.occasion || preferences.diners));
  return `<div class="results-heading">
    <div><h2 id="meal-results-title" tabindex="-1">${ranked ? 'Your meal matches' : 'Browse the menu'}</h2>
      <p role="status">${items.length} ${items.length === 1 ? 'meal' : 'meals'}${ranked ? ' match your filters' : ' to explore'} · Sample prices</p></div>
    ${ranked ? '<button class="button button-outline" type="button" data-action="full-menu">Full menu</button>' : ''}
  </div>
  ${items.length ? `<div class="meal-grid">${items.map((meal, index) => mealCard(meal, index, scored)).join('')}</div>` : `
    <div class="empty-state tone-match">
      <span class="feature-icon">${icon('fork-knife')}</span>
      <h3>No meals fit these filters.</h3>
      <p>Adjust the budget, number of diners, or sample branch to try again.</p>
      <button type="button" class="button button-primary" data-action="edit-meal-filters">Adjust filters</button>
    </div>`}`;
}

export function nearView(state, ranked) {
  return `<div class="shell module-shell">
    ${moduleHeader('near', 'Saya is closer than you think.', 'Find a nearby Jollibee in the Metro Manila demo and check ordering options with a delivery partner.')}
    <section class="panel near-controls" aria-label="Branch search options">
      <div class="field"><label for="search-area">Choose an area</label>
        <select id="search-area" name="area">${options(Object.entries(areas).map(([id, area]) => [id, area.name]), state.areaId)}</select>
      </div>
      <button class="button button-outline locate-button" id="locate-button" type="button" data-action="locate">${icon('crosshair')} Use my location</button>
      <div class="field near-meal-field"><label for="near-meal">Meal to check</label>
        <select id="near-meal" name="meal">${options([['', 'Any meal'], ...meals.map(({ id, name }) => [id, name])], state.mealId)}</select>
      </div>
      <p class="near-notice" id="location-notice" role="status">${locationNotice(state)}</p>
    </section>
    <div class="near-layout">
      <section class="panel map-panel" aria-labelledby="map-title">
        <div class="map-heading"><h2 id="map-title">Sample branch map</h2><span class="pill">Metro Manila</span></div>
        <div class="branch-map" id="branch-map" aria-label="Map of sample Jollibee branches"></div>
        <p class="map-note" id="map-note">${icon('info')} Distances are straight-line estimates. Branch status is simulated.</p>
      </section>
      <section class="branch-results" id="branch-results" aria-label="Ranked branch results">${branchResultsView(ranked, state)}</section>
    </div>
    <p class="directory-note">December 2026 demo directory <span aria-hidden="true">·</span> <a href="${storeDirectory}" target="_blank" rel="noopener noreferrer">Jollibee store directory ${icon('arrow-up-right')}</a></p>
  </div>`;
}

export function locationNotice(state) {
  if (state.notice) return `${icon('info')} ${state.notice}`;
  if (state.deviceOrigin) return `${icon('crosshair')} Using your device location in this tab. Choose an area to switch back.`;
  return `${icon('map-pin-line')} Using the selected area as the starting point.`;
}

function branchCard(branch, index, active) {
  const kilometers = branch.distance < 0.1 ? '&lt; 0.1' : branch.distance.toFixed(1);
  const status = branch.status === 'open' ? 'Sample open' : 'Verify with partner';
  const availability = branch.availability === null ? '' : branch.availability ? 'Meal available in this sample' : 'Meal unavailable in this sample';
  return `<article class="branch-card ${active ? 'branch-card-active' : ''}" id="branch-${branch.id}">
    <button class="branch-select" type="button" data-action="select-branch" data-id="${branch.id}" aria-expanded="${active}" aria-controls="order-${branch.id}">
      <span class="branch-rank" aria-hidden="true">${index + 1}</span>
      <span class="branch-details"><strong>Jollibee ${branch.name}</strong><span>${branch.address}</span></span>
      <span class="branch-distance">${kilometers} km</span>
      ${icon(active ? 'caret-up' : 'caret-down')}
    </button>
    <div class="branch-handoff" id="order-${branch.id}" ${active ? '' : 'hidden'}>
      <div class="branch-status"><span class="pill ${branch.status === 'open' ? 'pill-green' : ''}">${status}</span>${availability ? `<span>${availability}</span>` : ''}</div>
      <p>Enter your delivery address on the partner site to check service and menu availability.</p>
      <div class="partner-links">${deliveryPartners.map((partner) => `<a class="button partner-${partner.className}" href="${partner.url}" target="_blank" rel="noopener noreferrer">${partner.name} ${icon('arrow-up-right')}</a>`).join('')}</div>
    </div>
  </article>`;
}

export function branchResultsView(ranked, state) {
  return `<div class="results-heading branch-results-heading"><div><h2>Nearby branches</h2><p role="status">${ranked.length} sample branches · ${state.mealId ? 'Distance and sample availability' : 'Closest first'}</p></div></div>
    <div class="branch-list">${ranked.map((branch, index) => branchCard(branch, index, branch.id === state.activeBranch)).join('')}</div>`;
}

export function voiceView(latest, selectedBranch) {
  return `<div class="shell module-shell">
    ${moduleHeader('voice', 'Every bida voice matters.', 'Share what you enjoyed and what could be better. Try a comment in English, Filipino or Taglish.')}
    <div class="voice-layout">
      <form class="panel voice-form" id="feedback-form" aria-labelledby="feedback-title" autocomplete="off">
        <h2 id="feedback-title">Share your experience</h2>
        <fieldset class="rating-field">
          <legend>How was it? <span class="optional">Optional</span></legend>
          <div class="stars">${Array.from({ length: 5 }, (_, index) => `<input class="visually-hidden" type="radio" name="rating" id="rating-${index + 1}" value="${index + 1}"><label class="star-button" for="rating-${index + 1}"><span class="visually-hidden">${index + 1} ${index ? 'stars' : 'star'}</span>${icon('star')}</label>`).join('')}
            <button class="text-button clear-rating" type="button" data-action="clear-rating" hidden>Clear rating</button>
          </div>
        </fieldset>
        <div class="field"><label for="feedback-branch">Branch <span class="optional">Optional</span></label>
          <select id="feedback-branch" name="branch">${options([['', 'Choose a sample branch'], ...branchOptions], selectedBranch)}</select>
        </div>
        <div class="field"><div class="field-heading"><label for="feedback-comment">Your feedback</label>
          <button class="text-button" type="button" data-action="fill-example">Try a sample</button></div>
          <textarea id="feedback-comment" name="comment" maxlength="500" rows="5" placeholder="How was your meal or visit?" aria-describedby="feedback-privacy feedback-count"></textarea>
          <p class="character-count" id="feedback-count">0 / 500</p>
        </div>
        <div class="privacy-note" id="feedback-privacy">${icon('shield-check')} <p>Leave out names, contact details, and order numbers. Feedback stays in this tab and clears on reload.</p></div>
        <p class="form-error" id="feedback-error" role="alert" hidden></p>
        <button class="button button-primary" type="submit">Send demo feedback ${icon('arrow-right')}</button>
      </form>
      <aside class="panel feedback-preview tone-voice" id="feedback-preview" aria-label="Feedback analysis">${feedbackPreviewView(latest)}</aside>
    </div>
  </div>`;
}

function sentimentChip(sentiment) {
  return `<span class="sentiment-chip sentiment-${sentiment.toLowerCase()}">${sentiment}</span>`;
}

export function feedbackPreviewView(latest) {
  return `<span class="feature-icon">${icon(latest ? 'check-circle' : 'chart-bar')}</span>
    ${latest ? `<h2 tabindex="-1" id="feedback-result-title">Salamat!</h2>
      <p>Your feedback has been added to this demo session.</p>
      <div class="feedback-labels">${sentimentChip(latest.sentiment)}${latest.topics.map((topic) => `<span class="pill">${topic}</span>`).join('')}</div>
      ${latest.needsReview ? `<p class="review-note">${icon('flag')} Flagged for human review.</p>` : ''}` :
      `<h2>Your feedback in action</h2><p>JolliVoice looks for tone and topics like food quality, delivery, and service. See how the sample comments were grouped.</p>`}
    <a class="button button-outline" href="#dashboard">View feedback dashboard ${icon('arrow-up-right')}</a>`;
}

function countBar(label, count, max, className = '') {
  return `<div class="count-bar ${className}">
    <div class="count-label"><span>${label}</span><strong>${count}</strong></div>
    <div class="bar-track" aria-hidden="true"><span style="width:${count / max * 100}%"></span></div>
  </div>`;
}

function reviewCard(entry, isOpen) {
  const branch = branches.find(({ id }) => id === entry.branchId);
  return `<details class="review-card" id="review-${entry.id}" ${isOpen ? 'open' : ''}>
    <summary>
      <span class="review-text"><strong>${entry.comment ? escapeHtml(entry.comment) : 'Rating only'}</strong>
        <span>${entry.sample ? 'Proposal example' : 'This tab'}${entry.rating ? ` · ${entry.rating}/5 stars` : ''}${branch ? ` · ${branch.name}` : ''}</span></span>
      <span class="review-tags">${entry.needsReview ? '<span class="pill pill-review">Flagged</span>' : ''}${sentimentChip(entry.sentiment)}<span class="pill">${entry.status}</span></span>
      <span class="review-chevron">${icon('caret-down')}</span>
    </summary>
    <form class="review-form" data-review-id="${entry.id}">
      ${entry.needsReview ? `<p class="review-note">${icon('flag')} This entry needs a human check.</p>` : ''}
      <div class="form-row">
        <div class="field"><label for="sentiment-${entry.id}">Sentiment</label><select id="sentiment-${entry.id}" name="sentiment">${options(sentiments.map((label) => [label, label]), entry.sentiment)}</select></div>
        <div class="field"><label for="status-${entry.id}">Review status</label><select id="status-${entry.id}" name="status">${options(['Pending', 'Reviewed', 'Resolved'].map((label) => [label, label]), entry.status)}</select></div>
      </div>
      <fieldset class="topic-field"><legend>Topics</legend>
        <div class="topic-options">${topics.map((topic) => `<label><input type="checkbox" name="topics" value="${topic}" ${entry.topics.includes(topic) ? 'checked' : ''}> ${topic}</label>`).join('')}</div>
      </fieldset>
      <button type="submit" class="button button-primary">Save review ${icon('check')}</button>
    </form>
  </details>`;
}

export function dashboardView(entries, openId, notice) {
  const sampleCount = entries.filter((entry) => entry.sample).length;
  const reviewed = entries.filter((entry) => entry.status !== 'Pending').length;
  const resolved = entries.filter((entry) => entry.status === 'Resolved').length;
  const topicCounts = topics.map((topic) => [topic, entries.filter((entry) => entry.topics.includes(topic)).length]).sort((a, b) => b[1] - a[1]);
  return `<div class="shell module-shell">
    ${moduleHeader('voice', 'Feedback dashboard', 'Review the demo’s sentiment and topics, correct labels, and update case status.')}
    <p class="dashboard-sample">${icon('flask')} ${sampleCount} illustrative comments from the proposal · ${entries.length - sampleCount} added in this tab</p>
    <div class="dashboard-stats">
      ${[['chat-circle-text', 'Feedback entries', entries.length], ['check-circle', 'Reviewed cases', reviewed], ['flag', 'Resolved cases', resolved]].map(([symbol, label, value]) => `<div class="panel stat-card"><span class="feature-icon tone-voice">${icon(symbol)}</span><div><strong>${value}</strong><span>${label}</span></div></div>`).join('')}
    </div>
    <div class="dashboard-charts">
      <section class="panel chart-panel"><h2>Sentiment distribution</h2>${sentiments.map((sentiment) => countBar(sentiment, entries.filter((entry) => entry.sentiment === sentiment).length, Math.max(entries.length, 1), `bar-${sentiment.toLowerCase()}`)).join('')}</section>
      <section class="panel chart-panel"><h2>Recurring topics</h2>${topicCounts.map(([topic, count]) => countBar(topic, count, Math.max(topicCounts[0][1], 1))).join('')}</section>
    </div>
    <section class="review-queue" aria-labelledby="queue-heading">
      <div class="results-heading"><div><h2 id="queue-heading">Review queue</h2><p>${entries.length - reviewed} pending ${entries.length - reviewed === 1 ? 'case' : 'cases'}</p></div></div>
      <p id="review-notice" class="review-notice" role="status" ${notice ? '' : 'hidden'}>${notice ? icon('check-circle') + ' Review saved.' : ''}</p>
      ${entries.map((entry) => reviewCard(entry, entry.id === openId)).join('')}
    </section>
  </div>`;
}
