// // /* eslint-disable no-console */
// // import CONFIG, { getAPIEndpoint } from '../../scripts/config.js';
// // import { fetchApi, getPriceDetails } from '../../scripts/price-api.js';
// // import {
// //   findDefaultModel,
// //   getProductModels,
// //   getSessionSelectedModel,
// // } from '../../scripts/product-model-api.js';

// // const SETTINGS = {
// //   classes: {
// //     root: 'vida-dealer-locator',
// //     intro: 'vida-dealer-locator__intro',
// //     heading: 'vida-dealer-locator__heading',
// //     subheading: 'vida-dealer-locator__subheading',
// //     city: 'vida-dealer-locator__city',
// //     cityInput: 'vida-dealer-locator__city-input',
// //     suggestions: 'vida-dealer-locator__suggestions',
// //     popular: 'vida-dealer-locator__popular',
// //     popularLabel: 'vida-dealer-locator__popular-label',
// //     popularList: 'vida-dealer-locator__popular-list',
// //     price: 'vida-dealer-locator__price',
// //     priceCopy: 'vida-dealer-locator__price-copy',
// //     priceTitle: 'vida-dealer-locator__price-title',
// //     modelSelect: 'vida-dealer-locator__model-select',
// //     priceValue: 'vida-dealer-locator__price-value',
// //     infoButton: 'vida-dealer-locator__info-button',
// //     breakdown: 'vida-dealer-locator__breakdown',
// //     breakdownHeader: 'vida-dealer-locator__breakdown-header',
// //     breakdownGrid: 'vida-dealer-locator__breakdown-grid',
// //     breakdownCard: 'vida-dealer-locator__breakdown-card',
// //     breakdownRow: 'vida-dealer-locator__breakdown-row',
// //     breakdownLink: 'vida-dealer-locator__breakdown-link',
// //     note: 'vida-dealer-locator__note',
// //     error: 'vida-dealer-locator__error',
// //   },
// //   defaults: {
// //     heading: 'Locate us everywhere',
// //     subheading: 'Find our experience centres, authorized dealers and service'
// //       + ' centres across India.',
// //     priceTitle: 'Effective price in your city',
// //     cityPlaceholder: 'Search for your city',
// //     priceUnavailable: 'Price currently unavailable',
// //     currency: '₹',
// //   },
// //   selectors: {
// //     close: '[data-price-close]',
// //   },
// //   priceLabels: {
// //     exShowroom: 'Ex. Showroom',
// //     rto: 'RTO',
// //     stateSubsidy: 'State Subsidy',
// //     insurance: 'Insurance',
// //     purchaseSubsidy: 'Purchase subsidy',
// //     roadTax: 'Road-tax benefits',
// //     registration: 'Registration benefits',
// //     detailedOnRoad: 'View detailed on-road price',
// //     detailedSubsidy: 'View detailed EV subsidy price',
// //     note: '*Note - Effective price after applicable offers & subsidies.',
// //     subsidyNote: '**Note - State subsidy reimbursement can be collected from'
// //       + ' the State directly.',
// //   },
// // };

// // /**
// //  * Reads authored key/value rows from the EDS block table.
// //  */
// // function readAuthorConfig(block) {
// //   const config = {};
// //   [...block.children].forEach((row) => {
// //     const cells = [...row.children];
// //     if (cells.length < 2) return;
// //     const key = cells[0].textContent.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
// //     const value = cells[1].textContent.trim();
// //     if (key && value) config[key] = value;
// //   });
// //   return config;
// // }

// // /**
// //  * Resolves authored values and API paths with global configuration fallbacks.
// //  */
// // function resolveSettings(authored) {
// //   return {
// //     heading: authored.heading || SETTINGS.defaults.heading,
// //     subheading: authored.subheading || SETTINGS.defaults.subheading,
// //     priceTitle: authored.pricesectiontitle || SETTINGS.defaults.priceTitle,
// //     cityApi: authored.cityapi || CONFIG.API_ENDPOINTS.cityMasterApi,
// //     popularCityApi: authored.popularcityapi || CONFIG.API_ENDPOINTS.popularCitiesApi,
// //     priceMasterApi: authored.pricemasterapi || CONFIG.API_ENDPOINTS.priceMasterApi,
// //     detailedPriceApiPrefix: authored.pricedistributionapiprefix
// //       || CONFIG.API_ENDPOINTS.detailedPriceApiPrefix,
// //     cityPlaceholder: authored.cityplaceholder || SETTINGS.defaults.cityPlaceholder,
// //   };
// // }

// // /**
// //  * Creates a DOM element and applies optional class and text safely.
// //  */
// // function createElement(tag, className, text = '') {
// //   const element = document.createElement(tag);
// //   if (className) element.className = className;
// //   if (text) element.textContent = text;
// //   return element;
// // }

// // /**
// //  * Formats numeric API amounts as Indian rupee values.
// //  */
// // function formatPrice(value) {
// //   const numericAmount = Number(value);
// //   if (!Number.isFinite(numericAmount) || numericAmount < 0) return '—';
// //   return `${SETTINGS.defaults.currency}${Math.round(numericAmount).toLocaleString('en-IN')}`;
// // }

// // /**
// //  * Converts API amount strings into usable numeric values.
// //  */
// // function amount(value) {
// //   if (value === null || value === undefined || value === '' || value === '-') return null;
// //   const parsed = Number(String(value).replace(/,/g, '').replace(/[^\d.-]/g, ''));
// //   return Number.isFinite(parsed) ? parsed : null;
// // }

// // /**
// //  * Loads the city master and normalizes city names and IDs.
// //  */
// // async function loadCities(settings) {
// //   const url = CONFIG.getCityMasterUrl(settings.cityApi);
// //   const payload = await fetchApi(url);
// //   if (!Array.isArray(payload)) throw new Error('City master response is not an array.');
// //   return payload.filter((city) => city?.cityName && city?.id).map((city) => ({
// //     cityName: String(city.cityName).trim(),
// //     id: String(city.id).trim(),
// //     stateName: String(city.stateName || ''),
// //   }));
// // }

// // /**
// //  * Extracts popular cities from the dealership finder component in the AEM page JSON.
// //  */
// // function getPopularCities(payload) {
// //   const findFinder = (value) => {
// //     if (!value || typeof value !== 'object') return null;
// //     if (value.dealershipfinder) return value.dealershipfinder;
// //     return Object.values(value).map(findFinder).find(Boolean) || null;
// //   };
// //   const items = findFinder(payload)?.items;
// //   const collection = items?.item || items;
// //   let records = [];
// //   if (Array.isArray(collection)) {
// //     records = collection;
// //   } else if (collection?.cityName) {
// //     records = [collection];
// //   } else {
// //     records = Object.values(collection || {}).filter(
// //       (item) => item && typeof item === 'object' && item.cityName,
// //     );
// //   }
// //   return records.filter((item) => item?.cityName).map((item) => ({
// //     cityName: String(item.cityName).trim(),
// //     id: String(item.id || '').trim(),
// //   }));
// // }

