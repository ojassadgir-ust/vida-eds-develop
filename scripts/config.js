import { ENV, BASE_URLS, ANALYTICS_URL } from './env.config.js';

const CONFIG = {
  ENV,
  BASE_URLS,
  API_ENDPOINTS: {
    headerApi:
      '/content/experience-fragments/vida/language-masters/en/vida2_0_site/header-vida-v2-0/master.10.json',
    countrySelectorApi:
      '/content/experience-fragments/vida/language-masters/en/vida2_0_site/country-selector/master.10.json',
    footerApi:
      '/content/experience-fragments/vida/language-masters/en/vida2_0_site/footer-vida-v2-0/home-footer-vida.10.json',
    testRideCitiesApi:
      '/content/dam/vida/config/availableTestRideCities.INDIA.json',
    sendOtpPostApi:
      '/content/vida/in/en/sf-master/jcr:content.vida-commerce.json',
    verifyOtpPostApi:
      '/content/vida/in/en/sf-master/jcr:content.vida-commerce.json',
    vx2ContentApi: [
      '/content/vida/language-masters/en/vx2-plus-colors-specifications/',
      'jcr:content/root/container/container.10.json',
    ].join(''),
    cityMasterApi: '/content/dam/vida/config/city-master.json.gzip',
    priceMasterApi: '/content/dam/vida/config/price-master.json.gzip',
    detailedPriceApiPrefix:
      '/content/vida/in/en/vx2-plus-electric-scooter/jcr:content.detailed-Product-Price',
  },
  API_OPTIONS: {
    credentials: 'include',
    timeoutMs: 10000,
    retries: 1,
  },
  ANALYTICS_URL,
};

/**
 * Resolves a generic endpoint against the configured environment.
 */
const getAPIEndpoint = (path, fallbackKey) => {
  const resolvedPath = path || CONFIG.API_ENDPOINTS[fallbackKey];

  if (!resolvedPath) return null;

  if (
    resolvedPath.startsWith('http://')
    || resolvedPath.startsWith('https://')
  ) {
    return resolvedPath;
  }

  const origin = CONFIG.BASE_URLS[CONFIG.ENV];

  return `${origin}${resolvedPath.startsWith('/') ? '' : '/'}${resolvedPath}`;
};

const getProductionAPIEndpoint = (path, fallbackKey) => {
  const resolvedPath = path || CONFIG.API_ENDPOINTS[fallbackKey];

  if (!resolvedPath) return null;

  if (
    resolvedPath.startsWith('http://')
    || resolvedPath.startsWith('https://')
  ) {
    return resolvedPath;
  }

  const origin = CONFIG.BASE_URLS.prod;
  return `${origin}${resolvedPath.startsWith('/') ? '' : '/'}${resolvedPath}`;
};

CONFIG.getCityMasterUrl = (path = CONFIG.API_ENDPOINTS.cityMasterApi) => (
  getProductionAPIEndpoint(path, 'cityMasterApi')
);

CONFIG.getPriceMasterUrl = (path = CONFIG.API_ENDPOINTS.priceMasterApi) => (
  getProductionAPIEndpoint(path, 'priceMasterApi')
);

CONFIG.getDetailedPriceUrl = (
  cityName,
  itemSfId,
  variantSfId,
  endpoint = CONFIG.API_ENDPOINTS.detailedPriceApiPrefix,
) => {
  const city = String(cityName || '').trim();

  if (!city || !itemSfId || !variantSfId) {
    return null;
  }

  const path = `${endpoint}.${[
    encodeURIComponent(city),
    encodeURIComponent(itemSfId),
    encodeURIComponent(variantSfId),
  ].join('.')}.json`;

  return getProductionAPIEndpoint(path);
};

CONFIG.getVx2ContentUrl = (
  path = CONFIG.API_ENDPOINTS.vx2ContentApi,
) => getProductionAPIEndpoint(path, 'vx2ContentApi');

export default CONFIG;

export { getAPIEndpoint };
