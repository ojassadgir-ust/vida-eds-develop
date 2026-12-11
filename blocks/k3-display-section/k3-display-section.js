import buildButton from '../../scripts/build-button.js';

const MAIN_FIELDS = [
  'isPDP',
  'homeHeading',
  'homeSubHeading',
  'headingLogo',
  'showHeadingLogo',
  'showVideo',
  'video',
  'videoMobile',
  'videoHeading',
  'videoSubHeading',
  'sliderTitle',
  'sizeLabelSmall',
  'sizeLabelMedium',
  'sizeLabelLarge',
  'defaultSizeIndex',
  'defaultColorId',
  'isLimitedEdition',
  'ctaLabel',
  'ctaUrl',
];

const COLOR_FIELDS = [
  'colorId',
  'colorName',
  'colorCode',
  'smallImageDes',
  'mediumImageDes',
  'largeImageDes',
  'smallImageMob',
  'mediumImageMob',
  'largeImageMob',
];

const SPEC_FIELDS = ['label', 'value'];

const SIZE_KEYS = ['small', 'medium', 'large'];

function isYes(cell) {
  const value = cell?.textContent?.trim().toLowerCase();
  return value === 'true' || value === 'yes';
}

function textOf(cell) {
  return cell?.textContent?.trim() || '';
}

function pictureOf(cell) {
  return cell?.querySelector('picture') || null;
}

function linkOf(cell) {
  return cell?.querySelector('a')?.getAttribute('href') || textOf(cell);
}

function parseMainRows(rows) {
  const main = Object.fromEntries(MAIN_FIELDS.map((name, i) => [name, rows[i] || null]));

  return {
    isPDP: isYes(main.isPDP),
    homeHeadingHtml: main.homeHeading ? main.homeHeading.innerHTML.trim() : '',
    homeSubHeading: textOf(main.homeSubHeading),
    headingLogo: pictureOf(main.headingLogo),
    showHeadingLogo: isYes(main.showHeadingLogo),
    showVideo: isYes(main.showVideo),
    videoSrc: linkOf(main.video),
    videoMobileSrc: linkOf(main.videoMobile),
    videoHeading: textOf(main.videoHeading),
    videoSubHeading: textOf(main.videoSubHeading),
    sliderTitle: textOf(main.sliderTitle),
    sizeLabels: [
      textOf(main.sizeLabelSmall),
      textOf(main.sizeLabelMedium),
      textOf(main.sizeLabelLarge),
    ].filter(Boolean),
    defaultSizeIndex: Number.parseInt(textOf(main.defaultSizeIndex), 10) || 0,
    defaultColorId: textOf(main.defaultColorId),
    isLimitedEdition: isYes(main.isLimitedEdition),
    ctaLabel: textOf(main.ctaLabel),
    ctaUrl: textOf(main.ctaUrl),
  };
}

function parseColorItem(row) {
  const cells = [...row.children];
  const fields = Object.fromEntries(COLOR_FIELDS.map((name, i) => [name, cells[i] || null]));

  return {
    id: textOf(fields.colorId),
    name: textOf(fields.colorName),
    colorCode: textOf(fields.colorCode),
    images: {
      small: { Des: pictureOf(fields.smallImageDes), Mob: pictureOf(fields.smallImageMob) },
      medium: { Des: pictureOf(fields.mediumImageDes), Mob: pictureOf(fields.mediumImageMob) },
      large: { Des: pictureOf(fields.largeImageDes), Mob: pictureOf(fields.largeImageMob) },
    },
  };
}

function parseSpecItem(row) {
  const cells = [...row.children];
  return { label: textOf(cells[0]), value: textOf(cells[1]) };
}

function isLightColor(hex) {
  const value = (hex || '').trim().replace('#', '');
  if (value.length !== 6) return false;
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return false;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.8;
}

function buildVideo(config) {
  if (!config.showVideo || (!config.videoSrc && !config.videoMobileSrc)) return null;

  const wrapper = document.createElement('div');
  wrapper.className = 'k3-display-section__video-wrapper';

  const video = document.createElement('video');
  video.className = 'k3-display-section__video';
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.autoplay = true;

  if (config.videoMobileSrc) {
    const mobileSource = document.createElement('source');
    mobileSource.srcset = config.videoMobileSrc;
    mobileSource.media = '(max-width: 767px)';
    video.append(mobileSource);
  }
  if (config.videoSrc) {
    const desktopSource = document.createElement('source');
    desktopSource.srcset = config.videoSrc;
    video.append(desktopSource);
  } else if (config.videoMobileSrc) {
    const fallbackSource = document.createElement('source');
    fallbackSource.srcset = config.videoMobileSrc;
    video.append(fallbackSource);
  }

  wrapper.append(video);

  if (config.videoHeading || config.videoSubHeading) {
    const overlay = document.createElement('div');
    overlay.className = 'k3-display-section__video-overlay';

    if (config.videoHeading) {
      const heading = document.createElement('h2');
      heading.className = 'k3-display-section__video-heading';
      heading.textContent = config.videoHeading;
      overlay.append(heading);
    }
    if (config.videoSubHeading) {
      const sub = document.createElement('p');
      sub.className = 'k3-display-section__video-subheading';
      sub.textContent = config.videoSubHeading;
      overlay.append(sub);
    }
    wrapper.append(overlay);
  }

  return wrapper;
}

