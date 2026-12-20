const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.site-nav');
const footer = document.querySelector('.site-footer');
const siteConfig = window.GEARLAB_SITE_CONFIG || {};
const playStoreUrl = siteConfig.playStoreUrl || '';
const playStoreQrImage = siteConfig.playStoreQrImage || '';
const appPrice = typeof siteConfig.appPrice === 'string' ? siteConfig.appPrice.trim() : '';

function youtubeEmbedUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:') return null;
    const host = url.hostname.toLowerCase().replace(/^(www|m)\./, '');
    const parts = url.pathname.split('/').filter(Boolean);
    let id = null;
    if (host === 'youtu.be') id = parts[0];
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (parts[0] === 'watch') id = url.searchParams.get('v');
      else if (['embed', 'shorts', 'live'].includes(parts[0])) id = parts[1];
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id || '') ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  } catch (error) {
    return null;
  }
}

document.querySelectorAll('.video-card').forEach(card => {
  const embedUrl = youtubeEmbedUrl(siteConfig[card.dataset.videoKey]);
  if (!embedUrl) return;
  if (location.protocol === 'file:') {
    const placeholder = card.querySelector('.video-placeholder');
    const italian = document.documentElement.lang === 'it';
    placeholder.querySelector('strong').textContent = italian ? 'Guarda su YouTube' : 'Watch on YouTube';
    placeholder.querySelector('small').textContent = italian ? 'Anteprima locale' : 'Local preview';
    const link = document.createElement('a');
    link.className = 'video-direct-link';
    link.href = `https://www.youtube.com/watch?v=${embedUrl.split('/').pop()}`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = italian ? 'Apri il video ↗' : 'Open video ↗';
    placeholder.appendChild(link);
    return;
  }
  const iframe = card.querySelector('.video-embed');
  iframe.src = embedUrl;
  iframe.hidden = false;
  card.querySelector('.video-placeholder').hidden = true;
});

const videoGrid = document.querySelector('.video-grid');
const landscapeFrame = videoGrid.querySelector('.video-frame-landscape');
if ('ResizeObserver' in window) {
  let playerHeight = 0;
  new ResizeObserver(() => {
    const height = Math.ceil(landscapeFrame.getBoundingClientRect().height);
    if (height === playerHeight) return;
    playerHeight = height;
    videoGrid.style.setProperty('--video-player-height', `${height}px`);
  }).observe(landscapeFrame);
}

if (playStoreUrl) {
  const storeLink = document.querySelector('.store-link');
  storeLink.href = playStoreUrl;
  storeLink.target = '_blank';
  storeLink.rel = 'noopener noreferrer';
  storeLink.removeAttribute('aria-disabled');
  storeLink.removeAttribute('aria-label');
  const status = document.querySelector('.store-status');
  status.textContent = status.dataset.readyText;

  if (playStoreQrImage) {
    const qrImage = document.querySelector('.store-qr');
    qrImage.addEventListener('load', () => {
      qrImage.hidden = false;
      document.querySelector('.qr-placeholder').hidden = true;
      const qrStatus = document.querySelector('.qr-status');
      qrStatus.textContent = qrStatus.dataset.readyText;
    }, { once: true });
    qrImage.src = playStoreQrImage;
  }
}

if (appPrice) document.querySelector('.download-price-value').textContent = appPrice;

if ('ResizeObserver' in window) {
  const fixedFooter = window.matchMedia('(min-width: 701px)');
  let footerHeight = 0;
  new ResizeObserver(() => {
    if (!fixedFooter.matches) return;
    const height = Math.ceil(footer.getBoundingClientRect().height);
    if (height === footerHeight) return;
    footerHeight = height;
    document.documentElement.style.setProperty('--footer-height', `${height}px`);
  }).observe(footer);
}

function closeMenu() {
  navigation.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', menuButton.dataset.labelOpen);
}

