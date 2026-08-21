// All page content is static HTML (baked in for SEO/no-JS resilience).
// This file only wires up interactive behavior: theme toggle, mobile menu,
// FAQ accordion, and the booking form's AJAX submit.

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("year").textContent = new Date().getFullYear();

  setupTheme();
  setupMobileMenu();
  setupFaqToggle();
  setupContactForm();
  setupScrollReveal();
});

function setupScrollReveal() {
  const targets = document.querySelectorAll(".card, .approach-item");
  if (!targets.length) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion || !("IntersectionObserver" in window)) return;

  targets.forEach(el => el.classList.add("reveal-ready"));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("revealed");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

  targets.forEach(el => observer.observe(el));
}

function setupTheme() {
  const themeToggle = document.getElementById("themeToggle");
  const root = document.documentElement;
  let saved = null;
  try {
    saved = localStorage.getItem("theme");
  } catch (e) {
    // localStorage unavailable (private mode / disabled) — fall back to session default
    console.warn("Theme preference could not be read:", e);
  }
  if (saved === "dark") {
    root.setAttribute("data-theme", "dark");
    themeToggle.textContent = "☀️";
    themeToggle.setAttribute("aria-label", "Switch to light mode");
  }
  themeToggle.addEventListener("click", () => {
    const isDark = root.getAttribute("data-theme") === "dark";
    if (isDark) {
      root.removeAttribute("data-theme");
      themeToggle.textContent = "🌙";
      themeToggle.setAttribute("aria-label", "Switch to dark mode");
      try { localStorage.setItem("theme", "light"); } catch (e) { /* ignore */ }
    } else {
      root.setAttribute("data-theme", "dark");
      themeToggle.textContent = "☀️";
      themeToggle.setAttribute("aria-label", "Switch to light mode");
      try { localStorage.setItem("theme", "dark"); } catch (e) { /* ignore */ }
    }
  });
}

function setupMobileMenu() {
  const menuBtn = document.getElementById("menuBtn");
  const navLinks = document.getElementById("navLinks");
  if (!menuBtn || !navLinks) return; // simple legal pages have no mobile nav
  menuBtn.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  });
  navLinks.querySelectorAll("a").forEach(a =>
    a.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    })
  );
}

function setupFaqToggle() {
  const faqList = document.getElementById("faqList");
  if (!faqList) return;
  faqList.addEventListener("click", (e) => {
    const btn = e.target.closest(".faq-q");
    if (!btn) return;
    const item = btn.parentElement;
    const answer = item.querySelector(".faq-a");
    const isOpen = item.classList.contains("open");

    document.querySelectorAll(".faq-item").forEach(i => {
      i.classList.remove("open");
      i.querySelector(".faq-a").style.maxHeight = null;
      i.querySelector(".faq-q").setAttribute("aria-expanded", "false");
    });

    if (!isOpen) {
      item.classList.add("open");
      answer.style.maxHeight = answer.scrollHeight + "px";
      btn.setAttribute("aria-expanded", "true");
    }
  });
}

function setupContactForm() {
  const form = document.getElementById("consultForm");
  if (!form) return;
  const status = document.getElementById("formStatus");

  form.addEventListener("submit", async (e) => {
    // Netlify Forms works without JS too (plain POST + redirect).
    // This handler just gives in-page feedback instead of a full page navigation.
    e.preventDefault();
    const submitBtn = form.querySelector("button[type=submit]");
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";

    try {
      const formData = new FormData(form);
      const body = new URLSearchParams(formData).toString();
      const res = await fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body
      });
      if (!res.ok) throw new Error("Network response was not ok");
      status.textContent = "Thank you — Emelia will reach out within 1–2 business days to schedule your free consultation.";
      status.className = "form-status success";
      form.reset();
    } catch (err) {
      status.textContent = "Something went wrong sending your request. Please email directly or try again.";
      status.className = "form-status error";
      console.error(err);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Request Free Consultation →";
    }
  });
}
