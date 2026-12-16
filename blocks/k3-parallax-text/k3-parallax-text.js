import { moveInstrumentation } from '../../scripts/scripts.js';

const MOBILE_BREAKPOINT = 767;
const BACKGROUND_SPEED = 0.25;
const TEXT_SPEED = 0.4;
const TEXT_SAFE_PADDING = 100;

const getField = (row) => row?.firstElementChild || row || null;

const getImage = (cell) => cell?.querySelector('img') || null;

function createBackground(desktopImage, mobileImage) {
  if (!desktopImage && !mobileImage) return null;

  const picture = document.createElement('picture');
  const fallbackImage = desktopImage || mobileImage;
  let mobileSource;

  if (desktopImage && mobileImage) {
    mobileSource = document.createElement('source');
    mobileSource.media = `(max-width: ${MOBILE_BREAKPOINT}px)`;
    mobileSource.srcset = mobileImage.currentSrc || mobileImage.src;
    picture.append(mobileSource);
  }

  const image = fallbackImage.cloneNode(true);
  image.className = 'k3-parallax-text__image';
  image.alt = '';
  image.setAttribute('aria-hidden', 'true');
  image.loading = 'lazy';
  image.decoding = 'async';
  picture.append(image);

  return { picture, image, mobileSource };
}

function updateParallax(section, background, content, heading, isMobile) {
  if (isMobile) {
    background.style.transform = '';
    content.style.transform = '';
    return;
  }

  const rect = section.getBoundingClientRect();
  const viewportHeight = window.innerHeight;
  if (rect.top > viewportHeight || rect.bottom < 0) return;

  const offsetFromCenter = rect.top + rect.height / 2 - viewportHeight / 2;
  const backgroundLimit = rect.height * BACKGROUND_SPEED;
  const backgroundOffset = Math.max(
    -backgroundLimit,
    Math.min(offsetFromCenter * BACKGROUND_SPEED, backgroundLimit),
  );
  const headingHeight = heading.offsetHeight;
  const textLimit = Math.max(
    0,
    rect.height / 2 - TEXT_SAFE_PADDING - headingHeight / 2,
  );
  const textOffset = Math.max(
    -textLimit,
    Math.min(offsetFromCenter * TEXT_SPEED * -1, 0),
  );

  background.style.transform = `translateY(${backgroundOffset}px)`;
  content.style.transform = `translateY(${textOffset}px)`;
}

export default function decorate(block) {
  const rows = [...block.children];
  const textRow = rows[0];
  const desktopImageRow = rows[1];
  const mobileImageRow = rows[2];
  const textCell = getField(textRow);
  const desktopImageCell = getField(desktopImageRow);
  const mobileImageCell = getField(mobileImageRow);
  const desktopImage = getImage(desktopImageCell);
  const mobileImage = getImage(mobileImageCell);
  const text = textCell?.textContent?.replace(/\u00a0/gu, ' ').trim() || '';

  if (!text) {
    block.replaceChildren();
    return;
  }

  const section = document.createElement('section');
  section.className = 'k3-parallax-text__section';

  const background = document.createElement('div');
  background.className = 'k3-parallax-text__background';
  const backgroundElements = createBackground(desktopImage, mobileImage);

  if (backgroundElements) {
    const { picture, image, mobileSource } = backgroundElements;
    if (desktopImage && desktopImageRow) {
      moveInstrumentation(desktopImageRow, image);
    }
    if (mobileImage && mobileImageRow) {
      moveInstrumentation(mobileImageRow, mobileSource || image);
    }
    background.append(picture);
  }

  const content = document.createElement('div');
  content.className = 'k3-parallax-text__content';

  const heading = document.createElement('h2');
  heading.className = 'k3-parallax-text__text';
  heading.textContent = text;
  if (textRow) moveInstrumentation(textRow, heading);
  content.append(heading);

  section.append(background, content);
  block.replaceChildren(section);

  const mobileQuery = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`);
  let animationFrame = 0;

  const render = () => {
    animationFrame = 0;
    block.classList.toggle('is-mobile', mobileQuery.matches);
    updateParallax(section, background, content, heading, mobileQuery.matches);
  };

  const scheduleRender = () => {
    if (!animationFrame) {
      animationFrame = window.requestAnimationFrame(render);
    }
  };

  window.addEventListener('scroll', scheduleRender, { passive: true });
  window.addEventListener('resize', scheduleRender);
  mobileQuery.addEventListener('change', scheduleRender);
  render();
}