export default function decorate(block) {
  if (window.origin?.includes('author')) return;

  const rows = [...block.children];
  const config = parseMainRows(rows);
  const itemRows = rows.slice(MAIN_FIELDS.length);

  const colors = [];
  const specs = [];
  itemRows.forEach((row) => {
    const count = row.children.length;
    if (count === COLOR_FIELDS.length) {
      colors.push(parseColorItem(row));
    } else if (count === SPEC_FIELDS.length) {
      specs.push(parseSpecItem(row));
    }
  });

  if (!colors.length) {
    block.remove();
    return;
  }

  const sizeLabels = config.sizeLabels.length ? config.sizeLabels : null;

  let selectedColor = colors.some((c) => c.id === config.defaultColorId)
    ? config.defaultColorId
    : colors[0].id;
  let selectedSize = Math.min(Math.max(config.defaultSizeIndex, 0), SIZE_KEYS.length - 1);
  let isMobile = window.matchMedia('(max-width: 767px)').matches;

  block.textContent = '';
  block.classList.add(config.isPDP ? 'k3-display-section--pdp' : 'k3-display-section--home');
  block.classList.toggle('k3-display-section--limited-edition', config.isPDP && config.isLimitedEdition);

  const container = document.createElement('div');
  container.className = 'k3-display-section__container';

  const video = buildVideo(config);
  if (video) {
    container.classList.add('k3-display-section__container--has-video');
    container.append(video);
  }

  const switcher = document.createElement('div');
  switcher.className = 'k3-display-section__color-switcher-container';
  container.append(switcher);

  if (!config.isPDP && config.homeHeadingHtml) {
    const header = document.createElement('div');
    header.className = 'k3-display-section__header';

    const headingWrapper = document.createElement('div');
    headingWrapper.className = 'k3-display-section__heading-wrapper';

    const heading = document.createElement('h2');
    heading.className = 'k3-display-section__heading';
    heading.innerHTML = config.homeHeadingHtml;
    headingWrapper.append(heading);

    const logoImg = config.showHeadingLogo ? config.headingLogo?.querySelector('img') : null;
    if (logoImg) {
      logoImg.classList.add('k3-display-section__home-logo');
      headingWrapper.append(logoImg);
    }
    header.append(headingWrapper);

    if (config.homeSubHeading) {
      const sub = document.createElement('p');
      sub.className = 'k3-display-section__subheading';
      sub.textContent = config.homeSubHeading;
      header.append(sub);
    }
    switcher.append(header);
  }

  if (!config.isPDP) {
    const contentWrapper = document.createElement('div');
    contentWrapper.className = 'k3-display-section__content-wrapper';

    if (specs.length || colors.length) {
      const specsRow = document.createElement('div');
      specsRow.className = 'k3-display-section__specs-row';

      const specsContainer = document.createElement('div');
      specsContainer.className = 'k3-display-section__specifications k3-display-section__specifications--horizontal';

      specs.forEach((spec) => {
        const item = document.createElement('div');
        item.className = 'k3-display-section__spec-item';

        const label = document.createElement('div');
        label.className = 'k3-display-section__spec-label';
        label.textContent = spec.label;

        const value = document.createElement('div');
        value.className = 'k3-display-section__spec-value';
        value.textContent = spec.value;

        item.append(label, value);
        specsContainer.append(item);
      });

      if (colors.length) {
        const colorItem = document.createElement('div');
        colorItem.className = 'k3-display-section__spec-item k3-display-section__spec-item--colors';

        const label = document.createElement('div');
        label.className = 'k3-display-section__spec-label';
        label.textContent = 'Colours';

        const swatches = document.createElement('div');
        swatches.className = 'k3-display-section__color-swatches';
        colors.forEach((color) => {
          const swatch = document.createElement('div');
          swatch.className = 'k3-display-section__color-swatch';
          swatch.classList.toggle('is-light-color', isLightColor(color.colorCode));
          swatch.style.backgroundColor = color.colorCode;
          swatches.append(swatch);
        });

        colorItem.append(label, swatches);
        specsContainer.append(colorItem);
      }

      specsRow.append(specsContainer);
      contentWrapper.append(specsRow);
    }

    if (config.ctaLabel && config.ctaUrl) {
      const cta = buildButton({ label: config.ctaLabel, href: config.ctaUrl });
      cta.classList.add('k3-display-section__cta-button');
      contentWrapper.append(cta);
    }

    switcher.append(contentWrapper);
  }

  let colorOptionsEl = null;
  if (config.isPDP) {
    colorOptionsEl = document.createElement('div');
    colorOptionsEl.className = 'k3-display-section__color-options';
    colors.forEach((color) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'k3-display-section__color-option';
      btn.classList.toggle('is-light-color', isLightColor(color.colorCode));
      btn.classList.toggle('active', color.id === selectedColor);
      btn.style.backgroundColor = color.colorCode;
      btn.dataset.colorId = color.id;
      btn.setAttribute('aria-label', `Select ${color.name || color.id}`);
      colorOptionsEl.append(btn);
    });
    switcher.append(colorOptionsEl);
  }

  const imagesContainer = document.createElement('div');
  imagesContainer.className = 'k3-display-section__images-container';
  switcher.append(imagesContainer);

  let sliderInput = null;
  let sliderLabelButtons = [];

  function setSize(index) {
    const max = (sizeLabels ? sizeLabels.length : SIZE_KEYS.length) - 1;
    selectedSize = Math.min(Math.max(index, 0), max);
    if (sliderInput) sliderInput.value = String(selectedSize);
    sliderLabelButtons.forEach((btn, i) => btn.classList.toggle('active', i === selectedSize));
    // eslint-disable-next-line no-use-before-define
    renderImage();
  }

  if (config.isPDP && sizeLabels) {
    const slider = document.createElement('div');
    slider.className = 'k3-display-section__slider';

    if (config.sliderTitle) {
      const title = document.createElement('div');
      title.className = 'k3-display-section__slider-title';
      title.textContent = config.sliderTitle;
      slider.append(title);
    }

    const trackContainer = document.createElement('div');
    trackContainer.className = 'k3-display-section__slider-track-container';
    sliderInput = document.createElement('input');
    sliderInput.type = 'range';
    sliderInput.min = '0';
    sliderInput.max = String(sizeLabels.length - 1);
    sliderInput.step = '1';
    sliderInput.value = String(selectedSize);
    sliderInput.className = 'k3-display-section__slider-input';
    sliderInput.addEventListener('input', (e) => setSize(Number.parseInt(e.target.value, 10)));
    trackContainer.append(sliderInput);
    slider.append(trackContainer);

    const labels = document.createElement('div');
    labels.className = 'k3-display-section__slider-labels';
    sliderLabelButtons = sizeLabels.map((label, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'k3-display-section__slider-label';
      btn.classList.toggle('active', index === selectedSize);
      btn.textContent = label;
      btn.addEventListener('click', () => setSize(index));
      labels.append(btn);
      return btn;
    });
    slider.append(labels);
    switcher.append(slider);
  }

  if (config.isPDP && specs.length) {
    const specsContainer = document.createElement('div');
    specsContainer.className = 'k3-display-section__specifications';
    if (config.isLimitedEdition) {
      specsContainer.classList.add('k3-display-section__specifications--accent');
      const columnAccent = document.createElement('span');
      columnAccent.className = 'k3-display-section__spec-accent k3-display-section__spec-accent--column';
      columnAccent.setAttribute('aria-hidden', 'true');
      specsContainer.append(columnAccent);
    }

    specs.forEach((spec) => {
      const item = document.createElement('div');
      item.className = 'k3-display-section__spec-item';

      if (config.isLimitedEdition) {
        const itemAccent = document.createElement('span');
        itemAccent.className = 'k3-display-section__spec-accent k3-display-section__spec-accent--item';
        itemAccent.setAttribute('aria-hidden', 'true');
        item.append(itemAccent);
      }

      const text = document.createElement('div');
      text.className = 'k3-display-section__spec-text';

      const label = document.createElement('div');
      label.className = 'k3-display-section__spec-label';
      label.textContent = spec.label;

      const value = document.createElement('div');
      value.className = 'k3-display-section__spec-value';
      value.textContent = spec.value;

      text.append(label, value);
      item.append(text);
      specsContainer.append(item);
    });

    switcher.append(specsContainer);
  }

  function renderImage() {
    const color = colors.find((c) => c.id === selectedColor) || colors[0];
    const sizeKey = config.isPDP ? SIZE_KEYS[selectedSize] : 'medium';
    const deviceKey = isMobile ? 'Mob' : 'Des';
    const picture = color.images[sizeKey]?.[deviceKey]
      || color.images.medium?.[deviceKey]
      || color.images.medium?.Des;

    imagesContainer.textContent = '';
    if (picture) {
      picture.querySelector('img')?.classList.add('k3-display-section__bike-image');
      imagesContainer.append(picture);
    }
  }

  if (colorOptionsEl) {
    colorOptionsEl.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-color-id]');
      if (!btn) return;
      selectedColor = btn.dataset.colorId;
      [...colorOptionsEl.children].forEach((child) => {
        child.classList.toggle('active', child.dataset.colorId === selectedColor);
      });
      renderImage();
    });
  }

  window.matchMedia('(max-width: 767px)').addEventListener('change', (event) => {
    isMobile = event.matches;
    renderImage();
  });

  renderImage();

  block.append(container);
}
