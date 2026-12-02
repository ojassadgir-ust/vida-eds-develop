module.exports = {
  root: true,
  extends: [
    'airbnb-base',
    'plugin:json/recommended',
    'plugin:xwalk/recommended',
  ],
  env: {
    browser: true,
  },
  parser: '@babel/eslint-parser',
  parserOptions: {
    allowImportExportEverywhere: true,
    sourceType: 'module',
    requireConfigFile: false,
  },
  rules: {
    'import/extensions': ['error', { js: 'always' }], // require js file extensions in imports
    'linebreak-style': ['error', 'unix'], // enforce unix linebreaks
    'no-param-reassign': [2, { props: false }], // allow modifying properties of param
    'xwalk/max-cells': ['error', {
      '*': 4,
      'vida-service-stations': 9,
      'vida-removable-battery': 5,
      'variant-selector-item': 6,
      'web-popup': 30,
      'vida-pdp-specs': 20,
      'vida-pdp-variant': 20,
      'vida-dealer-locator': 15,
      'dealer-city-selector': 10,
      'dealer-model-price-selector': 20,
    }],

    'xwalk/no-orphan-collapsible-fields': 'off',
  },
};
