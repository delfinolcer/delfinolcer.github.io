"use strict";
(() => {
  const config = window.PORTFOLIO_CONFIG || {};
  const menu = document.querySelector(".menu-toggle");
  const nav = document.getElementById("main-nav");
  const closeMenu = () => { nav.classList.remove("open"); menu.setAttribute("aria-expanded", "false"); menu.setAttribute("aria-label","Open menu"); };
  menu.addEventListener("click", () => {
    const opened = nav.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(opened));
    menu.setAttribute("aria-label", opened ? "Close menu" : "Open menu");
  });
  nav.querySelectorAll("a").forEach(a => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", e => {if(e.key === "Escape" && nav.classList.contains("open")){closeMenu();menu.focus();}});
  window.matchMedia("(min-width: 701px)").addEventListener("change", closeMenu);

  // Sticky headers must not be used as scroll targets. Scroll the document itself.
  document.querySelectorAll('a[href="#top"]').forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
      closeMenu();
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, left: 0, behavior: reduceMotion ? "instant" : "smooth" });
    });
  });

  // Only accept profile links from the requested services.
  function profileURL(value, type) {
    try {
      const url = new URL(value);
      if(url.protocol !== "https:" || url.username || url.password) return null;
      if(type === "orcid" && url.hostname === "orcid.org" && /^\/[0-9]{4}-[0-9]{4}-[0-9]{4}-[0-9]{3}[0-9X]$/.test(url.pathname)) return url.href;
      if(type === "scholar" && /^scholar\.google\.[a-z.]+$/.test(url.hostname) && url.pathname === "/citations" && url.searchParams.get("user")) return url.href;
    } catch {}
    return null;
  }
  for(const type of ["orcid", "scholar"]) {
    const url = profileURL(config[type], type);
    const link = document.querySelector('[data-profile="'+type+'"]');
    const pending = document.querySelector('[data-pending="'+type+'"]');
    if(url) {link.href = url; link.target="_blank";link.rel="noopener noreferrer";link.hidden = false; pending.hidden = true;}
  }

  // A normal cross-origin HTML form POST avoids Google Apps Script AJAX/CORS limitations.
  const form = document.getElementById("contact-form");
  const submit = document.getElementById("send-button");
  const status = document.getElementById("form-status");
  function validEndpoint(value) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && url.hostname === "script.google.com" && /^\/macros\/s\/[a-zA-Z0-9_-]+\/exec$/.test(url.pathname) && !url.username && !url.password ? url.href : null;
    } catch { return null; }
  }
  const url = validEndpoint(config.contactEndpoint);
  if(url) {form.action = url; submit.disabled = false; status.textContent = "A confirmation page will appear after sending.";}
  else {submit.disabled=true;status.textContent="The contact form is not configured yet. You can contact me via LinkedIn.";}
  form.addEventListener("submit", e => {
    if(!url){e.preventDefault();return;}
    if(!form.checkValidity()){e.preventDefault();form.reportValidity();return;}
    submit.disabled=true;status.textContent="Sending your message…";
  });
  // The browser Back button may restore the disabled submit state from its cache.
  window.addEventListener("pageshow",()=>{if(url){submit.disabled=false;status.textContent="A confirmation page will appear after sending.";}});
  if("IntersectionObserver" in window){
    const links = Array.from(nav.querySelectorAll("a[href^='#']"));
    const observer = new IntersectionObserver(entries=>{
      for(const entry of entries) if(entry.isIntersecting) {
        for(const link of links) {
          const active = link.getAttribute("href") === "#"+entry.target.id;
          link.classList.toggle("active", active);
          if(active) link.setAttribute("aria-current","location"); else link.removeAttribute("aria-current");
        }
      }
    },{rootMargin:"-85px 0px -50% 0px"});
    links.forEach(link=>{const target=document.querySelector(link.getAttribute("href"));if(target)observer.observe(target);});
  }
})();
