const header = document.querySelector(".site-header");
const navigation = document.querySelector("#navigation");
const menuToggle = document.querySelector(".menu-toggle");
const menuButtons = navigation.querySelectorAll(".menu-button");
const mobileMenu = matchMedia("(max-width: 800px)");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let pinnedMenu = null;
let hideTimer;

function showMenu(active, pin = false) {
  clearTimeout(hideTimer);
  pinnedMenu = pin ? active : null;
  menuButtons.forEach(button => {
    button.setAttribute("aria-expanded", String(button === active));
  });
}

function closeMenus() {
  showMenu(null);
  menuToggle.setAttribute("aria-expanded", "false");
}

menuButtons.forEach(button => {
  const item = button.parentElement;
  const panel = button.nextElementSibling;

  button.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse" && !mobileMenu.matches && !pinnedMenu) {
      showMenu(button);
    }
  });
  // Allow the pointer to cross the gap between the label and its panel.
  panel.addEventListener("pointerenter", () => clearTimeout(hideTimer));
  item.addEventListener("pointerleave", event => {
    if (event.pointerType !== "mouse" || mobileMenu.matches || pinnedMenu) return;
    if (button.getAttribute("aria-expanded") === "true" && !panel.contains(document.activeElement)) {
      hideTimer = setTimeout(() => showMenu(null), 150);
    }
  });
  button.addEventListener("click", () => {
    showMenu(pinnedMenu === button ? null : button, true);
  });
});

mobileMenu.addEventListener("change", closeMenus);
menuToggle.addEventListener("click", () => {
  if (menuToggle.getAttribute("aria-expanded") === "true") closeMenus();
  else menuToggle.setAttribute("aria-expanded", "true");
});

document.addEventListener("click", event => {
  if (!event.target.closest(".menu-button, .menu-toggle")) closeMenus();
});

document.addEventListener("focusin", event => {
  if (!header.contains(event.target)) closeMenus();
  else if (pinnedMenu && !pinnedMenu.parentElement.contains(event.target)) showMenu(null);
});

document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  const active = navigation.querySelector('.menu-button[aria-expanded="true"]');
  if (menuToggle.getAttribute("aria-expanded") === "true") menuToggle.focus();
  else if (active?.parentElement.contains(document.activeElement)) active.focus();
  closeMenus();
});

// Use the same easing for wheel input throughout the page. Touch stays native.
let smoothScroll;
function configureScrolling() {
  smoothScroll?.destroy();
  smoothScroll = null;
  if (!reducedMotion.matches && window.Lenis) {
    smoothScroll = new Lenis({ autoRaf: true, lerp: .11, allowNestedScroll: true });
  }
}
configureScrolling();
reducedMotion.addEventListener("change", configureScrolling);

// Keep real fragment links for deep links, history and modified clicks.
document.addEventListener("click", event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || !smoothScroll || event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const card = document.getElementById(link.hash.slice(1));
  if (!card) return;

  event.preventDefault();
  // Sync to the actual position even if a previous scroll is still settling.
  smoothScroll.reset();
  if (location.hash !== link.hash) history.pushState(null, "", link.hash);
  const distance = Math.abs(card.getBoundingClientRect().top);
  smoothScroll.scrollTo(card, {
    duration: .55 + Math.min(.65, distance / 4000),
    easing: t => (1 - Math.cos(Math.PI * t)) / 2,
    onComplete: () => card.focus({ preventScroll: true })
  });
});

// Let history and keyboard navigation interrupt any in-progress animation.
window.addEventListener("popstate", () => smoothScroll?.reset());
document.addEventListener("keydown", event => {
  if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " ", "Tab"].includes(event.key)) {
    smoothScroll?.reset();
  }
});

// Browsers without CSS view timelines use the same per-card progress.
if (!CSS.supports("animation-timeline: view()")) {
  const pan = matchMedia("(min-width: 640px) and (prefers-reduced-motion: no-preference)");
  const photos = [...document.querySelectorAll(".service img")];
  function movePhotos() {
    const frames = photos.map(photo => photo.parentElement.getBoundingClientRect());
    frames.forEach(({ top, height }, index) => {
      const progress = Math.max(0, Math.min(1, (innerHeight - top) / (innerHeight + height)));
      photos[index].style.transform = `translate3d(0, ${16 * progress - 8}%, 0)`;
    });
  }
  function configurePan() {
    if (pan.matches) {
      window.addEventListener("scroll", movePhotos, { passive: true });
      window.addEventListener("resize", movePhotos);
      movePhotos();
    } else {
      window.removeEventListener("scroll", movePhotos);
      window.removeEventListener("resize", movePhotos);
      photos.forEach(photo => photo.style.removeProperty("transform"));
    }
  }
  pan.addEventListener("change", configurePan);
  configurePan();
}

// Keep the copyright year current.
document.querySelectorAll(".year").forEach(year => {
  year.textContent = new Date().getFullYear();
});

// Fade the cards and questions in as they scroll into view.
if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      reveal.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".service, .faq").forEach(element => {
    element.classList.add("reveal");
    reveal.observe(element);
  });
}
