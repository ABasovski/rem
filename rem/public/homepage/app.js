'use strict';

const translate = phrase => window.REM_I18N?.t(phrase) || phrase;
const config = window.REM_CONFIG || { routes: {}, policies: {} };
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// Accept only navigable web URLs/relative paths in the public configuration.
function route(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const parsed = new URL(value, location.href);
    return ['http:', 'https:', 'file:'].includes(parsed.protocol) ? value : null;
  } catch { return null; }
}
$$('[data-route]').forEach(link => {
  const destination = route(config.routes?.[link.dataset.route]);
  if (destination) link.href = destination;
});

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
// Sample the visible layer beneath the sticky glass bar, including pinned panels.
const header = $('.header');
let headerThemeFrame = 0;
function updateHeaderTheme() {
  headerThemeFrame = 0;
  const bounds = header.getBoundingClientRect();
  const y = Math.min(innerHeight - 1, Math.max(1, bounds.top + bounds.height / 2));
  const points = [Math.min(90, innerWidth * .2), innerWidth / 2, innerWidth - Math.min(90, innerWidth * .2)];
  const tones = points.map(x => {
    for (const element of document.elementsFromPoint(x, y)) {
      if (header.contains(element) || element.closest('dialog, .skip-link')) continue;
      const surface = element.closest('[data-header-surface]');
      if (surface) return surface.dataset.headerSurface;
    }
    return header.dataset.theme;
  });
  const next = tones.filter(tone => tone === 'light').length >= 2 ? 'light' : 'dark';
  if (header.dataset.theme !== next) header.dataset.theme = next;
}
function scheduleHeaderTheme() {
  if (!headerThemeFrame) headerThemeFrame = requestAnimationFrame(updateHeaderTheme);
}
window.addEventListener('scroll', scheduleHeaderTheme, { passive: true });
window.addEventListener('resize', scheduleHeaderTheme, { passive: true });
window.addEventListener('pageshow', scheduleHeaderTheme);
updateHeaderTheme();

const navigation = $('#navigation');
const mobileToggle = $('.mobile-toggle');
const triggers = $$('.nav-trigger');
let activeTrigger = null;
const menuAnimations = new WeakMap();
function menuFor(trigger) { return document.getElementById(trigger.getAttribute('aria-controls')); }

function animateDropdown(trigger, opening, immediate = false) {
  const menu = menuFor(trigger);
  const wasVisible = !menu.hidden;
  const currentStyle = wasVisible ? getComputedStyle(menu) : null;
  const opacity = currentStyle?.opacity || '0';
  const transform = currentStyle?.transform || 'translateY(-8px)';
  menuAnimations.get(menu)?.cancel();
  trigger.setAttribute('aria-expanded', String(opening));
  menu.inert = !opening;
  menu.classList.toggle('is-closing', !opening);
  if (immediate || reducedMotion.matches || (!opening && !wasVisible)) {
    menu.hidden = !opening;
    menu.classList.remove('is-closing');
    menuAnimations.delete(menu);
    return;
  }
  menu.hidden = false;
  const animation = menu.animate([
    { opacity, transform },
    { opacity: opening ? 1 : 0, transform: opening ? 'translateY(0)' : 'translateY(-6px)' },
  ], { duration: opening ? 400 : 220, easing: 'cubic-bezier(.22, 1, .36, 1)' });
  menuAnimations.set(menu, animation);
  animation.onfinish = () => {
    menu.hidden = trigger.getAttribute('aria-expanded') !== 'true';
    menu.classList.remove('is-closing');
    menuAnimations.delete(menu);
  };
}
function setDropdown(trigger, opening) {
  activeTrigger = opening ? trigger : null;
  triggers.forEach(item => animateDropdown(item, opening && item === trigger, opening && item !== trigger));
}
function closeDropdowns() { setDropdown(null, false); }
function closeNavigation() {
  closeDropdowns();
  navigation.classList.remove('mobile-open');
  mobileToggle.setAttribute('aria-expanded', 'false');
  mobileToggle.setAttribute('aria-label', 'Отвори навигација');
}
triggers.forEach(trigger => {
  trigger.addEventListener('click', () => setDropdown(trigger, activeTrigger !== trigger));
  trigger.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    setDropdown(trigger, true);
    $('a, button', menuFor(trigger))?.focus({ preventScroll: true });
  });
});
mobileToggle.addEventListener('click', () => {
  const opening = mobileToggle.getAttribute('aria-expanded') !== 'true';
  mobileToggle.setAttribute('aria-expanded', String(opening));
  mobileToggle.setAttribute('aria-label', opening ? 'Затвори навигација' : 'Отвори навигација');
  navigation.classList.toggle('mobile-open', opening);
  if (!opening) closeDropdowns();
});
document.addEventListener('click', event => {
  if (!event.target.closest('.header')) closeNavigation();
});
$$('a', navigation).forEach(link => link.addEventListener('click', closeNavigation));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    const previousTrigger = activeTrigger;
    const wasMobileOpen = mobileToggle.getAttribute('aria-expanded') === 'true';
    closeNavigation();
    if (previousTrigger) previousTrigger.focus();
    else if (wasMobileOpen) mobileToggle.focus();
  }
});
window.matchMedia('(min-width: 768px)').addEventListener('change', closeNavigation);
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) triggers.forEach(trigger => animateDropdown(trigger, trigger === activeTrigger, true));
});

