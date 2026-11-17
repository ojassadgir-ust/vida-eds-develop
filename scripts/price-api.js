/* eslint-disable no-console */
import CONFIG from './config.js';

class ApiError extends Error {
  constructor(message, kind, status = null) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
  }
}

const isGzipBytes = (bytes) => bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
const isZipBytes = (bytes) => bytes.length >= 4
  && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;

const runDecompression = async (bytes, format) => {
  if (typeof DecompressionStream === 'undefined') {
    throw new ApiError('DecompressionStream is not supported in this browser', 'config');
  }
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream(format));
  return new Uint8Array(await new Response(stream).arrayBuffer());
};

let decodePayloadToText;

const requestOnce = async (url) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CONFIG.API_OPTIONS.timeoutMs);
  try {
    const response = await fetch(url, {
      credentials: CONFIG.API_OPTIONS.credentials,
      headers: { Accept: 'application/json, */*' },
      signal: controller.signal,
    });
    if (response.status === 401 || response.status === 403) {
      throw new ApiError(`HTTP ${response.status}. Check access permissions for this API.`, 'auth', response.status);
    }
    if (!response.ok) throw new ApiError(`HTTP ${response.status}`, 'http', response.status);
    const bytes = new Uint8Array(await response.arrayBuffer());
    const raw = (await decodePayloadToText(bytes)).replace(/^\uFEFF/, '').trim();
    if (!raw) throw new ApiError('Empty response body', 'empty', response.status);
    if (raw.startsWith('<')) throw new ApiError('Received HTML instead of JSON', 'html', response.status);
    try {
      return JSON.parse(raw);
    } catch (error) {
      throw new ApiError(`Invalid JSON: ${error.message}`, 'parse', response.status);
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error.name === 'AbortError') {
      throw new ApiError(`Timed out after ${CONFIG.API_OPTIONS.timeoutMs} ms`, 'timeout');
    }
    throw new ApiError(`Network or CORS error: ${error.message}`, 'network');
  } finally {
    clearTimeout(timer);
  }
};

const fetchApi = async (url, attempt = 1) => {
  try {
    return await requestOnce(url);
  } catch (error) {
    const serverError = error.kind === 'http' && error.status >= 500;
    const retryable = error.kind === 'timeout' || error.kind === 'network' || serverError;
    if (retryable && attempt <= CONFIG.API_OPTIONS.retries) {
      return fetchApi(url, attempt + 1);
    }
    throw error;
  }
};

async function unzipFirstEntry(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  let eocd = -1;
  const lowest = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= lowest; i -= 1) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new ApiError('ZIP end-of-central-directory record not found', 'parse');

  const entryCount = view.getUint16(eocd + 10, true);
  const cdOffset = view.getUint32(eocd + 16, true);
  if (entryCount < 1) throw new ApiError('ZIP archive has no entries', 'empty');
  if (view.getUint32(cdOffset, true) !== 0x02014b50) {
    throw new ApiError('ZIP central directory header is invalid', 'parse');
  }

  const method = view.getUint16(cdOffset + 10, true);
  const compressedSize = view.getUint32(cdOffset + 20, true);
  const localOffset = view.getUint32(cdOffset + 42, true);

  if (view.getUint32(localOffset, true) !== 0x04034b50) {
    throw new ApiError('ZIP local file header is invalid', 'parse');
  }
  const localNameLength = view.getUint16(localOffset + 26, true);
  const localExtraLength = view.getUint16(localOffset + 28, true);
  const dataStart = localOffset + 30 + localNameLength + localExtraLength;
  const data = bytes.subarray(dataStart, dataStart + compressedSize);

  if (method === 0) return data;
  if (method === 8) return runDecompression(data, 'deflate-raw');
  throw new ApiError(`Unsupported ZIP compression method ${method}`, 'parse');
}

decodePayloadToText = async (input, depth = 0) => {
  if (depth > 3) throw new ApiError('Payload has too many nested archive layers', 'parse');
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (isZipBytes(bytes)) return decodePayloadToText(await unzipFirstEntry(bytes), depth + 1);
  if (isGzipBytes(bytes)) return decodePayloadToText(await runDecompression(bytes, 'gzip'), depth + 1);
  return new TextDecoder().decode(bytes);
};

const text = (value) => (value === null || value === undefined ? '' : String(value).trim());
const priceMasterPromises = new Map();
const detailedPriceCache = new Map();

const toAmount = (value) => {
  if (value === null || value === undefined) return null;
  const match = String(value).replace(/,/g, '').match(/-?\d+(\.\d+)?/);
  return match ? Number(match[0]) : null;
};

const firstAmount = (...values) => {
  const found = values.map(toAmount).find((value) => value !== null);
  return found === undefined ? null : found;
};

