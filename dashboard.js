/* ==========================================================================
   ComplainCare Dashboard UI Helpers: Theme Manager, Toasts & Analytics
   ========================================================================== */

(function (global) {
  const THEME_STORAGE_KEY = "complaincare-theme";

  const SUN_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
  const MOON_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;

  function getCurrentTheme() {
    return document.documentElement.getAttribute("data-theme") === "light"
      ? "light"
      : "dark";
  }

  function applyTheme(theme) {
    const normalized = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", normalized);

    try {
      localStorage.setItem(THEME_STORAGE_KEY, normalized);
    } catch (err) {
      // Ignore storage errors in restricted environments
    }

    const iconEl = document.getElementById("themeIcon");
    const labelEl = document.getElementById("themeLabel");
    if (iconEl && labelEl) {
      if (normalized === "dark") {
        iconEl.innerHTML = SUN_ICON;
        labelEl.textContent = "Light Mode";
      } else {
        iconEl.innerHTML = MOON_ICON;
        labelEl.textContent = "Dark Mode";
      }
    }
  }

  function initThemeToggle() {
    applyTheme(getCurrentTheme());

    const toggleBtn = document.getElementById("themeToggle");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        const nextTheme = getCurrentTheme() === "dark" ? "light" : "dark";
        applyTheme(nextTheme);
        showToast(
          `Switched to ${nextTheme === "dark" ? "Dark" : "Light"} theme`,
          "info"
        );
      });
    }
  }

  function initNavigation() {
    const sidebar = document.getElementById("sidebar");
    const backdrop = document.getElementById("sidebarBackdrop");
    const menuBtn = document.getElementById("mobileMenuBtn");
    const navLinks = document.querySelectorAll(".sidebar-nav .nav-item");

    function closeMobileMenu() {
      if (sidebar) sidebar.classList.remove("open");
      if (backdrop) backdrop.classList.remove("open");
    }

    if (menuBtn && sidebar && backdrop) {
      menuBtn.addEventListener("click", () => {
        sidebar.classList.toggle("open");
        backdrop.classList.toggle("open");
      });
      backdrop.addEventListener("click", closeMobileMenu);
    }

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.forEach((item) => item.classList.remove("active"));
        link.classList.add("active");
        closeMobileMenu();
      });
    });
  }

  function showToast(message, type = "info") {
    const container = document.getElementById("toastContainer");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "opacity 200ms ease, transform 200ms ease";
      setTimeout(() => toast.remove(), 220);
    }, 3200);
  }

  function setServerStatus(isOnline, message) {
    const dot = document.getElementById("serverStatusDot");
    const text = document.getElementById("serverStatusText");
    if (!dot || !text) return;

    dot.classList.remove("online", "offline");
    dot.classList.add(isOnline ? "online" : "offline");
    text.textContent = message;
  }

  function updateAnalytics(complaints) {
    const total = complaints.length;
    const pending = complaints.filter((c) => c.status === "Pending").length;
    const inProgress = complaints.filter((c) => c.status === "In Progress").length;
    const resolved = complaints.filter((c) => c.status === "Resolved").length;

    const pct = (count) => (total === 0 ? 0 : Math.round((count / total) * 100));

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };

    setText("kpiTotal", String(total));
    setText("kpiPending", String(pending));
    setText("kpiProgress", String(inProgress));
    setText("kpiResolved", String(resolved));

    setText("kpiPendingMeta", `${pct(pending)}% of total`);
    setText("kpiProgressMeta", `${pct(inProgress)}% of total`);
    setText("kpiResolvedMeta", `${pct(resolved)}% resolution rate`);
    setText("resolutionRateChip", `${pct(resolved)}% Resolved`);

    setText("legendPending", String(pending));
    setText("legendProgress", String(inProgress));
    setText("legendResolved", String(resolved));

    const barPending = document.getElementById("barPending");
    const barProgress = document.getElementById("barProgress");
    const barResolved = document.getElementById("barResolved");

    if (barPending) barPending.style.width = `${pct(pending)}%`;
    if (barProgress) barProgress.style.width = `${pct(inProgress)}%`;
    if (barResolved) barResolved.style.width = `${pct(resolved)}%`;

    renderCategoryBreakdown(complaints);
  }

  function renderCategoryBreakdown(complaints) {
    const container = document.getElementById("categoryBreakdown");
    if (!container) return;

    container.replaceChildren();

    if (complaints.length === 0) {
      const empty = document.createElement("p");
      empty.className = "panel-subtitle";
      empty.textContent = "No complaints recorded yet.";
      container.appendChild(empty);
      return;
    }

    const counts = complaints.reduce((acc, item) => {
      const category = item.category || "General";
      acc[category] = (acc[category] || 0) + 1;
      return acc;
    }, {});

    const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const maxCount = entries[0][1] || 1;

    entries.slice(0, 5).forEach(([category, count]) => {
      const row = document.createElement("div");
      row.className = "category-row";

      const labelRow = document.createElement("div");
      labelRow.className = "category-row-label";

      const nameSpan = document.createElement("span");
      nameSpan.textContent = category;

      const countSpan = document.createElement("strong");
      countSpan.textContent = String(count);

      labelRow.append(nameSpan, countSpan);

      const track = document.createElement("div");
      track.className = "category-track";

      const fill = document.createElement("div");
      fill.className = "category-fill";
      fill.style.width = `${Math.round((count / maxCount) * 100)}%`;

      track.appendChild(fill);
      row.append(labelRow, track);
      container.appendChild(row);
    });
  }

  global.ComplainDashboard = {
    initThemeToggle,
    initNavigation,
    showToast,
    setServerStatus,
    updateAnalytics,
  };
})(window);
