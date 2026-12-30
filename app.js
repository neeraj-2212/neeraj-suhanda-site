// Central configuration — update links here anytime
const CONFIG = {
  whatsappNumber: "919328310668",
  // Optional: paste Gumroad / Lemon Squeezy / Razorpay checkout URLs later
  // e.g. checkoutLinks: { soleform: "https://yourname.gumroad.com/l/soleform" }
  checkoutLinks: {
    soleform: "https://neerajsuhanda.gumroad.com/l/soleform",
    pennywise: "https://neerajsuhanda.gumroad.com/l/pennywise",
    jobsearch: "https://neerajsuhanda.gumroad.com/l/jobsearch",
    whitelabel: ""
  },
  budgets: {
    INR: [
      "Under ₹5,000 (template / quick fix)",
      "₹5,000 – ₹15,000",
      "₹15,000 – ₹40,000",
      "₹40,000 – ₹80,000",
      "₹80,000+"
    ],
    USD: [
      "Under $50 (template / quick fix)",
      "$50 – $200",
      "$200 – $500",
      "$500 – $1,000",
      "$1,000+"
    ]
  }
};

function buildWhatsAppUrl(message) {
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

// 1. Wire all static WhatsApp links (and optional direct checkout URLs)
function initWhatsAppLinks() {
  document.querySelectorAll(".wa-link").forEach((el) => {
    const storeItem = el.dataset.storeItem;
    if (storeItem && CONFIG.checkoutLinks[storeItem]) {
      el.setAttribute("href", CONFIG.checkoutLinks[storeItem]);
      return;
    }
    const msg = el.dataset.wa || "Hi Neeraj! I found your portfolio and would like to connect.";
    el.setAttribute("href", buildWhatsAppUrl(msg));
  });
}

// 2. INR / USD Currency Toggle
let currentCurrency = "INR";
try {
  const saved = localStorage.getItem("ns_currency");
  if (saved === "USD" || saved === "INR") currentCurrency = saved;
} catch {
  // Ignore storage restrictions
}

function updateBudgetOptions(currency) {
  const select = document.getElementById("inqBudget");
  const label = document.getElementById("budgetCurrLabel");
  if (!select) return;
  select.innerHTML = "";
  CONFIG.budgets[currency].forEach((b) => {
    const opt = document.createElement("option");
    opt.value = b;
    opt.textContent = b;
    select.appendChild(opt);
  });
  if (label) label.textContent = currency;
}

function applyCurrency(currency) {
  currentCurrency = currency;
  try {
    localStorage.setItem("ns_currency", currency);
  } catch {
    // Ignore storage restrictions
  }

  document.querySelectorAll(".curr-btn").forEach((btn) => {
    const isActive = btn.dataset.currency === currency;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });

  document.querySelectorAll("[data-price-inr][data-price-usd]").forEach((el) => {
    el.textContent = currency === "USD" ? el.dataset.priceUsd : el.dataset.priceInr;
  });

  updateBudgetOptions(currency);
}

function initCurrencyToggle() {
  document.querySelectorAll(".curr-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      applyCurrency(btn.dataset.currency);
    });
  });
  applyCurrency(currentCurrency);
}

// 3. Project filter tabs
function initFilters() {
  const buttons = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll("#projectGrid .project-card");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      buttons.forEach((b) => b.classList.toggle("active", b === btn));

      cards.forEach((card) => {
        const cats = (card.dataset.category || "").split(/\s+/);
        const show = filter === "all" || cats.includes(filter);
        card.classList.toggle("hidden-card", !show);
      });
    });
  });
}

// 4. Mobile menu toggle
function initMobileMenu() {
  const toggle = document.getElementById("menuToggle");
  const menu = document.getElementById("mobileMenu");
  if (!toggle || !menu) return;

  toggle.addEventListener("click", () => {
    const isHidden = menu.hasAttribute("hidden");
    if (isHidden) {
      menu.removeAttribute("hidden");
      toggle.setAttribute("aria-expanded", "true");
    } else {
      menu.setAttribute("hidden", "");
      toggle.setAttribute("aria-expanded", "false");
    }
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menu.setAttribute("hidden", "");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

// 5. WhatsApp Brief Builder Form
function initInquiryForm() {
  const form = document.getElementById("inquiryForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const type = document.getElementById("inqType").value;
    const budget = document.getElementById("inqBudget").value;
    const timeline = document.getElementById("inqTimeline").value;
    const name = document.getElementById("inqName").value.trim() || "a new client";
    const details = document.getElementById("inqMsg").value.trim() || "(Will share details here)";

    const message = [
      `Hi Neeraj! I'm ${name}.`,
      ``,
      `• Need: ${type}`,
      `• Budget (${currentCurrency}): ${budget}`,
      `• Timeline: ${timeline}`,
      `• Details: ${details}`
    ].join("\n");

    window.open(buildWhatsAppUrl(message), "_blank", "noopener,noreferrer");
  });
}

// 6. Scroll reveal
function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("in-view"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  items.forEach((el) => observer.observe(el));
}

// 7. Footer year
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());

// Boot
initWhatsAppLinks();
initCurrencyToggle();
initFilters();
initMobileMenu();
initInquiryForm();
initReveal();
