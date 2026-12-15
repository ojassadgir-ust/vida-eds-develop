import { moveInstrumentation } from '../../scripts/scripts.js';

const FIELD_NAMES = [
  'heading',
  'description',
  'price',
  'currency',
  'disclaimer',
  'toolTipText',
  'isGlobal',
  'globalPricePrefixLabel',
  'globalDefaultCity',
  'globalInfoIcon',
  'globalInfoTooltipText',
  'globalDisclaimerLine',
];

const getText = (cell) => cell?.textContent?.replace(/\u00a0/gu, ' ').trim() || '';

const getHtml = (cell) => cell?.innerHTML?.trim() || '';

const getBoolean = (cell) => /^true$/iu.test(getText(cell));

const visibleText = (value) => String(value || '')
  .replace(/<[^>]*>/gu, '')
  .replace(/&nbsp;/giu, ' ')
  .replace(/\u00a0/gu, ' ')
  .trim();

const getFieldCells = (block) => {
  const rows = [...block.children];
  const fields = {};

  rows.forEach((row, index) => {
    if (index < FIELD_NAMES.length && row.children.length === 1) {
      fields[FIELD_NAMES[index]] = row.firstElementChild || row;
    }
  });

  return { fields, rows };
};

const getCityPricing = (rows) => rows.slice(FIELD_NAMES.length).flatMap((row) => {
  if (row.children.length < 2) {
    return [];
  }

  const city = getText(row.children[0]);
  const price = getText(row.children[1]);

  return city || price ? [{ city, price }] : [];
});

const createElement = (tagName, className) => {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  return element;
};