menuButton.addEventListener('click', () => {
  const open = navigation.classList.toggle('is-open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? menuButton.dataset.labelClose : menuButton.dataset.labelOpen);
});

navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMenu();
});

function openLinkedGuide() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id.startsWith('guide-')) return;
  const item = document.getElementById(id);
  if (item?.tagName === 'DETAILS') item.open = true;
}

window.addEventListener('hashchange', openLinkedGuide);
openLinkedGuide();

const guideAnimations = new WeakMap();
document.querySelectorAll('.guide-grid details').forEach(item => {
  const summary = item.querySelector('summary');
  summary.addEventListener('click', event => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !item.animate) return;
    event.preventDefault();

    const active = guideAnimations.get(item);
    const opening = active ? !active.opening : !item.open;
    const from = item.getBoundingClientRect().height;
    active?.animation.cancel();
    if (opening) item.open = true;
    item.style.height = `${from}px`;
    item.style.overflow = 'hidden';
    const to = opening ? item.scrollHeight + 2 : summary.offsetHeight + 2;
    const animation = item.animate([{ height: `${from}px` }, { height: `${to}px` }], {
      duration: 280,
      easing: 'cubic-bezier(.2,.7,.2,1)'
    });
    guideAnimations.set(item, { animation, opening });
    animation.finished.then(() => {
      if (guideAnimations.get(item)?.animation !== animation) return;
      if (!opening) item.open = false;
      item.style.height = '';
      item.style.overflow = '';
      guideAnimations.delete(item);
    }, () => {});
  });
});

const dialog = document.querySelector('.image-dialog');
const dialogImage = dialog.querySelector('img');
const dialogCaption = dialog.querySelector('p');
const dialogCount = dialog.querySelector('.dialog-count');
const closeButton = dialog.querySelector('.dialog-close');
let activeScreens = [];
let activeScreenIndex = 0;

function showDialogScreen(index) {
  activeScreenIndex = (index + activeScreens.length) % activeScreens.length;
  const button = activeScreens[activeScreenIndex];
  dialogImage.src = button.dataset.full;
  dialogImage.alt = button.querySelector('img').alt;
  dialogCaption.textContent = button.dataset.caption;
  dialogCount.textContent = `${activeScreenIndex + 1} / ${activeScreens.length}`;
}

document.querySelectorAll('.screen-button').forEach(button => {
  button.addEventListener('click', () => {
    activeScreens = [...button.closest('.feature-card').querySelectorAll('.screen-button')];
    showDialogScreen(activeScreens.indexOf(button));
    dialog.showModal();
    closeButton.focus();
  });
});

dialog.querySelector('.dialog-previous').addEventListener('click', () => showDialogScreen(activeScreenIndex - 1));
dialog.querySelector('.dialog-next').addEventListener('click', () => showDialogScreen(activeScreenIndex + 1));
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showDialogScreen(activeScreenIndex + (event.key === 'ArrowRight' ? 1 : -1));
  }
});
let swipeStartX;
dialog.querySelector('.dialog-gallery').addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch') swipeStartX = event.clientX;
});
dialog.querySelector('.dialog-gallery').addEventListener('pointerup', event => {
  if (swipeStartX === undefined) return;
  const distance = event.clientX - swipeStartX;
  swipeStartX = undefined;
  if (Math.abs(distance) > 40) showDialogScreen(activeScreenIndex + (distance < 0 ? 1 : -1));
});
dialog.querySelector('.dialog-gallery').addEventListener('pointercancel', () => { swipeStartX = undefined; });
closeButton.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  dialogImage.removeAttribute('src');
  activeScreens = [];
});

