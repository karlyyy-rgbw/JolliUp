import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/dm-sans';
import '@phosphor-icons/web/bold';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './styles.css';

import { areas, branches, meals, sampleComments } from './catalog.js';
import { classifyFeedback, rankBranches, rankMeals, redactFeedback, sentiments, topics } from './algorithms.js';
import {
  aboutView, branchResultsView, dashboardView, features, feedbackPreviewView, footerView,
  headerView, homeView, icon, locationNotice, matchView, mealResultsView, nearView, voiceView,
} from './views.js';

const main = document.querySelector('#main-content');
const header = document.querySelector('#site-header');
const dialog = document.querySelector('#about-dialog');
const mapTiles = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const metroBounds = L.latLngBounds([14.498, 120.946], [14.643, 121.094]);

const defaultPreferences = () => ({ budget: '', category: '', occasion: '', diners: '', branchId: '' });

function initialState() {
  return {
    preferences: defaultPreferences(),
    rankedMeals: null,
    near: { areaId: 'makati', mealId: '', activeBranch: '', notice: '', deviceOrigin: null, locating: false },
    feedback: sampleComments.map((comment, index) => ({
      id: `sample-${index + 1}`, comment, ...classifyFeedback(comment, 0),
      status: 'Pending', sample: true, rating: 0, branchId: '',
    })),
    feedbackBranch: '',
    latestFeedbackId: '',
    nextFeedbackId: 1,
    sampleIndex: 0,
  };
}

let state = initialState();
let route = 'home';
let map;
let markerLayer;
let originLayer;
let locationRequest = 0;

document.querySelector('#site-footer').innerHTML = footerView();
dialog.innerHTML = aboutView();

function currentRoute() {
  const hash = window.location.hash.slice(1);
  return Object.hasOwn(features, hash) || hash === 'dashboard' ? hash : 'home';
}

function navigate(next) {
  if (currentRoute() === next) renderPage(true);
  else window.location.hash = next;
}

function renderPage(focusTitle = false) {
  map?.remove();
  map = undefined;
  route = currentRoute();
  header.innerHTML = headerView(route);

  if (route === 'match') {
    main.innerHTML = matchView(state.preferences, state.rankedMeals);
  } else if (route === 'near') {
    const ranked = rankedBranches();
    main.innerHTML = nearView(state.near, ranked);
    mountMap(ranked);
    updateLocationControls();
  } else if (route === 'voice') {
    const latest = state.feedback.find((entry) => entry.id === state.latestFeedbackId);
    main.innerHTML = voiceView(latest, state.feedbackBranch);
  } else if (route === 'dashboard') {
    main.innerHTML = dashboardView(state.feedback);
  } else {
    main.innerHTML = homeView();
  }

  const pageName = features[route]?.name ?? (route === 'dashboard' ? 'Feedback dashboard' : 'Saya, made for you');
  document.title = `JolliSmart | ${pageName}`;
  if (focusTitle) {
    window.scrollTo(0, 0);
    document.querySelector('#page-title').focus({ preventScroll: true });
  }
}

function refreshMealResults() {
  document.querySelector('#meal-results').innerHTML = mealResultsView(state.rankedMeals, state.preferences);
  document.querySelector('#meal-results-title').focus();
}

function submitPreferences(form) {
  const fields = new FormData(form);
  state.preferences = {
    budget: fields.get('budget') ? Number(fields.get('budget')) : '',
    category: fields.get('category'),
    occasion: fields.get('occasion'),
    diners: fields.get('diners') ? Number(fields.get('diners')) : '',
    branchId: fields.get('branch'),
  };
  const branch = branches.find(({ id }) => id === state.preferences.branchId);
  state.rankedMeals = Object.values(state.preferences).some(Boolean)
    ? rankMeals(meals, { ...state.preferences, branch }) : null;
  refreshMealResults();
}

function branchOrigin() {
  return state.near.deviceOrigin ?? areas[state.near.areaId].coordinates;
}

function rankedBranches() {
  const ranked = rankBranches(branches, branchOrigin(), state.near.mealId);
  if (!ranked.some(({ id }) => id === state.near.activeBranch)) {
    state.near.activeBranch = ranked[0]?.id ?? '';
  }
  return ranked;
}

function mountMap(ranked) {
  map = L.map('branch-map', {
    zoomControl: false, scrollWheelZoom: false, maxBounds: metroBounds.pad(1),
    minZoom: 11, maxZoom: 17, zoomSnap: 0.5, preferCanvas: true,
  });
  map.attributionControl.setPrefix(false);
  const tileLayer = L.tileLayer(mapTiles, {
    attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a>',
  }).addTo(map);
  tileLayer.once('tileerror', () => {
    const mapNote = document.querySelector('#map-note');
    if (mapNote) mapNote.innerHTML += ' Some map tiles are unavailable. Branch pins and distances are still available.';
  });
  L.control.zoom({ position: 'topright' }).addTo(map);
  map.fitBounds(L.latLngBounds(ranked.map(({ coordinates }) => coordinates)), { padding: [34, 44], maxZoom: 13 });
  markerLayer = L.layerGroup().addTo(map);
  originLayer = L.layerGroup().addTo(map);
  updateMarkers(ranked);
}