// // /**
// //  * Loads popular cities from the environment-specific AEM content endpoint.
// //  */
// // async function loadPopularCities(settings) {
// //   const url = getAPIEndpoint(settings.popularCityApi);
// //   if (!url) throw new Error('Popular cities API URL could not be resolved.');
// //   return getPopularCities(await fetchApi(url));
// // }

// // /**
// //  * Finds a matching city record from the city master by ID or city name.
// //  */
// // function findCity(city, cities) {
// //   if (!city) return null;
// //   return cities.find((entry) => entry.id.toUpperCase() === String(city.id).toUpperCase())
// //     || cities.find((entry) => entry.cityName.toLowerCase() === city.cityName.toLowerCase())
// //     || null;
// // }

// // /**
// //  * Loads the detailed distribution for the selected city, sf_id and sku.
// //  */
// // async function loadDetailedBreakdown(cityName, sfId, sku, prefix) {
// //   const url = CONFIG.getDetailedPriceUrl(cityName, sfId, sku, prefix);
// //   if (!url) return null;
// //   const payload = await fetchApi(url);
// //   const row = Array.isArray(payload) ? payload[0] : payload;
// //   return row && typeof row === 'object' ? row : null;
// // }

// // /**
// //  * Maps raw detailed API fields to the price-breakdown display rows.
// //  */
// // function mapBreakdown(raw, fallback) {
// //   const data = raw || {};
// //   const fallbackData = fallback || {};
// //   const exShowroom = amount(data.ex_showroom_price ?? data.taxable_exshowroom_price)
// //     ?? fallbackData.exShowroom;
// //   const rto = amount(data.rto_amount ?? data.rto ?? data.registration_amount);
// //   const stateSubsidy = amount(data.state_subsidy_amount ?? data.state_subsidy)
// //     ?? fallbackData.stateSubsidy;
// //   const insurance = amount(data.insurance_amount ?? data.insurance);
// //   const purchaseSubsidy = amount(data.pmedrive_subsidy_amount ?? data.fame_subsidy_amount
// //     ?? data.emps_subsidy_amount ?? data.govt_subsidy_amount) ?? fallbackData.pmDrive;
// //   const roadTax = amount(data.road_tax_benefit ?? data.road_tax_amount);
// //   const registration = amount(data.registration_benefit ?? data.registration_benefits);
// //   const effective = amount(data.effective_onroad_price ?? data.effective_price)
// //     ?? fallbackData.effective;
// //   return {
// //     effective,
// //     onRoad: [
// //       [SETTINGS.priceLabels.exShowroom, exShowroom],
// //       [SETTINGS.priceLabels.rto, rto],
// //       [SETTINGS.priceLabels.stateSubsidy, stateSubsidy],
// //       [SETTINGS.priceLabels.insurance, insurance],
// //     ],
// //     subsidy: [
// //       [SETTINGS.priceLabels.purchaseSubsidy, purchaseSubsidy],
// //       [SETTINGS.priceLabels.roadTax, roadTax],
// //       [SETTINGS.priceLabels.registration, registration],
// //     ],
// //   };
// // }

// // /**
// //  * Creates the city search input, dropdown and accessible suggestion list.
// //  */
// // function buildCityPicker(settings) {
// //   const wrapper = createElement('div', SETTINGS.classes.city);
// //   const inputWrap = createElement('div', 'vida-dealer-locator__input-wrap');
// //   const input = createElement('input', SETTINGS.classes.cityInput);
// //   input.type = 'search';
// //   input.placeholder = settings.cityPlaceholder;
// //   input.setAttribute('aria-label', 'Search for your city');
// //   input.setAttribute('autocomplete', 'off');
// //   input.setAttribute('aria-expanded', 'false');
// //   input.setAttribute('aria-controls', 'vida-dealer-locator-city-options');
// //   const searchIcon = createElement('span', 'vida-dealer-locator__search-icon', '⌕');
// //   searchIcon.setAttribute('aria-hidden', 'true');
// //   const suggestions = createElement('ul', SETTINGS.classes.suggestions);
// //   suggestions.id = 'vida-dealer-locator-city-options';
// //   suggestions.hidden = true;
// //   suggestions.setAttribute('role', 'listbox');
// //   inputWrap.append(input, searchIcon);
// //   wrapper.append(inputWrap, suggestions);
// //   return { wrapper, input, suggestions };
// // }

// // /**
// //  * Creates the popular-city container. Chips are rendered once cities load.
// //  */
// // function buildPopularCities() {
// //   const wrapper = createElement('div', SETTINGS.classes.popular);
// //   const label = createElement('span', SETTINGS.classes.popularLabel, 'Popular cities -');
// //   const list = createElement('div', SETTINGS.classes.popularList);
// //   wrapper.append(label, list);
// //   wrapper.hidden = true;
// //   return { wrapper, list };
// // }

// // /**
// //  * Renders the popular-city chip buttons.
// //  */
// // function renderPopularChips(list, cities) {
// //   list.replaceChildren(...cities.map((city) => {
// //     const button = createElement('button', 'vida-dealer-locator__city-chip', city.cityName);
// //     button.type = 'button';
// //     button.dataset.cityId = city.id;
// //     button.dataset.cityName = city.cityName;
// //     return button;
// //   }));
// // }

// // /**
// //  * Builds the info toggle button for the breakdown panel.
// //  */
// // function buildInfoButton() {
// //   const info = createElement('button', SETTINGS.classes.infoButton, 'i');
// //   info.type = 'button';
// //   info.dataset.priceInfo = 'true';
// //   info.setAttribute('aria-label', 'View price breakdown');
// //   info.setAttribute('aria-expanded', 'false');
// //   return info;
// // }

// // /**
// //  * Builds the breakdown panel header with its close button.
// //  */
// // function buildBreakdownHeader() {
// //   const header = createElement('div', SETTINGS.classes.breakdownHeader);
// //   const close = createElement('button', 'vida-dealer-locator__close', '×');
// //   close.type = 'button';
// //   close.dataset.priceClose = 'true';
// //   close.setAttribute('aria-label', 'Close price breakdown');
// //   header.append(createElement('h3', '', 'Price Breakdown'), close);
// //   return header;
// // }

