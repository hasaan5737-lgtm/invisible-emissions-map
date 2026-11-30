'use strict';

const get = (id) => document.getElementById(id);
const sector = get('sector');
const country = get('country');
const search = get('search');
const sourceList = get('source-list');
const detail = get('source-detail');

const groups = new Map([
  ['Oil and gas', { className: 'oil', color: '#ffc474' }],
  ['Coal', { className: 'coal', color: '#b1a6ff' }],
  ['Waste', { className: 'waste', color: '#5fe6c3' }],
]);
const sectorGroup = (source) => groups.has(source.sector) ? source.sector : 'Coal';
const statusLabels = { Y: 'Yes', N: 'No' };
const integer = new Intl.NumberFormat('en');
const flux = new Intl.NumberFormat('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const utcDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

let records = [];
let selected = null;
let map;
let activeMarkers;
const markers = new Map();
const listButtons = new Map();

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function createMap() {
  const notice = get('map-notice');
  const mapElement = get('map');
  if (!window.L) {
    notice.textContent = 'The map could not load. Use the source list to explore the data.';
    notice.hidden = false;
    mapElement.hidden = true;
    return;
  }

  map = L.map(mapElement, {
    scrollWheelZoom: false,
    minZoom: 0,
    maxZoom: 18,
    zoomSnap: 0.25,
    zoomAnimation: !reducedMotion.matches,
    fadeAnimation: !reducedMotion.matches,
    inertia: !reducedMotion.matches,
    maxBounds: [[-85, -180], [85, 180]],
    maxBoundsViscosity: 1,
  }).setView([23, 6], 2);
  map.attributionControl.setPrefix('<a href="https://leafletjs.com/">Leaflet</a>');
  map.attributionControl.addAttribution('Land: <a href="https://www.naturalearthdata.com/">Natural Earth</a>');
  const landPane = map.createPane('land');
  landPane.style.zIndex = '180';
  landPane.style.pointerEvents = 'none';

  fetch('assets/land-110m.json')
    .then((response) => {
      if (!response.ok) throw new Error('Land outline request failed');
      return response.json();
    })
    .then((land) => L.geoJSON(land, {
      pane: 'land',
      interactive: false,
      style: { color: '#45615e', fillColor: '#263f40', fillOpacity: 1, weight: 1 },
    }).addTo(map))
    .catch(() => { mapElement.classList.add('no-outline'); });

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    noWrap: true,
    keepBuffer: 1,
  }).on('tileerror', () => {
    if (!notice.hidden) return;
    notice.textContent = 'Some OpenStreetMap tiles are unavailable. You can still use the markers and source list.';
    notice.hidden = false;
  }).addTo(map);
  activeMarkers = L.layerGroup().addTo(map);
}

function createMarker(source) {
  const point = [source.latitude, source.longitude];
  const group = sectorGroup(source);
  const icon = L.divIcon({
    className: 'methane-marker',
    html: element('span', 'marker-dot ' + groups.get(group).className),
    iconSize: [26, 26],
  });
  const marker = L.marker(point, {
    icon,
    title: source.sourceId + ' · ' + source.country + ' · ' + group,
    alt: source.sourceId + ', ' + source.country + ', ' + group,
    riseOnHover: true,
  });
  marker.on('add', () => {
    const node = marker.getElement();
    node.setAttribute('aria-label', marker.options.alt);
    node.setAttribute('aria-pressed', String(selected === source));
    node.addEventListener('keydown', (event) => {
      if (event.key !== ' ') return;
      event.preventDefault();
      selectSource(source, 'marker');
    });
  });
  marker.on('click', () => selectSource(source, 'marker'));
  return marker;
}

function updateSelection() {
  for (const [source, button] of listButtons) {
    button.setAttribute('aria-pressed', String(source === selected));
  }

  for (const [source, marker] of markers) {
    const active = source === selected;
    const node = marker.getElement();
    if (node) node.setAttribute('aria-pressed', String(active));
    marker.setZIndexOffset(active ? 1000 : 0);
  }
}

function clearSelection() {
  selected = null;
  detail.hidden = true;
  detail.replaceChildren();
  updateSelection();
}

