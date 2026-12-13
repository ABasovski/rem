// One homepage-derived scroll controller for every page. Touch and keyboard stay native.
(() => {
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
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
  if (document.body.classList.contains('dialog-open') || document.querySelector('dialog[open]')) return;
  for (const element of event.composedPath()) {
    if (!(element instanceof Element) || element === document.body) continue;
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

desktopPointer.addEventListener('change', stopSmoothScroll);
})();

// Shared, one-time entrances without hiding content before JavaScript loads.
(() => {
  if (location.pathname === '/' || location.pathname.endsWith('/index.html') && !location.pathname.includes('/management/')) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const seen = new WeakSet();
  const active = new Set();
  const selector = '.catalog .property-card, .apartment-layout, .detail-about, .vehicle-card, .profile, .contact-page form, .intro, .service, body:has(.intro) .faq';
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (reduced.matches) continue;
      const animation = entry.target.animate([
        { opacity: .35, transform: 'translateY(18px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 650, easing: 'cubic-bezier(.22, 1, .36, 1)' });
      active.add(animation);
      animation.finished.catch(() => {}).finally(() => active.delete(animation));
    }
  }, { threshold: .08 });
  function observe() {
    document.querySelectorAll(selector).forEach(element => {
      if (seen.has(element)) return;
      seen.add(element);
      observer.observe(element);
    });
  }
  observe();
  const mutations = new MutationObserver(observe);
  mutations.observe(document.body, { childList: true, subtree: true });
  reduced.addEventListener('change', () => { if (reduced.matches) active.forEach(animation => animation.cancel()); });
  addEventListener('pagehide', () => { observer.disconnect(); mutations.disconnect(); active.forEach(animation => animation.cancel()); });
})();
