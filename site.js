const gallery = document.querySelector(".gallery-scroll");
const gallerySection = gallery.closest(".gallery");
const panel = gallery.querySelector(".gallery-sticky");
const controls = panel.querySelector(".gallery-tabs");
const tabs = Array.from(controls.querySelectorAll("[data-gallery]"));
const cards = Array.from(panel.querySelectorAll("[data-scene]"));
const hint = document.querySelector(".scroll-hint");
const progressBar = panel.querySelector(".scroll-progress span");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let sceneIndex = -1;
let scrollDistance = 0;
let scrollFrame = 0;

function showScene(index) {
  if (index === sceneIndex) return;
  sceneIndex = index;
  cards.forEach((card, position) => {
    const active = index === position;
    card.classList.toggle("is-active", active);
    card.inert = !active;
    tabs[position].setAttribute("aria-pressed", String(active));
  });
}

function updateScroll() {
  scrollFrame = 0;
  if (!scrollDistance) return;

  const stickyTop = parseFloat(getComputedStyle(panel).top);
  const distance = stickyTop - gallery.getBoundingClientRect().top;
  const progress = Math.min(1, Math.max(0, distance / scrollDistance));
  progressBar.style.transform = `scaleX(${progress})`;
  showScene(Math.min(cards.length - 1, Math.floor(progress * cards.length)));
}

function measureGallery() {
  const viewport = document.documentElement.clientHeight;
  hint.hidden = reducedMotion.matches;
  const fits = panel.offsetHeight + 32 <= viewport;
  const enabled = !reducedMotion.matches && fits;
  const sceneDistance = Math.max(260, Math.min(420, Math.round(viewport * 0.48)));
  scrollDistance = enabled ? sceneDistance * cards.length : 0;
  hint.hidden = !enabled;
  gallery.classList.toggle("is-scrollable", enabled);
  const panelHeight = panel.offsetHeight;
  const tail = enabled ? (viewport - panelHeight) / 2 : 0;
  gallerySection.style.setProperty("--gallery-tail", `${tail}px`);
  gallery.style.setProperty("--panel-height", `${panelHeight}px`);
  gallery.style.setProperty("--scene-scroll", `${scrollDistance}px`);
  queueScroll();
}

function queueScroll() {
  if (!scrollFrame) scrollFrame = window.requestAnimationFrame(updateScroll);
}

controls.addEventListener("click", (event) => {
  const tab = event.target.closest("[data-gallery]");
  if (!tab) return;
  const index = tabs.indexOf(tab);
  if (scrollDistance) {
    const stickyTop = parseFloat(getComputedStyle(panel).top);
    const start = window.scrollY + gallery.getBoundingClientRect().top - stickyTop;
    const target = start + ((index + 0.5) / cards.length) * scrollDistance;
    window.scrollTo({ top: target, behavior: "instant" });
  }
  showScene(index);
});

controls.hidden = false;
gallery.classList.add("is-interactive");
showScene(0);
measureGallery();

window.addEventListener("scroll", queueScroll, { passive: true });
window.addEventListener("resize", measureGallery);
reducedMotion.addEventListener("change", measureGallery);
new ResizeObserver(measureGallery).observe(panel);