// // /**
// //  * Builds the price cards and their detailed breakdown disclosure panel.
// //  */
// // function buildPriceSection(settings) {
// //   const section = createElement('section', SETTINGS.classes.price);
// //   const copy = createElement('div', SETTINGS.classes.priceCopy);
// //   const title = createElement('p', SETTINGS.classes.priceTitle, settings.priceTitle);
// //   const modelSelect = createElement('select', SETTINGS.classes.modelSelect);
// //   modelSelect.setAttribute('aria-label', 'Select model');
// //   const priceSide = createElement('div', 'vida-dealer-locator__price-side');
// //   const price = createElement('strong', SETTINGS.classes.priceValue, '—');
// //   const info = buildInfoButton();
// //   const panel = createElement('div', SETTINGS.classes.breakdown);
// //   panel.hidden = true;
// //   panel.setAttribute('aria-label', 'Price breakdown');
// //   const grid = createElement('div', SETTINGS.classes.breakdownGrid);
// //   const note = createElement('p', SETTINGS.classes.note, SETTINGS.priceLabels.note);
// //   const subsidyNote = createElement(
// //     'p', SETTINGS.classes.note, SETTINGS.priceLabels.subsidyNote,
// //   );
// //   panel.append(buildBreakdownHeader(), grid, note, subsidyNote);
// //   copy.append(title, modelSelect);
// //   priceSide.append(price, info);
// //   section.append(copy, priceSide, panel);
// //   return {
// //     section, modelSelect, price, info, panel, grid,
// //   };
// // }

// // /**
// //  * Renders two groups of itemized price values into the breakdown panel.
// //  */
// // function renderBreakdown(grid, breakdown) {
// //   const groups = [
// //     {
// //       title: 'On-road price',
// //       rows: breakdown?.onRoad || [],
// //       link: SETTINGS.priceLabels.detailedOnRoad,
// //     },
// //     {
// //       title: 'EV subsidy',
// //       rows: breakdown?.subsidy || [],
// //       link: SETTINGS.priceLabels.detailedSubsidy,
// //     },
// //   ];
// //   grid.replaceChildren(...groups.map((group) => {
// //     const card = createElement('div', SETTINGS.classes.breakdownCard);
// //     card.append(createElement('h4', '', group.title));
// //     group.rows.forEach(([label, value]) => {
// //       const row = createElement('div', SETTINGS.classes.breakdownRow);
// //       row.append(
// //         createElement('span', '', label),
// //         createElement('span', '', formatPrice(value)),
// //       );
// //       card.append(row);
// //     });
// //     card.append(createElement('span', SETTINGS.classes.breakdownLink, group.link));
// //     return card;
// //   }));
// // }

// // /**
// //  * Returns the settled value, or the fallback after logging a failure.
// //  */
// // function valueOr(result, fallback, label) {
// //   if (result.status === 'fulfilled') return result.value;
// //   console.error(`VIDA dealer locator: ${label} failed.`, result.reason);
// //   return fallback;
// // }

// // /**
// //  * Decorates the block, wires interactions and refreshes prices on selection changes.
// //  */
// // export default async function decorate(block) {
// //   const settings = resolveSettings(readAuthorConfig(block));
// //   const root = createElement('div', SETTINGS.classes.root);
// //   const intro = createElement('div', SETTINGS.classes.intro);
// //   const heading = createElement('h2', SETTINGS.classes.heading, settings.heading);
// //   const subheading = createElement('p', SETTINGS.classes.subheading, settings.subheading);
// //   intro.append(heading, subheading);

// //   const picker = buildCityPicker(settings);
// //   const popular = buildPopularCities();
// //   const price = buildPriceSection(settings);
// //   const status = createElement('p', SETTINGS.classes.error);
// //   status.setAttribute('role', 'status');
// //   status.hidden = true;
// //   root.append(intro, picker.wrapper, popular.wrapper, price.section, status);
// //   block.replaceChildren(root);

// //   let cities = [];
// //   let models = [];
// //   let selectedCity = null;
// //   let selectedModel = null;
// //   let selectedSfId = '';
// //   let selectedSku = '';
// //   let priceRequest = 0;

// //   /**
// //    * Shows or clears the status message.
// //    */
// //   const showStatus = (message) => {
// //     status.textContent = message;
// //     status.hidden = !message;
// //   };

// //   /**
// //    * Loads the price for the current city and model and updates the visible amount.
// //    */
// //   const updatePrice = async () => {
// //     if (!selectedCity || !selectedModel) return;
// //     priceRequest += 1;
// //     const requestId = priceRequest;
// //     price.price.textContent = 'Loading…';
// //     showStatus('');

// //     try {
// //       const master = await getPriceDetails(selectedCity, selectedModel, {
// //         priceMasterApi: settings.priceMasterApi,
// //         detailedPriceApiPrefix: settings.detailedPriceApiPrefix,
// //       });
// //       if (requestId !== priceRequest) return;

// //       const detailed = await loadDetailedBreakdown(
// //         selectedCity.cityName,
// //         selectedSfId,
// //         selectedSku,
// //         settings.detailedPriceApiPrefix,
// //       ).catch((error) => {
// //         console.warn('VIDA dealer locator: detailed price request failed.', error);
// //         return null;
// //       });
// //       if (requestId !== priceRequest) return;

// //       const breakdown = mapBreakdown(detailed, master?.breakdown);
// //       price.price.textContent = breakdown.effective !== null
// //         ? formatPrice(breakdown.effective)
// //         : SETTINGS.defaults.priceUnavailable;
// //       renderBreakdown(price.grid, breakdown);
// //     } catch (error) {
// //       if (requestId !== priceRequest) return;
// //       price.price.textContent = SETTINGS.defaults.priceUnavailable;
// //       showStatus('Unable to load pricing at the moment. Please try again.');
// //       console.error('VIDA dealer locator: price lookup failed.', error);
// //     }
// //   };

// //   /**
// //    * Stores the selected model's sf_id and sku, then syncs the dropdown.
// //    */
// //   const selectModel = (model) => {
// //     selectedModel = model;
// //     selectedSfId = model.sfId;
// //     selectedSku = model.sku;
// //     price.modelSelect.value = model.sfId;
// //   };

// //   /**
// //    * Updates the selected city, input value and active popular-city chip.
// //    */
// //   const selectCity = (city) => {
// //     selectedCity = findCity(city, cities);
// //     if (!selectedCity) return;
// //     picker.input.value = selectedCity.cityName;
// //     picker.suggestions.hidden = true;
// //     picker.input.setAttribute('aria-expanded', 'false');
// //     popular.list.querySelectorAll('button').forEach((button) => {
// //       const isActive = button.dataset.cityId === selectedCity.id;
// //       button.classList.toggle('is-active', isActive);
// //       button.setAttribute('aria-pressed', String(isActive));
// //     });
// //     updatePrice();
// //   };