const carousel = document.querySelector('.hero-stage');
const phone = carousel.querySelector('.hero-phone');
const carouselImages = [...carousel.querySelectorAll('.carousel-image')];
const carouselDots = carousel.querySelector('.carousel-dots');
const carouselKicker = carousel.querySelector('.carousel-kicker');
const carouselSubtitle = carousel.querySelector('.carousel-subtitle');
const carouselDetailKicker = carousel.querySelector('.carousel-detail-kicker');
const carouselDetailSubtitle = carousel.querySelector('.carousel-detail-subtitle');
const carouselToggle = carousel.querySelector('.carousel-toggle');
const carouselLanguage = document.documentElement.lang === 'en' ? 'en' : 'it';
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const slides = [
  { file: 'gears.png', it: ['GEARS', 'CATALOGO & COLLEZIONE', 'Gears: catalogo e parti', 'LE TUE PARTI', 'SEMPRE IN ORDINE'], en: ['GEARS', 'CATALOG & COLLECTION', 'Gears: catalog and parts', 'YOUR PARTS', 'ALWAYS IN ORDER'] },
  { file: 'beys.png', it: ['BEYS', 'BUILD & CONFRONTO', 'Beys: libreria delle build', 'CREA I TUOI BEY', 'CONFRONTA LE BUILD'], en: ['BEYS', 'BUILD & COMPARE', 'Beys: build library', 'BUILD YOUR BEYS', 'COMPARE BUILDS'] },
  { file: 'decks.png', it: ['DECKS', 'FORMAZIONI DA TRE', 'Decks: formazioni salvate', 'TRE BEY', 'UN DECK'], en: ['DECKS', 'THREE-BEY LINEUPS', 'Decks: saved lineups', 'THREE BEYS', 'ONE DECK'] },
  { file: 'events.png', it: ['EVENTS', 'MATCH & STATISTICHE', 'Events: storico degli incontri', 'OGNI MATCH', 'NEL TUO STORICO'], en: ['EVENTS', 'MATCHES & STATS', 'Events: match history', 'EVERY MATCH', 'IN YOUR HISTORY'] },
  { file: 'meta.png', it: ['META', 'CLASSIFICHE COMPETITIVE', 'META: classifica dei Bey', 'DATI AGGREGATI', 'SCOPRI IL META'], en: ['META', 'COMPETITIVE RANKINGS', 'META: Bey rankings', 'AGGREGATED DATA', 'EXPLORE THE META'] },
  { file: 'tuning.png', it: ['TUNING', 'NUOVE COMBINAZIONI', 'Tuning: suggerimenti di build', 'CAMBIA I PEZZI', 'AFFINA LA BUILD'], en: ['TUNING', 'NEW COMBINATIONS', 'Tuning: build suggestions', 'SWAP PARTS', 'REFINE YOUR BUILD'] },
  { file: 'launch-lab.png', it: ['LIVE LAUNCH', 'RPM & ACCELERAZIONE', 'Launch Lab: indicatore RPM e ultimo lancio', 'BATTLE PASS', 'MISURA I LANCI'], en: ['LIVE LAUNCH', 'RPM & ACCELERATION', 'Launch Lab: RPM gauge and latest launch', 'BATTLE PASS', 'MEASURE LAUNCHES'] },
  { file: 'analytics.png', it: ['ANALYTICS', 'STORICO DEI LANCI', 'Launch Lab: analisi dei lanci', 'DATI DEI LANCI', 'ANALIZZA LO STORICO'], en: ['ANALYTICS', 'LAUNCH HISTORY', 'Launch Lab: launch analytics', 'LAUNCH DATA', 'REVIEW YOUR HISTORY'] }
];
let currentSlide = 0;
let targetSlide = 0;
let currentLayer = 0;
let slideRequest = 0;
let carouselTimer;
let carouselPaused = false;
let carouselHovered = false;
let carouselInView = true;

const dotButtons = slides.map((slide, index) => {
  const dot = document.createElement('button');
  dot.type = 'button';
  dot.className = 'carousel-dot';
  dot.setAttribute('aria-label', `${carouselLanguage === 'it' ? 'Mostra' : 'Show'} ${slide[carouselLanguage][0]}`);
  dot.addEventListener('click', () => showSlide(index));
  carouselDots.appendChild(dot);
  return dot;
});