// Light reacts within 90px of either glass button, including outside its boundary.
const glassButtons = $$('.glass-button, [data-glass-edge]');
let glassPointer = null;
let glassFrame = 0;
function clearGlassProximity() {
  cancelAnimationFrame(glassFrame);
  glassFrame = 0;
  glassPointer = null;
  glassButtons.forEach(button => {
    delete button.dataset.pointerActive;
    button.style.removeProperty('--pointer-strength');
  });
}
function updateGlassProximity() {
  glassFrame = 0;
  if (!glassPointer) return;
  glassButtons.forEach(button => {
    const bounds = button.getBoundingClientRect();
    const dx = Math.max(bounds.left - glassPointer.x, 0, glassPointer.x - bounds.right);
    const dy = Math.max(bounds.top - glassPointer.y, 0, glassPointer.y - bounds.bottom);
    const distance = Math.hypot(dx, dy);
    const nearby = bounds.width > 0 && bounds.height > 0 && !button.closest('[hidden], [inert]') && distance < 90 && bounds.bottom > 0 && bounds.top < innerHeight && !document.body.classList.contains('dialog-open');
    if (nearby) {
      button.dataset.pointerActive = 'true';
      button.style.setProperty('--pointer-x', `${glassPointer.x - bounds.left}px`);
      button.style.setProperty('--pointer-y', `${glassPointer.y - bounds.top}px`);
      button.style.setProperty('--pointer-strength', String((1 - distance / 90) ** .65));
    } else {
      delete button.dataset.pointerActive;
      button.style.removeProperty('--pointer-strength');
    }
  });
}
function scheduleGlassProximity() {
  if (glassPointer && !glassFrame) glassFrame = requestAnimationFrame(updateGlassProximity);
}
document.addEventListener('pointermove', event => {
  if (event.pointerType === 'touch') { clearGlassProximity(); return; }
  glassPointer = { x: event.clientX, y: event.clientY };
  scheduleGlassProximity();
}, { passive: true });
document.addEventListener('pointerdown', event => {
  if (event.pointerType === 'touch') clearGlassProximity();
  else scheduleGlassProximity();
}, { passive: true });
document.addEventListener('pointerleave', clearGlassProximity);
document.addEventListener('pointercancel', clearGlassProximity);
window.addEventListener('blur', clearGlassProximity);
window.addEventListener('scroll', scheduleGlassProximity, { passive: true });
window.addEventListener('resize', scheduleGlassProximity, { passive: true });

// The hero stays pinned beneath an incoming title screen. The title then stays
// pinned beneath the incoming property panel; subsequent sections use normal flow.
const featured = $('.featured');
const propertyGrid = $('.property-grid');
const propertyGridWrap = $('.property-grid-wrap');
let propertyRevealObserver;
let propertyRevealFrame = 0;
function revealProperties(immediate = false) {
  propertyRevealObserver?.disconnect();
  propertyGrid.dataset.reveal = 'revealed';
  if (immediate) {
    propertyGrid.classList.add('reveal-instant');
    cancelAnimationFrame(propertyRevealFrame);
    propertyRevealFrame = requestAnimationFrame(() => propertyGrid.classList.remove('reveal-instant'));
  }
}
function configurePropertyReveal() {
  propertyRevealObserver?.disconnect();
  featured.classList.toggle('has-scroll-intro', !reducedMotion.matches);
  document.body.classList.toggle('layered-intro', !reducedMotion.matches);
  if (reducedMotion.matches || !('IntersectionObserver' in window)) {
    revealProperties(true);
    return;
  }
  if (propertyGrid.dataset.reveal === 'revealed') return;
  propertyGrid.dataset.reveal = 'pending';
  propertyRevealObserver = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) revealProperties();
  }, { threshold: 0, rootMargin: '0px 0px -24px 0px' });
  propertyRevealObserver.observe(propertyGridWrap);
}
propertyGrid.addEventListener('focusin', () => revealProperties(true));
configurePropertyReveal();
reducedMotion.addEventListener('change', configurePropertyReveal);