// //   /**
// //    * Shows a filtered list of city suggestions below the search field.
// //    */
// //   const renderSuggestions = (query) => {
// //     const normalized = query.trim().toLowerCase();
// //     const matches = cities.filter((city) => city.cityName.toLowerCase().includes(normalized));
// //     picker.suggestions.replaceChildren(...matches.map((city) => {
// //       const option = createElement('li', 'vida-dealer-locator__suggestion', city.cityName);
// //       option.setAttribute('role', 'option');
// //       option.tabIndex = 0;
// //       option.addEventListener('click', () => selectCity(city));
// //       option.addEventListener('keydown', (event) => {
// //         if (event.key === 'Enter' || event.key === ' ') {
// //           event.preventDefault();
// //           selectCity(city);
// //         }
// //       });
// //       return option;
// //     }));
// //     picker.suggestions.hidden = matches.length === 0;
// //     picker.input.setAttribute('aria-expanded', String(matches.length > 0));
// //   };

// //   picker.input.addEventListener('focus', () => renderSuggestions(picker.input.value));
// //   picker.input.addEventListener('input', () => renderSuggestions(picker.input.value));
// //   picker.input.addEventListener('keydown', (event) => {
// //     if (event.key === 'Escape') {
// //       picker.suggestions.hidden = true;
// //       picker.input.setAttribute('aria-expanded', 'false');
// //     }
// //     if (event.key === 'Enter') {
// //       const first = picker.suggestions.querySelector('[role="option"]');
// //       if (first) first.click();
// //     }
// //   });
// //   document.addEventListener('click', (event) => {
// //     if (!picker.wrapper.contains(event.target)) {
// //       picker.suggestions.hidden = true;
// //       picker.input.setAttribute('aria-expanded', 'false');
// //     }
// //   });

// //   popular.list.addEventListener('click', (event) => {
// //     const button = event.target.closest('button[data-city-id]');
// //     if (!button) return;
// //     selectCity({ id: button.dataset.cityId, cityName: button.dataset.cityName });
// //   });

// //   price.modelSelect.addEventListener('change', () => {
// //     const model = models.find((entry) => entry.sfId === price.modelSelect.value);
// //     if (!model) return;
// //     selectModel(model);
// //     updatePrice();
// //   });

// //   price.info.addEventListener('click', () => {
// //     const isOpen = !price.panel.hidden;
// //     price.panel.hidden = isOpen;
// //     price.info.setAttribute('aria-expanded', String(!isOpen));
// //   });
// //   price.panel.querySelector(SETTINGS.selectors.close).addEventListener('click', () => {
// //     price.panel.hidden = true;
// //     price.info.setAttribute('aria-expanded', 'false');
// //   });

// //   const [cityResult, modelResult, popularResult] = await Promise.allSettled([
// //     loadCities(settings),
// //     getProductModels(),
// //     loadPopularCities(settings),
// //   ]);

// //   cities = valueOr(cityResult, [], 'city master');
// //   models = valueOr(modelResult, [], 'product models');
// //   const popularCities = valueOr(popularResult, [], 'popular cities').map((popularCity) => (
// //     cities.find((city) => (
// //       city.id.toUpperCase() === popularCity.id.toUpperCase()
// //       || city.cityName.toLowerCase() === popularCity.cityName.toLowerCase()
// //     )) || popularCity
// //   ));

// //   renderPopularChips(popular.list, popularCities);
// //   popular.wrapper.hidden = popularCities.length === 0;

// //   price.modelSelect.replaceChildren(...models.map((model) => {
// //     const option = createElement('option', '', model.label);
// //     option.value = model.sfId;
// //     return option;
// //   }));

// //   const defaultModel = findDefaultModel(models, getSessionSelectedModel());
// //   if (defaultModel) selectModel(defaultModel);

// //   if (cities.length) {
// //     const defaultCity = cities.find((city) => city.cityName.toLowerCase() === 'delhi')
// //       || cities[0];
// //     selectCity(defaultCity);
// //   } else {
// //     showStatus('City list is currently unavailable.');
// //   }

// //   if (!models.length) showStatus('Product models are currently unavailable.');
// // }

// /* eslint-disable no-console */
// import {
//   DEALER_LOCATOR_CONFIG,
//   getDealerLocatorCityMasterUrl,
//   getDealerLocatorDetailedPriceUrl,
//   getDealerLocatorPriceMasterUrl,
//   getDealerLocatorVx2ContentUrl,
//   resolveDealerLocatorApiUrl,
// } from '../../scripts/config.js';
// import {
//   fetchDealerLocatorApi,
//   getDealerLocatorPriceDetails,
// } from '../../scripts/price-api.js';
// import {
//   getProductModelsWithVariants,
//   getSessionSelectedModel,
//   onSelectedModelChange,
//   setSelectedModel,
// } from '../../scripts/product-model-api.js';

// const SETTINGS = {
//   classes: {
//     intro: 'vida-dealer-locator__intro',
//     heading: 'vida-dealer-locator__heading',
//     subheading: 'vida-dealer-locator__subheading',
//     city: 'vida-dealer-locator__city',
//     cityInput: 'vida-dealer-locator__city-input',
//     suggestions: 'vida-dealer-locator__suggestions',
//     popular: 'vida-dealer-locator__popular',
//     popularLabel: 'vida-dealer-locator__popular-label',
//     popularList: 'vida-dealer-locator__popular-list',
//     price: 'vida-dealer-locator__price',
//     priceCopy: 'vida-dealer-locator__price-copy',
//     priceTitle: 'vida-dealer-locator__price-title',
//     modelPicker: 'vida-dealer-locator__model-picker',
//     modelSelect: 'vida-dealer-locator__model-select',
//     modelOptions: 'vida-dealer-locator__model-options',
//     modelOption: 'vida-dealer-locator__model-option',
//     priceValue: 'vida-dealer-locator__price-value',
//     infoButton: 'vida-dealer-locator__info-button',
//     breakdown: 'vida-dealer-locator__breakdown',
//     breakdownHeader: 'vida-dealer-locator__breakdown-header',
//     breakdownBody: 'vida-dealer-locator__breakdown-body',
//     breakdownRow: 'vida-dealer-locator__breakdown-row',
//     breakdownTotal: 'vida-dealer-locator__breakdown-total',
//     note: 'vida-dealer-locator__note',
//     error: 'vida-dealer-locator__error',
//   },
//   defaults: {
//     heading: 'Locate us everywhere',
//     subheading: 'Find our experience centres, authorized dealers and service centres across India.',
//     priceTitle: 'Effective price in your city',
//     cityPlaceholder: 'Search for your city',
//     priceUnavailable: 'Price currently unavailable',
//     currency: '₹',
//     popularCityLabel: 'Popular cities',
//     popularCityLabelMobile:
//       'Search for your city or select from the popular cities below to explore nearby VIDA dealerships.',
//   },
//   selectors: {
//     close: '[data-price-close]',
//   },
//   // Used only until / unless the vx2 content API provides the labels.
//   fallbackLabels: {
//     title: 'Price Breakdown',
//     exShowroom: 'Ex. Showroom',
//     pmDrive: 'PM E-Drive Subsidy',
//     stateSubsidy: 'State Subsidy',
//     discounts: 'Current Discounts',
//     effective: 'Effective Price',
//   },
// };

