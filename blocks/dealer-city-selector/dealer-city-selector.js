import {
  DEALER_LOCATOR_CONFIG,
  getDealerLocatorCityMasterUrl,
  resolveDealerLocatorApiUrl,
} from '../../scripts/config.js';
import { fetchDealerLocatorApi } from '../../scripts/price-api.js';
import {
  getSelectedDealerCity,
  setSelectedDealerCity,
} from '../../scripts/dealer-city-session.js';

const BLOCK = 'dealer-city-selector';

const SETTINGS = {
  defaults: {
    heading: 'Locate us everywhere',
    headingHighlight: '',
    subheading: 'Find our experience centres, authorized dealers and service centres across India.',
    popularCityLabel: 'Explore popular cities',
    cityPlaceholder: 'Search for your city',
  },
  // Same order as the fields in _dealer-city-selector.json (used for single-cell rows).
  fieldOrder: [
    'heading',
    'headinghighlight',
    'subheading',
    'cityapi',
    'popularcitylabel',
    'popularcityapi',
    'defaultcityname',
  ],
  legacyFieldOrder: [
    'heading',
    'subheading',
    'cityapi',
    'popularcitylabel',
    'popularcityapi',
    'defaultcityname',
  ],
  maxSuggestions: 50,
  iconSize: 84,
};

/**
 * Reads authored values from the block rows (key/value rows or model-ordered rows).
 */
function readAuthorConfig(block) {
  const config = {};
  const rows = [...block.children];
  const fieldOrder = rows.length === SETTINGS.legacyFieldOrder.length
    ? SETTINGS.legacyFieldOrder
    : SETTINGS.fieldOrder;
  rows.forEach((row, index) => {
    const cells = [...row.children];
    if (!cells.length) return;
    const isPair = cells.length > 1;
    const key = isPair
      ? cells[0].textContent.trim().toLowerCase().replace(/[^a-z0-9]/g, '')
      : fieldOrder[index];
    const value = (isPair ? cells[1] : cells[0]).textContent.trim();
    if (key && value) config[key] = value;
  });
  return config;
}

/**
 * Resolves authored values with defaults.
 */
function resolveSettings(authored) {
  return {
    heading: authored.heading || SETTINGS.defaults.heading,
    headingHighlight: authored.headinghighlight || SETTINGS.defaults.headingHighlight,
    subheading: authored.subheading || SETTINGS.defaults.subheading,
    cityApi: authored.cityapi || undefined,
    popularCityLabel: authored.popularcitylabel || SETTINGS.defaults.popularCityLabel,
    popularCityApi: authored.popularcityapi
      || DEALER_LOCATOR_CONFIG.API_ENDPOINTS.popularCitiesApi,
    defaultCityName: authored.defaultcityname || '',
  };
}

/**
 * Creates a DOM element with an optional class and text.
 */
