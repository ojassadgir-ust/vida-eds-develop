import { moveInstrumentation } from '../../scripts/scripts.js';
import { isUniversalEditor } from '../../scripts/analytics.js';

const ANIM_ACTIVE_CLASS = 'k3-text-reveal-anim-active';

// Row order: eyebrow text, headline text.
function getRows(block) {
  const [eyebrowRow, headlineRow] = block.children;
  return { eyebrowRow, headlineRow };
}

function createEyebrow(eyebrowRow) {
  const wrapper = document.createElement('div');
  wrapper.className = 'k3-text-reveal-eyebrow-wrapper';

  const eyebrow = document.createElement('h3');
  eyebrow.className = 'k3-text-reveal-eyebrow';

  const cell = eyebrowRow?.querySelector(':scope > div');
  if (cell) {
    moveInstrumentation(eyebrowRow, eyebrow);
    eyebrow.append(...cell.childNodes);
  }

  wrapper.append(eyebrow);
  return wrapper;
}

function createHeadline(headlineRow) {
  const headline = document.createElement('h2');
  headline.className = 'k3-text-reveal-headline';

  const cell = headlineRow?.querySelector(':scope > div');
  if (cell) {
    moveInstrumentation(headlineRow, headline);
    headline.append(...cell.childNodes);
  }

  return headline;
}

// Reveal the animation once the block is mostly in view, honoring reduced-motion preference.
function observeReveal(block) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    block.classList.add(ANIM_ACTIVE_CLASS);
    return;
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      block.classList.add(ANIM_ACTIVE_CLASS);
      observer.disconnect();
    }
  }, { threshold: 0.8 });
  observer.observe(block);
}

export default function decorate(block) {
  const { eyebrowRow, headlineRow } = getRows(block);

  const eyebrowWrapper = createEyebrow(eyebrowRow);
  const headline = createHeadline(headlineRow);

  block.replaceChildren(eyebrowWrapper, headline);

  // Keep the final state visible while authoring instead of waiting on scroll intersection.
  if (isUniversalEditor()) {
    block.classList.add(ANIM_ACTIVE_CLASS);
    return;
  }

  observeReveal(block);
}
