// /* eslint-disable no-console */
// import { DEALER_LOCATOR_CONFIG, getDealerLocatorProductModelUrl } from './config.js';
// import { ApiError, postDealerLocatorApi } from './price-api.js';
// import {
//   getSelectedModel,
//   onSelectedModelChange,
//   SESSION_MODEL_KEY,
//   setSelectedModel,
// } from './utils/selected-model.js';

// const pick = (row, keys) => {
//   const key = keys.find((candidate) => (
//     row[candidate] !== undefined && row[candidate] !== null
// && String(row[candidate]).trim() !== ''
//   ));
//   return key ? String(row[key]).trim() : '';
// };

// /**
//  * Normalizes one product record into { label, sfId, sku }.
//  */
// const normalizeProductModel = (row) => ({
//   label: pick(row,
// ['item_name', 'itemName', 'model_name', 'modelName', 'product_name', 'name', 'title']),
//   sfId: pick(row, ['sf_id', 'sfId', 'item_sf_id', 'itemSfId', 'value']),
//   sku: pick(row, ['sku', 'SKU']),
// });

// const isProductRow = (row) => {
//   const model = normalizeProductModel(row);
//   return Boolean(model.label && model.sfId);
// };

// /**
//  * Locates model rows in the product API response, including data.products.items.
//  */
// const findProductRows = (payload) => {
//   if (Array.isArray(payload)) return payload;
//   if (!payload || typeof payload !== 'object') return [];

//   const knownPaths = [
//     payload.data?.products?.items,
//     payload.products?.items,
//     payload.data?.items,
//     payload.products,
//     payload.allProducts,
//     payload.items,
//     payload.models,
//   ];
//   const knownRows = knownPaths.find(Array.isArray);
//   if (knownRows) return knownRows;

//   return Object.values(payload).reduce((rows, value) => {
//     if (rows.length) return rows;
//     if (Array.isArray(value) && value.some(isProductRow)) return value;
//     return findProductRows(value);
//   }, []);
// };

// /**
//  * Fetches all products for the configured category using a POST request.
//  * Uses the dealer-locator-specific API configuration.
//  */
// export const getProductModels = async () => {
//   const url = getDealerLocatorProductModelUrl();
//   if (!url) throw new ApiError('Product model API URL could not be resolved.', 'config');

//   const payload = await postDealerLocatorApi(
//     url,
//     DEALER_LOCATOR_CONFIG.PRODUCT_MODEL_REQUEST,
//   );
//   const seen = new Set();
//   const models = findProductRows(payload)
//     .map(normalizeProductModel)
//     .filter((model) => {
//       if (!model.label || !model.sfId || seen.has(model.sfId)) return false;
//       seen.add(model.sfId);
//       return true;
//     });

//   if (!models.length) throw new ApiError('Product model API returned no models.', 'empty');
//   return models;
// };

// /**
//  * Reads the model saved in session storage. Accepts a JSON object, a JSON string, or a plain ID.
//  */
// export const getSessionSelectedModel = () => {
//   const selectedModel = getSelectedModel();
//   if (!selectedModel) return null;
//   if (typeof selectedModel === 'string') {
//     return { label: selectedModel, sfId: selectedModel, sku: '' };
//   }
//   return normalizeProductModel(selectedModel);
// };

// export {
//   onSelectedModelChange,
//   SESSION_MODEL_KEY,
//   setSelectedModel,
// };

// /**
//  * Picks the session model from the list when it matches by sf_id, sku or label.
//  * Falls back to the first model.
//  */
// export const findDefaultModel = (models, sessionModel) => {
//   if (!models.length) return null;
//   if (!sessionModel) return models[0];
//   return models.find((model) => (
//     (sessionModel.sfId && model.sfId === sessionModel.sfId)
//     || (sessionModel.sku && model.sku === sessionModel.sku)
//     || (sessionModel.label && model.label === sessionModel.label)
//   )) || models[0];
// };

// /**
//  * Additive: same as getProductModels() but also returns the first variant's
//  * sf_id/sku, which the detailed price API needs as its last path segment.
//  * Returns { label, sfId, sku, variantSfId, variantSku }.
//  */
// export const getProductModelsWithVariants = async () => {
//   const url = getDealerLocatorProductModelUrl();
//   if (!url) throw new ApiError('Product model API URL could not be resolved.', 'config');

//   const payload = await postDealerLocatorApi(
//     url,
//     DEALER_LOCATOR_CONFIG.PRODUCT_MODEL_REQUEST,
//   );
//   const seen = new Set();
//   const models = findProductRows(payload)
//     .map((row) => {
//       const variant = Array.isArray(row?.variants) ? row.variants[0]?.product : null;
//       return {
//         ...normalizeProductModel(row),
//         variantSfId: variant ? pick(variant, ['sf_id', 'sfId']) : '',
//         variantSku: variant ? pick(variant, ['sku', 'SKU']) : '',
//       };
//     })
//     .filter((model) => {
//       if (!model.label || !model.sfId || seen.has(model.sfId)) return false;
//       seen.add(model.sfId);
//       return true;
//     });

//   if (!models.length) throw new ApiError('Product model API returned no models.', 'empty');
//   return models;
// };
