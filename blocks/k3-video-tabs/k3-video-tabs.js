import { moveInstrumentation } from '../../scripts/scripts.js';

const DESKTOP_BREAKPOINT = '(min-width: 1025px)';

const getText = (cell) => cell?.textContent?.replace(/\u00a0/gu, ' ').trim() || '';

const getHtml = (cell) => cell?.innerHTML?.trim() || '';

const getAssetUrl = (cell) => {
  if (!cell) return '';
  const anchor = cell.querySelector('a[href]');
  return anchor?.getAttribute('href') || getText(cell);
};

const getItemFields = (row) => {
  const cells = [...(row?.children || [])];
  return {
    title: cells[0] || null,
    headline: cells[1] || null,
    description: cells[2] || null,
    desktopVideo: cells[3] || null,
    mobileVideo: cells[4] || null,
  };
};

const createElement = (tagName, className) => {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  return element;
};

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;

  const defaultActiveRow = rows[0];
  const defaultActiveText = getText(defaultActiveRow);
  const defaultActiveIndex = /^\d+$/u.test(defaultActiveText)
    ? Number(defaultActiveText)
    : 0;
  const tabRows = defaultActiveRow.children.length === 1
    ? rows.slice(1)
    : rows;

  const tabs = tabRows.map((row) => {
    const fields = getItemFields(row);
    return {
      title: getText(fields.title),
      headline: getText(fields.headline),
      description: getHtml(fields.description),
      desktopVideo: getAssetUrl(fields.desktopVideo),
      mobileVideo: getAssetUrl(fields.mobileVideo),
      row,
    };
  }).filter((tab) => tab.title || tab.headline || tab.description);

  if (!tabs.length) {
    block.replaceChildren();
    return;
  }

  const section = createElement('section', 'k3-video-tabs');
  const container = createElement('div', 'k3-video-tabs-container');
  const infoWrapper = createElement('div', 'k3-info-wrapper');
  const textHeader = createElement('div', 'k3-text-header');
  const headline = createElement('h2', 'k3-video-headline');
  const description = createElement('div', 'k3-video-description');
  const tabList = createElement('div', 'k3-video-tabs-nav');
  const contentPanel = createElement('div', 'k3-video-content-panel');
  const videoWrapper = createElement('div', 'k3-video-wrapper');
  tabList.setAttribute('role', 'tablist');

  let activeIndex = Math.max(0, Math.min(defaultActiveIndex, tabs.length - 1));
  let shouldLoadVideos = false;
  const videoRefs = [];
  const tabButtons = [];

  const pauseVideos = () => {
    videoRefs.forEach((video) => {
      if (!video) return;
      video.pause();
      video.currentTime = 0;
    });
  };

  const playActiveVideo = () => {
    const activeVideo = videoRefs[activeIndex];
    if (!activeVideo || !shouldLoadVideos) return;
    activeVideo.play().catch(() => {});
  };

  const setActiveTab = (index, moveFocus = false) => {
    activeIndex = Math.max(0, Math.min(index, tabs.length - 1));
    const tab = tabs[activeIndex];

    tabButtons.forEach((button, buttonIndex) => {
      const isActive = buttonIndex === activeIndex;
      button.classList.toggle('active', isActive);
      button.setAttribute('aria-selected', String(isActive));
      button.tabIndex = isActive ? 0 : -1;
    });

    headline.textContent = tab.headline || tab.title;
    description.innerHTML = tab.description;

    videoRefs.forEach((video, videoIndex) => {
      if (!video) return;
      video.style.display = videoIndex === activeIndex ? 'block' : 'none';
    });

    pauseVideos();
    playActiveVideo();
    if (moveFocus) tabButtons[activeIndex]?.focus();
  };

  tabs.forEach((tab, index) => {
    const button = createElement('button', 'k3-video-tab-button');
    button.type = 'button';
    button.textContent = tab.title;
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-selected', 'false');
    button.tabIndex = -1;

    button.addEventListener('click', () => setActiveTab(index));
    button.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      if (event.key === 'ArrowLeft') {
        setActiveTab((activeIndex - 1 + tabs.length) % tabs.length, true);
      } else if (event.key === 'ArrowRight') {
        setActiveTab((activeIndex + 1) % tabs.length, true);
      } else if (event.key === 'Home') {
        setActiveTab(0, true);
      } else {
        setActiveTab(tabs.length - 1, true);
      }
    });

    tabButtons.push(button);
    tabList.append(button);
  });

  textHeader.append(headline, description);
  infoWrapper.append(textHeader, tabList);

  const loadVideos = () => {
    if (shouldLoadVideos) return;
    shouldLoadVideos = true;
    const isDesktop = window.matchMedia(DESKTOP_BREAKPOINT).matches;

    tabs.forEach((tab, index) => {
      const src = isDesktop
        ? (tab.desktopVideo || tab.mobileVideo)
        : (tab.mobileVideo || tab.desktopVideo);
      if (!src) return;

      const video = createElement('video', 'k3-video');
      video.src = src;
      video.controls = false;
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      video.preload = 'auto';
      video.setAttribute('aria-hidden', 'true');
      video.style.display = index === activeIndex ? 'block' : 'none';
      videoRefs[index] = video;
      videoWrapper.append(video);
      if (tab.row) moveInstrumentation(tab.row, video);
    });

    playActiveVideo();
  };

  contentPanel.append(videoWrapper);
  container.append(infoWrapper, contentPanel);
  section.append(container);
  block.replaceChildren(section);
  setActiveTab(activeIndex);

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        loadVideos();
        observer.disconnect();
      }
    }, { threshold: 0.1, rootMargin: '50px' });
    observer.observe(section);
  } else {
    loadVideos();
  }

  const desktopQuery = window.matchMedia(DESKTOP_BREAKPOINT);
  desktopQuery.addEventListener('change', () => {
    if (!shouldLoadVideos) return;
    pauseVideos();
    videoRefs.forEach((video, index) => {
      if (!video) return;
      const tab = tabs[index];
      const src = desktopQuery.matches
        ? (tab.desktopVideo || tab.mobileVideo)
        : (tab.mobileVideo || tab.desktopVideo);
      if (video.src !== src) {
        video.src = src;
        video.load();
      }
    });
    playActiveVideo();
  });
}
