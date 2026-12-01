// /* eslint-disable no-console */

// export const SESSION_MODEL_KEY = 'vida-selected-model';
// const EVENT = 'selected-model:change';
// let current = null;

// export function getSelectedModel() {
//   if (current) return current;
//   try {
//     current = JSON.parse(window.sessionStorage.getItem(SESSION_MODEL_KEY));
//     return current;
//   } catch (error) {
//     console.error('Unable to read the selected VIDA model.', error);
//     current = null;
//     return null;
//   }
// }

// export function setSelectedModel(model) {
//   current = model || null;

//   try {
//     if (current) {
//       window.sessionStorage.setItem(SESSION_MODEL_KEY, JSON.stringify(current));
//     } else {
//       window.sessionStorage.removeItem(SESSION_MODEL_KEY);
//     }
//   } catch (error) {
//     console.error('Unable to persist the selected VIDA model.', error);
//   }

//   window.dispatchEvent(new CustomEvent(EVENT, { detail: current }));
// }

// export function onSelectedModelChange(callback) {
//   const handler = (event) => callback(event.detail);
//   window.addEventListener(EVENT, handler);
//   return () => window.removeEventListener(EVENT, handler);
// }





/* eslint-disable no-console */

export const SESSION_CITY_KEY = 'vida-selected-city';
const EVENT = 'selected-city:change';
let current = null;

/**
 * Returns the currently selected city ({ id, cityName, stateName }) or null.
 */
export function getSelectedCity() {
  if (current) return current;
  try {
    current = JSON.parse(window.sessionStorage.getItem(SESSION_CITY_KEY));
    return current;
  } catch (error) {
    console.error('Unable to read the selected VIDA city.', error);
    current = null;
    return null;
  }
}

/**
 * Stores the selected city and notifies every listening block on the page.
 */
export function setSelectedCity(city) {
  current = city || null;

  try {
    if (current) {
      window.sessionStorage.setItem(SESSION_CITY_KEY, JSON.stringify(current));
    } else {
      window.sessionStorage.removeItem(SESSION_CITY_KEY);
    }
  } catch (error) {
    console.error('Unable to persist the selected VIDA city.', error);
  }

  window.dispatchEvent(new CustomEvent(EVENT, { detail: current }));
}

/**
 * Subscribes to city changes. Returns an unsubscribe function.
 */
export function onSelectedCityChange(callback) {
  const handler = (event) => callback(event.detail);
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}