// /**
//  * Reads authored key/value rows from the EDS block table.
//  */
// function readAuthorConfig(block) {
//   const config = {};
//   [...block.children].forEach((row) => {
//     const cells = [...row.children];
//     if (cells.length < 2) return;
//     const key = cells[0].textContent.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
//     const value = cells[1].textContent.trim();
//     if (key && value) config[key] = value;
//   });
//   return config;
// }

// /**
//  * Resolves authored values and API paths with global configuration fallbacks.
//  */
// function resolveSettings(authored) {
//   return {
//     heading: authored.heading || SETTINGS.defaults.heading,
//     subheading: authored.subheading || SETTINGS.defaults.subheading,
//     priceTitle: authored.pricesectiontitle || SETTINGS.defaults.priceTitle,
//     cityApi: authored.cityapi || undefined,
//     popularCityApi: authored.popularcityapi
//       || DEALER_LOCATOR_CONFIG.API_ENDPOINTS.popularCitiesApi,
//     priceMasterApi: authored.pricemasterapi || undefined,
//     detailedPriceApiPrefix: authored.pricedistributionapiprefix
//       || undefined,
//     vx2ContentApi: authored.vx2contentapi
//       || DEALER_LOCATOR_CONFIG.API_ENDPOINTS.vx2ContentApi,
//     cityPlaceholder: authored.cityplaceholder || SETTINGS.defaults.cityPlaceholder,
//     popularCityLabel: authored.popularcitylabel || SETTINGS.defaults.popularCityLabel,
//     popularCityLabelMobile: authored.popularcitylabelmobile
//       || SETTINGS.defaults.popularCityLabelMobile,
//   };
// }

// /**
//  * Creates a DOM element and applies optional class and text safely.
//  */
// function createElement(tag, className, text = '') {
//   const element = document.createElement(tag);
//   if (className) element.className = className;
//   if (text) element.textContent = text;
//   return element;
// }

// /**
//  * Formats numeric API amounts as Indian rupee values.
//  */
// function formatPrice(value) {
//   const numericAmount = Number(value);
//   if (value === null || value === undefined) return '—';
//   if (!Number.isFinite(numericAmount) || numericAmount < 0) return '—';
//   return `${SETTINGS.defaults.currency}${Math.round(numericAmount).toLocaleString('en-IN')}`;
// }

// /**
//  * Recursively finds the first object stored under the given key.
//  */
// function findNode(node, key) {
//   if (!node || typeof node !== 'object') return null;
//   if (node[key] && typeof node[key] === 'object') return node[key];
//   return Object.keys(node).reduce(
//     (found, childKey) => found || findNode(node[childKey], key),
//     null,
//   );
// }

// /**
//  * Loads the city master and normalizes city names and IDs.
//  */
// async function loadCities(settings) {
//   const url = getDealerLocatorCityMasterUrl(settings.cityApi);
//   const payload = await fetchDealerLocatorApi(url);
//   if (!Array.isArray(payload)) throw new Error('City master response is not an array.');
//   return payload.filter((city) => city?.cityName && city?.id).map((city) => ({
//     cityName: String(city.cityName).trim(),
//     id: String(city.id).trim(),
//     stateName: String(city.stateName || ''),
//   }));
// }

// /**
//  * Extracts popular cities from the dealership finder component in the AEM page JSON.
//  */
// function getPopularCities(payload) {
//   const findFinder = (value) => {
//     if (!value || typeof value !== 'object') return null;
//     if (value.dealershipfinder) return value.dealershipfinder;
//     return Object.values(value).map(findFinder).find(Boolean) || null;
//   };
//   const items = findFinder(payload)?.items;
//   const collection = items?.item || items;
//   let records = [];
//   if (Array.isArray(collection)) {
//     records = collection;
//   } else if (collection?.cityName) {
//     records = [collection];
//   } else {
//     records = Object.values(collection || {}).filter(
//       (item) => item && typeof item === 'object' && item.cityName,
//     );
//   }
//   return records.filter((item) => item?.cityName).map((item) => ({
//     cityName: String(item.cityName).trim(),
//     id: String(item.id || '').trim(),
//   }));
// }

// /**
//  * Loads popular cities from the environment-specific AEM content endpoint.
//  */
// async function loadPopularCities(settings) {
//   const url = resolveDealerLocatorApiUrl(settings.popularCityApi);
//   if (!url) throw new Error('Popular cities API URL could not be resolved.');
//   return getPopularCities(await fetchDealerLocatorApi(url));
// }

// /**
//  * Loads the authored price labels and notes (same source the PDP specs block uses).
//  */
// async function loadPriceContent(settings) {
//   const url = getDealerLocatorVx2ContentUrl(settings.vx2ContentApi);
//   if (!url) throw new Error('VX2 content URL could not be resolved.');
//   const payload = await fetchDealerLocatorApi(url);
//   const priceNode = findNode(payload, 'priceandspec') || {};
//   const labelNode = priceNode.label && typeof priceNode.label === 'object'
//     ? priceNode.label
//     : findNode(priceNode, 'label') || priceNode;
//   const read = (value) => (value === null || value === undefined ? '' : String(value).trim());
//   return {
//     labels: {
//       title: read(labelNode.title),
//       exShowroom: read(labelNode.exShowRoomLabel),
//       pmDrive: read(labelNode.pmEDriveLabel),
//       stateSubsidy: read(labelNode.stateSubsidyLabel),
//       discounts: read(labelNode.currentDiscountsLabel),
//       effective: read(labelNode.finalLabel),
//     },
//     notes: [read(labelNode.notesOne), read(labelNode.notesTwo)],
//   };
// }

