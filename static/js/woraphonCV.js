// ===== Woraphon CV – interactive features =====
document.addEventListener("DOMContentLoaded", () => {
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  // ---------- Safe localStorage (บางเบราว์เซอร์อาจปิดไว้) ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };

  // ---------- Toast message ----------
  const toast = $("#toast");
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  // ---------- Dark / light theme ----------
  const themeBtn = $("#themeToggle");
  function applyTheme(dark) {
    document.body.classList.toggle("dark", dark);
    themeBtn.querySelector("i").className = dark ? "fa-solid fa-sun" : "fa-solid fa-moon";
  }
  applyTheme(store.get("cv-dark", false));
  themeBtn.addEventListener("click", () => {
    const dark = !document.body.classList.contains("dark");
    applyTheme(dark);
    store.set("cv-dark", dark);
  });

  // ---------- Navbar shadow + active link while scrolling ----------
  const navbar = $("#navbar");
  const navLinks = $$(".nav-links a.nav-item");
  const sections = [...navLinks].map((a) => $(a.getAttribute("href")));
  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 10);
    let current = 0;
    sections.forEach((sec, i) => { if (sec && sec.getBoundingClientRect().top < 120) current = i; });
    navLinks.forEach((a, i) => a.classList.toggle("active", i === current));
  });

  // ---------- About: see more / see less ----------
  const aboutText = $("#aboutText");
  const aboutToggle = $("#aboutToggle");
  if (aboutText.scrollHeight <= aboutText.clientHeight + 2) aboutToggle.style.display = "none";
  aboutToggle.addEventListener("click", () => {
    const clamped = aboutText.classList.toggle("clamp");
    aboutToggle.textContent = clamped ? "…see more" : "see less";
  });

  // ---------- Skills: show all + endorse ----------
  const skillList = $("#skillList");
  const showAll = $("#showAllSkills");
  if (showAll) {
    const label = showAll.innerHTML;
    showAll.addEventListener("click", () => {
      const open = skillList.classList.toggle("expanded");
      showAll.innerHTML = open ? 'Show less <i class="fa-solid fa-arrow-up"></i>' : label;
    });
  }

  const endorsed = store.get("cv-endorsed", {});
  $$(".skill").forEach((row) => {
    const name = row.dataset.skill;
    const btn = row.querySelector(".endorse-btn");
    const count = row.querySelector(".endorse-count");
    const base = parseInt(count.textContent, 10) || 0;
    const render = () => {
      const on = !!endorsed[name];
      count.textContent = base + (on ? 1 : 0);
      btn.innerHTML = on ? '<i class="fa-solid fa-check"></i> Endorsed' : "Endorse";
      btn.classList.toggle("done", on);
    };
    render();
    btn.addEventListener("click", () => {
      endorsed[name] = !endorsed[name];
      store.set("cv-endorsed", endorsed);
      render();
      if (endorsed[name]) showToast(`You endorsed ${name}`);
    });
  });

  // ---------- Connect / Message ----------
  const connectBtn = $("#connectBtn");
  let pending = store.get("cv-connect", false);
  const renderConnect = () => {
    connectBtn.innerHTML = pending
      ? '<i class="fa-solid fa-clock"></i> Pending'
      : '<i class="fa-solid fa-user-plus"></i> Connect';
  };
  renderConnect();
  connectBtn.addEventListener("click", () => {
    pending = !pending;
    store.set("cv-connect", pending);
    renderConnect();
    showToast(pending ? "Invitation sent" : "Invitation withdrawn");
  });
  $("#messageBtn").addEventListener("click", () => openModal());

  // ---------- Save as PDF (print) ----------
  $("#downloadBtn").addEventListener("click", () => {
    skillList.classList.add("expanded");
    window.print();
  });

  // ---------- Contact info modal ----------
  const modal = $("#contactModal");
  function openModal() { modal.classList.add("open"); modal.setAttribute("aria-hidden", "false"); }
  function closeModal() { modal.classList.remove("open"); modal.setAttribute("aria-hidden", "true"); }
  $("#openContact").addEventListener("click", (e) => { e.preventDefault(); openModal(); });
  $("#closeContact").addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  // ---------- Click profile photo to enlarge ----------
  const avatarImg = $("#avatarImg");
  const photoModal = $("#photoModal");
  if (avatarImg && photoModal) {
    avatarImg.addEventListener("click", () => photoModal.classList.add("open"));
    photoModal.addEventListener("click", () => photoModal.classList.remove("open"));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") photoModal.classList.remove("open"); });
  }

  // ---------- Public URL + copy ----------
  const url = window.location.origin + window.location.pathname;
  $("#profileUrl").textContent = url;
  $("#copyUrl").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(url); showToast("Link copied"); }
    catch { showToast(url); }
  });

  // ---------- Profile views (นับในเบราว์เซอร์นี้) ----------
  const views = store.get("cv-views", 0) + 1;
  store.set("cv-views", views);
  animateNumber($("#viewCount"), views);
  function animateNumber(el, target) {
    let n = 0;
    const step = Math.max(1, Math.ceil(target / 30));
    const t = setInterval(() => {
      n = Math.min(target, n + step);
      el.textContent = n;
      if (n >= target) clearInterval(t);
    }, 20);
  }

  // ---------- Search inside the profile ----------
  const searchable = $$("[data-search]");
  let searchTimer;
  $("#searchBox").addEventListener("input", (e) => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => runSearch(e.target.value.trim()), 250);
  });
  function runSearch(q) {
    let first = null;
    searchable.forEach((s) => {
      s.classList.remove("highlight");
      if (!q) return;
      if (s.textContent.toLowerCase().includes(q.toLowerCase())) {
        s.classList.add("highlight");
        if (!first) first = s;
      }
    });
    if (first) first.scrollIntoView({ behavior: "smooth", block: "start" });
    else if (q) showToast(`No results for "${q}"`);
  }
});