// Pin the final view of the property content while the house section rises over it.
const propertyStory = $('.property-story');
function measurePropertyStory() {
  propertyStory.style.setProperty('--property-story-height', `${propertyStory.getBoundingClientRect().height}px`);
}
measurePropertyStory();
if ('ResizeObserver' in window) new ResizeObserver(measurePropertyStory).observe(propertyStory);
else window.addEventListener('resize', measurePropertyStory, { passive: true });

// The left-hand service categories select one large, linked image panel at a time.
const serviceTabs = $$('.service-tab');
const servicePanels = $$('.service-panel');
let servicePanelAnimation = null;
function selectService(tab, focus = false) {
  const selectedPanel = document.getElementById(tab.getAttribute('aria-controls'));
  const changed = tab.getAttribute('aria-selected') !== 'true';
  servicePanelAnimation?.cancel();
  serviceTabs.forEach(item => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
  });
  servicePanels.forEach(panel => { panel.hidden = panel !== selectedPanel; });
  if (focus) tab.focus({ preventScroll: true });
  if (changed && !reducedMotion.matches) {
    servicePanelAnimation = selectedPanel.animate([
      { opacity: 0, transform: 'translateY(12px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 400, easing: 'cubic-bezier(.22, 1, .36, 1)' });
  }
}
serviceTabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectService(tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % serviceTabs.length;
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index + serviceTabs.length - 1) % serviceTabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = serviceTabs.length - 1;
    else return;
    event.preventDefault();
    selectService(serviceTabs[next], true);
  });
});
reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) servicePanelAnimation?.cancel(); });

// Run the percentage calculation only on its first entrance into the viewport.
const statistics = $('.stats');
const counters = $$('[data-count]', statistics);
let counterFrame = 0;
let counterObserver;
function finishCounters() {
  cancelAnimationFrame(counterFrame);
  counters.forEach(counter => { counter.textContent = counter.dataset.count; });
  statistics.dataset.countState = 'complete';
  counterObserver?.disconnect();
}
if (reducedMotion.matches || !('IntersectionObserver' in window)) {
  finishCounters();
} else {
  counters.forEach(counter => { counter.textContent = '0'; });
  statistics.dataset.countState = 'pending';
  counterObserver = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    counterObserver.disconnect();
    statistics.dataset.countState = 'animating';
    const started = performance.now();
    function count(now) {
      let finished = true;
      counters.forEach((counter, index) => {
        const progress = Math.min(1, Math.max(0, (now - started - index * 100) / 1700));
        counter.textContent = String(Math.round(Number(counter.dataset.count) * (1 - (1 - progress) ** 3)));
        if (progress < 1) finished = false;
      });
      if (finished) finishCounters();
      else counterFrame = requestAnimationFrame(count);
    }
    counterFrame = requestAnimationFrame(count);
  }, { threshold: .25, rootMargin: '0px 0px -5% 0px' });
  counterObserver.observe(statistics);
}
reducedMotion.addEventListener('change', () => { if (reducedMotion.matches) finishCounters(); });