const mapPriceRow = (row) => ({
  effective: firstAmount(row.effective_onroad_price, row.effectivePrice, row.effective_price),
  exShowroom: firstAmount(row.ex_showroom_price, row.exShowRoomPrice, row.taxable_exshowroom_price),
  pmDrive: firstAmount(
    row.pmedrive_subsidy_amount,
    row.fame2IncentivePrice,
    row.fame_subsidy_amount,
  ),
  stateSubsidy: firstAmount(row.state_subsidy_amount, row.stateSubsidyPrice, row.state_subsidy),
  discount: firstAmount(row.discount_amount),
});

const buildPriceIndex = (json) => {
  if (!Array.isArray(json)) throw new ApiError('Price master payload is not an array', 'shape');
  const rows = json.filter((row) => row && typeof row === 'object' && text(row.city_state_id));
  if (!rows.length) throw new ApiError('Price master has no usable rows', 'empty');
  return rows;
};

const loadPriceMaster = (path) => {
  const url = CONFIG.getPriceMasterUrl(path);
  if (!url) return Promise.reject(new ApiError('Price master URL could not be resolved', 'config'));
  if (!priceMasterPromises.has(url)) {
    const request = fetchApi(url)
      .then(buildPriceIndex)
      .catch((error) => {
        priceMasterPromises.delete(url);
        throw error;
      });
    priceMasterPromises.set(url, request);
  }
  return priceMasterPromises.get(url);
};

const loadDetailedPrice = (url) => {
  if (!detailedPriceCache.has(url)) {
    const request = fetchApi(url).catch((error) => {
      detailedPriceCache.delete(url);
      throw error;
    });
    detailedPriceCache.set(url, request);
  }
  return detailedPriceCache.get(url);
};

const normalizeMatchText = (value) => text(value).toLowerCase().replace(/[^a-z0-9]/g, '');

const findPriceMasterRow = (rows, city, model) => {
  const cityRows = rows.filter(
    (row) => text(row.city_state_id).toUpperCase() === text(city?.id).toUpperCase(),
  );
  const tabLabel = text(model.badgeImage || model.label);
  const tabKey = normalizeMatchText(tabLabel);
  const modelLabelKey = normalizeMatchText(model.label);
  const rowMatches = (row) => {
    const variantKey = normalizeMatchText(row.variant_name);
    const itemKey = normalizeMatchText(row.item_name);
    return (tabKey && (variantKey.includes(tabKey) || itemKey.includes(tabKey)
      || tabKey.includes(variantKey) || tabKey.includes(itemKey)))
      || (modelLabelKey && (variantKey.includes(modelLabelKey) || itemKey.includes(modelLabelKey)));
  };
  const matched = cityRows.find(rowMatches);
  if (!matched) return null;
  model.itemSfId = text(matched.item_sf_id);
  model.variantSfId = text(matched.variant_sf_id);
  return matched;
};

const lookupMasterPrice = async (city, model, path) => {
  try {
    const rows = await loadPriceMaster(path);
    const row = findPriceMasterRow(rows, city, model);
    if (!row) return null;
    return { row, breakdown: mapPriceRow(row) };
  } catch (error) {
    console.error('VIDA PDP price master request failed:', error.message);
    return null;
  }
};

const lookupDetailedPrice = async (city, model, path) => {
  const url = CONFIG.getDetailedPriceUrl(
    city?.cityName,
    model.itemSfId,
    model.variantSfId,
    path,
  );
  if (!url) return null;
  try {
    const json = await loadDetailedPrice(url);
    const rows = Array.isArray(json) ? json : [json];
    const row = rows.find((candidate) => candidate && typeof candidate === 'object'
      && (!candidate.variant_sf_id
        || text(candidate.variant_sf_id) === model.variantSfId)) || rows[0];
    if (!row || typeof row !== 'object') return null;
    return mapPriceRow(row);
  } catch (error) {
    console.error('VIDA PDP detailed price request failed:', error.message);
    return null;
  }
};

/**
 * Fetches on-road price and its breakdown for a city and model.
 */
const getPriceDetails = async (city, model, apiPaths = {}) => {
  if (!city) return null;
  const master = await lookupMasterPrice(city, model, apiPaths.priceMasterApi);
  if (!master) return null;
  const detailed = await lookupDetailedPrice(city, model, apiPaths.detailedPriceApiPrefix);
  const breakdown = {
    effective: master.breakdown.effective ?? detailed?.effective ?? null,
    exShowroom: detailed?.exShowroom ?? master.breakdown.exShowroom,
    pmDrive: detailed?.pmDrive ?? master.breakdown.pmDrive,
    stateSubsidy: detailed?.stateSubsidy ?? master.breakdown.stateSubsidy,
    discount: detailed?.discount ?? master.breakdown.discount,
  };
  return { source: detailed ? 'price-master + detailed-price' : 'price-master', breakdown };
};

export { ApiError, fetchApi, getPriceDetails };