// /**
//  * Finds a matching city record from the city master by ID or city name.
//  */
// function findCity(city, cities) {
//   if (!city) return null;
//   return cities.find((entry) => entry.id.toUpperCase() === String(city.id).toUpperCase())
//     || cities.find((entry) => entry.cityName.toLowerCase() === city.cityName.toLowerCase())
//     || null;
// }

// /**
//  * Creates the city search input, dropdown and accessible suggestion list.
//  */
// function buildCityPicker(settings) {
//   const wrapper = createElement('div', SETTINGS.classes.city);
//   const inputWrap = createElement('div', 'vida-dealer-locator__input-wrap');
//   const input = createElement('input', SETTINGS.classes.cityInput);
//   input.type = 'search';
//   input.placeholder = settings.cityPlaceholder;
//   input.setAttribute('aria-label', 'Search for your city');
//   input.setAttribute('autocomplete', 'off');
//   input.setAttribute('aria-expanded', 'false');
//   input.setAttribute('aria-controls', 'vida-dealer-locator-city-options');
//   const searchIcon = createElement('span', 'vida-dealer-locator__search-icon', '⌕');
//   searchIcon.setAttribute('aria-hidden', 'true');
//   const suggestions = createElement('ul', SETTINGS.classes.suggestions);
//   suggestions.id = 'vida-dealer-locator-city-options';
//   suggestions.hidden = true;
//   suggestions.setAttribute('role', 'listbox');
//   inputWrap.append(input, searchIcon);
//   wrapper.append(inputWrap, suggestions);
//   return { wrapper, input, suggestions };
// }

// /**
//  * Creates the popular-city container. Chips are rendered once cities load.
//  */
// function buildPopularCities(settings) {
//   const wrapper = createElement('div', SETTINGS.classes.popular);
//   const label = createElement('span', SETTINGS.classes.popularLabel);
//   const desktopLabel = createElement(
//     'span',
//     'vida-dealer-locator__popular-label-desktop',
//     settings.popularCityLabel,
//   );
//   const mobileLabel = createElement(
//     'span',
//     'vida-dealer-locator__popular-label-mobile',
//     settings.popularCityLabelMobile,
//   );
//   label.append(desktopLabel, mobileLabel);
//   const list = createElement('div', SETTINGS.classes.popularList);
//   wrapper.append(label, list);
//   wrapper.hidden = true;
//   return { wrapper, list };
// }

// /**
//  * Renders the popular-city chip buttons.
//  */
// function renderPopularChips(list, cities) {
//   list.replaceChildren(...cities.map((city) => {
//     const button = createElement('button', 'vida-dealer-locator__city-chip', city.cityName);
//     button.type = 'button';
//     button.dataset.cityId = city.id;
//     button.dataset.cityName = city.cityName;
//     return button;
//   }));
// }

// function sortModels(models) {
//   const lastLabels = ['vx2 plus knight edition', 'vida dirt.e k3'];
//   return [
//     ...models.filter((model) => !lastLabels.includes(model.label.toLowerCase())),
//     ...lastLabels.flatMap((label) => (
//       models.filter((model) => model.label.toLowerCase() === label)
//     )),
//   ];
// }

// function fitModelSelect(select, model) {
//   const measurement = createElement('span', '', model.label);
//   const styles = window.getComputedStyle(select);
//   measurement.style.position = 'absolute';
//   measurement.style.visibility = 'hidden';
//   measurement.style.whiteSpace = 'nowrap';
//   measurement.style.font = styles.font;
//   measurement.style.letterSpacing = styles.letterSpacing;
//   select.parentElement.append(measurement);
//   const textWidth = measurement.getBoundingClientRect().width;
//   measurement.remove();
//   select.style.width = `${Math.ceil(textWidth + 24)}px`;
// }

// /**
//  * Builds the info toggle button for the breakdown panel.
//  */
// function buildInfoButton() {
//   const info = createElement('button', SETTINGS.classes.infoButton, 'i');
//   info.type = 'button';
//   info.dataset.priceInfo = 'true';
//   info.setAttribute('aria-label', 'View price breakdown');
//   info.setAttribute('aria-expanded', 'false');
//   return info;
// }

// /**
//  * Builds the price card and the breakdown disclosure panel (content is rendered later).
//  */
// function buildPriceSection(settings) {
//   const section = createElement('section', SETTINGS.classes.price);
//   const copy = createElement('div', SETTINGS.classes.priceCopy);
//   const title = createElement('p', SETTINGS.classes.priceTitle, settings.priceTitle);
//   const modelPicker = createElement('div', SETTINGS.classes.modelPicker);
//   const modelSelect = createElement('button', SETTINGS.classes.modelSelect);
//   const savedModel = getSessionSelectedModel();
//   const initialModelLabel = savedModel?.label || 'VX2 Plus 4.4 kWh';
//   const modelLabel = createElement(
//     'span',
//     'vida-dealer-locator__model-label',
//     initialModelLabel,
//   );
//   modelSelect.type = 'button';
//   modelSelect.setAttribute('aria-label', 'Select model');
//   modelSelect.setAttribute('aria-haspopup', 'listbox');
//   modelSelect.setAttribute('aria-expanded', 'false');
//   modelSelect.title = initialModelLabel;
//   modelSelect.append(modelLabel);
//   const modelOptions = createElement('div', SETTINGS.classes.modelOptions);
//   modelOptions.id = 'vida-dealer-locator-model-options';
//   modelOptions.hidden = true;
//   modelOptions.setAttribute('role', 'listbox');
//   modelSelect.setAttribute('aria-controls', modelOptions.id);
//   modelPicker.append(modelSelect, modelOptions);
//   const priceSide = createElement('div', 'vida-dealer-locator__price-side');
//   const price = createElement('strong', SETTINGS.classes.priceValue, '—');
//   const info = buildInfoButton();
//   const panel = createElement('div', SETTINGS.classes.breakdown);
//   panel.hidden = true;
//   panel.setAttribute('aria-label', SETTINGS.fallbackLabels.title);
//   const body = createElement('div', SETTINGS.classes.breakdownBody);
//   panel.append(body);
//   copy.append(title, modelPicker);
//   priceSide.append(price, info);
//   section.append(copy, priceSide, panel);
//   return {
//     section, modelPicker, modelSelect, modelLabel, modelOptions, price, info, panel, body,
//   };
// }

