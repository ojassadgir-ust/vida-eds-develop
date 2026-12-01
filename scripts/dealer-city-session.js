/**
 * Session helpers for the city chosen in the dealer-city-selector block.
 *
 * Storage key  : vidaSelectedCity   (window.sessionStorage)
 * Stored value : JSON string -> { id, cityName, stateName, countryName }
 *
 * Usage on any other page / block:
 *   import { getSelectedDealerCity } from '../../scripts/dealer-city-session.js';
 *   const city = getSelectedDealerCity(); // null when nothing has been selected
 */
const DEALER_CITY_SESSION_KEY = 'vidaSelectedCity';
const DEALER_CITY_CHANGE_EVENT = 'vida:selected-city-change';

/**
 * Reads the selected city from the session. Returns null if missing or invalid.
 */
function getSelectedDealerCity() {
  try {
    const raw = window.sessionStorage.getItem(DEALER_CITY_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.id && parsed?.cityName ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Saves the selected city in the session and notifies listeners on the page.
 */
function setSelectedDealerCity(city) {
  if (!city?.id || !city?.cityName) return;
  const payload = {
    id: String(city.id),
    cityName: String(city.cityName),
    stateName: String(city.stateName || ''),
    countryName: String(city.countryName || ''),
  };
  try {
    window.sessionStorage.setItem(DEALER_CITY_SESSION_KEY, JSON.stringify(payload));
  } catch {
    // Storage can be unavailable (private mode / quota); the page still works.
  }
  document.dispatchEvent(new CustomEvent(DEALER_CITY_CHANGE_EVENT, { detail: payload }));
}

/**
 * Subscribes to selected-city changes. Returns an unsubscribe function.
 */
function onSelectedDealerCityChange(callback) {
  const handler = (event) => callback(event.detail);
  document.addEventListener(DEALER_CITY_CHANGE_EVENT, handler);
  return () => document.removeEventListener(DEALER_CITY_CHANGE_EVENT, handler);
}

export {
  DEALER_CITY_CHANGE_EVENT,
  DEALER_CITY_SESSION_KEY,
  getSelectedDealerCity,
  onSelectedDealerCityChange,
  setSelectedDealerCity,
};
