const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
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