export default function decorate(block) {
  const { fields, rows } = getFieldCells(block);
  const isGlobal = getBoolean(fields.isGlobal);
  const heading = getText(fields.heading);
  const description = getHtml(fields.description);
  const price = getText(fields.price);
  const currency = getText(fields.currency);
  const disclaimer = getText(fields.disclaimer);
  const toolTipText = getHtml(fields.toolTipText);
  const prefix = getText(fields.globalPricePrefixLabel);
  const defaultCity = getText(fields.globalDefaultCity);
  const globalTooltipText = getHtml(fields.globalInfoTooltipText);
  const globalDisclaimer = getText(fields.globalDisclaimerLine);
  const cityPricing = getCityPricing(rows);

  const iconImage = fields.globalInfoIcon?.querySelector('img');
  let selectedCity = cityPricing.find((item) => item.city === defaultCity)?.city
    || cityPricing[0]?.city
    || '';
  let selectedPrice = cityPricing.find((item) => item.city === selectedCity)?.price || '';
  const priceElement = createElement('span', 'k3-price-section__price');

  const section = createElement('section', 'k3-price-section');
  const card = createElement('div', 'k3-price-section__card');
  const info = createElement('div', 'k3-price-section__info');

  if (isGlobal) {
    const cityRow = createElement('div', 'k3-price-section__global-city-row');
    if (prefix) {
      const prefixElement = createElement('span', 'k3-price-section__global-city-prefix');
      prefixElement.textContent = prefix;
      cityRow.append(prefixElement);
    }

    if (cityPricing.length) {
      const dropdown = createElement('button', 'k3-price-section__global-city-dropdown');
      dropdown.type = 'button';
      dropdown.setAttribute('aria-haspopup', 'listbox');
      dropdown.setAttribute('aria-expanded', 'false');

      const selected = createElement('span', 'k3-price-section__global-city-selected');
      selected.textContent = selectedCity;
      dropdown.append(selected);

      const chevron = createElement('span', 'k3-price-section__global-city-chevron');
      chevron.innerHTML = '<svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" stroke-width="1.5"/></svg>';
      dropdown.append(chevron);

      const options = createElement('ul', 'k3-price-section__global-city-options');
      options.setAttribute('role', 'listbox');
      options.hidden = true;

      const optionButtons = cityPricing.map((item) => {
        const option = createElement('li', 'k3-price-section__global-city-option');
        option.setAttribute('role', 'option');
        option.setAttribute('aria-selected', String(item.city === selectedCity));
        option.classList.toggle('selected', item.city === selectedCity);
        option.textContent = item.city;
        option.tabIndex = -1;
        options.append(option);
        return { item, option };
      });

      const setOpen = (open) => {
        dropdown.setAttribute('aria-expanded', String(open));
        options.hidden = !open;
        dropdown.classList.toggle('open', open);
      };

      dropdown.addEventListener('click', () => {
        setOpen(options.hidden);
      });

      dropdown.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') setOpen(false);
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          setOpen(true);
          optionButtons[0]?.option.focus();
        }
      });

      optionButtons.forEach(({ item, option }, index) => {
        option.addEventListener('click', () => {
          selectedCity = item.city;
          selectedPrice = item.price;
          selected.textContent = selectedCity;
          priceElement.textContent = `${currency}${selectedPrice}`;
          optionButtons.forEach(({ item: current, option: currentOption }) => {
            const active = current.city === selectedCity;
            currentOption.setAttribute('aria-selected', String(active));
            currentOption.classList.toggle('selected', active);
          });
          setOpen(false);
          dropdown.focus();
        });
        option.addEventListener('keydown', (event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault();
            const nextIndex = (index + 1) % optionButtons.length;
            optionButtons[nextIndex].option.focus();
            return;
          }
          if (event.key === 'ArrowUp') {
            event.preventDefault();
            const previousIndex = (index - 1 + optionButtons.length) % optionButtons.length;
            optionButtons[previousIndex].option.focus();
            return;
          }
          if (event.key === 'Escape') {
            setOpen(false);
            dropdown.focus();
          }
        });
        option.tabIndex = index === 0 ? 0 : -1;
      });

      dropdown.addEventListener('blur', (event) => {
        if (!dropdown.contains(event.relatedTarget) && !options.contains(event.relatedTarget)) {
          setOpen(false);
        }
      });

      dropdown.append(options);
      cityRow.append(dropdown);
    }

    info.append(cityRow);
  } else if (heading) {
    const headingElement = createElement('h2', 'k3-price-section__heading');
    headingElement.textContent = heading;
    if (fields.heading) moveInstrumentation(fields.heading, headingElement);
    info.append(headingElement);
  }

  if (description) {
    const descriptionElement = createElement('div', 'k3-price-section__description');
    descriptionElement.innerHTML = description;
    if (fields.description) moveInstrumentation(fields.description, descriptionElement);
    info.append(descriptionElement);
  }

  const priceBlock = createElement('div', 'k3-price-section__price-block');
  const priceRow = createElement('div', 'k3-price-section__price-row');
  priceElement.textContent = `${currency}${isGlobal ? selectedPrice : price}`;
  priceRow.append(priceElement);

  const hasLocalTooltip = visibleText(toolTipText);
  const hasGlobalTooltip = visibleText(globalTooltipText) && iconImage;

  if ((isGlobal && hasGlobalTooltip) || (!isGlobal && hasLocalTooltip)) {
    const tooltipWrapper = createElement('div', 'k3-price-section__tooltip-wrapper');

    if (isGlobal) {
      const icon = iconImage.cloneNode(true);
      icon.classList.add('k3-price-section__tooltip-icon', 'k3-price-section__tooltip-icon--image');
      icon.setAttribute('aria-label', visibleText(globalTooltipText).replace(/<[^>]*>/gu, ''));
      const tooltip = createElement('div', 'k3-price-section__tooltip k3-price-section__tooltip--global');
      tooltip.innerHTML = globalTooltipText;
      tooltipWrapper.append(icon, tooltip);
    } else {
      const icon = createElement('span', 'k3-price-section__tooltip-icon');
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="11" stroke="currentColor" stroke-width="1"/><path d="M12 11V17" stroke="currentColor" stroke-width="1.5"/><path d="M12 7V8" stroke="currentColor" stroke-width="2"/></svg>';
      icon.tabIndex = 0;
      const tooltip = createElement('div', 'k3-price-section__tooltip');
      tooltip.innerHTML = toolTipText;
      tooltipWrapper.append(icon, tooltip);
    }

    priceRow.append(tooltipWrapper);
  }

  priceBlock.append(priceRow);

  const finalDisclaimer = isGlobal ? globalDisclaimer : disclaimer;
  if (finalDisclaimer) {
    const disclaimerElement = createElement('p', 'k3-price-section__disclaimer');
    disclaimerElement.textContent = finalDisclaimer;
    priceBlock.append(disclaimerElement);
  }

  card.append(info, priceBlock);
  section.append(card);
  block.replaceChildren(section);
}