function selectSource(source, origin) {
  selected = source;
  updateSelection();

  const top = element('div', 'detail-top');
  const title = element('h3', '', source.sourceId);
  title.tabIndex = -1;
  const close = element('button', 'close-detail', '×');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close source details');
  close.addEventListener('click', () => {
    clearSelection();
    const target = origin === 'marker' ? markers.get(source)?.getElement() : listButtons.get(source);
    target?.focus();
  });
  top.append(title, close);
  const subtitle = element('p', 'detail-subtitle', source.country + ' · ' + source.sector);

  const values = [
    ['Potential source type', source.potentialSourceType],
    ['Coordinates', source.latitude + ', ' + source.longitude],
    ['Average annual flux rate', flux.format(source.annualFluxTph) + ' t CH₄/h'],
    ['Estimated annual methane emissions', integer.format(source.estimatedAnnualEmissionsT) + ' t CH₄'],
    ['Detected plumes since 2024', integer.format(source.plumeCountSince2024)],
    ['Last observed plume', utcDate.format(new Date(source.lastDetectionUtc)) + ' UTC'],
    ['At least one plume notified?', statusLabels[source.notified]],
    ['Feedback received?', statusLabels[source.feedback] ?? 'Not available'],
  ];
  const fields = element('dl', 'detail-fields');
  for (const [label, value] of values) {
    const row = element('div');
    row.append(element('dt', '', label), element('dd', '', value));
    fields.append(row);
  }
  detail.replaceChildren(top, subtitle, fields,
    element('p', 'detail-note', 'Flux is a rolling 12-month mean over attributed plumes. Emissions can vary between observations.'));
  detail.hidden = false;

  if (origin === 'list') {
    map?.panTo([source.latitude, source.longitude], { animate: !reducedMotion.matches });
    title.focus();
  } else {
    title.focus({ preventScroll: true });
    if (window.matchMedia('(max-width: 760px)').matches) {
      title.scrollIntoView({ block: 'nearest' });
    }
  }
}

function renderResults() {
  const query = search.value.trim().toUpperCase();
  const matching = records.filter((source) =>
    (!sector.value || sectorGroup(source) === sector.value) &&
    (!country.value || source.country === country.value) &&
    source.sourceId.toUpperCase().includes(query)
  );

  if (!matching.includes(selected)) clearSelection();
  sourceList.replaceChildren();
  listButtons.clear();
  activeMarkers?.clearLayers();
  get('empty').hidden = matching.length > 0;
  get('result-count').textContent = 'Showing ' + matching.length + ' of ' + records.length + ' sources';

  for (const source of matching) {
    const item = element('li');
    const button = element('button', 'source-button');
    button.type = 'button';
    const group = sectorGroup(source);
    const icon = element('span', 'dot ' + groups.get(group).className);
    icon.setAttribute('aria-hidden', 'true');
    const label = element('span');
    label.append(element('strong', '', source.sourceId),
      element('small', '', source.country + ' · ' + source.sector));
    const arrow = element('span', 'source-arrow arrow-icon');
    arrow.setAttribute('aria-hidden', 'true');
    button.append(icon, label, arrow);
    button.addEventListener('click', () => selectSource(source, 'list'));
    item.append(button);
    sourceList.append(item);
    listButtons.set(source, button);
    if (activeMarkers) activeMarkers.addLayer(markers.get(source));
  }
  updateSelection();
}

function fillSnapshot(countries) {
  get('hero-sources').textContent = records.length;
  get('hero-countries').textContent = countries.length;
  get('snapshot-total').textContent = records.length + ' sources across ' + countries.length + ' countries';
  for (const [group, appearance] of groups) {
    const count = records.filter((source) => sectorGroup(source) === group).length;
    const item = element('li');
    const label = element('span', '', group);
    const number = element('strong', '', count + ' sources');
    const track = element('span', 'bar-track');
    const bar = element('span', 'bar ' + appearance.className);
    bar.style.width = (count / records.length * 100) + '%';
    track.setAttribute('aria-hidden', 'true');
    track.append(bar);
    item.append(label, number, track);
    get('sector-breakdown').append(item);
  }

  const notified = records.filter((source) => source.notified === 'Y');
  get('notified-summary').textContent = notified.length + ' of ' + records.length +
    ' sources in this November snapshot had at least one associated plume notified.';
  get('unnotified-summary').textContent = (records.length - notified.length) +
    ' sources had no associated plume notification recorded.';
  for (const [code, label] of [['Y', 'Feedback received'], ['N', 'Explicitly no feedback'], [null, 'Status unavailable']]) {
    const row = element('div');
    row.append(element('dt', '', label),
      element('dd', '', notified.filter((source) => source.feedback === code).length));
    get('response-counts').append(row);
  }
}

async function loadSources() {
  try {
    const response = await fetch('data/methane-sources.json');
    if (!response.ok) throw new Error('Source request failed');
    records = await response.json();
  } catch {
    get('data-error').hidden = false;
    for (const id of ['result-count', 'snapshot-total', 'notified-summary']) {
      get(id).textContent = 'Source data unavailable.';
    }
    return;
  }

  const countries = [...new Set(records.map((source) => source.country))].sort((a, b) => a.localeCompare(b, 'en'));
  for (const name of countries) country.add(new Option(name, name));
  for (const control of [sector, country, search, get('reset')]) control.disabled = false;
  if (map) {
    for (const source of records) markers.set(source, createMarker(source));
    map.fitBounds(records.map((source) => [source.latitude, source.longitude]), {
      padding: [22, 22],
      maxZoom: 2,
      animate: false,
    });
  }
  fillSnapshot(countries);
  renderResults();

  sector.addEventListener('change', renderResults);
  country.addEventListener('change', renderResults);
  search.addEventListener('input', renderResults);
  get('filters').addEventListener('submit', (event) => event.preventDefault());
  get('filters').addEventListener('reset', () => {
    clearSelection();
    requestAnimationFrame(renderResults);
  });
}

createMap();
loadSources();
