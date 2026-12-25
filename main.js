/* =================================================================
   main.js — the interactive parts of the site, shared by every page.

   JavaScript runs in the visitor's browser and can change the page
   after it has loaded. This file does four small jobs:
     1. Tells the CSS that JavaScript is running
     2. Opens and closes the phone menu
     3. Types out your roles in the hero (home page only)
     4. Fades sections in as you scroll to them
   Plus a tiny bonus: keeps the footer year up to date.
   ================================================================= */


/* -----------------------------------------------------------------
   1. Mark that JavaScript is running.
   document.documentElement is the <html> tag. Adding the class "js"
   switches on CSS rules that only make sense with JavaScript
   (hidden phone menu, fade-in sections). If this file ever fails to
   load, those rules stay off and the page still works.
   ----------------------------------------------------------------- */
document.documentElement.classList.add("js");


/* -----------------------------------------------------------------
   2. Phone menu toggle.
   querySelector finds the FIRST element matching a CSS selector.
   ----------------------------------------------------------------- */
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".site-nav");

// "if (menuButton && nav)" = only run if both exist on this page,
// so the script never crashes on a page without them.
if (menuButton && nav) {
  // addEventListener("click", ...) = "when this is clicked, run this function"
  menuButton.addEventListener("click", () => {
    // classList.toggle adds the class if missing, removes it if present,
    // and returns true if the class is now there.
    const isOpen = nav.classList.toggle("open");
    // Keep screen readers informed (they read aria-expanded aloud).
    menuButton.setAttribute("aria-expanded", isOpen);
  });
}


/* -----------------------------------------------------------------
   3. Typing effect.
   Reads the list of roles from the data-roles attribute in the HTML,
   then repeatedly: types a role letter by letter, pauses, deletes it,
   and moves on to the next one.
   ----------------------------------------------------------------- */
const typedEl = document.querySelector(".typed");

// Respect people who turned off animations in their system settings.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (typedEl && !reduceMotion) {
  // JSON.parse turns the text '["a", "b"]' into a real JavaScript list.
  const roles = JSON.parse(typedEl.dataset.roles);

  let roleIndex = 0;     // which role we're on
  let charIndex = 0;     // how many letters are currently shown
  let deleting = false;  // are we typing or deleting?

  function tick() {
    const current = roles[roleIndex];

    // Show the first `charIndex` letters of the current role.
    // slice(0, n) = "the first n characters".
    typedEl.textContent = current.slice(0, charIndex);

    // Default speed: type at 60ms per letter, delete faster at 30ms.
    let delay = deleting ? 30 : 60;

    if (!deleting && charIndex === current.length) {
      // Finished typing the whole role: pause, then start deleting.
      deleting = true;
      delay = 1800;
    } else if (deleting && charIndex === 0) {
      // Finished deleting: move to the next role.
      // The % (remainder) wraps back to 0 after the last role.
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      delay = 400;
    } else {
      // Otherwise add or remove one letter.
      charIndex += deleting ? -1 : 1;
    }

    // setTimeout runs tick() again after `delay` milliseconds.
    // This is what makes the loop go on forever.
    setTimeout(tick, delay);
  }

  // Start from the full first role (already shown in the HTML),
  // so it pauses on it before deleting.
  charIndex = roles[0].length;
  tick();
}


/* -----------------------------------------------------------------
   4. Fade sections in on scroll.
   IntersectionObserver is a built-in browser tool that tells us when
   an element scrolls into view — much more efficient than checking
   the scroll position ourselves.
   ----------------------------------------------------------------- */
const revealEls = document.querySelectorAll(".reveal");  // ALL matching elements

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");  // CSS fades it in
        observer.unobserve(entry.target);       // only animate once
      }
    });
  }, { threshold: 0.15 });  // trigger when 15% of the section is visible

  revealEls.forEach((el) => observer.observe(el));
} else {
  // Very old browser without IntersectionObserver: just show everything.
  revealEls.forEach((el) => el.classList.add("visible"));
}


/* -----------------------------------------------------------------
   5. Footer year — so you never have to update it by hand.
   ----------------------------------------------------------------- */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();
