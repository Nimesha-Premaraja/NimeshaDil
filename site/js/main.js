(() => {
  "use strict";

  const root = document.documentElement;
  const status = document.getElementById("status");

  document.getElementById("year").textContent = new Date().getFullYear();

  // Theme
  const themeToggle = document.querySelector(".theme-toggle");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const syncTheme = () => {
    const light = root.dataset.theme === "light";
    themeToggle.setAttribute("aria-label", `Switch to ${light ? "dark" : "light"} theme`);
    themeColor.content = light ? "#f7f9fc" : "#0b1424";
  };
  themeToggle.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    try { localStorage.setItem("theme", root.dataset.theme); } catch { /* not saved */ }
    syncTheme();
  });
  syncTheme();

  // Mobile menu
  const nav = document.getElementById("site-nav");
  const menuToggle = document.querySelector(".menu-toggle");
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
  };
  menuToggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      setMenu(false);
      menuToggle.focus();
    }
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".site-header")) setMenu(false);
  });

  // Highlight the current section in the navigation bar
  const links = [...nav.querySelectorAll("a")];
  const sections = links.map((link) => document.querySelector(link.hash));
  const visible = new Set();
  const footer = document.querySelector(".site-footer");
  let atEnd = false;
  let clicked = null; // A clicked section stays highlighted until the visitor scrolls.

  const highlight = () => {
    const current = clicked
      || (atEnd ? sections.at(-1) : sections.findLast((section) => visible.has(section)));
    links.forEach((link, i) => {
      if (sections[i] === current) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => (e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
    highlight();
  }, { rootMargin: "-35% 0px -64% 0px" });
  sections.forEach((section) => sectionObserver.observe(section));

  new IntersectionObserver(([entry]) => {
    atEnd = entry.isIntersecting;
    highlight();
  }, { threshold: 0.9 }).observe(footer);

  links.forEach((link, i) => link.addEventListener("click", () => {
    clicked = sections[i];
    setMenu(false);
    highlight();
  }));
  document.querySelector(".brand").addEventListener("click", () => {
    clicked = null;
    setMenu(false);
  });
  ["wheel", "touchmove", "keydown", "pointerdown"].forEach((type) => {
    window.addEventListener(type, () => {
      if (clicked) { clicked = null; highlight(); }
    }, { passive: true });
  });

  // Copy credential IDs
  document.querySelectorAll(".copy").forEach((button) => {
    let timer;
    button.addEventListener("click", async () => {
      let message = "Copied";
      try { await navigator.clipboard.writeText(button.dataset.copy); }
      catch { message = "Copy failed"; }
      button.textContent = message;
      status.textContent = message === "Copied" ? "Credential ID copied" : message;
      clearTimeout(timer);
      timer = setTimeout(() => { button.textContent = "Copy ID"; status.textContent = ""; }, 2000);
    });
  });
})();