// /**
//  * Renders header, the five price rows, and notes into the breakdown panel.
//  */
// function renderBreakdown(panel, body, breakdown, content) {
//   const labels = { ...SETTINGS.fallbackLabels };
//   Object.entries(content?.labels || {}).forEach(([key, value]) => {
//     if (value) labels[key] = value;
//   });
//   panel.setAttribute('aria-label', labels.title);

//   const header = createElement('div', SETTINGS.classes.breakdownHeader);
//   const close = createElement('button', 'vida-dealer-locator__close', '×');
//   close.type = 'button';
//   close.dataset.priceClose = 'true';
//   close.setAttribute('aria-label', 'Close price breakdown');
//   header.append(createElement('h3', '', labels.title), close);

//   const rows = [
//     [labels.exShowroom, breakdown?.exShowroom],
//     [labels.pmDrive, breakdown?.pmDrive],
//     [labels.stateSubsidy, breakdown?.stateSubsidy],
//     [labels.discounts, breakdown?.discount],
//   ].map(([label, value]) => {
//     const row = createElement('div', SETTINGS.classes.breakdownRow);
//     row.append(createElement('span', '', label), createElement('strong', '', formatPrice(value)));
//     return row;
//   });

//   const total = createElement('div', SETTINGS.classes.breakdownTotal);
//   total.append(
//     createElement('span', '', labels.effective),
//     createElement('strong', '', formatPrice(breakdown?.effective)),
//   );

//   const notes = (content?.notes || []).filter(Boolean).map((html) => {
//     const note = createElement('p', SETTINGS.classes.note);
//     const parsed = new DOMParser().parseFromString(html, 'text/html');
//     note.append(...parsed.body.childNodes);
//     return note;
//   });

//   body.replaceChildren(header, ...rows, total, ...notes);
// }

// /**
//  * Returns the settled value, or the fallback after logging a failure.
//  */
// function valueOr(result, fallback, label) {
//   if (result.status === 'fulfilled') return result.value;
//   console.error(`VIDA dealer locator: ${label} failed.`, result.reason);
//   return fallback;
// }

// /**
//  * Decorates the block, wires interactions and refreshes prices on selection changes.
//  */
// export default async function decorate(block) {
//   const settings = resolveSettings(readAuthorConfig(block));
//   const root = createElement('div');
//   const intro = createElement('div', SETTINGS.classes.intro);
//   const heading = createElement('h2', SETTINGS.classes.heading, settings.heading);
//   const subheading = createElement('p', SETTINGS.classes.subheading, settings.subheading);
//   intro.append(heading, subheading);

//   const picker = buildCityPicker(settings);
//   const popular = buildPopularCities(settings);
//   const price = buildPriceSection(settings);
//   const status = createElement('p', SETTINGS.classes.error);
//   status.setAttribute('role', 'status');
//   status.hidden = true;
//   root.append(intro, picker.wrapper, popular.wrapper, price.section, status);
//   block.replaceChildren(root);

//   let cities = [];
//   let models = [];
//   let priceContent = null;
//   let lastBreakdown = null;
//   let selectedCity = null;
//   let selectedModel = null;
//   let priceRequest = 0;

//   const showStatus = (message) => {
//     status.textContent = message;
//     status.hidden = !message;
//   };

//   const paintBreakdown = () => {
//     renderBreakdown(price.panel, price.body, lastBreakdown, priceContent);
//   };

//   // Close button is re-created on every render, so use delegation.
//   price.panel.addEventListener('click', (event) => {
//     if (event.target.closest(SETTINGS.selectors.close)) {
//       price.panel.hidden = true;
//       price.info.setAttribute('aria-expanded', 'false');
//     }
//   });

//   /**
//    * Loads the price for the current city and model and updates the visible amount.
//    */
//   const updatePrice = async () => {
//     if (!selectedCity || !selectedModel) return;
//     priceRequest += 1;
//     const requestId = priceRequest;
//     price.price.textContent = 'Loading…';
//     showStatus('');
//     console.info('VIDA dealer locator: resolving selected model and city.', {
//       city: selectedCity,
//       model: selectedModel,
//       itemSfId: selectedModel.sfId,
//       variantSfId: selectedModel.variantSfId,
//       productionApisEnabled: DEALER_LOCATOR_CONFIG.useProductionApis,
//     });

//     try {
//       const priceMasterUrl = getDealerLocatorPriceMasterUrl(settings.priceMasterApi);
//       const detailedPriceUrl = getDealerLocatorDetailedPriceUrl(
//         selectedCity.cityName,
//         selectedModel.sfId,
//         selectedModel.variantSfId,
//         settings.detailedPriceApiPrefix,
//       );
//       console.info('VIDA dealer locator: pricing API URLs.', {
//         priceMasterUrl,
//         detailedPriceUrl,
//       });
//       const priceDetails = await getDealerLocatorPriceDetails(
//         selectedCity,
//         selectedModel,
//         { priceMasterUrl, detailedPriceUrl },
//       );
//       if (requestId !== priceRequest) return;

//       if (priceDetails?.detailedError) {
//         console.warn('VIDA dealer locator: detailed price request failed.', priceDetails.detailedError);
//       }
//       console.info('VIDA dealer locator: matched price-master row.', priceDetails?.masterRow);
//       console.info('VIDA dealer locator: detailed-price response row.', priceDetails?.detailed);
//       lastBreakdown = priceDetails?.breakdown || null;
//       console.info('VIDA dealer locator: mapped price breakdown.', lastBreakdown);
//       price.price.textContent = priceDetails?.breakdown?.effective !== null
//         && priceDetails?.breakdown?.effective !== undefined
//         ? formatPrice(priceDetails.breakdown.effective)
//         : SETTINGS.defaults.priceUnavailable;
//       paintBreakdown();
//     } catch (error) {
//       if (requestId !== priceRequest) return;
//       price.price.textContent = SETTINGS.defaults.priceUnavailable;
//       showStatus('Unable to load pricing at the moment. Please try again.');
//       console.error('VIDA dealer locator: price lookup failed.', error);
//     }
//   };

//   const selectModel = (model) => {
//     selectedModel = model;
//     price.modelLabel.textContent = model.label;
//     price.modelSelect.title = model.label;
//     price.modelOptions.querySelectorAll('[role="option"]').forEach((option) => {
//       const isSelected = option.dataset.modelSfId === model.sfId;
//       option.setAttribute('aria-selected', String(isSelected));
//       option.classList.toggle('is-selected', isSelected);
//     });
//     fitModelSelect(price.modelSelect, model);
//   };

//   window.addEventListener('resize', () => {
//     if (selectedModel) fitModelSelect(price.modelSelect, selectedModel);
//   });

