/**
 * DIRTE K3 Hero block.
 * Full-bleed video hero (desktop/mobile sources) with an eyebrow, a single
 * SEO h1 heading (brand text + optional inline logo + heading text),
 * subheading, CTA button and award badges, built from the authored rows.
 */

import { moveInstrumentation } from '../../scripts/scripts.js';
import buildButton from '../../scripts/common-components/build-button.js';

function getVideoSrc(row) {
  if (!row) return '';
  const link = row.querySelector('a');
  return link?.getAttribute('href') || row.textContent.trim();
}

// Row order: eyebrow, heading brand, heading logo, heading text, subheading, CTA.
function getContent(contentElement) {
  if (!contentElement) {
    return {
      eyebrow: '', headingBrand: '', logo: null, headingText: '', subheading: '', cta: null,
    };
  }
  const children = Array.from(contentElement.children);
  return {
    eyebrow: children[0]?.textContent?.trim() || '',
    headingBrand: children[1]?.textContent?.trim() || '',
    logo: children[2] || null,
    headingText: children[3]?.textContent?.trim() || '',
    subheading: children[4]?.textContent?.trim() || '',
    cta: children[5]?.querySelector('a') || null,
  };
}

function getBadges(badgeElements) {
  if (!badgeElements || badgeElements.length === 0) return [];
  return badgeElements
    .map((badge) => {
      const children = Array.from(badge.children);
      const image = children[0]?.querySelector('img') || null;
      const alt = children[1]?.textContent?.trim() || '';
      return { image, alt };
    })
    .filter((badge) => badge.image);
}

function createVideo(desktopSrc, mobileSrc) {
  if (!desktopSrc && !mobileSrc) return null;
  const media = document.createElement('div');
  media.className = 'dirte-k3-hero-media';

  [
    { src: desktopSrc, className: 'dirte-k3-hero-video-desktop' },
    { src: mobileSrc, className: 'dirte-k3-hero-video-mobile' },
  ].forEach(({ src, className }) => {
    if (!src) return;
    const video = document.createElement('video');
    video.className = className;
    video.src = src;
    video.muted = true;
    video.loop = true;
    video.autoplay = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.setAttribute('disablePictureInPicture', '');
    video.setAttribute('aria-hidden', 'true');
    media.appendChild(video);
  });

  return media;
}

function createEyebrow(text, sourceRow) {
  if (!text) return null;
  const eyebrow = document.createElement('p');
  eyebrow.className = 'dirte-k3-hero-eyebrow';
  eyebrow.textContent = text;
  if (sourceRow) moveInstrumentation(sourceRow, eyebrow);
  return eyebrow;
}

// Builds the single SEO H1, combining brand text, an optional inline logo
// image, and the rest of the heading so crawlers see one coherent heading.
function createHeading(headingBrand, logoElement, headingText, sourceRows) {
  if (!headingBrand && !headingText) return null;
  const [brandRow, logoRow, textRow] = sourceRows;

  const heading = document.createElement('h1');
  heading.className = 'dirte-k3-hero-heading';

  if (headingBrand) {
    const brand = document.createElement('span');
    brand.className = 'dirte-k3-hero-heading-brand';
    brand.textContent = headingBrand;
    if (brandRow) moveInstrumentation(brandRow, brand);
    heading.appendChild(brand);
  }

  const img = logoElement?.querySelector('img');
  if (img) {
    const logoWrapper = document.createElement('span');
    logoWrapper.className = 'dirte-k3-hero-logo-wrapper';
    const logo = document.createElement('img');
    logo.className = 'dirte-k3-hero-logo';
    logo.src = img.src;
    logo.alt = img.alt || '';
    logoWrapper.appendChild(logo);
    if (logoRow) moveInstrumentation(logoRow, logoWrapper);
    heading.appendChild(logoWrapper);
  }

  if (headingText) {
    const text = document.createElement('span');
    text.className = 'dirte-k3-hero-heading-text';
    text.textContent = headingText;
    if (textRow) moveInstrumentation(textRow, text);
    heading.appendChild(text);
  }

  return heading;
}

function createSubheading(text, sourceRow) {
  if (!text) return null;
  const subheading = document.createElement('p');
  subheading.className = 'dirte-k3-hero-subheading';
  subheading.textContent = text;
  if (sourceRow) moveInstrumentation(sourceRow, subheading);
  return subheading;
}

function createCTA(link) {
  if (!link) return null;
  const cta = buildButton({
    label: link.textContent.trim(),
    href: link.getAttribute('href'),
    variant: 'primary',
    size: 'lg',
    trackingParams: { linkPosition: 'DIRTE K3 Hero' },
  });
  cta.classList.add('dirte-k3-hero-cta');
  moveInstrumentation(link, cta);
  return cta;
}

function createBadges(badges) {
  if (!badges.length) return null;
  const wrapper = document.createElement('div');
  wrapper.className = 'dirte-k3-hero-badges';
  badges.forEach(({ image, alt }) => {
    const badge = document.createElement('div');
    badge.className = 'dirte-k3-hero-badge';
    const img = document.createElement('img');
    img.src = image.src;
    img.alt = alt || image.alt || '';
    img.loading = 'lazy';
    badge.appendChild(img);
    wrapper.appendChild(badge);
  });
  return wrapper;
}

export default function decorate(block) {
  if (!block) return;

  // Universal Editor renders authoring fields itself; skip our markup there.
  if (window.origin?.includes('author')) return;

  const children = Array.from(block.children);

  // Row order: desktop video, mobile video, content, badges (0..n).
  const [desktopVideoRow, mobileVideoRow, contentRow, ...badgeRows] = children;
  const desktopSrc = getVideoSrc(desktopVideoRow);
  const mobileSrc = getVideoSrc(mobileVideoRow);
  const content = getContent(contentRow);
  const badges = getBadges(badgeRows);

  const contentChildren = contentRow ? Array.from(contentRow.children) : [];

  const textWrapper = document.createElement('div');
  textWrapper.className = 'dirte-k3-hero-text';

  const eyebrow = createEyebrow(content.eyebrow, contentChildren[0]);
  if (eyebrow) textWrapper.appendChild(eyebrow);

  const heading = createHeading(
    content.headingBrand,
    content.logo,
    content.headingText,
    [contentChildren[1], contentChildren[2], contentChildren[3]],
  );
  if (heading) textWrapper.appendChild(heading);

  if (heading && content.subheading) {
    const divider = document.createElement('hr');
    divider.className = 'dirte-k3-hero-divider';
    textWrapper.appendChild(divider);
  }

  const subheading = createSubheading(content.subheading, contentChildren[4]);
  if (subheading) textWrapper.appendChild(subheading);

  const cta = createCTA(content.cta);
  if (cta) textWrapper.appendChild(cta);

  const media = createVideo(desktopSrc, mobileSrc);

  const badgesElement = createBadges(badges);

  const contentWrapper = document.createElement('div');
  contentWrapper.className = 'dirte-k3-hero-content-wrapper';
  contentWrapper.appendChild(textWrapper);
  if (badgesElement) contentWrapper.appendChild(badgesElement);

  block.replaceChildren(...[media, contentWrapper].filter(Boolean));
}