// Ease desktop wheel scrolling. Keep touch, keyboard, nested scrolling, and zoom native.
let scrollFrame = 0;
let scrollTarget = 0;
let scrollPosition = 0;
let previousFrame = 0;
let lastWrittenScroll = 0;
const desktopPointer = window.matchMedia('(hover: hover) and (pointer: fine)');
function stopSmoothScroll() {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = 0;
}
function easeWheel(now) {
  const elapsed = Math.min(40, now - previousFrame);
  previousFrame = now;
  const remaining = scrollTarget - scrollPosition;
  if (Math.abs(remaining) < .8) {
    window.scrollTo({ top: scrollTarget, behavior: 'instant' });
    scrollFrame = 0;
    return;
  }
  scrollPosition += remaining * (1 - Math.exp(-elapsed / 85));
  window.scrollTo({ top: scrollPosition, behavior: 'instant' });
  lastWrittenScroll = window.scrollY;
  scrollFrame = requestAnimationFrame(easeWheel);
}
window.addEventListener('wheel', event => {
  if (reducedMotion.matches || !desktopPointer.matches || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || !event.deltaY) return;
  if (document.body.classList.contains('dialog-open')) return;
  for (let element = event.target instanceof Element ? event.target : null; element && element !== document.body; element = element.parentElement) {
    if (element.matches('input, textarea, select, [contenteditable="true"]')) return;
    const overflow = getComputedStyle(element).overflowY;
    if (/(auto|scroll)/.test(overflow) && element.scrollHeight > element.clientHeight) return;
  }
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight);
  if ((window.scrollY <= 0 && event.deltaY < 0) || (window.scrollY >= maxScroll && event.deltaY > 0)) return;
  const delta = event.deltaY * (event.deltaMode === 1 ? 20 : event.deltaMode === 2 ? innerHeight : 1);
  scrollTarget = Math.min(maxScroll, Math.max(0, (scrollFrame ? scrollTarget : window.scrollY) + delta));
  event.preventDefault();
  if (!scrollFrame) {
    previousFrame = performance.now();
    scrollPosition = window.scrollY;
    lastWrittenScroll = window.scrollY;
    scrollFrame = requestAnimationFrame(easeWheel);
  }
}, { passive: false });
window.addEventListener('scroll', () => {
  if (scrollFrame && Math.abs(window.scrollY - lastWrittenScroll) > 3) stopSmoothScroll();
}, { passive: true });
['pointerdown', 'touchstart', 'keydown', 'resize', 'hashchange', 'pagehide'].forEach(type => window.addEventListener(type, stopSmoothScroll, { passive: true }));
reducedMotion.addEventListener('change', stopSmoothScroll);

// Animate the native details height in both directions, including rapid reversals.
const answers = $$('.faq details');
const faqStates = new Map(answers.map(answer => [answer, { open: answer.open, animation: null, textAnimation: null }]));
function settleFaq(answer) {
  const state = faqStates.get(answer);
  state.animation?.cancel();
  state.textAnimation?.cancel();
  state.animation = null;
  state.textAnimation = null;
  answer.open = state.open;
  answer.classList.remove('is-animating');
  $('summary', answer).setAttribute('aria-expanded', String(state.open));
}
function setFaqOpen(answer, opening) {
  const state = faqStates.get(answer);
  const summary = $('summary', answer);
  const content = $('p', answer);
  const startingHeight = answer.getBoundingClientRect().height;
  const startingOpacity = answer.open ? getComputedStyle(content).opacity : '0';
  state.animation?.cancel();
  state.textAnimation?.cancel();
  state.open = opening;
  summary.setAttribute('aria-expanded', String(opening));
  if (reducedMotion.matches) { settleFaq(answer); return; }
  answer.classList.remove('is-animating');
  answer.open = true;
  const border = parseFloat(getComputedStyle(answer).borderTopWidth) + parseFloat(getComputedStyle(answer).borderBottomWidth);
  const endingHeight = opening ? answer.getBoundingClientRect().height : summary.getBoundingClientRect().height + border;
  answer.classList.add('is-animating');
  const duration = opening ? 520 : 360;
  state.animation = answer.animate([
    { height: `${startingHeight}px` }, { height: `${endingHeight}px` },
  ], { duration, easing: 'cubic-bezier(.22, 1, .36, 1)' });
  state.textAnimation = content.animate([
    { opacity: startingOpacity, transform: opening ? 'translateY(-4px)' : 'translateY(0)' },
    { opacity: opening ? 1 : 0, transform: opening ? 'translateY(0)' : 'translateY(-4px)' },
  ], { duration: opening ? 420 : 220, easing: 'ease-out', fill: 'both' });
  state.animation.onfinish = () => settleFaq(answer);
}
answers.forEach(answer => {
  const summary = $('summary', answer);
  summary.setAttribute('aria-expanded', String(answer.open));
  summary.addEventListener('click', event => {
    event.preventDefault();
    const opening = !faqStates.get(answer).open;
    if (opening) answers.forEach(other => {
      if (other !== answer && faqStates.get(other).open) setFaqOpen(other, false);
    });
    setFaqOpen(answer, opening);
  });
});
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) answers.forEach(settleFaq);
});

let returnFocus = null;
function showDialog(dialog) {
  const previouslyFocused = document.activeElement.closest('dialog') ? returnFocus : document.activeElement;
  $$('.modal[open]').forEach(open => open.close());
  returnFocus = previouslyFocused;
  closeNavigation();
  dialog.showModal();
  document.body.classList.add('dialog-open');
}
$$('.modal').forEach(dialog => {
  $('.modal-close', dialog).addEventListener('click', () => dialog.close());
  $('.modal-dismiss', dialog)?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (!$('.modal[open]')) {
      document.body.classList.remove('dialog-open');
      if (returnFocus?.isConnected && !returnFocus.closest('dialog')) returnFocus.focus({ preventScroll: true });
    }
  });
});