//   const closeModelOptions = () => {
//     price.modelOptions.hidden = true;
//     price.modelSelect.setAttribute('aria-expanded', 'false');
//   };

//   const chooseModel = (model, persist = false) => {
//     if (!model) return;
//     selectModel(model);
//     closeModelOptions();
//     if (persist) setSelectedModel(model);
//     updatePrice();
//   };

//   const selectCity = (city) => {
//     selectedCity = findCity(city, cities);
//     if (!selectedCity) return;
//     picker.input.value = selectedCity.cityName;
//     picker.suggestions.hidden = true;
//     picker.input.setAttribute('aria-expanded', 'false');
//     popular.list.querySelectorAll('button').forEach((button) => {
//       const isActive = button.dataset.cityId === selectedCity.id;
//       button.classList.toggle('is-active', isActive);
//       button.setAttribute('aria-pressed', String(isActive));
//     });
//     updatePrice();
//   };

//   const renderSuggestions = (query) => {
//     const normalized = query.trim().toLowerCase();
//     const matches = cities.filter((city) => city.cityName.toLowerCase().includes(normalized));
//     picker.suggestions.replaceChildren(...matches.map((city) => {
//       const option = createElement('li', 'vida-dealer-locator__suggestion', city.cityName);
//       option.setAttribute('role', 'option');
//       option.tabIndex = 0;
//       option.addEventListener('click', () => selectCity(city));
//       option.addEventListener('keydown', (event) => {
//         if (event.key === 'Enter' || event.key === ' ') {
//           event.preventDefault();
//           selectCity(city);
//         }
//       });
//       return option;
//     }));
//     picker.suggestions.hidden = matches.length === 0;
//     picker.input.setAttribute('aria-expanded', String(matches.length > 0));
//   };

//   picker.input.addEventListener('focus', () => renderSuggestions(picker.input.value));
//   picker.input.addEventListener('input', () => renderSuggestions(picker.input.value));
//   picker.input.addEventListener('keydown', (event) => {
//     if (event.key === 'Escape') {
//       picker.suggestions.hidden = true;
//       picker.input.setAttribute('aria-expanded', 'false');
//     }
//     if (event.key === 'Enter') {
//       const first = picker.suggestions.querySelector('[role="option"]');
//       if (first) first.click();
//     }
//   });
//   document.addEventListener('click', (event) => {
//     if (!picker.wrapper.contains(event.target)) {
//       picker.suggestions.hidden = true;
//       picker.input.setAttribute('aria-expanded', 'false');
//     }
//   });

//   popular.list.addEventListener('click', (event) => {
//     const button = event.target.closest('button[data-city-id]');
//     if (!button) return;
//     selectCity({ id: button.dataset.cityId, cityName: button.dataset.cityName });
//   });

//   price.modelSelect.addEventListener('click', () => {
//     price.modelOptions.hidden = !price.modelOptions.hidden;
//     price.modelSelect.setAttribute('aria-expanded', String(!price.modelOptions.hidden));
//   });

//   price.modelSelect.addEventListener('keydown', (event) => {
//     if (event.key === 'Escape') closeModelOptions();
//     if (event.key === 'ArrowDown') {
//       event.preventDefault();
//       price.modelOptions.hidden = false;
//       price.modelSelect.setAttribute('aria-expanded', 'true');
//       price.modelOptions.querySelector('[role="option"]')?.focus();
//     }
//   });

//   price.modelOptions.addEventListener('click', (event) => {
//     const option = event.target.closest('[role="option"]');
//     if (!option) return;
//     const model = models.find((entry) => entry.sfId === option.dataset.modelSfId);
//     chooseModel(model, true);
//   });

//   price.modelOptions.addEventListener('keydown', (event) => {
//     if (event.key === 'Escape') {
//       closeModelOptions();
//       price.modelSelect.focus();
//     }
//   });

//   document.addEventListener('click', (event) => {
//     if (!price.modelPicker.contains(event.target)) closeModelOptions();
//   });

//   price.info.addEventListener('click', () => {
//     const isOpen = !price.panel.hidden;
//     price.panel.hidden = isOpen;
//     price.info.setAttribute('aria-expanded', String(!isOpen));
//   });

//   paintBreakdown();

//   const [cityResult, modelResult, popularResult, contentResult] = await Promise.allSettled([
//     loadCities(settings),
//     getProductModelsWithVariants(),
//     loadPopularCities(settings),
//     loadPriceContent(settings),
//   ]);

//   cities = valueOr(cityResult, [], 'city master');
//   models = valueOr(modelResult, [], 'product models');
//   priceContent = valueOr(contentResult, null, 'price labels');
//   paintBreakdown();

//   const popularCities = valueOr(popularResult, [], 'popular cities').map((popularCity) => (
//     cities.find((city) => (
//       city.id.toUpperCase() === popularCity.id.toUpperCase()
//       || city.cityName.toLowerCase() === popularCity.cityName.toLowerCase()
//     )) || popularCity
//   ));

//   renderPopularChips(popular.list, popularCities);
//   popular.wrapper.hidden = popularCities.length === 0;

//   models = sortModels(models);
//   price.modelOptions.replaceChildren(...models.map((model) => {
//     const option = createElement('button', SETTINGS.classes.modelOption, model.label);
//     option.type = 'button';
//     option.dataset.modelSfId = model.sfId;
//     option.setAttribute('role', 'option');
//     option.setAttribute('aria-selected', 'false');
//     return option;
//   }));

//   const resolveSessionModel = (sessionModel) => {
//     if (!sessionModel) return null;
//     return models.find((model) => (
//       (sessionModel.sfId && model.sfId === sessionModel.sfId)
//       || (sessionModel.sku && model.sku === sessionModel.sku)
//       || (sessionModel.label
//         && model.label.toLowerCase() === sessionModel.label.toLowerCase())
//     )) || null;
//   };
//   const fallbackModel = models[0] || null;
//   const defaultModel = resolveSessionModel(getSessionSelectedModel()) || fallbackModel;
//   if (defaultModel) selectModel(defaultModel);
//   onSelectedModelChange((sessionModel) => {
//     const model = resolveSessionModel(sessionModel) || fallbackModel;
//     if (model.sfId === selectedModel?.sfId) {
//       selectModel(model);
//       return;
//     }
//     chooseModel(model);
//   });

//   if (cities.length) {
//     const defaultCity = cities.find((city) => city.cityName.toLowerCase() === 'delhi')
//       || cities[0];
//     selectCity(defaultCity);
//   } else {
//     showStatus('City list is currently unavailable.');
//   }

//   if (!models.length) showStatus('Product models are currently unavailable.');
// }