function createElement(tag, className, text = '') {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

/**
 * Finds a city in a list by ID, falling back to the city name.
 */
function findCity(city, list) {
  if (!city) return null;
  const id = String(city.id || '').toUpperCase();
  const name = String(city.cityName || '').toLowerCase();
  return list.find((entry) => id && entry.id.toUpperCase() === id)
    || list.find((entry) => name && entry.cityName.toLowerCase() === name)
    || null;
}

/**
 * Loads the city master and normalizes it.
 */
async function loadCities(settings) {
  const url = getDealerLocatorCityMasterUrl(settings.cityApi);
  const payload = await fetchDealerLocatorApi(url);
  if (!Array.isArray(payload)) throw new Error('City master response is not an array.');
  return payload.filter((city) => city?.cityName && city?.id).map((city) => ({
    id: String(city.id).trim(),
    cityName: String(city.cityName).trim(),
    stateName: String(city.stateName || ''),
    countryName: String(city.countryName || ''),
  }));
}

/**
 * Extracts popular cities (with icons) from the dealership finder node of the AEM page JSON.
 */
function getPopularCities(payload) {
  const findFinder = (value) => {
    if (!value || typeof value !== 'object') return null;
    if (value.dealershipfinder) return value.dealershipfinder;
    return Object.values(value).map(findFinder).find(Boolean) || null;
  };
  const items = findFinder(payload)?.items;
  const collection = items?.item || items;
  let records = [];
  if (Array.isArray(collection)) {
    records = collection;
  } else if (collection?.cityName) {
    records = [collection];
  } else {
    records = Object.values(collection || {}).filter(
      (item) => item && typeof item === 'object' && item.cityName,
    );
  }
  return records.filter((item) => item?.cityName).map((item) => ({
    cityName: String(item.cityName).trim(),
    id: String(item.id || '').trim(),
    cityIcon: String(item.cityIcon || '').trim(),
  }));
}

/**
 * Loads popular cities from the AEM content endpoint.
 */
async function loadPopularCities(settings) {
  const url = resolveDealerLocatorApiUrl(settings.popularCityApi);
  if (!url) throw new Error('Popular cities API URL could not be resolved.');
  return getPopularCities(await fetchDealerLocatorApi(url));
}

/**
 * Returns the settled value, or the fallback when the request failed.
 */
function valueOr(result, fallback) {
  return result.status === 'fulfilled' ? result.value : fallback;
}

/**
 * Builds the city search input and its suggestion list.
 */
function buildCityPicker() {
  const wrapper = createElement('div', `${BLOCK}__city`);
  const inputWrap = createElement('div', `${BLOCK}__input-wrap`);
  const input = createElement('input', `${BLOCK}__city-input`);
  input.type = 'search';
  input.name = 'city';
  input.placeholder = SETTINGS.defaults.cityPlaceholder;
  input.setAttribute('role', 'combobox');
  input.setAttribute('aria-label', SETTINGS.defaults.cityPlaceholder);
  input.setAttribute('aria-autocomplete', 'list');
  input.setAttribute('aria-expanded', 'false');
  input.setAttribute('aria-controls', `${BLOCK}-city-options`);
  input.setAttribute('autocomplete', 'off');
  const searchIcon = createElement('span', `${BLOCK}__search-icon`);
  searchIcon.setAttribute('aria-hidden', 'true');
  const suggestions = createElement('ul', `${BLOCK}__suggestions`);
  suggestions.id = `${BLOCK}-city-options`;
  suggestions.hidden = true;
  suggestions.setAttribute('role', 'listbox');
  inputWrap.append(input, searchIcon);
  wrapper.append(inputWrap, suggestions);
  return { wrapper, input, suggestions };
}

/**
 * Builds the popular cities section. Cards are rendered once cities load.
 */
function buildPopularSection(label) {
  const wrapper = createElement('div', `${BLOCK}__popular`);
  const title = createElement('h2', `${BLOCK}__popular-label`, label);
  const list = createElement('ul', `${BLOCK}__popular-list`);
  wrapper.append(title, list);
  wrapper.hidden = true;
  return { wrapper, list };
}

/**
 * Renders the popular city cards with their icons.
 */
function renderPopularCities(list, cities) {
  list.replaceChildren(...cities.map((city) => {
    const item = createElement('li', `${BLOCK}__popular-item`);
    const button = createElement('button', `${BLOCK}__city-card`);
    button.type = 'button';
    button.dataset.cityId = city.id;
    button.dataset.cityName = city.cityName;
    button.setAttribute('aria-pressed', 'false');
    const icon = createElement('span', `${BLOCK}__city-icon`);
    const iconUrl = city.cityIcon ? resolveDealerLocatorApiUrl(city.cityIcon) : '';
    if (iconUrl) {
      const image = createElement('img', `${BLOCK}__city-image`);
      image.src = iconUrl;
      image.alt = '';
      image.width = SETTINGS.iconSize;
      image.height = SETTINGS.iconSize;
      image.loading = 'lazy';
      image.decoding = 'async';
      icon.append(image);
    }
    button.append(icon, createElement('span', `${BLOCK}__city-name`, city.cityName));
    item.append(button);
    return item;
  }));
}

/**
 * Decorates the dealer-city-selector block.
 */
export default async function decorate(block) {
  const settings = resolveSettings(readAuthorConfig(block));

  const container = createElement('div', `${BLOCK}__container`);
  const intro = createElement('div', `${BLOCK}__intro`);
  const heading = createElement('h1', `${BLOCK}__heading`, settings.heading);
  if (settings.headingHighlight) {
    heading.append(
      document.createTextNode(' '),
      createElement('span', `${BLOCK}__heading-highlight`, settings.headingHighlight),
    );
  }
  intro.append(
    heading,
    createElement('h3', `${BLOCK}__subheading`, settings.subheading),
  );
  const picker = buildCityPicker();
  const popular = buildPopularSection(settings.popularCityLabel);
  const status = createElement('p', `${BLOCK}__error`);
  status.setAttribute('role', 'status');
  status.hidden = true;
  container.append(intro, picker.wrapper, popular.wrapper, status);
  block.replaceChildren(container);

  let cities = [];

  const showStatus = (message) => {
    status.textContent = message;
    status.hidden = !message;
  };

  const closeSuggestions = () => {
    picker.suggestions.hidden = true;
    picker.input.setAttribute('aria-expanded', 'false');
  };

  const applySelection = (city) => {
    picker.input.value = city.cityName;
    closeSuggestions();
    const selectedId = city.id.toUpperCase();
    popular.list.querySelectorAll('button').forEach((button) => {
      const isActive = Boolean(selectedId) && button.dataset.cityId.toUpperCase() === selectedId;
      button.classList.toggle('is-active', isActive);
      button.setAttribute('aria-pressed', String(isActive));
    });
    setSelectedDealerCity(city);
    // eslint-disable-next-line no-console
    console.info('[dealer-city-selector] Selected city:', {
      id: city.id,
      cityName: city.cityName,
    });
  };

  const selectCity = (city) => {
    const match = findCity(city, cities) || (city?.id ? city : null);
    if (match) applySelection(match);
  };

  const focusOption = (option, fallback) => {
    if (option) option.focus();
    else fallback.focus();
  };

  const renderSuggestions = (query) => {
    const normalized = query.trim().toLowerCase();
    const matches = cities
      .filter((city) => city.cityName.toLowerCase().includes(normalized))
      .slice(0, SETTINGS.maxSuggestions);
    picker.suggestions.replaceChildren(...matches.map((city) => {
      const option = createElement('li', `${BLOCK}__suggestion`, city.cityName);
      option.setAttribute('role', 'option');
      option.tabIndex = 0;
      option.addEventListener('click', () => selectCity(city));
      option.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          selectCity(city);
        } else if (event.key === 'ArrowDown') {
          event.preventDefault();
          focusOption(option.nextElementSibling, option);
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          focusOption(option.previousElementSibling, picker.input);
        } else if (event.key === 'Escape') {
          closeSuggestions();
          picker.input.focus();
        }
      });
      return option;
    }));
    picker.suggestions.hidden = matches.length === 0;
    picker.input.setAttribute('aria-expanded', String(matches.length > 0));
  };

  picker.input.addEventListener('focus', () => renderSuggestions(picker.input.value));
  picker.input.addEventListener('input', () => renderSuggestions(picker.input.value));
  picker.input.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeSuggestions();
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      picker.suggestions.querySelector('[role="option"]')?.focus();
    }
    if (event.key === 'Enter') {
      const first = picker.suggestions.querySelector('[role="option"]');
      if (first) first.click();
    }
  });
  document.addEventListener('click', (event) => {
    if (!picker.wrapper.contains(event.target)) closeSuggestions();
  });

  popular.list.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-city-id]');
    if (!button) return;
    selectCity({ id: button.dataset.cityId, cityName: button.dataset.cityName });
  });

  const [cityResult, popularResult] = await Promise.allSettled([
    loadCities(settings),
    loadPopularCities(settings),
  ]);

  cities = valueOr(cityResult, []);
  const popularCities = valueOr(popularResult, []).map((popularCity) => ({
    ...(findCity(popularCity, cities) || popularCity),
    cityIcon: popularCity.cityIcon,
  }));

  renderPopularCities(popular.list, popularCities);
  popular.wrapper.hidden = popularCities.length === 0;

  if (!cities.length) showStatus('City list is currently unavailable.');

  const defaultName = settings.defaultCityName.toLowerCase();
  const byName = (list) => list.find((city) => city.cityName.toLowerCase() === defaultName);
  const initialCity = getSelectedDealerCity()
    || (defaultName && (byName(cities) || byName(popularCities)))
    || null;
  if (initialCity) selectCity(initialCity);
}