function updateCarouselLabels(index) {
  const [title, subtitle, , detailTitle, detailSubtitle] = slides[index][carouselLanguage];
  carouselKicker.textContent = title;
  carouselSubtitle.textContent = subtitle;
  carouselDetailKicker.textContent = detailTitle;
  carouselDetailSubtitle.textContent = detailSubtitle;
  dotButtons.forEach((dot, dotIndex) => {
    dot.classList.toggle('is-active', dotIndex === index);
    if (dotIndex === index) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current');
  });
}

function scheduleCarousel() {
  clearTimeout(carouselTimer);
  if (carouselPaused || carouselHovered || !carouselInView || document.hidden || motionPreference.matches) return;
  carouselTimer = setTimeout(() => showSlide(currentSlide + 1), 5000);
}

async function showSlide(index) {
  const next = (index + slides.length) % slides.length;
  targetSlide = next;
  const request = ++slideRequest;
  clearTimeout(carouselTimer);
  if (next === currentSlide) {
    scheduleCarousel();
    return;
  }
  const nextLayer = 1 - currentLayer;
  const incoming = carouselImages[nextLayer];
  incoming.src = `assets/${slides[next].file}`;
  incoming.alt = slides[next][carouselLanguage][2];
  try { await incoming.decode(); } catch (error) { /* Keep manual navigation available if decoding fails. */ }
  if (request !== slideRequest) return;

  const outgoing = carouselImages[currentLayer];
  incoming.getBoundingClientRect();
  incoming.classList.add('is-current');
  outgoing.classList.remove('is-current');
  incoming.removeAttribute('aria-hidden');
  outgoing.setAttribute('aria-hidden', 'true');
  outgoing.alt = '';
  currentSlide = next;
  currentLayer = nextLayer;
  updateCarouselLabels(next);
  scheduleCarousel();
}

function moveCarousel(offset) {
  showSlide(targetSlide + offset);
}

carousel.querySelector('.carousel-previous').addEventListener('click', () => moveCarousel(-1));
carousel.querySelector('.carousel-next').addEventListener('click', () => moveCarousel(1));
carouselToggle.addEventListener('click', () => {
  carouselPaused = !carouselPaused;
  carouselToggle.setAttribute('aria-pressed', String(carouselPaused));
  carouselToggle.setAttribute('aria-label', carouselPaused ? carouselToggle.dataset.labelPlay : carouselToggle.dataset.labelPause);
  scheduleCarousel();
});
carousel.addEventListener('mouseenter', () => { carouselHovered = true; clearTimeout(carouselTimer); });
carousel.addEventListener('mouseleave', () => { carouselHovered = false; scheduleCarousel(); });
document.addEventListener('visibilitychange', scheduleCarousel);
motionPreference.addEventListener('change', scheduleCarousel);
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => {
    carouselInView = entry.intersectionRatio >= 0.1;
    scheduleCarousel();
  }, { threshold: 0.1 }).observe(carousel);
}

let swipeStart;
phone.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch') swipeStart = [event.clientX, event.clientY];
});
phone.addEventListener('pointerup', event => {
  if (!swipeStart) return;
  const distanceX = event.clientX - swipeStart[0];
  const distanceY = event.clientY - swipeStart[1];
  swipeStart = undefined;
  if (Math.abs(distanceX) > 40 && Math.abs(distanceX) > Math.abs(distanceY) * 1.25) {
    moveCarousel(distanceX < 0 ? 1 : -1);
  }
});
phone.addEventListener('pointercancel', () => { swipeStart = undefined; });

updateCarouselLabels(0);
carousel.classList.add('carousel-ready');
scheduleCarousel();

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const sections = document.querySelectorAll('.section-heading, .feature-card, .journey-list li, .guide-grid details, .video-card, .download-card');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

  sections.forEach(section => {
    section.classList.add('reveal');
    revealObserver.observe(section);
  });
  document.documentElement.classList.add('motion-ready');
}
