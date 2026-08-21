document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("year").textContent = new Date().getFullYear();

  renderSpecialties();
  renderApproach();
  renderQualifications();
  renderInsurance();
  renderGallery();
  renderFaq();

  setupTheme();
  setupMobileMenu();
  setupFaqToggle();
  setupContactForm();
});

function renderSpecialties() {
  const grid = document.getElementById("specialtiesGrid");
  if (!grid) return;
  grid.innerHTML = SPECIALTIES.map(item => `
    <div class="card">
      <div class="ico" aria-hidden="true">${item.icon}</div>
      <h3>${item.title}</h3>
      <p>${item.desc}</p>
    </div>
  `).join("");
}

function renderApproach() {
  const grid = document.getElementById("approachGrid");
  if (!grid) return;
  grid.innerHTML = APPROACHES.map((item, i) => `
    <div class="approach-item">
      <span class="num" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
      <div><h3>${item.title}</h3><p>${item.desc}</p></div>
    </div>
  `).join("");
}

function renderQualifications() {
  const list = document.getElementById("qualList");
  if (!list) return;
  list.innerHTML = QUALIFICATIONS.map(text => `
    <li><span class="check" aria-hidden="true">✓</span><div>${text}</div></li>
  `).join("");
}

function renderInsurance() {
  const wrap = document.getElementById("insuranceTags");
  if (!wrap) return;
  wrap.innerHTML = INSURANCE.map(name => `<span class="tag">${name}</span>`).join("");
}

function renderGallery() {
  const grid = document.getElementById("galleryGrid");
  if (!grid) return;
  grid.innerHTML = GALLERY.map(item => `
    <figure class="gallery-item">
      <img src="${item.src}" alt="${item.alt}" loading="lazy" width="300" height="400">
      <figcaption>${item.caption}</figcaption>
    </figure>
  `).join("");
}

function renderFaq() {
  const list = document.getElementById("faqList");
  if (!list) return;
  list.innerHTML = FAQS.map((item, i) => `
    <div class="faq-item">
      <button class="faq-q" id="faq-q-${i}" aria-expanded="false" aria-controls="faq-a-${i}">
        ${item.q} <span class="plus" aria-hidden="true">+</span>
      </button>
      <div class="faq-a" id="faq-a-${i}" role="region" aria-labelledby="faq-q-${i}">
        <p>${item.a}</p>
      </div>
    </div>
  `).join("");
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
  document.getElementById("faqList").addEventListener("click", (e) => {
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
