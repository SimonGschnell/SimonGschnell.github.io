// All content lives in the HTML. This script only adds conveniences.

// Light / dark theme toggle
const root = document.documentElement;
const themeButton = document.querySelector(".theme-toggle");
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

const currentTheme = () => root.dataset.theme || (systemDark.matches ? "dark" : "light");

function labelThemeButton() {
  themeButton.textContent = currentTheme() === "dark" ? "Light mode" : "Dark mode";
}

themeButton.addEventListener("click", () => {
  const next = currentTheme() === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch (e) { /* storage can be blocked; the choice lasts for this visit */ }
  labelThemeButton();
});

systemDark.addEventListener("change", labelThemeButton);
labelThemeButton();

// Mobile menu
const navToggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");

function setMenu(open) {
  nav.classList.toggle("open", open);
  navToggle.setAttribute("aria-expanded", String(open));
}

navToggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    navToggle.focus();
  }
});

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

// Highlight the nav link for the section in view
const navLinks = nav.querySelectorAll("a");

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
  // A thin band across the middle of the screen decides which section is current.
  { rootMargin: "-45% 0px -50% 0px" }
);

document.querySelectorAll("main section").forEach((section) => observer.observe(section));

// Footer year
document.querySelector("#year").textContent = new Date().getFullYear();