const propertyCards = $$('.property-card');
let selectedProperty = '';
propertyCards.forEach((card, index) => card.addEventListener('click', () => {
  const destination = route(config.routes?.property);
  if (destination && config.featuredProperties?.[index]) {
    const url = new URL(destination, location.href);url.searchParams.set('apartment',config.featuredProperties[index]);location.href=url.href;return;
  }
  const image = $('img', card);
  selectedProperty = $('.property-name', card).innerText.replace(/\n/g, ' ');
  $('#property-dialog-title').textContent = selectedProperty;
  $('#property-dialog-price').textContent = $('.property-price', card).textContent;
  $('#property-dialog-image').src = image.src;
  $('#property-dialog-image').alt = image.alt;
  showDialog($('#property-dialog'));
}));

const form = $('#enquiry-form');
let downloadUrl = null;
const contactEmail = typeof config.contactEmail === 'string' ? config.contactEmail.trim() : '';
const hasContactEmail = /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/.test(contactEmail);
if (hasContactEmail) {
  $('#form-note').textContent = 'Барањето ќе се отвори во вашата апликација за е-пошта, од каде што можете да го испратите.';
  $('#enquiry-submit').textContent = 'Продолжи кон е-пошта';
}
function openContact(kind = 'contact', context = '') {
  const destination = route(config.routes?.contact);
  if (destination) {
    const url = new URL(destination, location.href);
    if (kind === 'offer') url.searchParams.set('intent','offer');
    if (context) url.searchParams.set('subject',context);
    url.hash = 'form-title'; location.href = url.href; return;
  }
  $('#contact-title').textContent = kind === 'offer' ? 'Понуди имот' : 'Контактирајте нè';
  $('#contact-description').textContent = kind === 'offer' ? 'Кажете ни нешто повеќе за вашиот имот.' : 'Кажете ни каков простор или услуга барате.';
  form.reset();
  form.elements.message.value = context ? `${translate('Заинтересиран/а сум за:')} ${context}.\n` : kind === 'offer' ? `${translate('Сакам да понудам имот.')}\n${translate('Локација:')} \n${translate('Површина:')} \n` : '';
  $('#form-result').hidden = true;
  if (downloadUrl) { URL.revokeObjectURL(downloadUrl); downloadUrl = null; }
  showDialog($('#contact-dialog'));
}
$$('[data-action]').forEach(button => button.addEventListener('click', () => {
  const action = button.dataset.action;
  if (action === 'login') {
    const destination = route(config.routes?.login);
    if (destination) { location.href = destination; return; }
    showNotice('Најавување', 'Најавувањето ќе биде достапно наскоро.');
  } else openContact(action);
}));
$('#property-enquiry').addEventListener('click', () => openContact('contact', selectedProperty));
$$('[data-service]').forEach(button => button.addEventListener('click', () => {
  const destination = route(config.routes?.rentCar);
  if (destination) location.href = destination;
  else openContact('contact', button.dataset.service);
}));
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const values = new FormData(form);
  const message = `${translate('REM — Барање')}\n\n${translate('Име и презиме')}: ${values.get('name')}\n${translate('Е-пошта')}: ${values.get('email')}\n${translate('Телефон')}: ${values.get('phone') || '—'}\n\n${values.get('message')}\n`;
  if (hasContactEmail) {
    location.href = `mailto:${encodeURIComponent(contactEmail)}?subject=${encodeURIComponent($('#contact-title').textContent)}&body=${encodeURIComponent(message)}`;
    return;
  }
  if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  downloadUrl = URL.createObjectURL(new Blob(['\uFEFF' + message], { type: 'text/plain;charset=utf-8' }));
  $('#download-enquiry').href = downloadUrl;
  $('#form-result').hidden = false;
  $('#form-result').scrollIntoView({ block: 'nearest', behavior: reducedMotion.matches ? 'instant' : 'smooth' });
});
window.addEventListener('pagehide', () => { if (downloadUrl) URL.revokeObjectURL(downloadUrl); });
function showNotice(title, message) {
  $('#notice-title').textContent = title;
  $('#notice-message').textContent = message;
  showDialog($('#notice-dialog'));
}
$$('[data-policy]').forEach(button => button.addEventListener('click', () => {
  const destination = route(config.policies?.[button.dataset.policy]);
  if (destination) { location.href = destination; return; }
  showNotice(button.textContent, 'Информациите ќе бидат достапни наскоро.');
}));
