// All content lives in the HTML. This script only adds conveniences and the background.

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Project filter
const filterButtons = document.querySelectorAll("[data-filter]");
const projects = document.querySelectorAll(".project");
const filterStatus = document.querySelector("#filter-status");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    let shown = 0;

    projects.forEach((project) => {
      const match = filter === "all" || project.dataset.tags.split(" ").includes(filter);
      project.hidden = !match;
      if (match) shown += 1;
    });

    filterButtons.forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
    filterStatus.textContent = `Showing ${shown} of ${projects.length} projects`;
  });
});

// LinkedIn slideshow
const track = document.querySelector(".slides");
const slides = track.querySelectorAll(".slide");
const slideCount = document.querySelector(".slide-count");
let slideIndex = 0;
let scrollTimer;

// Distance from the start of one slide to the start of the next
const slideStep = () => slides[1].offsetLeft - slides[0].offsetLeft;

function setSlide(index) {
  slideIndex = index;
  slideCount.textContent = `${index + 1} / ${slides.length}`;
}

document.querySelectorAll("[data-slide]").forEach((button) => {
  button.addEventListener("click", () => {
    // Wraps around at both ends
    const next = (slideIndex + Number(button.dataset.slide) + slides.length) % slides.length;
    setSlide(next);
    track.scrollTo({ left: next * slideStep() });
  });
});

// Keep the counter right after swiping or scrolling by hand
track.addEventListener("scroll", () => {
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(() => setSlide(Math.round(track.scrollLeft / slideStep())), 150);
});

// Arrow keys move between posts when the slideshow has focus
track.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  document.querySelector(`[data-slide="${event.key === "ArrowLeft" ? -1 : 1}"]`).click();
});

// Copy the email address
document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.textContent = "Copied";
      button.dataset.state = "done";
    } catch (e) {
      // Clipboard refused: select the address so it can be copied by hand
      const range = document.createRange();
      range.selectNodeContents(document.querySelector(".mail-address"));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      button.textContent = "Press Ctrl+C";
    }
    setTimeout(() => {
      button.textContent = "Copy";
      delete button.dataset.state;
    }, 2000);
  });
});

// Highlight the section in view in the side navigation
const navLinks = document.querySelectorAll(".toc a");

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => {
        if (link.hash === `#${entry.target.id}`) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    });
  },
  // A thin band across the upper middle of the screen decides which section is current.
  { rootMargin: "-35% 0px -60% 0px" }
);

document.querySelectorAll("main section").forEach((section) => observer.observe(section));

// A soft light that follows the mouse
const spotlight = document.querySelector(".spotlight");
if (window.matchMedia("(pointer: fine)").matches && !reduceMotion) {
  let frame = 0;
  window.addEventListener("pointermove", (event) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      spotlight.style.setProperty("--x", `${event.clientX}px`);
      spotlight.style.setProperty("--y", `${event.clientY}px`);
    });
  });
}

// Contour lines, like a topographic map, drawn once per screen size
const canvas = document.querySelector(".topo");

function drawContours() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);

  // Terrain height from a few overlapping waves; fixed numbers keep the map the same on every visit
  const waves = [
    [0.0042, 0.0019, 0.3, 1.0],
    [-0.0021, 0.0047, 1.7, 0.8],
    [0.0068, -0.0052, 2.9, 0.45],
    [0.0011, 0.0093, 4.1, 0.35],
    [0.0117, 0.0036, 5.3, 0.2],
  ];
  const terrain = (x, y) => waves.reduce((sum, [fx, fy, phase, amp]) => sum + amp * Math.sin(x * fx + y * fy + phase), 0);

  const cell = 14;
  const cols = Math.ceil(width / cell) + 1;
  const rows = Math.ceil(height / cell) + 1;
  const field = new Float32Array(cols * rows);
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) field[j * cols + i] = terrain(i * cell, j * cell);
  }

  // Marching squares: which cell edges a contour crosses, for each corner pattern.
  // Edges: 0 top, 1 right, 2 bottom, 3 left. Corner bits: top-left 8, top-right 4, bottom-right 2, bottom-left 1.
  const segments = [[], [[3, 2]], [[2, 1]], [[3, 1]], [[0, 1]], [[3, 0], [2, 1]], [[0, 2]], [[3, 0]],
    [[3, 0]], [[0, 2]], [[0, 1], [3, 2]], [[0, 1]], [[3, 1]], [[2, 1]], [[3, 2]], []];

  for (let level = -2.4, n = 0; level <= 2.4; level += 0.3, n++) {
    const index = n % 5 === 0;
    ctx.beginPath();
    ctx.lineWidth = index ? 1.1 : 0.7;
    ctx.strokeStyle = index ? "rgba(244, 166, 132, 0.16)" : "rgba(147, 160, 184, 0.10)";

    for (let j = 0; j < rows - 1; j++) {
      for (let i = 0; i < cols - 1; i++) {
        const a = field[j * cols + i];
        const b = field[j * cols + i + 1];
        const c = field[(j + 1) * cols + i + 1];
        const d = field[(j + 1) * cols + i];
        const code = (a > level) * 8 + (b > level) * 4 + (c > level) * 2 + (d > level) * 1;
        if (code === 0 || code === 15) continue;

        const x = i * cell;
        const y = j * cell;
        const point = (edge) => {
          if (edge === 0) return [x + cell * ((level - a) / (b - a)), y];
          if (edge === 1) return [x + cell, y + cell * ((level - b) / (c - b))];
          if (edge === 2) return [x + cell * ((level - d) / (c - d)), y + cell];
          return [x, y + cell * ((level - a) / (d - a))];
        };
        for (const [from, to] of segments[code]) {
          const [x1, y1] = point(from);
          const [x2, y2] = point(to);
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
        }
      }
    }
    ctx.stroke();
  }
}

let resizeTimer;
let lastWidth = window.innerWidth;
drawContours();
window.addEventListener("resize", () => {
  // Phones resize the height while scrolling; only redraw when the width changes much
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (Math.abs(window.innerWidth - lastWidth) < 40 && canvas.height >= window.innerHeight) return;
    lastWidth = window.innerWidth;
    drawContours();
  }, 200);
});

// Footer year
document.querySelector("#year").textContent = new Date().getFullYear();
