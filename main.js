// Progressive enhancement only: every page is complete without this file.
//
// Capture videos: in HTML they carry `controls` and never autoplay, so they
// work without JS and under reduced motion. When motion is allowed, they
// become silent loops that play only while on screen.

const motionOK = window.matchMedia("(prefers-reduced-motion: no-preference)");

function setUpVideos() {
  const videos = [...document.querySelectorAll("video[data-loop]")];
  if (!videos.length || !("IntersectionObserver" in window)) return;

  const toLoop = (v) => {
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.removeAttribute("controls");
  };

  const toManual = (v) => {
    v.pause();
    v.setAttribute("controls", "");
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target: v, isIntersecting } of entries) {
        if (isIntersecting) {
          // If autoplay is blocked, hand control back to the visitor.
          v.play().catch(() => toManual(v));
        } else {
          v.pause();
        }
      }
    },
    { threshold: 0.25 }
  );

  const enable = () => {
    videos.forEach((v) => {
      toLoop(v);
      observer.observe(v);
    });
  };

  const disable = () => {
    observer.disconnect();
    videos.forEach(toManual);
  };

  if (motionOK.matches) enable();
  motionOK.addEventListener("change", () => (motionOK.matches ? enable() : disable()));
}

// --------------------------------------------------------------------------
// Demo carousels: scrolling works without JS (scroll-snap). This adds
// previous / next buttons that move one card at a time and disable at the
// ends. Buttons stay hidden when every card already fits.
// --------------------------------------------------------------------------

function setUpCarousels() {
  for (const carousel of document.querySelectorAll(".carousel")) {
    const controls = carousel.nextElementSibling;
    if (!controls?.classList.contains("carousel__controls")) continue;

    const track = carousel.querySelector(".carousel__track");
    const [prev, next] = controls.querySelectorAll(".carousel__btn");

    const step = () => {
      const card = track.querySelector(".demo");
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return card ? card.getBoundingClientRect().width + gap : carousel.clientWidth;
    };

    const update = () => {
      const max = carousel.scrollWidth - carousel.clientWidth;
      controls.hidden = max <= 1;
      prev.disabled = carousel.scrollLeft <= 1;
      next.disabled = carousel.scrollLeft >= max - 1;
    };

    for (const btn of [prev, next]) {
      btn.addEventListener("click", () => {
        carousel.scrollBy({
          left: Number(btn.dataset.dir) * step(),
          behavior: motionOK.matches ? "smooth" : "auto",
        });
      });
    }

    carousel.addEventListener("scroll", update, { passive: true });
    new ResizeObserver(update).observe(carousel);
    update();
  }
}

setUpVideos();
setUpCarousels();