function updateMarkers(ranked) {
  markerLayer.clearLayers();
  originLayer.clearLayers();
  if (metroBounds.contains(branchOrigin())) {
    L.circleMarker(branchOrigin(), { radius: 7, color: '#fff', weight: 3, fillColor: '#236c6b', fillOpacity: 1, interactive: false }).addTo(originLayer);
  }
  ranked.forEach((branch, index) => {
    const active = branch.id === state.near.activeBranch;
    const marker = L.marker(branch.coordinates, {
      title: `Jollibee ${branch.name}`,
      autoPanOnFocus: false,
      icon: L.divIcon({
        className: `map-marker${active ? ' map-marker-active' : ''}`,
        html: `<span class="pin-shape"><span>${index + 1}</span></span>`,
        iconSize: [33, 33], iconAnchor: [16, 32],
      }),
      zIndexOffset: active ? 100 : 0,
    }).addTo(markerLayer).on('click', () => selectBranch(branch.id, true));
    marker.getElement().setAttribute('aria-label', `Select Jollibee ${branch.name}`);
  });
}

function refreshBranches() {
  if (route !== 'near') return;
  const ranked = rankedBranches();
  document.querySelector('#branch-results').innerHTML = branchResultsView(ranked, state.near);
  updateMarkers(ranked);
  updateLocationControls();
}

function selectBranch(id, fromMap = false) {
  const activeId = state.near.activeBranch === id && !fromMap ? '' : id;
  state.near.activeBranch = activeId;
  if (activeId) state.feedbackBranch = activeId;
  const ranked = rankBranches(branches, branchOrigin(), state.near.mealId);
  document.querySelector('#branch-results').innerHTML = branchResultsView(ranked, state.near);
  updateMarkers(ranked);
  document.querySelector(`#branch-${id} .branch-select`)?.focus({ preventScroll: !fromMap });
}

function updateLocationControls() {
  if (route !== 'near') return;
  const locateButton = document.querySelector('#locate-button');
  const message = document.querySelector('#location-notice');
  const areaSelect = document.querySelector('#search-area');
  const deviceOption = areaSelect.querySelector('option[value="device"]');
  if (state.near.deviceOrigin) {
    if (!deviceOption) areaSelect.prepend(new Option('Device location', 'device'));
    areaSelect.value = 'device';
  } else {
    deviceOption?.remove();
    areaSelect.value = state.near.areaId;
  }
  locateButton.disabled = state.near.locating;
  locateButton.innerHTML = `${icon('crosshair')} ${state.near.locating ? 'Locating…' : 'Use my location'}`;
  message.innerHTML = locationNotice(state.near);
}

function useDeviceLocation() {
  if (!navigator.geolocation || !window.isSecureContext) {
    state.near.notice = 'Device location is unavailable here. Choose a Metro Manila area to continue.';
    updateLocationControls();
    return;
  }

  const request = ++locationRequest;
  state.near.locating = true;
  state.near.notice = 'Waiting for location permission…';
  updateLocationControls();
  navigator.geolocation.getCurrentPosition(({ coords }) => {
    if (request !== locationRequest) return;
    state.near.locating = false;
    const origin = [coords.latitude, coords.longitude];
    if (rankBranches(branches, origin, '').every((branch) => branch.distance > 35)) {
      state.near.deviceOrigin = null;
      state.near.notice = 'Your location is outside the demo area. Choose a Metro Manila area to continue.';
    } else {
      state.near.deviceOrigin = origin;
      state.near.notice = '';
    }
    state.near.activeBranch = '';
    refreshBranches();
  }, (error) => {
    if (request !== locationRequest) return;
    state.near.locating = false;
    state.near.deviceOrigin = null;
    state.near.activeBranch = '';
    state.near.notice = error.code === 1
      ? 'Location permission was declined. You can still search by area.'
      : 'Your location could not be found. Choose an area to continue.';
    refreshBranches();
  }, { timeout: 10000, maximumAge: 0, enableHighAccuracy: false });
}

function updateFeedbackForm(form) {
  document.querySelector('#feedback-count').textContent = `${form.elements.comment.value.length} / 500`;
  form.querySelector('[data-action="clear-rating"]').hidden = !form.elements.rating.value;
  document.querySelector('#feedback-error').hidden = true;
}

function submitFeedback(form) {
  const fields = new FormData(form);
  const comment = redactFeedback(fields.get('comment'));
  const rating = Number(fields.get('rating'));
  if (!comment.replaceAll('[removed]', '').trim() && !rating) {
    const error = document.querySelector('#feedback-error');
    error.textContent = 'Add a rating or a comment without personal details.';
    error.hidden = false;
    form.elements.comment.focus();
    return;
  }

  const entry = {
    id: `session-${state.nextFeedbackId++}`, comment, rating, branchId: fields.get('branch'),
    ...classifyFeedback(comment, rating), status: 'Pending', sample: false,
  };
  state.feedback.unshift(entry);
  state.latestFeedbackId = entry.id;
  form.reset();
  updateFeedbackForm(form);
  document.querySelector('#feedback-preview').innerHTML = feedbackPreviewView(entry);
  document.querySelector('#feedback-result-title').focus();
}

function saveReview(form) {
  const entry = state.feedback.find(({ id }) => id === form.dataset.reviewId);
  if (!entry) return;
  const fields = new FormData(form);
  const sentiment = fields.get('sentiment');
  const status = fields.get('status');
  if (!sentiments.includes(sentiment) || !['Pending', 'Reviewed', 'Resolved'].includes(status)) return;
  entry.sentiment = sentiment;
  entry.topics = fields.getAll('topics').filter((topic) => topics.includes(topic));
  entry.status = status;
  if (status !== 'Pending') entry.needsReview = false;
  main.innerHTML = dashboardView(state.feedback, entry.id, true);
  document.querySelector(`#review-${entry.id} summary`).focus();
}

function toggleNavigation(button, open = button.getAttribute('aria-expanded') === 'false') {
  button.setAttribute('aria-expanded', String(open));
  button.innerHTML = icon(open ? 'x' : 'list');
  document.querySelector('#site-nav').toggleAttribute('data-open', open);
}

document.addEventListener('click', (event) => {
  const control = event.target.closest('[data-action]');
  if (!control) return;
  switch (control.dataset.action) {
    case 'about':
      dialog.showModal();
      break;
    case 'reset-demo':
      state = initialState();
      locationRequest++;
      dialog.close();
      navigate('home');
      break;
    case 'toggle-nav':
      toggleNavigation(control);
      break;
    case 'reset-meals':
      state.preferences = defaultPreferences();
      state.rankedMeals = null;
      for (const name of ['budget', 'category', 'occasion', 'diners', 'branch']) control.form.elements[name].value = '';
      refreshMealResults();
      break;
    case 'full-menu':
      state.rankedMeals = null;
      refreshMealResults();
      break;
    case 'set-budget':
      control.form.elements.budget.value = control.dataset.amount;
      control.form.elements.budget.focus();
      break;
    case 'edit-meal-filters':
      document.querySelector('#meal-budget').focus();
      break;
    case 'select-meal':
      state.near.mealId = control.dataset.id;
      state.near.activeBranch = state.preferences.branchId || '';
      navigate('near');
      break;
    case 'select-branch':
      selectBranch(control.dataset.id);
      break;
    case 'locate':
      useDeviceLocation();
      break;
    case 'fill-example':
      control.form.elements.comment.value = sampleComments[(state.sampleIndex++ + 4) % sampleComments.length];
      updateFeedbackForm(control.form);
      control.form.elements.comment.focus();
      break;
    case 'clear-rating':
      control.form.querySelector('input[name="rating"]:checked').checked = false;
      updateFeedbackForm(control.form);
      control.form.querySelector('input[name="rating"]').focus();
      break;
  }
});

main.addEventListener('submit', (event) => {
  event.preventDefault();
  const form = event.target;
  if (form.id === 'meal-form') submitPreferences(form);
  if (form.id === 'feedback-form') submitFeedback(form);
  if (form.dataset.reviewId) saveReview(form);
});

main.addEventListener('change', (event) => {
  const field = event.target;
  if (field.id === 'search-area' && Object.hasOwn(areas, field.value)) {
    locationRequest++;
    Object.assign(state.near, { areaId: field.value, deviceOrigin: null, activeBranch: '', notice: '', locating: false });
    refreshBranches();
  }
  if (field.id === 'near-meal') {
    Object.assign(state.near, { mealId: field.value, activeBranch: '' });
    refreshBranches();
  }
  if (field.name === 'rating') updateFeedbackForm(field.form);
});

main.addEventListener('input', (event) => {
  if (event.target.id === 'feedback-comment') updateFeedbackForm(event.target.form);
});

document.addEventListener('keydown', (event) => {
  const toggle = header.querySelector('.mobile-toggle[aria-expanded="true"]');
  if (event.key === 'Escape' && toggle && !dialog.open) {
    toggleNavigation(toggle, false);
    toggle.focus();
  }
});

document.querySelector('.skip-link').addEventListener('click', (event) => {
  event.preventDefault();
  main.focus();
});

window.addEventListener('hashchange', () => renderPage(true));
renderPage();
