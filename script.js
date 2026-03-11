/* Clinic Monitoring and Automated Medical Record System
   Frontend: HTML/CSS/JavaScript
   Backend API: PHP + MySQL
*/

const API_BASE = "api.php";
const SESSION_KEY = "clinic_session";
const PROFILE_AVATAR_KEY = "clinic_profile_avatar";
const DEFAULT_AVATAR = "./user-avatar.svg";
const PAGE_SIZE = 8;
const GET_STARTED_LOGIN_DELAY_MS = 220;

const state = {
  user: null,
  currentPage: "",
  cache: {},
  notificationPoller: null,
  filters: {
    students: { search: "", page: 1, category: "" },
    admissions: { search: "", page: 1 },
    underObservation: { search: "", page: 1 },
    vitalSigns: { search: "", page: 1, status: "" },
    treatments: { search: "", page: 1, nurse: "", type: "" },
    medicines: { search: "", page: 1, status: "" },
    staff: { search: "", page: 1, status: "" },
    observationHistory: { search: "", page: 1, date: "", status: "" },
    notifications: { category: "", status: "all" }
  },
  charts: {},
  notifications: {
    items: [],
    unreadCount: 0,
    byCategory: [],
    error: ""
  },
  dataSyncStamp: "",
  dataSyncRefreshInProgress: false,
  passwordCodeCooldownUntil: 0,
  passwordCodeCooldownTimer: null,
  passwordVerification: null,
  signaturePad: null,
  logoDataUrl: "",
  logo2DataUrl: "",
  html2canvasLoading: null
};

const MENU = {
  admin: [
    ["admin-dashboard", "Admin Dashboard", ""],
    ["student-records", "Patient Records", ""],
    ["admitted-monitoring", "Observation Monitoring", ""],
    ["under-observation", "Under Observation", ""],
    ["observation-history", "Observation History", ""],
    ["vital-signs", "Vital Signs", ""],
    ["treatment-logs", "Treatment Logs", ""],
    ["medicine-inventory", "Medicine Inventory", ""],
    ["certificate-generator", "Certificates", ""],
    ["reports", "Reports", ""],
    ["staff-management", "Staff Management", ""],
    ["settings", "Settings", ""]
  ],
  staff: [
    ["staff-dashboard", "Nurse Dashboard", ""],
    ["student-records", "Patient Records", ""],
    ["admitted-monitoring", "Observation Monitoring", ""],
    ["under-observation", "Under Observation", ""],
    ["observation-history", "Observation History", ""],
    ["vital-signs", "Vital Signs", ""],
    ["treatment-logs", "Treatment Logs", ""],
    ["certificate-generator", "Certificates", ""],
    ["settings", "Settings", ""]
  ]
};

const TITLE = {
  "admin-dashboard": "Admin Dashboard",
  "staff-dashboard": "Nurse Dashboard",
  "student-records": "Patient Records",
  "admitted-monitoring": "Observation Patient Monitoring",
  "under-observation": "Under Observation",
  "observation-history": "Observation History",
  "vital-signs": "Vital Signs",
  "treatment-logs": "Treatment Logs",
  "medicine-inventory": "Medicine Inventory",
  "certificate-generator": "Certificate Generator",
  reports: "Reports",
  "staff-management": "Staff Management",
  settings: "Settings"
};

const el = {};
let filterSearchRenderTimer = null;
let filterSearchRenderSeq = 0;
let certificatePreviewFitRaf = 0;

document.addEventListener("DOMContentLoaded", () => {
  cacheElements();
  bindCoreEvents();
  initDashboardFx();
  startClock();
  setViewportMode("auth");
  setInterval(updateDurationLabels, 60 * 1000);
  setInterval(updateObservationCountdowns, 1000);
  restoreSession();
});

function cacheElements() {
  el.landingScreen = document.getElementById("landingScreen");
  el.loginScreen = document.getElementById("loginScreen");
  el.appShell = document.getElementById("appShell");
  el.aboutSection = document.getElementById("aboutSection");
  el.skillsModal = document.getElementById("skillsModal");
  el.loginForm = document.getElementById("loginForm");
  el.loginError = document.getElementById("loginError");
  el.pageTitle = document.getElementById("pageTitle");
  el.pageContent = document.getElementById("pageContent");
  el.navMenu = document.getElementById("navMenu");
  el.currentUserName = document.getElementById("currentUserName");
  el.currentUserRole = document.getElementById("currentUserRole");
  el.profileMenuName = document.getElementById("profileMenuName");
  el.profileMenuRole = document.getElementById("profileMenuRole");
  el.clockDisplay = document.getElementById("clockDisplay");
  el.notificationBtn = document.getElementById("notificationBtn");
  el.profileMenuBtn = document.getElementById("profileMenuBtn");
  el.profileMenu = document.getElementById("profileMenu");
  el.profilePhotoInput = document.getElementById("profilePhotoInput");
  el.logoutBtn = document.getElementById("logoutBtn");
  el.toastRoot = document.getElementById("toastRoot");
  el.modalRoot = document.getElementById("modalRoot");
  el.mobileNavOpen = document.getElementById("mobileNavOpen");
  el.mobileNavClose = document.getElementById("mobileNavClose");
  el.sidebar = document.getElementById("sidebar");
  el.sidebarBackdrop = document.getElementById("sidebarBackdrop");

  if (el.notificationBtn && !el.notificationBtn.querySelector(".notif-badge")) {
    const badge = document.createElement("span");
    badge.className = "notif-badge hidden";
    badge.id = "notifBadge";
    el.notificationBtn.appendChild(badge);
  }
  if (el.notificationBtn) {
    el.notificationBtn.removeAttribute("title");
    el.notificationBtn.setAttribute("data-tooltip", "Notifications");
  }
}

function bindCoreEvents() {
  el.loginForm.addEventListener("submit", onLogin);
  if (el.logoutBtn) el.logoutBtn.addEventListener("click", onLogout);
  el.mobileNavOpen.addEventListener("click", () => toggleSidebar(true));
  el.mobileNavClose.addEventListener("click", () => toggleSidebar(false));
  el.sidebarBackdrop.addEventListener("click", () => toggleSidebar(false));
  if (el.notificationBtn) {
    el.notificationBtn.addEventListener("click", (event) => {
      event.preventDefault();
      openNotificationsPanel();
    });
  }
  if (el.profileMenuBtn) {
    el.profileMenuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleProfileMenu();
    });
  }
  if (el.profilePhotoInput) {
    el.profilePhotoInput.addEventListener("change", onProfilePhotoChange);
  }
  document.addEventListener("click", (e) => {
    if (!el.profileMenu || el.profileMenu.classList.contains("hidden")) return;
    const target = e.target;
    if (el.profileMenu.contains(target) || el.profileMenuBtn?.contains(target)) return;
    closeProfileMenu();
  });
  window.addEventListener("hashchange", routeFromHash);
  window.addEventListener("resize", scheduleCertificatePreviewFit);
  document.addEventListener("click", onActionClick);
  document.addEventListener("input", onFilterInput);
  document.addEventListener("change", onFilterInput);

  const passwordToggle = document.getElementById("passwordToggle");
  const passwordInput = document.getElementById("password");
  if (passwordToggle && passwordInput) {
    passwordToggle.addEventListener("click", () => {
      const reveal = passwordInput.type === "password";
      passwordInput.type = reveal ? "text" : "password";
      passwordToggle.classList.toggle("is-revealed", reveal);
      passwordToggle.setAttribute("aria-label", reveal ? "Hide password" : "Show password");
    });
  }

  document.addEventListener("keydown", (e) => {
    const key = e.key.toLowerCase();
    if (key === "escape") {
      closeSkillsModal();
      closeAboutSection();
      return;
    }
    if (e.ctrlKey && key === "k") {
      e.preventDefault();
      const s = document.querySelector("[data-role='page-search']");
      if (s) s.focus();
    }
    if (e.ctrlKey && key === "n") {
      e.preventDefault();
      const b = document.querySelector("[data-shortcut='new']");
      if (b) b.click();
    }
    if (e.ctrlKey && key === "l") {
      e.preventDefault();
      onLogout();
    }
  });
}

function fitCertificatePreview() {
  const preview = document.getElementById("certPreview");
  if (!preview || !preview.parentElement) return;

  const viewport = preview.parentElement;
  const supportsZoom = typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("zoom", "1");

  preview.style.zoom = "1";
  preview.style.transform = "none";
  preview.style.transformOrigin = "top left";

  if (preview.classList.contains("is-empty")) {
    viewport.scrollLeft = 0;
    viewport.scrollTop = 0;
    return;
  }

  const viewportStyles = window.getComputedStyle(viewport);
  const padX = (parseFloat(viewportStyles.paddingLeft || "0") || 0) + (parseFloat(viewportStyles.paddingRight || "0") || 0);
  const padY = (parseFloat(viewportStyles.paddingTop || "0") || 0) + (parseFloat(viewportStyles.paddingBottom || "0") || 0);
  const viewportWidth = Math.max(0, viewport.clientWidth - padX - 6);
  const viewportHeight = Math.max(0, viewport.clientHeight - padY - 6);
  const sheetWidth = Math.max(preview.scrollWidth, preview.offsetWidth, 1);
  const sheetHeight = Math.max(preview.scrollHeight, preview.offsetHeight, 1);

  const fitWidthScale = viewportWidth / sheetWidth;
  const fitHeightScale = viewportHeight / sheetHeight;
  const fitFullScale = Math.min(1, fitWidthScale, fitHeightScale);
  const scale = Number(Math.max(0.35, Math.min(1, fitFullScale || 1)).toFixed(3));

  if (supportsZoom) {
    preview.style.zoom = String(scale);
    preview.style.transform = "none";
  } else {
    preview.style.zoom = "1";
    preview.style.transform = `scale(${scale})`;
    preview.style.transformOrigin = "top left";
  }

  viewport.scrollLeft = 0;
  viewport.scrollTop = 0;
}

function scheduleCertificatePreviewFit() {
  if (certificatePreviewFitRaf) cancelAnimationFrame(certificatePreviewFitRaf);
  certificatePreviewFitRaf = requestAnimationFrame(() => {
    fitCertificatePreview();
    setTimeout(fitCertificatePreview, 60);
  });
}

function initDashboardFx() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let raf = 0;
  let targetX = 0;
  let targetY = 0;

  const applyDepth = () => {
    raf = 0;
    if (!el.appShell) return;
    el.appShell.style.setProperty("--parallax-x", `${targetX.toFixed(2)}px`);
    el.appShell.style.setProperty("--parallax-y", `${targetY.toFixed(2)}px`);
  };

  const queueDepth = () => {
    if (!raf) raf = requestAnimationFrame(applyDepth);
  };

  const resetDepth = () => {
    targetX = 0;
    targetY = 0;
    queueDepth();
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      if (!el.appShell || el.appShell.classList.contains("hidden")) return;
      const nx = event.clientX / Math.max(window.innerWidth, 1) - 0.5;
      const ny = event.clientY / Math.max(window.innerHeight, 1) - 0.5;
      targetX = nx * 20;
      targetY = ny * 16;
      queueDepth();
    },
    { passive: true }
  );

  window.addEventListener("pointerout", (event) => {
    if (!event.relatedTarget) resetDepth();
  });

  window.addEventListener("blur", resetDepth);

  document.addEventListener(
    "pointermove",
    (event) => {
      const node = event.target;
      if (!(node instanceof Element)) return;
      const card = node.closest(".card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const gx = ((event.clientX - rect.left) / rect.width) * 100;
      const gy = ((event.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty("--glow-x", `${Math.max(0, Math.min(100, gx)).toFixed(2)}%`);
      card.style.setProperty("--glow-y", `${Math.max(0, Math.min(100, gy)).toFixed(2)}%`);
    },
    { passive: true }
  );
}

function startClock() {
  const tick = () => {
    el.clockDisplay.textContent = new Date().toLocaleString("en-US", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit"
    });
  };
  tick();
  setInterval(tick, 1000);
}

function startNotificationPolling() {
  stopNotificationPolling();
  if (!state.user) return;

  const tick = async () => {
    try {
      await Promise.all([refreshNotifications(true), pollDataSyncStamp()]);
    } catch {
      // Keep UI running even if polling fails.
    }
  };

  tick();
  state.notificationPoller = setInterval(tick, 15000);
}

function stopNotificationPolling() {
  if (state.notificationPoller) {
    clearInterval(state.notificationPoller);
    state.notificationPoller = null;
  }
  state.dataSyncStamp = "";
  state.dataSyncRefreshInProgress = false;
  state.notifications.items = [];
  state.notifications.unreadCount = 0;
  state.notifications.byCategory = [];
  state.notifications.error = "";
  updateNotificationBadge();
}

function toTimestamp(value) {
  const t = Date.parse(String(value || ""));
  return Number.isFinite(t) ? t : 0;
}

function normalizeNotifications(items = []) {
  const latestByKey = new Map();

  items.forEach((raw) => {
    if (!raw || typeof raw !== "object") return;
    const item = { ...raw };
    const dedupeKey = [
      String(item.type_key || ""),
      String(item.ref_module || ""),
      Number(item.ref_id || 0),
      String(item.title || "").trim().toLowerCase()
    ].join("|");

    if (!latestByKey.has(dedupeKey)) {
      latestByKey.set(dedupeKey, item);
      return;
    }

    const prev = latestByKey.get(dedupeKey);
    const prevUnread = Number(prev?.is_read || 0) === 0;
    const currUnread = Number(item.is_read || 0) === 0;
    const prevTs = toTimestamp(prev?.created_at);
    const currTs = toTimestamp(item.created_at);

    if ((currUnread && !prevUnread) || currTs > prevTs) {
      latestByKey.set(dedupeKey, item);
    }
  });

  return Array.from(latestByKey.values()).sort((a, b) => {
    const unreadA = Number(a?.is_read || 0) === 0 ? 0 : 1;
    const unreadB = Number(b?.is_read || 0) === 0 ? 0 : 1;
    if (unreadA !== unreadB) return unreadA - unreadB;
    return toTimestamp(b?.created_at) - toTimestamp(a?.created_at);
  });
}

async function refreshNotifications(silent = false) {
  if (!state.user) return;
  const f = state.filters.notifications;
  state.notifications.error = "";
  try {
    const data = await api("notifications", {
      query: {
        user_id: state.user.id,
        category: f.category || "",
        status: f.status || "all"
      }
    });
    state.notifications.items = normalizeNotifications(data.items || []);
    state.notifications.unreadCount = Number(data.unread_count || 0);
    state.notifications.byCategory = data.by_category || [];
  } catch (err) {
    state.notifications.error = err?.message || "Unable to load notifications right now.";
    if (!silent) {
      toast("Notification sync failed. Showing available data.", "warning");
    }
  } finally {
    updateNotificationBadge();
    if (document.getElementById("notificationPanel")) {
      renderNotificationPanel();
    }
  }
}

async function pollDataSyncStamp() {
  if (!state.user || state.dataSyncRefreshInProgress) return;

  const data = await api("sync_stamp");
  const nextStamp = String(data?.stamp || "");
  if (!nextStamp) return;

  if (!state.dataSyncStamp) {
    state.dataSyncStamp = nextStamp;
    return;
  }

  if (state.dataSyncStamp === nextStamp) return;
  state.dataSyncStamp = nextStamp;
  await refreshAfterSharedDataChange();
}

async function refreshAfterSharedDataChange() {
  if (!state.user || !state.currentPage) return;
  if (state.dataSyncRefreshInProgress) return;
  state.dataSyncRefreshInProgress = true;

  try {
    drop(
      "students",
      "beds",
      "admissions",
      "vital_signs",
      "under_observation",
      "observation_history",
      "treatments",
      "medicines",
      "medicine_history",
      "staff",
      "certificates",
      "reports",
      "settings"
    );
    await renderPage({ showLoader: false });
  } finally {
    state.dataSyncRefreshInProgress = false;
  }
}

function updateNotificationBadge() {
  const badge = document.getElementById("notifBadge");
  if (!badge) return;
  const count = Number(state.notifications.unreadCount || 0);
  if (count > 0) {
    badge.textContent = String(count > 99 ? "99+" : count);
    badge.classList.remove("hidden");
  } else {
    badge.textContent = "";
    badge.classList.add("hidden");
  }
}

async function openNotificationsPanel() {
  if (!state.user) return;
  await refreshNotifications(false);
  el.modalRoot.classList.remove("hidden");
  el.modalRoot.innerHTML = `<div class="modal" id="notificationPanel">
    <div class="modal-header">
      <h3>Notifications</h3>
      <button class="icon-btn" data-modal-close>&#10006;</button>
    </div>
    <div class="modal-body" id="notificationPanelBody"></div>
  </div>`;
  bindModalClose();
  renderNotificationPanel();
}

function renderNotificationPanel() {
  const panelBody = document.getElementById("notificationPanelBody");
  if (!panelBody) return;
  const f = state.filters.notifications;
  const items = state.notifications.items || [];
  const categorySummary = (state.notifications.byCategory || [])
    .map(
      (c) =>
        `<span class="notif-summary-chip">${esc(c.category)}: ${esc(c.unread || 0)} unread / ${esc(c.total || 0)} total</span>`
    )
    .join("");

  panelBody.innerHTML = `
    ${
      state.notifications.error
        ? `<div class="alert alert-warning">${esc(state.notifications.error)}</div>`
        : ""
    }
    <div class="notif-summary-row">
      <span class="notif-summary-chip strong">Unread: ${Number(state.notifications.unreadCount || 0)}</span>
      ${categorySummary || `<span class="notif-summary-chip">No category summary</span>`}
    </div>
    <div class="table-toolbar">
      <div class="toolbar-group">
        <select data-filter-group="notifications" data-filter-key="category">
          <option value="" ${!f.category ? "selected" : ""}>All Roles</option>
          <option value="inventory" ${f.category === "inventory" ? "selected" : ""}>Inventory</option>
          <option value="patients" ${f.category === "patients" ? "selected" : ""}>Patients</option>
          <option value="observation" ${f.category === "observation" ? "selected" : ""}>Observation</option>
          <option value="slips" ${f.category === "slips" ? "selected" : ""}>Slips</option>
        </select>
        <select data-filter-group="notifications" data-filter-key="status">
          <option value="all" ${f.status === "all" ? "selected" : ""}>All</option>
          <option value="unread" ${f.status === "unread" ? "selected" : ""}>Unread</option>
        </select>
      </div>
      <div class="toolbar-group">
        <button class="btn btn-outline" data-action="mark-all-notif-read">Mark all as read</button>
        <button class="btn btn-danger" data-action="trash-all-notif">Trash All</button>
      </div>
    </div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Status</th><th>Role</th><th>Title</th><th>Message</th><th>Time</th><th>Action</th></tr></thead>
        <tbody>
          ${
            items.length
              ? items
                  .map((n) => {
                    const canApprove = state.user?.role === "admin" && n.type_key === "slip_requires_approval";
                    return `<tr>
                      <td>${n.is_read ? badge("read") : badge("unread")}</td>
                      <td>${badge(n.category)}</td>
                      <td>${esc(n.title)}</td>
                      <td>${esc(n.message)}</td>
                      <td>${ago(n.created_at)}</td>
                      <td>
                        <div class="quick-actions">
                          ${n.is_read ? "" : `<button class="btn btn-outline" data-action="mark-notif-read" data-id="${n.id}">Mark Read</button>`}
                          ${canApprove ? `<button class="btn btn-primary" data-action="approve-cert" data-id="${n.id}" data-cert="${esc(n.ref_id || "")}">Approve</button>` : ""}
                          <button class="btn btn-outline" data-action="open-notif" data-id="${n.id}" data-module="${esc(n.ref_module || "")}" data-ref="${esc(n.ref_id || "")}">Open</button>
                        </div>
                      </td>
                    </tr>`;
                  })
                  .join("")
              : `<tr><td colspan="6"><div class="empty-state">No notifications found.</div></td></tr>`
          }
        </tbody>
      </table>
    </div>
  `;
}

async function onLogin(e) {
  e.preventDefault();
  el.loginError.classList.add("hidden");

  const fd = new FormData(el.loginForm);
  const payload = {
    email: String(fd.get("email") || "").trim(),
    password: String(fd.get("password") || "").trim()
  };
  const remember = document.getElementById("rememberMe").checked;

  if (!payload.email || !payload.password) {
    showLoginError("Email and password are required.");
    return;
  }

  try {
    const user = await api("login", { method: "POST", body: payload });
    if (user.role === "admin") {
      promptAdminLoginAuthCode(user, remember);
      return;
    }
    state.user = user;
    saveSession(user, remember);
    mountApp();
    toast(`Welcome, ${user.name}.`, "success");
  } catch (err) {
    showLoginError(err.message || "Login failed.");
  }
}

function showLoginError(msg) {
  el.loginError.textContent = msg;
  el.loginError.classList.remove("hidden");
}

function saveSession(user, remember) {
  const raw = JSON.stringify(user);
  sessionStorage.setItem(SESSION_KEY, raw);
  if (remember) localStorage.setItem(SESSION_KEY, raw);
  else localStorage.removeItem(SESSION_KEY);
}

function restoreSession() {
  const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
  if (!raw) {
    showLandingScreen();
    return;
  }
  try {
    state.user = JSON.parse(raw);
    mountApp();
  } catch {
    showLandingScreen();
  }
}

function onLogout() {
  confirmDialog("Confirm Logout", "Are you sure you want to logout?", "Logout", "btn-danger", () => {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    closeProfileMenu();
    resetLoginForm();
    state.user = null;
    state.passwordVerification = null;
    state.cache = {};
    clearCharts();
    showLoginScreen();
    toast("Logged out.", "success");
  });
}

function toggleProfileMenu(force) {
  if (!el.profileMenu || !el.profileMenuBtn) return;
  const shouldOpen =
    typeof force === "boolean" ? force : el.profileMenu.classList.contains("hidden");
  el.profileMenu.classList.toggle("hidden", !shouldOpen);
  el.profileMenuBtn.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
}

function closeProfileMenu() {
  if (!el.profileMenu || !el.profileMenuBtn) return;
  el.profileMenu.classList.add("hidden");
  el.profileMenuBtn.setAttribute("aria-expanded", "false");
}

function resetLoginForm() {
  if (!el.loginForm) return;

  el.loginForm.reset();

  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const rememberInput = document.getElementById("rememberMe");
  const passwordToggle = document.getElementById("passwordToggle");

  if (emailInput) emailInput.value = "";
  if (passwordInput) {
    passwordInput.value = "";
    passwordInput.type = "password";
  }
  if (rememberInput) rememberInput.checked = false;
  if (passwordToggle) {
    passwordToggle.classList.remove("is-revealed");
    passwordToggle.setAttribute("aria-label", "Show password");
  }
  if (el.loginError) {
    el.loginError.textContent = "";
    el.loginError.classList.add("hidden");
  }
}

function promptAdminLoginAuthCode(user, remember) {
  const otpInputs = Array.from({ length: 6 }, (_, index) => {
    const oneTimeCode = index === 0 ? 'autocomplete="one-time-code"' : 'autocomplete="off"';
    return `<input
      class="auth-code-input"
      name="auth_digit_${index + 1}"
      type="password"
      inputmode="numeric"
      maxlength="1"
      pattern="[0-9]"
      aria-label="Authentication digit ${index + 1}"
      ${oneTimeCode}
      required
    />`;
  }).join("");

  formDialog(
    "Two-Factor Authentication",
    "Verify",
    `
      <div class="auth-twofactor-body">
        <div class="auth-twofactor-icon" aria-hidden="true">&#10003;</div>
        <p class="auth-twofactor-subtitle">Enter the 6-digit verification code</p>
        <div class="auth-code-row">
          ${otpInputs}
        </div>
      </div>
    `,
    async (values) => {
      const authCode = Array.from({ length: 6 }, (_, index) =>
        String(values[`auth_digit_${index + 1}`] || "").trim()
      ).join("");

      if (!/^\d{6}$/.test(authCode)) {
        throw new Error("Authentication code must be exactly 6 digits.");
      }

      await api("verify_admin_auth_code", {
        method: "POST",
        body: {
          user_id: user.id,
          auth_code: authCode
        }
      });

      state.user = user;
      saveSession(user, remember);
      mountApp();
      toast(`Welcome, ${user.name}.`, "success");
    }
  );

  const modal = el.modalRoot?.querySelector(".modal");
  if (modal) {
    modal.classList.add("auth-pin-modal");
  }

  const authInputs = [...(el.modalRoot?.querySelectorAll(".auth-code-input") || [])].filter(
    (node) => node instanceof HTMLInputElement
  );
  if (authInputs.length) {
    wireAuthCodeInputs(authInputs);
    authInputs[0].focus({ preventScroll: true });
  }
}

function promptAdminActionAuth(title, confirmText, onVerified) {
  if (!state.user || state.user.role !== "admin") {
    toast("Only admin can perform this action.", "error");
    return;
  }

  const otpInputs = Array.from({ length: 6 }, (_, index) => {
    const oneTimeCode = index === 0 ? 'autocomplete="one-time-code"' : 'autocomplete="off"';
    return `<input
      class="auth-code-input"
      name="auth_digit_${index + 1}"
      type="password"
      inputmode="numeric"
      maxlength="1"
      pattern="[0-9]"
      aria-label="Authentication digit ${index + 1}"
      ${oneTimeCode}
      required
    />`;
  }).join("");

  formDialog(
    title || "Authentication Required",
    confirmText || "Verify",
    `
      <div class="auth-twofactor-body">
        <div class="auth-twofactor-icon" aria-hidden="true">&#10003;</div>
        <p class="auth-twofactor-subtitle">Enter the 6-digit authentication code</p>
        <div class="auth-code-row">
          ${otpInputs}
        </div>
      </div>
    `,
    async (values) => {
      const authCode = Array.from({ length: 6 }, (_, index) =>
        String(values[`auth_digit_${index + 1}`] || "").trim()
      ).join("");

      if (!/^\d{6}$/.test(authCode)) {
        throw new Error("Authentication code must be exactly 6 digits.");
      }

      await api("verify_admin_auth_code", {
        method: "POST",
        body: {
          user_id: state.user.id,
          auth_code: authCode
        }
      });

      await onVerified?.(authCode);
    }
  );

  const modal = el.modalRoot?.querySelector(".modal");
  if (modal) {
    modal.classList.add("auth-pin-modal");
  }

  const authInputs = [...(el.modalRoot?.querySelectorAll(".auth-code-input") || [])].filter(
    (node) => node instanceof HTMLInputElement
  );
  if (authInputs.length) {
    wireAuthCodeInputs(authInputs);
    authInputs[0].focus({ preventScroll: true });
  }
}

function wireAuthCodeInputs(inputs) {
  const focusIndex = (index) => {
    const target = inputs[index];
    if (!target) return;
    target.focus({ preventScroll: true });
    target.select();
  };

  const fillDigitsFrom = (startIndex, rawText) => {
    const digits = String(rawText || "").replace(/\D/g, "");
    if (!digits) return;
    let writeIndex = startIndex;
    for (let i = 0; i < digits.length && writeIndex < inputs.length; i += 1, writeIndex += 1) {
      inputs[writeIndex].value = digits[i];
    }
    const nextEmpty = inputs.findIndex((input) => input.value === "");
    if (nextEmpty >= 0) {
      focusIndex(nextEmpty);
      return;
    }
    focusIndex(inputs.length - 1);
  };

  inputs.forEach((input, index) => {
    input.addEventListener("input", (event) => {
      const target = event.currentTarget;
      if (!(target instanceof HTMLInputElement)) return;
      const digits = target.value.replace(/\D/g, "");
      if (!digits) {
        target.value = "";
        return;
      }
      if (digits.length > 1) {
        target.value = "";
        fillDigitsFrom(index, digits);
        return;
      }
      target.value = digits;
      if (index < inputs.length - 1) {
        focusIndex(index + 1);
      }
    });

    input.addEventListener("keydown", (event) => {
      if (event.key === "Backspace" && !input.value && index > 0) {
        focusIndex(index - 1);
        inputs[index - 1].value = "";
        return;
      }

      if (event.key === "ArrowLeft" && index > 0) {
        event.preventDefault();
        focusIndex(index - 1);
        return;
      }

      if (event.key === "ArrowRight" && index < inputs.length - 1) {
        event.preventDefault();
        focusIndex(index + 1);
        return;
      }

      if (event.key.length === 1 && !/\d/.test(event.key)) {
        event.preventDefault();
      }
    });

    input.addEventListener("paste", (event) => {
      event.preventDefault();
      const text = event.clipboardData?.getData("text") || "";
      fillDigitsFrom(index, text);
    });
  });
}

function profileAvatarKey(user) {
  const keyBase = user?.email || user?.id || "default";
  return `${PROFILE_AVATAR_KEY}:${String(keyBase).toLowerCase()}`;
}

function applyProfileAvatar(src) {
  const avatars = document.querySelectorAll(".profile-avatar");
  if (!avatars.length) return;
  const safeSrc = src || DEFAULT_AVATAR;
  avatars.forEach((img) => {
    img.src = safeSrc;
  });
}

function loadProfileAvatar() {
  const serverPhoto = String(state.user?.profile_photo || "").trim();
  if (serverPhoto) {
    applyProfileAvatar(serverPhoto);
    localStorage.setItem(profileAvatarKey(state.user), serverPhoto);
    return;
  }

  const localPhoto = localStorage.getItem(profileAvatarKey(state.user));
  if (localPhoto) {
    applyProfileAvatar(localPhoto);
  } else {
    applyProfileAvatar(DEFAULT_AVATAR);
  }
}

function resetProfileAvatar() {
  localStorage.removeItem(profileAvatarKey(state.user));
  applyProfileAvatar(DEFAULT_AVATAR);
  if (el.profilePhotoInput) el.profilePhotoInput.value = "";
}

function onProfilePhotoChange(e) {
  const input = e.currentTarget;
  if (!input || !input.files || !input.files.length) return;
  const file = input.files[0];
  if (!file.type.startsWith("image/")) {
    toast("Please select an image file.", "warning");
    input.value = "";
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = String(reader.result || "");
    if (!dataUrl) return;
    api("save_profile_photo", {
      method: "POST",
      body: {
        id: state.user.id,
        profile_photo: dataUrl
      }
    })
      .then((saved) => {
        const profilePhoto = String(saved?.profile_photo || dataUrl).trim();
        state.user = { ...state.user, profile_photo: profilePhoto };
        saveSession(state.user, Boolean(localStorage.getItem(SESSION_KEY)));
        localStorage.setItem(profileAvatarKey(state.user), profilePhoto);
        applyProfileAvatar(profilePhoto);
        toast("Profile photo updated.", "success");
      })
      .catch((err) => {
        toast(err?.message || "Failed to save profile photo.", "error");
      });
  };
  reader.readAsDataURL(file);
  input.value = "";
}

function setViewportMode(mode) {
  if (!document.body) return;
  document.body.classList.toggle("auth-mode", mode !== "app");
}

function openAboutSection() {
  if (!el.aboutSection) return;
  el.aboutSection.classList.add("open");
  el.aboutSection.setAttribute("aria-hidden", "false");
}

function closeAboutSection() {
  if (!el.aboutSection) return;
  closeSkillsModal();
  el.aboutSection.classList.remove("open");
  el.aboutSection.setAttribute("aria-hidden", "true");
}

function openSkillsModal() {
  if (!el.skillsModal) return;
  el.skillsModal.classList.add("open");
  el.skillsModal.setAttribute("aria-hidden", "false");
  const body = el.skillsModal.querySelector(".skills-modal-body");
  if (body) body.scrollTo({ top: 0, behavior: "smooth" });
}

function closeSkillsModal() {
  if (!el.skillsModal) return;
  el.skillsModal.classList.remove("open");
  el.skillsModal.setAttribute("aria-hidden", "true");
}

function mountApp() {
  setViewportMode("app");
  document.body.classList.remove("sidebar-open");
  closeSkillsModal();
  closeAboutSection();
  state.dataSyncStamp = "";
  state.dataSyncRefreshInProgress = false;
  el.landingScreen.classList.add("hidden");
  el.loginScreen.classList.add("hidden");
  el.appShell.classList.remove("hidden");
  el.appShell.classList.remove("dashboard-live");
  requestAnimationFrame(() => {
    requestAnimationFrame(() => el.appShell.classList.add("dashboard-live"));
  });
  if (el.currentUserName) el.currentUserName.textContent = state.user.name;
  if (el.currentUserRole) el.currentUserRole.textContent = roleLabel(state.user.role);
  if (el.profileMenuName) el.profileMenuName.textContent = state.user.name;
  if (el.profileMenuRole) el.profileMenuRole.textContent = roleLabel(state.user.role);
  loadProfileAvatar();
  startNotificationPolling();
  renderMenu();
  routeFromHash();
}

function playLoginWakeEffect() {
  if (!el.loginScreen) return;
  el.loginScreen.classList.remove("wake-in");
  void el.loginScreen.offsetWidth;
  el.loginScreen.classList.add("wake-in");
}

function playLandingWakeEffect() {
  if (!el.landingScreen) return;
  el.landingScreen.classList.remove("wake-in");
  void el.landingScreen.offsetWidth;
  el.landingScreen.classList.add("wake-in");
}

function showLoginScreen() {
  setViewportMode("auth");
  document.body.classList.remove("sidebar-open");
  closeSkillsModal();
  closeAboutSection();
  stopNotificationPolling();
  el.appShell.classList.add("hidden");
  el.appShell.classList.remove("dashboard-live");
  el.landingScreen.classList.add("hidden");
  el.loginScreen.classList.remove("hidden");
  playLoginWakeEffect();
  location.hash = "";
}

function showLoginScreenWithSlide() {
  setViewportMode("auth");
  document.body.classList.remove("sidebar-open");
  closeSkillsModal();
  closeAboutSection();
  stopNotificationPolling();
  el.appShell.classList.add("hidden");
  el.appShell.classList.remove("dashboard-live");
  el.landingScreen.classList.remove("hidden");
  el.loginScreen.classList.remove("hidden");
  el.loginScreen.classList.remove("wake-in");
  el.landingScreen.classList.add("fade-out");

  setTimeout(() => {
    el.landingScreen.classList.add("hidden");
    playLoginWakeEffect();
  }, GET_STARTED_LOGIN_DELAY_MS);

  location.hash = "";
}

function showLandingScreen() {
  setViewportMode("auth");
  document.body.classList.remove("sidebar-open");
  closeSkillsModal();
  closeAboutSection();
  stopNotificationPolling();
  el.appShell.classList.add("hidden");
  el.appShell.classList.remove("dashboard-live");
  el.loginScreen.classList.add("hidden");
  el.loginScreen.classList.remove("wake-in");
  el.landingScreen.classList.remove("hidden");
  el.landingScreen.classList.remove("fade-out");
  location.hash = "";
}

function toggleSidebar(open) {
  el.sidebar.classList.toggle("open", open);
  el.sidebarBackdrop.classList.toggle("hidden", !open);
  const isMobile = window.matchMedia("(max-width: 900px)").matches;
  document.body.classList.toggle("sidebar-open", Boolean(open && isMobile));
}

function renderMenu() {
  const menu = MENU[state.user.role] || [];
  el.navMenu.innerHTML = menu
    .map(
      ([id, label, icon]) => `
      <li class="nav-item">
        <button data-action="goto" data-page="${id}">
          ${icon ? `<span>${icon}</span>` : ""}
          <span>${label}</span>
        </button>
      </li>`
    )
    .join("");
}

function routeFromHash() {
  if (!state.user) return;
  const allowed = new Set((MENU[state.user.role] || []).map((m) => m[0]));
  const fallback = state.user.role === "admin" ? "admin-dashboard" : "staff-dashboard";
  const page = location.hash.replace("#/", "");
  const normalizedPage = page;
  const target = allowed.has(normalizedPage) ? normalizedPage : fallback;

  if (!allowed.has(normalizedPage) || normalizedPage !== page) history.replaceState({}, "", `#/${target}`);
  state.currentPage = target;
  el.pageTitle.textContent = TITLE[target] || "Dashboard";
  [...el.navMenu.querySelectorAll("button[data-page]")].forEach((b) =>
    b.classList.toggle("active", b.dataset.page === target)
  );
  toggleSidebar(false);
  renderPage().catch((err) => {
    el.pageContent.innerHTML = `<div class="empty-state">Failed to load page: ${esc(err.message)}</div>`;
  });
}

async function renderPage(options = {}) {
  if (options.showLoader !== false) loading("Loading data...");
  switch (state.currentPage) {
    case "admin-dashboard":
      await renderAdminDashboard();
      return;
    case "staff-dashboard":
      await renderStaffDashboard();
      return;
    case "student-records":
      await renderStudents();
      return;
    case "admitted-monitoring":
      await renderAdmissions();
      return;
    case "under-observation":
      await renderUnderObservation();
      return;
    case "observation-history":
      await renderObservationHistory();
      return;
    case "vital-signs":
      await renderVitalSigns();
      return;
    case "treatment-logs":
      await renderTreatments();
      return;
    case "medicine-inventory":
      await renderMedicines();
      return;
    case "certificate-generator":
      await renderCertificates();
      return;
    case "reports":
      await renderReports();
      return;
    case "staff-management":
      await renderStaff();
      return;
    case "settings":
      await renderSettings();
      return;
    default:
      el.pageContent.innerHTML = `<div class="empty-state">Page not found.</div>`;
  }
}

async function renderAdminDashboard() {
  const data = await api("dashboard", { query: { role: "admin" } });
  el.pageContent.innerHTML = `
    <div class="stats-grid">${data.stats.map(statCard).join("")}</div>
    <div class="panel-row">
      <article class="card"><div class="card-header"><h3>Monthly Illness Cases</h3></div><div class="card-content"><canvas id="illnessChart"></canvas></div></article>
      <article class="card"><div class="card-header"><h3>Common Cases Distribution</h3></div><div class="card-content pie-chart-wrap"><canvas id="casesChart"></canvas></div></article>
    </div>
    <article class="card" style="margin-top:14px;">
      <div class="card-header"><h3>Inventory Overview</h3></div>
      <div class="card-content">
        <div class="stats-grid">
          ${statCard({ title: "In Stock", value: data.inventoryOverview?.in_stock ?? 0, description: "Ready medicines", icon: "OK", color: "green" })}
          ${statCard({ title: "Low Stock", value: data.inventoryOverview?.low_stock ?? 0, description: "Needs reorder", icon: "LOW", color: "orange" })}
          ${statCard({ title: "Expired", value: data.inventoryOverview?.expired ?? 0, description: "Must dispose", icon: "EXP", color: "red" })}
        </div>
      </div>
    </article>
    <article class="card" style="margin-top:14px;">
      <div class="card-header"><h3>Recent Activity Table (5 Beds)</h3></div>
      <div class="card-content table-wrap">
        <table><thead><tr><th>Bed</th><th>Patient</th><th>Status</th><th>Observation</th></tr></thead><tbody>
          ${data.recentBeds
            .map(
              (x) => `<tr><td>${esc(x.bed_number)}</td><td>${esc(x.student_name || "Available")}</td><td>${badge(asObservationStatus(x.status))}</td><td>${x.admission_time ? ago(x.admission_time) : "-"}</td></tr>`
            )
            .join("")}
        </tbody></table>
      </div>
    </article>`;
  barChart("illnessChart", data.illnessStats);
  pieChart("casesChart", data.caseDistribution);
}

async function renderStaffDashboard() {
  const data = await api("dashboard", { query: { role: "staff" } });
  const apiStats = Array.isArray(data.stats) ? data.stats : [];
  const pickStat = (title, fallback) =>
    apiStats.find((s) => String(s.title || "").toLowerCase() === String(title).toLowerCase()) || fallback;

  const normalizedStats = [
    pickStat("Under Observation", {
      title: "Under Observation",
      value: 0,
      description: "Live timers running",
      color: "orange"
    }),
    pickStat("Slips Generated Today", {
      title: "Slips Generated Today",
      value: 0,
      description: "Medical slips",
      color: "cyan"
    }),
    {
      ...pickStat("Transferred / Referred", {}),
      title: "Transferred / Referred",
      description: "Escalated cases",
      value: Number(
        pickStat("Transferred / Referred", {
          value: Number(data.escalated_cases || 0)
        }).value || 0
      ),
      color: "purple"
    }
  ];

  el.pageContent.innerHTML = `
    <div class="stats-grid">${normalizedStats.map(statCard).join("")}</div>
    <div class="panel-row">
      <article class="card">
        <div class="card-header"><h3>Active Patients - Time Monitoring</h3></div>
        <div class="card-content table-wrap">
          <table><thead><tr><th>Bed</th><th>Patient</th><th>Observation</th><th>Duration</th><th>Status</th></tr></thead>
          <tbody>
            ${data.activePatients
              .map(
                (x) => `<tr><td>${esc(x.bed_number)}</td><td>${esc(x.student_name)}</td><td>${timeOnly(x.admission_time)}</td><td class="duration-cell" data-start-time="${esc(x.admission_time)}">${duration(x.admission_time)}</td><td>${badge(x.status)}</td></tr>`
              )
              .join("")}
          </tbody></table>
        </div>
      </article>
      <article class="card">
        <div class="card-header"><h3>Recent Treatment Logs</h3></div>
        <div class="card-content table-wrap recent-treatments-scroll-panel">
          <table><thead><tr><th>Patient</th><th>Treatment</th><th>Time</th><th>Nurse</th></tr></thead>
          <tbody>
            ${data.recentTreatments
              .map(
                (x) => `<tr><td>${esc(x.student_name)}</td><td>${esc(x.treatment_given)}</td><td>${ago(x.created_at)}</td><td>${esc(x.nurse_name)}</td></tr>`
              )
              .join("")}
          </tbody></table>
        </div>
      </article>
    </div>`;

  if (data.inventoryQuick || data.dailyActivity) {
    el.pageContent.innerHTML += `
      <div class="panel-row">
        <article class="card">
          <div class="card-header"><h3>Inventory Quick Status</h3></div>
          <div class="card-content">
            <div class="stats-grid">
              ${statCard({ title: "In Stock", value: data.inventoryQuick?.in_stock ?? 0, description: "Available items", icon: "OK", color: "green" })}
              ${statCard({ title: "Low Stock", value: data.inventoryQuick?.low_stock ?? 0, description: "Needs reorder", icon: "LOW", color: "orange" })}
              ${statCard({ title: "Expired", value: data.inventoryQuick?.expired ?? 0, description: "Needs disposal", icon: "EXP", color: "red" })}
            </div>
          </div>
        </article>
        <article class="card">
          <div class="card-header"><h3>Daily Activity Summary</h3></div>
          <div class="card-content table-wrap daily-activity-scroll-panel">
            <table><thead><tr><th>Type</th><th>Description</th><th>Actor</th><th>Time</th></tr></thead><tbody>
              ${(data.dailyActivity || []).length
                ? (data.dailyActivity || [])
                    .map((x) => `<tr><td>${badge(x.activity_type)}</td><td>${esc(x.description)}</td><td>${esc(x.actor_name)}</td><td>${ago(x.created_at)}</td></tr>`)
                    .join("")
                : `<tr><td colspan="4"><div class="empty-state">No activity yet today.</div></td></tr>`}
            </tbody></table>
          </div>
        </article>
      </div>`;
  }
}

async function renderStudents() {
  const students = await collection("students");
  const f = state.filters.students;
  const q = f.search.toLowerCase();
  const rows = students.filter((s) => {
    const hit = `${s.student_id} ${s.full_name} ${s.patient_category || ""} ${s.grade_level} ${s.section} ${s.contact_no}`
      .concat(` ${s.gender || ""}`)
      .toLowerCase()
      .includes(q);
    const categoryOk = !f.category || s.patient_category === f.category;
    return hit && categoryOk;
  });
  const page = slicePage(rows, f.page);

  el.pageContent.innerHTML = `
    <article class="card">
      <div class="card-header">
        <h3>Patient Records Management</h3>
        <div class="quick-actions">
          <button class="btn btn-primary" data-action="add-student" data-shortcut="new">Add Patient</button>
          <button class="btn btn-outline" data-action="export" data-source="students" data-type="excel">Export Excel</button>
        </div>
      </div>
      <div class="card-content">
        <div class="table-toolbar">
          <div class="toolbar-group">
            <input data-role="page-search" data-filter-group="students" data-filter-key="search" value="${esc(f.search)}" placeholder="Search patients..." />
            <select data-filter-group="students" data-filter-key="category">
              <option value="">All Roles</option>
              <option value="Student" ${f.category === "Student" ? "selected" : ""}>Student</option>
              <option value="Instructor" ${f.category === "Instructor" ? "selected" : ""}>Instructor</option>
              <option value="Admin Staff" ${f.category === "Admin Staff" ? "selected" : ""}>Admin Staff</option>
              <option value="School Staff" ${f.category === "School Staff" ? "selected" : ""}>School Staff</option>
            </select>
          </div>
        </div>
        <div class="table-wrap patient-records-scroll-panel">
          <table><thead><tr><th>Patient ID</th><th>Role</th><th>Name</th><th>Grade</th><th>Section</th><th>Age</th><th>Gender</th><th>Contact</th><th>Medical History</th><th>Actions</th></tr></thead><tbody>
            ${page.items.length
              ? page.items
                  .map(
                    (s) => `<tr><td>${esc(s.student_id)}</td><td>${badge(s.patient_category || "student")}</td><td>${esc(s.full_name)}</td><td>${esc(s.grade_level)}</td><td>${esc(s.section)}</td><td>${esc(s.age)}</td><td>${esc(s.gender || "N/A")}</td><td>${esc(s.contact_no)}</td><td>${esc(s.medical_history)}</td><td><div class="quick-actions"><button class="btn btn-outline" data-action="view-student" data-id="${s.id}">Profile</button><button class="btn btn-outline" data-action="edit-student" data-id="${s.id}">Edit</button><button class="btn btn-outline" data-action="history-student" data-id="${s.id}">History</button><button class="btn btn-danger" data-action="delete-student" data-id="${s.id}">Delete</button></div></td></tr>`
                  )
                  .join("")
              : `<tr><td colspan="10"><div class="empty-state">No patients found.</div></td></tr>`}
          </tbody></table>
        </div>
        ${pager("students", rows.length, f.page)}
      </div>
    </article>`;
}

async function renderAdmissions() {
  const [admissions, beds] = await Promise.all([collection("admissions"), collection("beds")]);
  const f = state.filters.admissions;
  const q = f.search.toLowerCase();
  const rows = admissions.filter((a) =>
    `${a.student_name} ${a.student_id} ${a.chief_complaint} ${a.status}`.toLowerCase().includes(q)
  );
  const page = slicePage(rows, f.page, 5);

  el.pageContent.innerHTML = `
    <article class="card">
      <div class="card-header"><h3>Bed Status Visualization</h3><div class="quick-actions"><button class="btn btn-primary" data-action="quick-admit" data-shortcut="new">Quick Observation Patient</button></div></div>
      <div class="card-content">
        <div class="bed-grid">
          ${beds
            .map((b) => {
              const occ = admissions.find((a) => Number(a.bed_id) === Number(b.id));
              if (!occ) {
                return `<article class="bed-card available">
                  <div class="bed-card-head">
                    <span class="bed-icon">&#128716;</span>
                    <strong>${esc(b.bed_number)}</strong>
                  </div>
                  <p>${badge("available")}</p>
                  <p>No Observation patient.</p>
                </article>`;
              }
              return `<article class="bed-card ${colorClass(occ.status)}">
                <div class="bed-card-head">
                  <span class="bed-icon">&#128716;</span>
                  <strong>${esc(b.bed_number)}</strong>
                </div>
                <p>${badge(occ.status)}</p>
                <p><strong>${esc(occ.student_name)}</strong></p>
                <p>${esc(occ.student_id)}</p>
                <p class="duration-cell" data-start-time="${esc(occ.admission_time)}">${duration(occ.admission_time)}</p>
              </article>`;
            })
            .join("")}
        </div>
      </div>
    </article>
    <article class="card" style="margin-top:14px;">
      <div class="card-header"><h3>Occupied Bed Details</h3></div>
      <div class="card-content">
        <div class="table-toolbar"><input data-role="page-search" data-filter-group="admissions" data-filter-key="search" value="${esc(f.search)}" placeholder="Search observation patients..." /></div>
        <div class="table-wrap">
          <table><thead><tr><th>Bed</th><th>Patient</th><th>OBSERVATION TIME</th><th>Duration</th><th>Vitals</th><th>Complaint</th><th>Status</th><th>Nurse</th><th>Actions</th></tr></thead><tbody>
            ${page.items.length
              ? page.items
                  .map(
                    (a) => `<tr><td>${esc(a.bed_number)}</td><td>${esc(a.student_name)}<br/><small>${esc(a.student_id)}</small></td><td>${dt(a.admission_time)}</td><td class="duration-cell" data-start-time="${esc(a.admission_time)}">${duration(a.admission_time)}</td><td>Temp ${esc(a.temperature)} C<br/>BP ${esc(a.blood_pressure)}<br/>PR ${esc(a.heart_rate)}<br/>RR ${esc(a.respiratory_rate || 20)}<br/>O2 ${esc(a.oxygen_saturation)}%</td><td>${esc(a.chief_complaint)}</td><td>${badge(asObservationStatus(a.status))}</td><td>${esc(a.assigned_nurse)}</td><td><div class="quick-actions"><button class="btn btn-outline" data-action="update-vitals" data-id="${a.id}">Update Vitals</button><button class="btn btn-outline" data-action="add-treatment" data-id="${a.id}">Add Treatment</button><button class="btn btn-danger" data-action="discharge" data-id="${a.id}">Discharge</button></div></td></tr>`
                  )
                  .join("")
              : `<tr><td colspan="9"><div class="empty-state">No Observation patients found.</div></td></tr>`}
          </tbody></table>
        </div>
        ${pager("admissions", rows.length, f.page, 5)}
      </div>
    </article>`;
}

async function renderUnderObservation() {
  const rowsAll = await api("under_observation");
  const f = state.filters.underObservation;
  const q = (f.search || "").toLowerCase();
  const rows = rowsAll.filter((x) =>
    `${x.patient_name} ${x.student_id} ${x.bed_number} ${x.status} ${x.assigned_staff}`.toLowerCase().includes(q)
  );
  const page = slicePage(rows, f.page, 6);

  el.pageContent.innerHTML = `
    <article class="card">
      <div class="card-header">
        <h3>Under Observation Module</h3>
      </div>
      <div class="card-content">
        <div class="table-toolbar">
          <input data-role="page-search" data-filter-group="underObservation" data-filter-key="search" value="${esc(f.search || "")}" placeholder="Search patient, bed, or staff..." />
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Patient</th><th>Role</th><th>Bed</th><th>Staff</th><th>Status</th><th>TIMER-COUNT</th><th>Notes</th><th>Actions</th></tr></thead>
            <tbody>
              ${
                page.items.length
                  ? page.items
                      .map((x) => {
                        const criticalClass = "";
                        const elapsedSeconds = Math.max(0, Number(x.elapsed_seconds || 0));
                        const timerText = formatRemainingSeconds(elapsedSeconds);
                        return `<tr>
                          <td>${esc(x.patient_name)}<br/><small>${esc(x.student_id)}</small></td>
                          <td>${badge(x.patient_category || "student")}</td>
                          <td>${esc(x.bed_number || "-")}</td>
                          <td>${esc(x.assigned_staff || "Unassigned")}</td>
                          <td>${badge(x.status)}</td>
                          <td class="obs-countdown ${criticalClass}" data-elapsed-seconds="${esc(elapsedSeconds)}" data-status="${esc(x.status)}">${timerText}</td>
                          <td>${esc(x.notes || "-")}</td>
                          <td>
                            <div class="quick-actions">
                              <button class="btn btn-outline" data-action="obs-pause" data-admission-id="${x.admission_id}">Pause</button>
                              <button class="btn btn-outline" data-action="obs-resume" data-admission-id="${x.admission_id}">Resume</button>
                              <button class="btn btn-outline" data-action="obs-note" data-admission-id="${x.admission_id}">Add Note</button>
                              <button class="btn btn-warning" data-action="obs-discharge" data-admission-id="${x.admission_id}">Discharge</button>
                              <button class="btn btn-primary" data-action="view-observation" data-session-id="${x.id}" data-elapsed-seconds="${elapsedSeconds}" data-status="${x.status}">Timeline</button>
                            </div>
                          </td>
                        </tr>`;
                      })
                      .join("")
                  : `<tr><td colspan="8"><div class="empty-state">No active under-observation records.</div></td></tr>`
              }
            </tbody>
          </table>
        </div>
        ${pager("underObservation", rows.length, f.page, 6)}
      </div>
    </article>`;
}

async function renderObservationHistory() {
  const f = state.filters.observationHistory;
  const selectedDate = f.date || f.date_from || f.date_to || "";
  const rowsAll = await api("observation_history", {
    query: {
      search: f.search || "",
      date_from: selectedDate,
      date_to: selectedDate,
      status: f.status || ""
    }
  });
  const page = slicePage(rowsAll, f.page, 8);

  el.pageContent.innerHTML = `
    <article class="card">
      <div class="card-header"><h3>Observation History</h3></div>
      <div class="card-content">
        <div class="table-toolbar">
          <div class="toolbar-group">
            <input data-role="page-search" data-filter-group="observationHistory" data-filter-key="search" value="${esc(f.search || "")}" placeholder="Search patient name or ID..." />
            <input type="date" data-filter-group="observationHistory" data-filter-key="date" value="${esc(selectedDate)}" />
            <select data-filter-group="observationHistory" data-filter-key="status">
              <option value="">All Status</option>
              <option value="escalated" ${f.status === "escalated" ? "selected" : ""}>Escalated (Transferred/Referred)</option>
              <option value="discharged" ${f.status === "discharged" ? "selected" : ""}>Discharged</option>
              <option value="referred" ${f.status === "referred" ? "selected" : ""}>Referred</option>
              <option value="follow_up" ${f.status === "follow_up" ? "selected" : ""}>Follow-up</option>
            </select>
          </div>
          <div class="toolbar-group">
            <button class="btn btn-danger" data-action="delete-all-observation-history">Delete All</button>
          </div>
        </div>
        <div class="table-wrap observation-history-scroll-panel">
          <table>
            <thead><tr><th>Patient</th><th>Role</th><th>Start</th><th>End</th><th>Total Duration</th><th>Assigned Staff</th><th>Notes</th><th>Case Type</th><th>Final Status</th><th>Action</th></tr></thead>
            <tbody>
              ${
                page.items.length
                  ? page.items
                      .map((x) => {
                        const caseType =
                          String(x.admission_status || "").toLowerCase() === "transferred"
                            ? "Transferred"
                            : String(x.admission_status || "").toLowerCase() === "referred" ||
                                String(x.final_status || "").toLowerCase() === "referred"
                              ? "Referred"
                              : String(x.final_status || "").toLowerCase() === "follow_up"
                                ? "Follow-up"
                                : x.final_status;
                        return `<tr>
                          <td>${esc(x.patient_name)}<br/><small>${esc(x.student_id)}</small></td>
                          <td>${badge(x.patient_category || "student")}</td>
                          <td>${dt(x.start_time)}</td>
                          <td>${dt(x.end_time)}</td>
                          <td>${formatRemainingSeconds(Number(x.total_duration_seconds || 0), false)}</td>
                          <td>${esc(x.assigned_staff || "-")}</td>
                          <td>${esc(x.notes || "-")}</td>
                          <td>${badge(caseType)}</td>
                          <td>${badge(x.final_status)}</td>
                          <td><div class="quick-actions"><button class="btn btn-outline" data-action="view-observation" data-session-id="${x.id}">View Timeline</button><button class="btn btn-danger" data-action="delete-observation-history-item" data-session-id="${x.id}">Delete</button></div></td>
                        </tr>`;
                      })
                      .join("")
                  : `<tr><td colspan="10"><div class="empty-state">No observation history records found.</div></td></tr>`
              }
            </tbody>
          </table>
        </div>
        ${pager("observationHistory", rowsAll.length, f.page, 8)}
      </div>
    </article>`;
}

async function renderVitalSigns() {
  const rowsAll = await collection("vital_signs");
  const f = state.filters.vitalSigns || { search: "", page: 1, status: "" };
  const q = String(f.search || "").toLowerCase();
  const rows = rowsAll.filter((a) => {
    const hit = `${a.student_name} ${a.student_id} ${a.bed_number || ""} ${a.status || ""}`.toLowerCase().includes(q);
    const statusOk = !f.status || String(a.status || "").toLowerCase() === String(f.status).toLowerCase();
    return hit && statusOk;
  });
  const page = slicePage(rows, f.page, 10);

  el.pageContent.innerHTML = `
    <article class="card">
      <div class="card-header"><h3>Vital Signs</h3><div class="quick-actions"><button class="btn btn-outline" data-action="export" data-source="vital_signs" data-type="excel">Export Excel</button><button class="btn btn-outline" data-action="export" data-source="vital_signs" data-type="pdf">Export PDF</button></div></div>
      <div class="card-content">
        <div class="table-toolbar">
          <div class="toolbar-group">
            <input data-role="page-search" data-filter-group="vitalSigns" data-filter-key="search" value="${esc(f.search || "")}" placeholder="Search patient, patient ID, bed, or status..." />
            <select data-filter-group="vitalSigns" data-filter-key="status">
              <option value="">All Status</option>
              <option value="under_observation" ${f.status === "under_observation" ? "selected" : ""}>Under Observation</option>
              <option value="discharged" ${f.status === "discharged" ? "selected" : ""}>Discharged</option>
            </select>
          </div>
        </div>
        <div class="table-wrap vital-signs-scroll-panel">
          <table><thead><tr><th>Patient</th><th>Bed</th><th>Status</th><th>Observation</th><th>Discharged</th><th>Temperature</th><th>BP</th><th>Pulse Rate</th><th>Respiratory Rate</th><th>O2 Saturation</th><th>Updated</th><th>Action</th></tr></thead><tbody>
          ${page.items.length
            ? page.items
                .map(
                  (a) => `<tr><td>${esc(a.student_name)}<br/><small>${esc(a.student_id)}</small></td><td>${esc(a.bed_number || "-")}</td><td>${badge(asObservationStatus(a.status || "under_observation"))}</td><td>${dt(a.admission_time)}</td><td>${a.discharge_time ? dt(a.discharge_time) : "-"}</td><td>${esc(a.temperature)} C</td><td>${esc(a.blood_pressure)}</td><td>${esc(a.heart_rate)} bpm</td><td>${esc(a.respiratory_rate || 20)} cpm</td><td>${esc(a.oxygen_saturation)}%</td><td>${ago(a.updated_at || a.admission_time)}</td><td><div class="quick-actions"><button class="btn btn-outline" data-action="update-vitals" data-id="${a.id}">Update</button><button class="btn btn-danger" data-action="delete-vital-sign" data-id="${a.id}">Delete</button></div></td></tr>`
                )
                .join("")
            : `<tr><td colspan="12"><div class="empty-state">No vital signs records found.</div></td></tr>`}
          </tbody></table>
        </div>
        ${pager("vitalSigns", rows.length, f.page, 10)}
      </div>
    </article>`;
}

async function renderTreatments() {
  const treatments = await collection("treatments");
  const f = state.filters.treatments;
  const q = f.search.toLowerCase();
  const rows = treatments.filter((t) => {
    const hit = `${t.student_name} ${t.chief_complaint} ${t.treatment_given} ${t.medicine_administered}`
      .toLowerCase()
      .includes(q);
    const nurseOk = !f.nurse || t.nurse_name === f.nurse;
    const typeOk = !f.type || t.treatment_type === f.type;
    return hit && nurseOk && typeOk;
  });
  const page = slicePage(rows, f.page);
  const nurses = [...new Set(treatments.map((x) => x.nurse_name))].sort();
  const types = [...new Set(treatments.map((x) => x.treatment_type))].sort();

  el.pageContent.innerHTML = `
    <article class="card">
      <div class="card-header"><h3>Treatment Logs</h3><div class="quick-actions"><button class="btn btn-primary" data-action="add-treatment" data-shortcut="new">Add New Treatment Log</button><button class="btn btn-outline" data-action="export" data-source="treatments" data-type="excel">Export Excel</button><button class="btn btn-outline" data-action="export" data-source="treatments" data-type="pdf">Export PDF</button></div></div>
      <div class="card-content">
        <div class="table-toolbar">
          <div class="toolbar-group"><input data-role="page-search" data-filter-group="treatments" data-filter-key="search" value="${esc(f.search)}" placeholder="Search logs..." /></div>
          <div class="toolbar-group">
            <select data-filter-group="treatments" data-filter-key="nurse"><option value="">All Nurses</option>${nurses
              .map((n) => `<option value="${esc(n)}" ${f.nurse === n ? "selected" : ""}>${esc(n)}</option>`)
              .join("")}</select>
            <select data-filter-group="treatments" data-filter-key="type"><option value="">All Types</option>${types
              .map((t) => `<option value="${esc(t)}" ${f.type === t ? "selected" : ""}>${esc(t)}</option>`)
              .join("")}</select>
          </div>
        </div>
        <div class="table-wrap treatment-logs-scroll-panel">
          <table><thead><tr><th>Date/Time</th><th>Patient</th><th>Complaint</th><th>Treatment</th><th>Medicine</th><th>Nurse</th><th>Notes</th><th>Action</th></tr></thead><tbody>
            ${page.items.length
              ? page.items
                  .map(
                    (t) => `<tr><td>${dt(t.created_at)}</td><td>${esc(t.student_name)}</td><td>${esc(t.chief_complaint)}</td><td>${esc(t.treatment_given)}</td><td>${esc(t.medicine_administered)}</td><td>${esc(t.nurse_name)}</td><td>${esc(t.notes || "-")}</td><td><div class="quick-actions"><button class="btn btn-outline" data-action="print-treatment" data-id="${t.id}">Print</button><button class="btn btn-danger" data-action="delete-treatment" data-id="${t.id}">Delete</button></div></td></tr>`
                  )
                  .join("")
              : `<tr><td colspan="8"><div class="empty-state">No treatment logs found.</div></td></tr>`}
          </tbody></table>
        </div>
        ${pager("treatments", rows.length, f.page)}
      </div>
    </article>`;
}

async function renderMedicines() {
  const [medicines, hist] = await Promise.all([collection("medicines"), collection("medicine_history")]);
  const f = state.filters.medicines;
  const q = f.search.toLowerCase();
  const rows = medicines.filter((m) => {
    const hit = `${m.name} ${m.category} ${m.supplier}`.toLowerCase().includes(q);
    const statusOk = !f.status || m.status === f.status;
    return hit && statusOk;
  });
  const page = slicePage(rows, f.page);

  el.pageContent.innerHTML = `
    <article class="card">
      <div class="card-header"><h3>Medicine Inventory</h3><div class="quick-actions"><button class="btn btn-primary" data-action="add-medicine" data-shortcut="new">Add New Medicine</button></div></div>
      <div class="card-content">
        <div class="table-toolbar">
          <div class="toolbar-group">
            <input data-role="page-search" data-filter-group="medicines" data-filter-key="search" value="${esc(f.search)}" placeholder="Search medicine..." />
            <select data-filter-group="medicines" data-filter-key="status">
              <option value="">All Status</option>
              <option value="in_stock" ${f.status === "in_stock" ? "selected" : ""}>In Stock</option>
              <option value="low_stock" ${f.status === "low_stock" ? "selected" : ""}>Low Stock</option>
              <option value="expired" ${f.status === "expired" ? "selected" : ""}>Expired</option>
            </select>
          </div>
        </div>
        <div class="table-wrap">
          <table><thead><tr><th>Name</th><th>Role</th><th>Stock</th><th>Unit</th><th>Expiration</th><th>Supplier</th><th>Status</th><th>Actions</th></tr></thead><tbody>
            ${page.items.length
              ? page.items
                  .map(
                    (m) => `<tr><td>${esc(m.name)}</td><td>${esc(m.category)}</td><td>${esc(m.stock_quantity)}</td><td>${esc(m.unit)}</td><td>${d(m.expiration_date)}</td><td>${esc(m.supplier)}</td><td>${badge(m.status)}</td><td><div class="quick-actions"><button class="btn btn-outline" data-action="add-stock" data-id="${m.id}">Add Stock</button><button class="btn btn-outline" data-action="edit-medicine" data-id="${m.id}">Edit</button><button class="btn btn-danger" data-action="remove-medicine" data-id="${m.id}">Remove</button></div></td></tr>`
                  )
                  .join("")
              : `<tr><td colspan="8"><div class="empty-state">No medicines found.</div></td></tr>`}
          </tbody></table>
        </div>
        ${pager("medicines", rows.length, f.page)}
      </div>
    </article>
    <article class="card" style="margin-top:14px;">
      <div class="card-header"><h3>Stock In/Out History</h3></div>
      <div class="card-content table-wrap">
        <table><thead><tr><th>Date</th><th>Medicine</th><th>Movement</th><th>Quantity</th><th>Staff</th></tr></thead><tbody>
          ${hist.length
            ? hist
                .slice(0, 12)
                .map((h) => `<tr><td>${dt(h.created_at)}</td><td>${esc(h.medicine_name)}</td><td>${badge(h.movement_type)}</td><td>${esc(h.quantity)}</td><td>${esc(h.staff_name)}</td></tr>`)
                .join("")
            : `<tr><td colspan="5"><div class="empty-state">No stock history yet.</div></td></tr>`}
        </tbody></table>
      </div>
    </article>`;
}

async function renderCertificates() {
  await Promise.all([collection("admissions"), collection("vital_signs")]);
  const [students, templates, certs] = await Promise.all([
    collection("students"),
    collection("certificate_templates"),
    collection("certificates")
  ]);
  const studentOptions = students
    .map((s) => `<option value="${s.id}">${esc(s.full_name)} (${esc(s.student_id)})</option>`)
    .join("");
  const allowedCertificateTypes = new Set(["medical_slip", "excuse_slip", "monitoring_sheet", "referral_form"]);
  const filteredTemplates = templates.filter((t) => allowedCertificateTypes.has(normalizeFormType(t.template_name)));
  const templateOptions = filteredTemplates.map((t) => `<option value="${t.id}">${esc(t.template_name)}</option>`).join("");
  const consultDate = new Date().toISOString().slice(0, 10);
  const approvalRow =
    state.user?.role === "admin"
      ? ""
      : `<label class="cert-approval-row">
          <input id="certNeedApproval" type="checkbox" />
          <span class="cert-approval-main">Require Admin Approval</span>
          <small>Certificate will need admin verification before release</small>
        </label>`;
  const recentList = certs
    .slice(0, 8)
    .map(
      (c) => `<li class="cert-recent-item">
        <span class="cert-recent-icon">&#10003;</span>
        <div class="cert-recent-copy">
          <strong>${esc(c.student_name)}</strong>
          <small>${esc(c.certificate_type)} - ${ago(c.generated_at)}</small>
        </div>
      </li>`
    )
    .join("");

  el.pageContent.innerHTML = `
    <section class="certificate-generator-page">
      <header class="certificate-page-header">
        <h3>Medical Slip Generator</h3>
        <p>Create and print clinic medical forms for patients</p>
      </header>

      <div class="certificate-generator-layout">
        <article class="card certificate-form-card">
          <div class="card-header"><h3>Certificate Information</h3></div>
          <div class="card-content certificate-info-scroll-panel">
            <div class="field-group">
              <label>Form Type</label>
              <select id="certTemplate">
                <option value="" selected>Select form type...</option>
                ${templateOptions}
              </select>
            </div>
            <div class="field-group">
              <label>Select Patient</label>
              <select id="certStudent">
                <option value="">Search and select patient...</option>
                ${studentOptions}
              </select>
            </div>
            <div class="field-group">
              <label id="certDiagnosisLabel">Diagnosis / Reason / Complaint</label>
              <textarea id="certDiagnosis" placeholder="Enter diagnosis, reason, or complaint..."></textarea>
            </div>
            <div class="field-group" id="certTreatmentGroup">
              <label id="certTreatmentLabel">Treatment Provided</label>
              <textarea id="certTreatment" placeholder="Enter treatment provided..."></textarea>
            </div>
            <div class="field-inline two-col" id="certRestRow">
              <div class="field-group" id="certRestGroup">
                <label>Recommended Rest Days</label>
                <input id="certRestDays" type="number" min="0" value="3" />
              </div>
              <div class="field-group" id="certConsultGroup">
                <label id="certConsultLabel">Date of Consultation</label>
                <input id="certConsultDate" type="date" value="${consultDate}" />
              </div>
            </div>
            <div id="certMonitoringExtraGroup" class="hidden">
              <div class="field-group">
                <label>Others</label>
                <input id="certMonitoringOthers" placeholder="Enter others (e.g., dizziness, nausea, etc.)..." />
              </div>
              <div class="field-group">
                <label>Remarks</label>
                <textarea id="certMonitoringRemarks" placeholder="Enter remarks for monitoring sheet..."></textarea>
              </div>
            </div>
            <div id="certReferralExtraGroup" class="hidden">
              <div class="field-inline two-col">
                <div class="field-group">
                  <label>Birthdate</label>
                  <input id="certReferralBirthdate" type="date" />
                </div>
                <div class="field-group">
                  <label>Sex</label>
                  <select id="certReferralSex">
                    <option value="">Select sex</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
              <div class="field-group">
                <label>Address</label>
                <input id="certReferralAddress" placeholder="Enter address..." />
              </div>
              <div class="field-group">
                <label>Management</label>
                <textarea id="certReferralManagement" placeholder="Enter management details..."></textarea>
              </div>
              <div class="field-group">
                <label>Reason for Referral</label>
                <textarea id="certReferralReason" placeholder="Enter reason for referral..."></textarea>
              </div>
            </div>
            <div class="field-group" id="certSignerGroup">
              <label>Nurse Name</label>
              <input id="certNurseName" placeholder="Enter nurse name" value="${esc(state.user?.name || "")}" />
            </div>
            <div class="field-group hidden" id="certSignatureTypeGroup">
              <label>Signature Type</label>
              <div class="signature-toggle">
                <label class="signature-option">
                  <input id="certSignatureTyped" type="radio" name="certSignatureMode" value="typed" checked />
                  Type
                </label>
                <label class="signature-option">
                  <input id="certSignatureDraw" type="radio" name="certSignatureMode" value="draw" />
                  Draw
                </label>
              </div>
              <div id="signatureDrawWrap" class="signature-draw-wrap hidden">
                <div class="signature-canvas-wrap">
                  <canvas id="certSignatureCanvas" class="signature-canvas"></canvas>
                </div>
                <div class="signature-actions">
                  <button type="button" class="btn btn-outline btn-small" data-action="clear-signature">Clear Draw</button>
                </div>
              </div>
            </div>
            ${approvalRow}
            <div class="quick-actions certificate-action-row">
              <button class="btn btn-primary" data-action="generate-cert">Generate Certificate</button>
              <button class="btn btn-outline" data-action="download-cert">Download PDF</button>
              <button class="btn btn-outline" data-action="print-cert">Print</button>
            </div>
          </div>
        </article>

        <div class="certificate-right-stack">
          <article class="card certificate-preview-card">
            <div class="card-header"><h3>Certificate Preview</h3></div>
            <div class="card-content">
              <div id="certPreview" class="certificate-preview-sheet"></div>
            </div>
          </article>
          <article class="card certificate-recent-card">
            <div class="card-header"><h3>Recent Certificates</h3></div>
            <div class="card-content recent-certs-scroll-panel">
              <ul class="cert-recent-list">
                ${recentList || `<li class="cert-recent-empty">No certificates generated yet.</li>`}
              </ul>
            </div>
          </article>
        </div>
      </div>
    </section>`;

  const certTemplateSelect = document.getElementById("certTemplate");
  if (certTemplateSelect) {
    certTemplateSelect.value = "";
    certTemplateSelect.selectedIndex = 0;
  }
  const certStudentSelect = document.getElementById("certStudent");
  if (certStudentSelect) certStudentSelect.value = "";
  previewCertificate();
  updateCertificateTypeForm();
  ["certTemplate", "certStudent", "certDiagnosis", "certTreatment", "certRestDays", "certConsultDate", "certMonitoringOthers", "certMonitoringRemarks", "certNurseName", "certNeedApproval", "certReferralBirthdate", "certReferralSex", "certReferralAddress", "certReferralManagement", "certReferralReason"].forEach((id) => {
    const node = document.getElementById(id);
    if (!node) return;
    const eventName =
      id === "certNeedApproval" ||
      node.tagName === "SELECT" ||
      (node instanceof HTMLInputElement && node.type === "date")
        ? "change"
        : "input";
    node.addEventListener(eventName, () => {
      if (id === "certTemplate") updateCertificateTypeForm();
      if (id === "certStudent") syncCertificateVitalsFromPatient();
      previewCertificate();
    });
  });
  document.querySelectorAll("input[name='certSignatureMode']").forEach((radio) => {
    radio.addEventListener("change", updateSignatureMode);
  });
  syncCertificateVitalsFromPatient();
  previewCertificate();
}

function getSignatureMode() {
  const selected = document.querySelector("input[name='certSignatureMode']:checked");
  return selected ? selected.value : "typed";
}

function updateSignatureMode() {
  const templateSelect = document.getElementById("certTemplate");
  const selectedOption = templateSelect?.options?.[templateSelect.selectedIndex];
  const type = normalizeFormType(selectedOption ? selectedOption.textContent : "");
  const allowDraw = type === "medical_slip" || type === "excuse_slip";
  const wrap = document.getElementById("signatureDrawWrap");
  if (!wrap) return;
  const isDraw = allowDraw && getSignatureMode() === "draw";
  wrap.classList.toggle("hidden", !isDraw);
  if (isDraw) {
    initSignaturePad();
  }
  previewCertificate();
}

function initSignaturePad() {
  const canvas = document.getElementById("certSignatureCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  if (state.signaturePad?.handlers && state.signaturePad.canvas) {
    const prev = state.signaturePad;
    prev.canvas.removeEventListener("pointerdown", prev.handlers.start);
    prev.canvas.removeEventListener("pointermove", prev.handlers.draw);
    window.removeEventListener("pointerup", prev.handlers.end);
    prev.canvas.removeEventListener("pointerleave", prev.handlers.end);
  }

  const ratio = Math.max(1, window.devicePixelRatio || 1);
  const rect = canvas.getBoundingClientRect();
  if (rect.width > 0 && rect.height > 0) {
    canvas.width = rect.width * ratio;
    canvas.height = rect.height * ratio;
    ctx.scale(ratio, ratio);
  }

  ctx.lineWidth = 2.8;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#111827";

  state.signaturePad = {
    canvas,
    ctx,
    drawing: false,
    hasSignature: false,
    dataUrl: "",
    lastPoint: null,
    handlers: {}
  };
  canvas.style.touchAction = "none";

  const getPos = (evt) => {
    const bounds = canvas.getBoundingClientRect();
    return {
      x: evt.clientX - bounds.left,
      y: evt.clientY - bounds.top
    };
  };

  const start = (evt) => {
    evt.preventDefault();
    const pos = getPos(evt);
    state.signaturePad.drawing = true;
    state.signaturePad.lastPoint = pos;
    if (canvas.setPointerCapture && evt.pointerId !== undefined) {
      canvas.setPointerCapture(evt.pointerId);
    }
    state.signaturePad.ctx.beginPath();
    state.signaturePad.ctx.moveTo(pos.x, pos.y);
  };

  const draw = (evt) => {
    if (!state.signaturePad?.drawing) return;
    const pos = getPos(evt);
    const last = state.signaturePad.lastPoint || pos;
    const midX = (last.x + pos.x) / 2;
    const midY = (last.y + pos.y) / 2;
    state.signaturePad.ctx.quadraticCurveTo(last.x, last.y, midX, midY);
    state.signaturePad.ctx.stroke();
    state.signaturePad.lastPoint = pos;
  };

  const end = (evt) => {
    if (!state.signaturePad?.drawing) return;
    state.signaturePad.drawing = false;
    state.signaturePad.lastPoint = null;
    state.signaturePad.hasSignature = true;
    state.signaturePad.dataUrl = canvas.toDataURL("image/png");
    if (canvas.releasePointerCapture && evt && evt.pointerId !== undefined) {
      canvas.releasePointerCapture(evt.pointerId);
    }
    previewCertificate();
  };

  state.signaturePad.handlers = { start, draw, end };
  canvas.addEventListener("pointerdown", start);
  canvas.addEventListener("pointermove", draw);
  window.addEventListener("pointerup", end);
  canvas.addEventListener("pointerleave", end);
}

function clearSignaturePad() {
  if (!state.signaturePad?.ctx) return;
  const canvas = state.signaturePad.canvas;
  const ctx = state.signaturePad.ctx;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  state.signaturePad.hasSignature = false;
  state.signaturePad.dataUrl = "";
  state.signaturePad.lastPoint = null;
  previewCertificate();
}

function getSignatureImage() {
  if (!state.signaturePad?.hasSignature) return "";
  return state.signaturePad.dataUrl || "";
}

async function renderReports() {
  if (state.user.role !== "admin") {
    el.pageContent.innerHTML = `<div class="empty-state">You do not have access to this module.</div>`;
    return;
  }
  const [data, schedule] = await Promise.all([api("reports"), api("report_schedule")]);
  const scheduleInfo = describeReportSchedule(schedule);
  el.pageContent.innerHTML = `
    <article class="card reports-main-card">
      <div class="card-header"><h3>Reports and Analytics</h3><div class="quick-actions"><button class="btn btn-outline" data-action="export" data-source="reports" data-type="excel">Export Excel</button><button class="btn btn-outline" data-action="export" data-source="reports" data-type="pdf">Export PDF</button><button class="btn btn-outline" data-action="schedule-report">Schedule</button></div></div>
      <div class="card-content reports-main-content">
        <div class="reports-schedule-banner ${schedule?.enabled ? "is-enabled" : "is-disabled"}">
          <strong>${esc(scheduleInfo.main)}</strong>
          <small>${esc(scheduleInfo.sub)}</small>
        </div>
        <div class="stats-grid">${data.summary.map(statCard).join("")}</div>
      </div>
    </article>
    <div class="panel-row reports-panel-row">
      <article class="card reports-sub-card"><div class="card-header"><h3>Bed Utilization</h3></div><div class="card-content"><canvas id="utilChart"></canvas></div></article>
      <article class="card reports-sub-card"><div class="card-header"><h3>Medicine Usage</h3></div><div class="card-content table-wrap"><table><thead><tr><th>Medicine</th><th>Used Units</th><th>Trend</th></tr></thead><tbody>${data.medicineUsage
        .map((m) => `<tr><td>${esc(m.name)}</td><td>${esc(m.used_units)}</td><td>${badge(m.trend)}</td></tr>`)
        .join("")}</tbody></table></div></article>
    </div>`;
  barChart("utilChart", data.bedUtilization);
}

function describeReportSchedule(schedule) {
  const frequencyMap = { daily: "Daily", weekly: "Weekly", monthly: "Monthly" };
  const statusMap = {
    scheduled: "Scheduled",
    sent: "Sent",
    generated: "Generated",
    disabled: "Disabled"
  };
  const frequencyLabel = frequencyMap[schedule?.frequency] || "Daily";
  const timeLabel = schedule?.time_12h || "8:00 AM";
  const formatLabel = String(schedule?.format || "pdf").toUpperCase();
  const recipient = String(schedule?.recipient_email || "").trim();
  const lastRunLabel = schedule?.last_run ? dt(schedule.last_run) : "";
  const lastStatusLabel = statusMap[String(schedule?.last_status || "").toLowerCase()] || "";
  const lastError = String(schedule?.last_error || "").trim();

  if (!schedule?.enabled) {
    return {
      main: "Automated report schedule is disabled.",
      sub: "Click Schedule to enable daily/weekly/monthly report automation."
    };
  }

  const nextRun = schedule?.next_run ? dt(schedule.next_run) : "Not scheduled";
  const tailParts = [];
  if (lastRunLabel) {
    tailParts.push(`Last run: ${lastRunLabel}${lastStatusLabel ? ` (${lastStatusLabel})` : ""}.`);
  }
  if (lastError) {
    tailParts.push(`Last error: ${lastError}`);
  }

  return {
    main: `${frequencyLabel} at ${timeLabel} (${formatLabel})`,
    sub: `${recipient ? `Recipient: ${recipient}. ` : ""}Next run: ${nextRun}${tailParts.length ? ` ${tailParts.join(" ")}` : ""}`
  };
}

async function scheduleReport() {
  if (state.user?.role !== "admin") {
    toast("Only admin can update report schedule.", "error");
    return;
  }

  const current = await api("report_schedule");
  formDialog(
    "Schedule Reports",
    "Save",
    `
    <div class="field-group">
      <label>Status</label>
      <select name="enabled">
        <option value="1" ${current.enabled ? "selected" : ""}>Enabled</option>
        <option value="0" ${!current.enabled ? "selected" : ""}>Disabled</option>
      </select>
    </div>
    <div class="field-inline three-col">
      <div class="field-group">
        <label>Frequency</label>
        <select name="frequency">
          <option value="daily" ${current.frequency === "daily" ? "selected" : ""}>Daily</option>
          <option value="weekly" ${current.frequency === "weekly" ? "selected" : ""}>Weekly</option>
          <option value="monthly" ${current.frequency === "monthly" ? "selected" : ""}>Monthly</option>
        </select>
      </div>
      <div class="field-group">
        <label>Time</label>
        <input type="time" name="time" value="${esc(current.time || "08:00")}" required />
      </div>
      <div class="field-group">
        <label>Format</label>
        <select name="format">
          <option value="pdf" ${current.format === "pdf" ? "selected" : ""}>PDF</option>
          <option value="excel" ${current.format === "excel" ? "selected" : ""}>Excel</option>
        </select>
      </div>
    </div>
    <div class="field-group">
      <label>Recipient Email (optional)</label>
      <input type="email" name="recipient_email" value="${esc(current.recipient_email || "")}" placeholder="report@example.com" />
      <small class="field-hint">Leave empty to use system default recipient.</small>
    </div>
    `,
    async (values) => {
      const saved = await api("save_report_schedule", {
        method: "POST",
        body: {
          actor_id: state.user.id,
          enabled: values.enabled,
          frequency: values.frequency,
          time: values.time,
          format: values.format,
          recipient_email: values.recipient_email
        }
      });
      await renderReports();
      const nextRunLabel = saved?.next_run ? dt(saved.next_run) : "Not scheduled";
      toast(`Report schedule saved. Next run: ${nextRunLabel}`, "success");
    }
  );
}

async function renderStaff() {
  if (state.user.role !== "admin") {
    el.pageContent.innerHTML = `<div class="empty-state">You do not have access to this module.</div>`;
    return;
  }
  const rowsAll = await collection("staff");
  const f = state.filters.staff;
  const q = f.search.toLowerCase();
  const rows = rowsAll.filter((s) => {
    const hit = `${s.staff_id} ${s.name} ${s.role} ${s.email}`.toLowerCase().includes(q);
    const statusOk = !f.status || s.status === f.status;
    return hit && statusOk;
  });
  const page = slicePage(rows, f.page);

  el.pageContent.innerHTML = `
    <article class="card">
      <div class="card-header"><h3>Staff Directory</h3><div class="quick-actions"><button class="btn btn-primary" data-action="add-staff" data-shortcut="new">Add New Staff</button></div></div>
      <div class="card-content">
        <div class="table-toolbar"><div class="toolbar-group"><input data-role="page-search" data-filter-group="staff" data-filter-key="search" value="${esc(f.search)}" placeholder="Search staff..." /><select data-filter-group="staff" data-filter-key="status"><option value="">All Status</option><option value="active" ${f.status === "active" ? "selected" : ""}>Active</option><option value="inactive" ${f.status === "inactive" ? "selected" : ""}>Inactive</option></select></div></div>
        <div class="table-wrap">
          <table><thead><tr><th>Staff ID</th><th>Name</th><th>Role</th><th>Contact</th><th>Email</th><th>Schedule</th><th>Status</th><th>Actions</th></tr></thead><tbody>
            ${page.items.length
              ? page.items
                  .map(
                    (s) => {
                      const isSelf = Number(s.id) === Number(state.user?.id || 0);
                      return `<tr>
                        <td>${esc(s.staff_id)}</td>
                        <td>${esc(s.name)}</td>
                        <td>${badge(s.role)}</td>
                        <td>${esc(s.contact_no)}</td>
                        <td>${esc(s.email)}</td>
                        <td>${esc(s.schedule)}</td>
                        <td>${badge(s.status)}</td>
                        <td>
                          <div class="quick-actions">
                            <button class="btn btn-outline" data-action="edit-staff" data-id="${s.id}">Edit</button>
                            <button class="btn ${s.status === "active" ? "btn-danger" : "btn-success"}" data-action="toggle-staff" data-id="${s.id}">${s.status === "active" ? "Deactivate" : "Activate"}</button>
                            <button class="btn btn-danger" data-action="delete-staff" data-id="${s.id}" ${isSelf ? "disabled" : ""}>Delete</button>
                          </div>
                        </td>
                      </tr>`;
                    }
                  )
                  .join("")
              : `<tr><td colspan="8"><div class="empty-state">No staff records found.</div></td></tr>`}
          </tbody></table>
        </div>
        ${pager("staff", rows.length, f.page)}
      </div>
    </article>`;
}

async function renderSettings() {
  const s = await api("settings");
  const isPassVerified = hasValidPasswordVerification();
  const systemCard =
    state.user.role === "admin"
      ? `<article class="card settings-card">
          <div class="card-header"><h3>System Settings</h3></div>
          <div class="card-content settings-scroll-panel">
            <div class="field-group">
              <label>Clinic Operating Hours</label>
              <input id="setHours" value="${esc(s.clinic_hours || "08:00 AM - 05:00 PM")}" />
            </div>
            <div class="field-group">
              <label>Bed Capacity</label>
              <input id="setBeds" type="number" min="1" value="${esc(s.bed_capacity || 5)}" />
            </div>
            <div class="field-group">
              <label>Notifications</label>
              <select id="setNotif">
                <option value="enabled" ${s.notifications === "enabled" ? "selected" : ""}>Enabled</option>
                <option value="disabled" ${s.notifications === "disabled" ? "selected" : ""}>Disabled</option>
              </select>
            </div>
            <div class="field-group">
              <label>Password Code Recipient Gmail</label>
              <input id="setPassCodeEmail" type="email" value="${esc(s.password_code_email_to || s.password_code_default_email || "")}" placeholder="yourgmail@gmail.com" />
              <small class="field-hint">All password verification codes will be sent to this Gmail.</small>
            </div>
            <section class="admin-auth-section">
              <div class="admin-auth-section-head">
                <h4>Admin Login Authentication Code</h4>
                <small>Change the 6-digit admin sign-in code.</small>
              </div>
              <div class="field-group admin-auth-code-group">
                <div class="settings-stack">
                  <input id="adminAuthCurrent" type="password" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" placeholder="Current 6-digit code" />
                  <input id="adminAuthNew" type="password" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" placeholder="New 6-digit code" />
                  <input id="adminAuthConfirm" type="password" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" placeholder="Confirm new 6-digit code" />
                </div>
                <div class="quick-actions">
                  <button class="btn btn-outline" data-action="change-admin-auth-code">Change Admin Code</button>
                </div>
              </div>
            </section>
            <div class="quick-actions settings-actions">
              <button class="btn btn-primary" data-action="save-system">Save</button>
              <button class="btn btn-secondary" data-action="backup">Backup</button>
              <button class="btn btn-outline" data-action="restore">Restore</button>
            </div>
          </div>
        </article>`
      : "";

  el.pageContent.innerHTML = `
    <div class="panel-row">
      ${systemCard}
      <article class="card settings-card">
        <div class="card-header"><h3>Personal Settings</h3></div>
        <div class="card-content settings-scroll-panel">
          <div class="field-group">
            <label>Name</label>
            <input id="profileName" value="${esc(state.user.name)}" />
          </div>
          <div class="field-group">
            <label>Email</label>
            <input id="profileEmail" value="${esc(state.user.email)}" />
          </div>
          <div class="field-group">
            <label>Change Password</label>
            <input id="profilePass" type="password" placeholder="New password" />
          </div>
          <div class="field-group">
            <label>Password Verification Code</label>
            <div class="settings-inline-row">
              <input id="profilePassCode" type="text" inputmode="numeric" maxlength="6" placeholder="Enter 6-digit code" />
              <button class="btn btn-outline" data-action="send-password-code">Send Code</button>
              <button class="btn btn-outline" data-action="verify-password-code">Verify Code</button>
            </div>
            <small id="passCodeStatus" class="field-hint ${isPassVerified ? "is-verified" : ""}">
              ${isPassVerified
                ? "Code verified successfully. You can change your password now."
                : "Send code to Gmail, enter code, then click Verify Code."}
            </small>
            <small class="field-hint">${
              state.user.role === "admin"
                ? `The code is sent to: ${esc(s.password_code_email_to || s.password_code_default_email || "No Gmail set")}`
                : "The code is sent to your admin Gmail."
            }</small>
            <small class="field-hint">${
              state.user.role === "admin"
                ? "When you change Password Code Recipient Gmail, the email shown here updates after Save."
                : "Ask admin to update recipient Gmail in System Settings."
            }</small>
          </div>
          <div class="field-group">
            <label>Display</label>
            <select id="profileDisplay"><option>Comfortable</option><option>Compact</option></select>
          </div>
          <div class="quick-actions settings-actions">
            <button class="btn btn-primary" data-action="save-profile">Save Profile</button>
          </div>
        </div>
      </article>
    </div>`;
  updatePasswordCodeCooldownButton();
}

function restoreSearchInputFocus(group, cursorStart, cursorEnd) {
  const input = document.querySelector(`[data-filter-group="${group}"][data-filter-key="search"]`);
  if (!(input instanceof HTMLInputElement)) return;
  input.focus({ preventScroll: true });

  if (cursorStart === null || cursorEnd === null) return;
  const max = input.value.length;
  input.setSelectionRange(Math.min(cursorStart, max), Math.min(cursorEnd, max));
}

function queueSearchFilterRender(group, target, renderFn) {
  const cursorStart = typeof target.selectionStart === "number" ? target.selectionStart : null;
  const cursorEnd = typeof target.selectionEnd === "number" ? target.selectionEnd : null;
  const seq = ++filterSearchRenderSeq;

  if (filterSearchRenderTimer) clearTimeout(filterSearchRenderTimer);
  filterSearchRenderTimer = window.setTimeout(async () => {
    filterSearchRenderTimer = null;
    try {
      await renderFn();
      if (seq !== filterSearchRenderSeq) return;
      restoreSearchInputFocus(group, cursorStart, cursorEnd);
    } catch (err) {
      toast(err.message || "Failed to refresh list.", "error");
    }
  }, 120);
}

function onFilterInput(e) {
  const target = e.target;
  if (!(target instanceof HTMLElement)) return;

  const g = target.dataset.filterGroup;
  const k = target.dataset.filterKey;
  if (!g || !k || !state.filters[g]) return;

  // If user picks an "All" select option, clear the search box for that module
  // so the list immediately returns to full results.
  if (
    target.tagName === "SELECT" &&
    target.value === "" &&
    typeof state.filters[g].search === "string"
  ) {
    state.filters[g].search = "";
    const searchEl = document.querySelector(`[data-filter-group="${g}"][data-filter-key="search"]`);
    if (searchEl) searchEl.value = "";
  }

  state.filters[g][k] = target.value;
  if (k !== "page") state.filters[g].page = 1;
  if (g === "notifications") {
    refreshNotifications(false);
    return;
  }

  const isSearchInput =
    k === "search" && target instanceof HTMLInputElement && target.dataset.role === "page-search";

  if (isSearchInput) {
    if (g === "observationHistory") {
      queueSearchFilterRender(g, target, () => renderObservationHistory());
    } else {
      queueSearchFilterRender(g, target, () => renderPage({ showLoader: false }));
    }
    return;
  }

  if (g === "observationHistory") {
    renderObservationHistory();
    return;
  }
  renderPage({ showLoader: false });
}

async function onActionClick(e) {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const action = btn.dataset.action;
  const id = btn.dataset.id;

  try {
    if (el.profileMenu && !el.profileMenu.classList.contains("hidden")) {
      closeProfileMenu();
    }
    if (action === "add-photo") {
      if (el.profilePhotoInput) {
        el.profilePhotoInput.click();
      } else {
        toast("Photo picker unavailable.", "warning");
      }
      return;
    }
    if (action === "clear-signature") {
      clearSignaturePad();
      return;
    }
    if (action === "open-notifications") {
      openNotificationsPanel();
      return;
    }
    if (action === "open-activity") {
      toast("Activity log will be available soon.", "info");
      return;
    }
    if (action === "open-privacy") {
      toast("Privacy settings will be available soon.", "info");
      return;
    }
    if (action === "open-security") {
      toast("Security settings will be available soon.", "info");
      return;
    }
    if (action === "open-help") {
      toast("Help center will be available soon.", "info");
      return;
    }
    if (action === "open-about") {
      openAboutSection();
      return;
    }
    if (action === "close-about") {
      closeAboutSection();
      return;
    }
    if (action === "open-skills-modal") {
      openSkillsModal();
      return;
    }
    if (action === "close-skills-modal") {
      closeSkillsModal();
      return;
    }
    if (action === "view-projects") {
      return toast("Projects section can be linked here.", "info");
    }
    if (action === "open-login") {
      showLoginScreenWithSlide();
      return;
    }
    if (action === "open-landing") {
      showLandingScreen();
      requestAnimationFrame(() => playLandingWakeEffect());
      return;
    }
    if (action === "goto") {
      const targetPage = String(btn.dataset.page || "");
      toggleSidebar(false);
      const nextHash = `#/${targetPage}`;
      if (location.hash === nextHash) {
        routeFromHash();
      } else {
        location.hash = nextHash;
      }
      return;
    }
    if (action === "logout") {
      onLogout();
      return;
    }
    if (action === "open-escalated-history") {
      state.filters.observationHistory.search = "";
      state.filters.observationHistory.date = "";
      state.filters.observationHistory.date_from = "";
      state.filters.observationHistory.date_to = "";
      state.filters.observationHistory.status = "escalated";
      state.filters.observationHistory.page = 1;
      location.hash = "#/observation-history";
      return;
    }
    if (action === "paginate") {
      const g = btn.dataset.group;
      const p = Number(btn.dataset.page);
      if (state.filters[g] && p > 0) {
        state.filters[g].page = p;
        renderPage();
      }
      return;
    }
    if (action === "view-student") return viewStudent(id);
    if (action === "history-student") return studentHistory(id);
    if (action === "edit-student") return editStudent(id);
    if (action === "add-student") return addStudent();
    if (action === "delete-student") return deletePatient(id);
    if (action === "quick-admit") return quickAdmit();
    if (action === "discharge") return dischargePatient(id);
    if (action === "update-vitals") return updateVitals(id);
    if (action === "obs-start") return startObservationPrompt(btn.dataset.admissionId, btn.dataset.minutes || 30);
    if (action === "obs-pause") return observationControl("pause", btn.dataset.admissionId);
    if (action === "obs-resume") return observationControl("resume", btn.dataset.admissionId);
    if (action === "obs-note") return addObservationNotePrompt(btn.dataset.admissionId);
    if (action === "obs-discharge") return observationDischargePrompt(btn.dataset.admissionId);
    if (action === "view-observation")
      return viewObservationTimeline(btn.dataset.sessionId || id, {
        elapsedSeconds: btn.dataset.elapsedSeconds,
        status: btn.dataset.status
      });
    if (action === "delete-all-observation-history") return deleteAllObservationHistory();
    if (action === "delete-observation-history-item") return deleteObservationHistoryItem(btn.dataset.sessionId || id);
    if (action === "add-treatment") return addTreatment(id);
    if (action === "print-treatment") return toast("Treatment record prepared for printing (simulated).", "info");
    if (action === "delete-treatment") return deleteTreatmentLog(id);
    if (action === "delete-vital-sign") return deleteVitalSign(id);
    if (action === "add-medicine") return addMedicine();
    if (action === "add-stock") return addStock(id);
    if (action === "edit-medicine") return editMedicine(id);
    if (action === "remove-medicine") return removeMedicine(id);
    if (action === "preview-cert") return previewCertificate();
    if (action === "generate-cert") return generateCertificate();
    if (action === "download-cert") return downloadCertificatePreview();
    if (action === "print-cert") return printCertificatePreview();
    if (action === "export") return exportData(btn.dataset.source, btn.dataset.type);
    if (action === "schedule-report") return scheduleReport();
    if (action === "add-staff") return addStaff();
    if (action === "edit-staff") return editStaff(id);
    if (action === "toggle-staff") return toggleStaff(id);
    if (action === "delete-staff") return deleteStaffAccount(id);
    if (action === "change-admin-auth-code") return changeAdminAuthCode();
    if (action === "save-system") return saveSystem();
    if (action === "send-password-code") return requestPasswordCode();
    if (action === "verify-password-code") return verifyPasswordCode();
    if (action === "save-profile") return saveProfile();
    if (action === "approve-cert") return approveCertificateNotification(btn);
    if (action === "mark-notif-read") return markNotificationRead(id);
    if (action === "mark-all-notif-read") return markAllNotificationsRead();
    if (action === "trash-all-notif") return deleteAllNotifications();
    if (action === "open-notif") return openNotificationRecord(btn);
    if (action === "backup") return runSystemBackup();
    if (action === "restore") return openSystemRestorePicker();
  } catch (err) {
    toast(err.message || "Action failed.", "error");
  }
}

async function viewStudent(id) {
  const data = await api("patient_profile", { query: { student_id: id } });
  const p = data.patient;
  const visits = data.visits || [];
  const logs = data.treatmentLogs || [];
  const slips = data.slips || [];

  infoDialog(
    "Patient Profile",
    `
    <div class="patient-profile-scroll">
    <p><strong>Patient ID:</strong> ${esc(p.student_id)}</p>
    <p><strong>Role:</strong> ${esc(p.patient_category || "Role")}</p>
    <p><strong>Name:</strong> ${esc(p.full_name)}</p>
    <p><strong>Grade:</strong> ${esc(p.grade_level)}</p>
    <p><strong>Section:</strong> ${esc(p.section)}</p>
    <p><strong>Age:</strong> ${esc(p.age)}</p>
    <p><strong>Gender:</strong> ${esc(p.gender || "N/A")}</p>
    <p><strong>Contact:</strong> ${esc(p.contact_no)}</p>
    <p><strong>Medical History:</strong> ${esc(p.medical_history || "-")}</p>
    <hr />
    <h4>Visit History</h4>
    <div class="table-wrap"><table><thead><tr><th>Date</th><th>Complaint</th><th>Status</th><th>Bed</th><th>Total</th></tr></thead><tbody>
      ${
        visits.length
          ? visits
              .map((v) => `<tr><td>${dt(v.admission_time)}</td><td>${esc(v.chief_complaint)}</td><td>${badge(v.status)}</td><td>${esc(v.bed_number || "-")}</td><td>${formatRemainingSeconds(Number(v.total_seconds || 0), false)}</td></tr>`)
              .join("")
          : `<tr><td colspan="5"><div class="empty-state">No visit history.</div></td></tr>`
      }
    </tbody></table></div>
    <h4>Treatment Logs</h4>
    <div class="table-wrap"><table><thead><tr><th>Date</th><th>Type</th><th>Treatment</th><th>Medicine</th><th>Nurse</th></tr></thead><tbody>
      ${
        logs.length
          ? logs
              .map((t) => `<tr><td>${dt(t.created_at)}</td><td>${esc(t.treatment_type)}</td><td>${esc(t.treatment_given)}</td><td>${esc(t.medicine_administered)}</td><td>${esc(t.nurse_name)}</td></tr>`)
              .join("")
          : `<tr><td colspan="5"><div class="empty-state">No treatment logs.</div></td></tr>`
      }
    </tbody></table></div>
    <h4>Generated Medical Slips</h4>
    <div class="table-wrap"><table><thead><tr><th>Date</th><th>Type</th><th>Generated By</th><th>Notes</th></tr></thead><tbody>
      ${
        slips.length
          ? slips
              .map((c) => `<tr><td>${dt(c.generated_at)}</td><td>${esc(c.certificate_type)}</td><td>${esc(c.generated_by_name)}</td><td>${esc(c.notes || "-")}</td></tr>`)
              .join("")
          : `<tr><td colspan="4"><div class="empty-state">No medical slips generated.</div></td></tr>`
      }
    </tbody></table></div>
    </div>
    `
  );
}

async function studentHistory(id) {
  const rows = await api("student_history", { query: { student_id: id } });
  infoDialog(
    "Medical History",
    `<div class="table-wrap"><table><thead><tr><th>Date</th><th>Complaint</th><th>Treatment</th><th>Nurse</th></tr></thead><tbody>${
      rows.length
        ? rows
            .map(
              (r) => `<tr><td>${dt(r.created_at)}</td><td>${esc(r.chief_complaint || "-")}</td><td>${esc(r.treatment_given || "-")}</td><td>${esc(r.nurse_name || "-")}</td></tr>`
            )
            .join("")
        : `<tr><td colspan="4"><div class="empty-state">No records found.</div></td></tr>`
    }</tbody></table></div>`
  );
}

function editStudent(id) {
  const s = find("students", id);
  if (!s) return;
  formDialog("Edit Patient", "Save", `
    <div class="field-inline two-col">
      <div class="field-group"><label>Patient ID</label><input name="student_id" value="${esc(s.student_id)}" required /></div>
      <div class="field-group"><label>Role</label><select name="patient_category"><option value="Student" ${s.patient_category === "Student" ? "selected" : ""}>Student</option><option value="Instructor" ${s.patient_category === "Instructor" ? "selected" : ""}>Instructor</option><option value="Admin Staff" ${s.patient_category === "Admin Staff" ? "selected" : ""}>Admin Staff</option><option value="School Staff" ${s.patient_category === "School Staff" ? "selected" : ""}>School Staff</option></select></div>
    </div>
    <div class="field-inline two-col">
      <div class="field-group"><label>Full Name</label><input name="full_name" value="${esc(s.full_name)}" required /></div>
      <div class="field-group"><label>Contact</label><input name="contact_no" value="${esc(s.contact_no)}" required /></div>
    </div>
    <div class="field-inline two-col"><div class="field-group"><label>Grade</label><input name="grade_level" value="${esc(s.grade_level)}" required /></div><div class="field-group"><label>Section</label><input name="section" value="${esc(s.section)}" required /></div></div>
    <div class="field-group"><label>Age</label><input type="number" min="1" name="age" value="${esc(s.age)}" required /></div>
    <div class="field-group"><label>Gender</label><select name="gender" required><option value="">Select gender</option><option value="Male" ${s.gender === "Male" ? "selected" : ""}>Male</option><option value="Female" ${s.gender === "Female" ? "selected" : ""}>Female</option><option value="Other" ${s.gender === "Other" ? "selected" : ""}>Other</option></select></div>
    <div class="field-group"><label>Medical History</label><textarea name="medical_history" required>${esc(s.medical_history)}</textarea></div>
  `, async (v) => {
    await api("save_student", { method: "POST", body: { id, ...v } });
    drop("students");
    await renderPage();
    toast("Patient record updated.", "success");
  });
}

function renderAddPatientRoleFields(role) {
  if (role === "Instructor") {
    return `
      <div class="field-inline two-col">
        <div class="field-group"><label>Instructor ID</label><input name="instructor_id" required /></div>
        <div class="field-group"><label>Full Name</label><input name="full_name" required /></div>
      </div>
      <div class="field-inline two-col">
        <div class="field-group"><label>Department</label><input name="department" required /></div>
        <div class="field-group"><label>Position</label><input name="position" required /></div>
      </div>
      <div class="field-inline two-col">
        <div class="field-group"><label>Age</label><input type="number" min="0" name="age" required /></div>
        <div class="field-group"><label>Contact Number</label><input name="contact_no" required /></div>
      </div>
      <div class="field-group"><label>Gender</label><select name="gender" required><option value="">Select gender</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></div>
      <div class="field-group"><label>Medical History</label><textarea name="medical_history" required></textarea></div>
    `;
  }
  if (role === "Admin Staff" || role === "School Staff") {
    return `
      <div class="field-inline two-col">
        <div class="field-group"><label>Staff ID</label><input name="staff_id" required /></div>
        <div class="field-group"><label>Full Name</label><input name="full_name" required /></div>
      </div>
      <div class="field-inline two-col">
        <div class="field-group"><label>Position</label><input name="position" required /></div>
        <div class="field-group"><label>Contact Number</label><input name="contact_no" required /></div>
      </div>
      <div class="field-group"><label>Gender</label><select name="gender" required><option value="">Select gender</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></div>
      <div class="field-group"><label>Medical History</label><textarea name="medical_history" required></textarea></div>
    `;
  }
  return `
    <div class="field-inline two-col">
      <div class="field-group"><label>Student ID</label><input name="student_id" required /></div>
      <div class="field-group"><label>Full Name</label><input name="full_name" required /></div>
    </div>
    <div class="field-inline two-col">
      <div class="field-group"><label>Grade/Section</label><input name="grade_section" required /></div>
      <div class="field-group"><label>Gender</label><select name="gender" required><option value="">Select gender</option><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></div>
    </div>
    <div class="field-inline two-col">
      <div class="field-group"><label>Age</label><input type="number" min="0" name="age" required /></div>
      <div class="field-group"><label>Contact Number</label><input name="contact_no" required /></div>
    </div>
    <div class="field-group"><label>Medical History</label><textarea name="medical_history" required></textarea></div>
  `;
}

function addStudent() {
  formDialog("Add Patient", "Create", `
    <div class="field-group">
      <label>Role</label>
      <select name="patient_category" id="addPatientRoleSelect">
        <option value="Student">Student</option>
        <option value="Instructor">Instructor</option>
        <option value="Admin Staff">Admin Staff</option>
        <option value="School Staff">School Staff</option>
      </select>
    </div>
    <div id="addPatientRoleFields">${renderAddPatientRoleFields("Student")}</div>
  `, async (v) => {
    const role = String(v.patient_category || "Student");
    const gender = String(v.gender || "").trim();
    const medicalHistory = String(v.medical_history || "").trim();
    const payload = {
      patient_category: role,
      full_name: String(v.full_name || "").trim(),
      contact_no: String(v.contact_no || "").trim(),
      gender: gender || "N/A",
      medical_history: medicalHistory || "N/A"
    };

    if (role === "Instructor") {
      payload.student_id = String(v.instructor_id || "").trim();
      payload.grade_level = String(v.position || "").trim() || "N/A";
      payload.section = String(v.department || "").trim() || "N/A";
      payload.age = Number(v.age || 0);
    } else if (role === "Admin Staff" || role === "School Staff") {
      payload.student_id = String(v.staff_id || "").trim();
      payload.grade_level = String(v.position || "").trim() || "N/A";
      payload.section = "N/A";
      payload.age = 0;
    } else {
      const gradeSection = String(v.grade_section || "").trim();
      payload.student_id = String(v.student_id || "").trim();
      payload.grade_level = gradeSection || "N/A";
      payload.section = gradeSection || "N/A";
      payload.age = Number(v.age || 0);
    }

    await api("save_student", { method: "POST", body: payload });
    drop("students");
    await renderPage();
    toast("Patient added.", "success");
  });

  const roleSelect = document.getElementById("addPatientRoleSelect");
  const roleFields = document.getElementById("addPatientRoleFields");
  if (roleSelect && roleFields) {
    roleSelect.addEventListener("change", () => {
      roleFields.innerHTML = renderAddPatientRoleFields(roleSelect.value);
    });
  }
}

function deletePatient(id) {
  confirmDialog("Delete Patient", "Archive this patient record? Existing historical logs will be kept.", "Delete", "btn-danger", async () => {
    await api("delete_patient", { method: "POST", body: { id } });
    drop("students");
    await renderPage();
    toast("Patient record deleted.", "success");
  });
}

async function observationControl(controlAction, admissionId, extra = {}) {
  await api("observation_control", {
    method: "POST",
    body: {
      control_action: controlAction,
      admission_id: admissionId,
      user_id: state.user?.id || 0,
      ...extra
    }
  });
  drop("admissions", "under_observation", "observation_history", "vital_signs");
  await refreshNotifications(true);
  await renderPage();
}

function startObservationPrompt(admissionId, defaultMinutes = 30) {
  const startMinutes = Math.max(1, Number(defaultMinutes) || 30);
  formDialog(
    "Start Observation Timer",
    "Start Timer",
    `<div class="field-group"><label>Duration (minutes)</label><input type="number" min="1" max="480" name="duration_minutes" value="${startMinutes}" required /></div>`,
    async (v) => {
      await observationControl("start", admissionId, { duration_minutes: v.duration_minutes });
      toast("Observation timer started.", "success");
    }
  );
}

function addObservationNotePrompt(admissionId) {
  formDialog(
    "Add Observation Note",
    "Save Note",
    `<div class="field-group"><label>Note</label><textarea name="note" required placeholder="Enter observation notes..."></textarea></div>`,
    async (v) => {
      await observationControl("add_note", admissionId, { note: v.note });
      toast("Observation note saved.", "success");
    }
  );
}

function observationDischargePrompt(admissionId) {
  formDialog(
    "Discharge / Final Status",
    "Submit",
    `<div class="field-group"><label>Final Status</label><select name="final_status"><option value="discharged">Discharged</option><option value="referred">Referred</option><option value="follow_up">Follow-up</option></select></div>`,
    async (v) => {
      await observationControl("discharge", admissionId, { final_status: v.final_status });
      toast("Patient disposition updated.", "success");
    }
  );
}

function deleteAllObservationHistory() {
  const f = state.filters.observationHistory || {};
  const selectedDate = f.date || f.date_from || f.date_to || "";
  const hasFilter = Boolean((f.search || "").trim() || selectedDate || f.status);
  const msg = hasFilter
    ? "Delete all observation history records that match the current filters?"
    : "Delete all observation history records?";

  confirmDialog("Delete Observation History", msg, "Delete All", "btn-danger", async () => {
    const result = await api("delete_observation_history", {
      method: "POST",
      body: {
        search: (f.search || "").trim(),
        date_from: selectedDate,
        date_to: selectedDate,
        status: f.status || ""
      }
    });

    drop("observation_history", "under_observation", "admissions", "dashboard");
    await renderObservationHistory();

    const removed = Number(result.deleted || 0);
    if (removed > 0) toast(`${removed} observation history record(s) deleted.`, "success");
    else toast("No observation history records matched.", "warning");
  });
}

function deleteObservationHistoryItem(sessionId) {
  if (!sessionId) return;
  confirmDialog(
    "Delete History Record",
    "Delete this observation history record?",
    "Delete",
    "btn-danger",
    async () => {
      await api("delete_observation_history_item", {
        method: "POST",
        body: { session_id: sessionId }
      });
      drop("observation_history", "under_observation", "admissions", "dashboard");
      await renderObservationHistory();
      toast("Observation history record deleted.", "success");
    }
  );
}

async function viewObservationTimeline(sessionId, options = {}) {
  if (!sessionId) return;
  const data = await api("observation_timeline", { query: { session_id: sessionId } });
  const s = data.session;
  const notes = data.notes || [];
  const seededElapsed = Number(options.elapsedSeconds);
  const totalDurationSeconds = Number.isFinite(seededElapsed)
    ? seededElapsed
    : Number(s.total_duration_seconds || s.duration_seconds || 0);
  const durationStatus = String(options.status || s.status || s.final_status || "").toLowerCase();
  infoDialog(
    "Observation Timeline",
    `<div class="timeline-dialog-body">
      <p><strong>Patient:</strong> ${esc(s.patient_name)} (${esc(s.student_id)})</p>
      <p><strong>Role:</strong> ${esc(s.patient_category)}</p>
      <p><strong>Assigned Staff:</strong> ${esc(s.assigned_staff)}</p>
      <p><strong>Start:</strong> ${dt(s.start_time)}</p>
      <p><strong>End:</strong> ${s.end_time ? dt(s.end_time) : "-"}</p>
      <p><strong>Total Duration:</strong> <span class="timeline-total-duration" data-elapsed-seconds="${esc(totalDurationSeconds)}" data-status="${esc(durationStatus)}">${formatRemainingSeconds(totalDurationSeconds, false)}</span></p>
      <p><strong>Final Status:</strong> ${badge(s.final_status)}</p>
      <div class="table-wrap timeline-table-scroll"><table><thead><tr><th>Time</th><th>By</th><th>Note</th></tr></thead><tbody>${
       notes.length
          ? notes.map((n) => `<tr><td>${dt(n.created_at)}</td><td>${esc(n.created_by_name)}</td><td>${esc(n.note_text)}</td></tr>`).join("")
          : `<tr><td colspan="3"><div class="empty-state">No timeline notes.</div></td></tr>`
      }</tbody></table></div>
    </div>`
  );
}

async function markNotificationRead(id) {
  if (!state.user || !id) return;
  await api("mark_notification_read", {
    method: "POST",
    body: { notification_id: id, user_id: state.user.id }
  });
  await refreshNotifications(false);
}

async function markAllNotificationsRead() {
  if (!state.user) return;
  await api("mark_all_notifications_read", {
    method: "POST",
    body: { user_id: state.user.id, category: state.filters.notifications.category || "" }
  });
  await refreshNotifications(false);
}

function deleteAllNotifications() {
  if (!state.user) return;
  confirmDialog(
    "Trash All Notifications",
    "Delete all notifications in the current filter?",
    "Trash All",
    "btn-danger",
    async () => {
      await api("delete_all_notifications", {
        method: "POST",
        body: {
          user_id: state.user.id,
          category: state.filters.notifications.category || "",
          status: state.filters.notifications.status || "all"
        }
      });
      await refreshNotifications(false);
      toast("Notifications deleted.", "success");
    }
  );
}

async function approveCertificateNotification(btn) {
  if (!state.user) return;
  const notifId = Number(btn.dataset.id || 0);
  const certId = Number(btn.dataset.cert || 0);
  if (!certId) {
    toast("No certificate linked to this notification.", "error");
    return;
  }
  await api("approve_certificate", {
    method: "POST",
    body: { certificate_id: certId, user_id: state.user.id }
  });
  if (notifId) {
    await markNotificationRead(notifId);
  }
  drop("certificates");
  await refreshNotifications(false);
  toast("Certificate approved.", "success");
}

async function openNotificationRecord(btn) {
  const id = Number(btn.dataset.id || 0);
  const module = String(btn.dataset.module || "");
  const refId = Number(btn.dataset.ref || 0);
  if (!id) return;

  try {
    await markNotificationRead(id);
  } catch {
    toast("Marked read sync failed. Opening linked record.", "warning");
  }
  closeModal();

  const opened = await openNotificationDetail(module, refId);
  if (opened) return;

  const page = mapNotificationModuleToPage(module);
  if (page) location.hash = `#/${page}`;
  else toast("Linked record is unavailable.", "warning");
}

async function openNotificationDetail(module, refId) {
  if (!module) return false;

  if (module === "medicine-inventory" && refId > 0) {
    const medicines = await collection("medicines");
    const med = medicines.find((m) => Number(m.id) === refId);
    if (!med) return false;
    infoDialog(
      "Medicine Alert Record",
      `<p><strong>Name:</strong> ${esc(med.name)}</p>
       <p><strong>Role:</strong> ${esc(med.category)}</p>
       <p><strong>Stock:</strong> ${esc(med.stock_quantity)} ${esc(med.unit)}</p>
       <p><strong>Status:</strong> ${badge(med.status)}</p>
       <p><strong>Expiration:</strong> ${esc(med.expiration_date)}</p>
       <p><strong>Supplier:</strong> ${esc(med.supplier)}</p>`
    );
    return true;
  }

  if (module === "certificate-generator" && refId > 0) {
    const certs = await collection("certificates");
    const cert = certs.find((c) => Number(c.id) === refId);
    if (!cert) return false;
    infoDialog(
      "Medical Slip Record",
      `<p><strong>Slip ID:</strong> ${esc(cert.id)}</p>
       <p><strong>Patient:</strong> ${esc(cert.student_name)}</p>
       <p><strong>Type:</strong> ${esc(cert.certificate_type)}</p>
       <p><strong>Status:</strong> ${badge(cert.approval_status || "approved")}</p>
       <p><strong>Generated:</strong> ${dt(cert.generated_at)}</p>
       <p><strong>Generated By:</strong> ${esc(cert.generated_by_name || "System")}</p>
       <p><strong>Notes:</strong> ${esc(cert.notes || "-")}</p>`
    );
    return true;
  }

  if (module === "student-records" && refId > 0) {
    await viewStudent(refId);
    return true;
  }

  if (module === "admitted-monitoring" && refId > 0) {
    const rows = await api("under_observation");
    const rec = rows.find((x) => Number(x.admission_id) === refId || Number(x.id) === refId);
    if (!rec) return false;
    await viewObservationTimeline(rec.id, {
      elapsedSeconds: Number(rec.elapsed_seconds || 0),
      status: rec.status
    });
    return true;
  }

  if (module === "under-observation" && refId > 0) {
    const rows = await api("under_observation");
    const rec = rows.find((x) => Number(x.admission_id) === refId || Number(x.id) === refId);
    if (!rec) return false;
    await viewObservationTimeline(rec.id);
    return true;
  }

  if (module === "observation-history" && refId > 0) {
    const rows = await api("observation_history");
    const rec = rows.find((x) => Number(x.admission_id) === refId || Number(x.id) === refId);
    if (!rec) return false;
    await viewObservationTimeline(rec.id);
    return true;
  }

  return false;
}

function mapNotificationModuleToPage(module) {
  const map = {
    "medicine-inventory": "medicine-inventory",
    "admitted-monitoring": "admitted-monitoring",
    "under-observation": "under-observation",
    "observation-history": "observation-history",
    "certificate-generator": "certificate-generator",
    "student-records": "student-records",
    "treatment-logs": "treatment-logs",
    "vital-signs": "vital-signs",
    "settings": "settings"
  };
  return map[module] || "";
}

function updateObservationCountdowns() {
  document.querySelectorAll(".obs-countdown[data-elapsed-seconds]").forEach((cell) => {
    const status = String(cell.dataset.status || "").toLowerCase();
    let elapsed = Number(cell.dataset.elapsedSeconds || 0);
    if (Number.isNaN(elapsed)) elapsed = 0;
    cell.classList.remove("danger-timer", "done-timer");

    if (status === "paused") {
      cell.textContent = `Paused ${formatRemainingSeconds(elapsed)}`;
      return;
    }

    if (status === "running") {
      elapsed += 1;
      cell.dataset.elapsedSeconds = String(elapsed);
      cell.textContent = formatRemainingSeconds(elapsed);
      return;
    }

    if (status === "overdue") {
      elapsed += 1;
      cell.dataset.elapsedSeconds = String(elapsed);
      cell.classList.add("danger-timer");
      cell.textContent = formatRemainingSeconds(elapsed);
      return;
    }

    if (status === "completed") {
      cell.textContent = formatRemainingSeconds(elapsed);
      cell.classList.add("done-timer");
      return;
    }

    cell.textContent = formatRemainingSeconds(elapsed);
  });

  document.querySelectorAll(".timeline-total-duration[data-elapsed-seconds]").forEach((cell) => {
    const status = String(cell.dataset.status || "").toLowerCase();
    let elapsed = Number(cell.dataset.elapsedSeconds || 0);
    if (Number.isNaN(elapsed)) elapsed = 0;

    if (status === "running" || status === "overdue") {
      elapsed += 1;
      cell.dataset.elapsedSeconds = String(elapsed);
    }

    cell.textContent = formatRemainingSeconds(elapsed, false);
  });
}

function formatRemainingSeconds(totalSeconds, compact = true) {
  const secs = Math.max(0, Number(totalSeconds || 0));
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = Math.floor(secs % 60);
  if (!compact) return `${h}h ${m}m ${s}s`;
  if (h > 0) return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

async function quickAdmit() {
  const [students, beds] = await Promise.all([collection("students"), collection("beds")]);
  if (!students.length) {
    toast("No patient records found.", "warning");
    return;
  }
  const free = beds.filter((b) => b.status === "available");
  if (!free.length) {
    toast("No available beds.", "warning");
    return;
  }
  const patientChoices = students.map((s) => ({
    id: String(s.id),
    label: `${s.full_name} (${s.student_id}) - ${s.patient_category || "Role"}`
  }));

  formDialog("Quick Observation Patient", "Observe", `
    <div class="field-group"><label>Patient</label><select id="quickAdmitPatientSelect" name="student_id" required>${patientChoices
      .map((c) => `<option value="${esc(c.id)}">${esc(c.label)}</option>`)
      .join("")}</select></div>
    <div class="field-inline two-col"><div class="field-group"><label>Bed</label><select name="bed_id">${free
      .map((b) => `<option value="${b.id}">${esc(b.bed_number)}</option>`)
      .join("")}</select></div><div class="field-group"><label>Status</label><input value="Under Observation" disabled /></div></div>
    <div class="field-group"><label>Complaint</label><input name="chief_complaint" required /></div>
    <div class="field-inline two-col"><div class="field-group"><label>Temperature</label><input type="number" step="0.1" name="temperature" required /></div><div class="field-group"><label>Blood Pressure</label><input name="blood_pressure" required /></div></div>
    <div class="field-inline three-col"><div class="field-group"><label>Pulse Rate</label><input type="number" name="heart_rate" required /></div><div class="field-group"><label>Respiratory Rate</label><input type="number" name="respiratory_rate" required /></div><div class="field-group"><label>O2 Saturation</label><input type="number" name="oxygen_saturation" required /></div></div>
  `, async (v) => {
    if (!String(v.student_id || "").trim()) {
      throw new Error("Please select a patient.");
    }
    await api("quick_admit", { method: "POST", body: { ...v, status: "under_observation" } });
    drop("admissions", "beds", "under_observation", "vital_signs");
    await refreshNotifications(true);
    await renderPage();
    toast("Patient is now under observation.", "success");
  });
}

function dischargePatient(id) {
  confirmDialog("Confirm Discharge", "This will discharge patient and free the bed. Continue?", "Discharge", "btn-danger", async () => {
    await api("discharge", { method: "POST", body: { admission_id: id } });
    drop("admissions", "beds", "under_observation", "observation_history", "vital_signs");
    await refreshNotifications(true);
    await renderPage();
    toast("Patient discharged.", "success");
  });
}

function updateVitals(id) {
  const a = find("admissions", id) || find("vital_signs", id);
  if (!a) return;
  formDialog("Update Vital Signs", "Save", `
    <p><strong>${esc(a.student_name)}</strong> (${esc(a.student_id)})</p>
    <div class="field-inline two-col"><div class="field-group"><label>Temperature</label><input type="number" step="0.1" name="temperature" value="${esc(a.temperature)}" required /></div><div class="field-group"><label>Blood Pressure</label><input name="blood_pressure" value="${esc(a.blood_pressure)}" required /></div></div>
    <div class="field-inline three-col"><div class="field-group"><label>Pulse Rate</label><input type="number" name="heart_rate" value="${esc(a.heart_rate)}" required /></div><div class="field-group"><label>Respiratory Rate</label><input type="number" name="respiratory_rate" value="${esc(a.respiratory_rate || 20)}" required /></div><div class="field-group"><label>O2 Saturation</label><input type="number" name="oxygen_saturation" value="${esc(a.oxygen_saturation)}" required /></div></div>
    <div class="field-group"><label>Status</label><input value="Under Observation" disabled /></div>
  `, async (v) => {
    await api("update_vitals", { method: "POST", body: { admission_id: id, ...v, status: "under_observation" } });
    drop("admissions", "beds", "vital_signs");
    await renderPage();
    toast("Vitals updated.", "success");
  });
}

async function addTreatment(admissionId = "") {
  const [admissions, medicines] = await Promise.all([collection("admissions"), collection("medicines")]);
  if (!admissions.length) {
    toast("No observation patients for treatment logging.", "warning");
    return;
  }
  formDialog("Add Treatment Log", "Save", `
    <div class="field-group"><label>Admission</label><select name="admission_id">${admissions
      .map((a) => `<option value="${a.id}" ${String(a.id) === String(admissionId) ? "selected" : ""}>${esc(a.student_name)} - ${esc(a.bed_number)}</option>`)
      .join("")}</select></div>
    <div class="field-group"><label>Treatment Type</label><input name="treatment_type" value="Medication" required /></div>
    <div class="field-group"><label>Treatment Given</label><input name="treatment_given" required /></div>
    <div class="field-group"><label>Medicine Administered</label><select name="medicine_administered">${medicines
      .map((m) => `<option value="${esc(m.name)}">${esc(m.name)}</option>`)
      .join("")}</select></div>
    <div class="field-group"><label>Notes</label><textarea name="notes"></textarea></div>
  `, async (v) => {
    await api("add_treatment", { method: "POST", body: v });
    drop("treatments", "medicines", "admissions", "medicine_history");
    await renderPage();
    toast("Treatment log added.", "success");
  });
}

function deleteTreatmentLog(id) {
  if (!id) return;
  confirmDialog("Delete Treatment Log", "This treatment log will be permanently deleted. Continue?", "Delete", "btn-danger", async () => {
    await api("delete_treatment", { method: "POST", body: { treatment_id: id } });
    drop("treatments", "medicines", "medicine_history");
    await renderPage();
    toast("Treatment log deleted.", "success");
  });
}

function deleteVitalSign(id) {
  if (!id) return;
  confirmDialog(
    "Delete Vital Signs Record",
    "This will permanently delete this vital signs record and linked observation/treatment logs. Continue?",
    "Delete",
    "btn-danger",
    async () => {
      await api("delete_vital_sign", { method: "POST", body: { admission_id: id } });
      drop("vital_signs", "admissions", "beds", "under_observation", "observation_history", "treatments");
      await refreshNotifications(true);
      await renderPage();
      toast("Vital signs record deleted.", "success");
    }
  );
}

function addMedicine() {
  formDialog("Add Medicine", "Save", `
    <div class="field-inline two-col"><div class="field-group"><label>Name</label><input name="name" /></div><div class="field-group"><label>Role</label><input name="category" /></div></div>
    <div class="field-inline three-col"><div class="field-group"><label>Stock Quantity</label><input type="number" min="0" name="stock_quantity" /></div><div class="field-group"><label>Unit</label><input name="unit" /></div><div class="field-group"><label>Reorder Level</label><input type="number" min="0" name="reorder_level" /></div></div>
    <div class="field-inline two-col"><div class="field-group"><label>Expiration Date</label><input type="date" name="expiration_date" /></div><div class="field-group"><label>Supplier</label><input name="supplier" /></div></div>
  `, async (v) => {
    await api("save_medicine", { method: "POST", body: v });
    drop("medicines");
    await renderPage();
    toast("Medicine added.", "success");
  });
}

function addStock(id) {
  const m = find("medicines", id);
  if (!m) return;
  formDialog(`Add Stock - ${m.name}`, "Update", `<div class="field-group"><label>Quantity</label><input type="number" min="1" name="quantity" required /></div>`, async (v) => {
    await api("add_stock", { method: "POST", body: { medicine_id: id, quantity: v.quantity } });
    drop("medicines", "medicine_history");
    await renderPage();
    toast("Stock updated.", "success");
  });
}

function editMedicine(id) {
  const m = find("medicines", id);
  if (!m) return;
  formDialog("Edit Medicine", "Save", `
    <div class="field-group"><label>Name</label><input name="name" value="${esc(m.name)}" /></div>
    <div class="field-inline two-col"><div class="field-group"><label>Role</label><input name="category" value="${esc(m.category)}" /></div><div class="field-group"><label>Stock Quantity</label><input type="number" min="0" name="stock_quantity" value="${esc(m.stock_quantity)}" /></div></div>
    <div class="field-inline two-col"><div class="field-group"><label>Expiration Date</label><input type="date" name="expiration_date" value="${esc(m.expiration_date)}" /></div><div class="field-group"><label>Supplier</label><input name="supplier" value="${esc(m.supplier)}" /></div></div>
  `, async (v) => {
    await api("save_medicine", { method: "POST", body: { id, ...v } });
    drop("medicines");
    await renderPage();
    toast("Medicine updated.", "success");
  });
}

function removeMedicine(id) {
  confirmDialog("Remove Medicine", "This will mark medicine as removed. Continue?", "Remove", "btn-danger", async () => {
    await api("remove_medicine", { method: "POST", body: { medicine_id: id } });
    drop("medicines");
    await renderPage();
    toast("Medicine removed.", "warning");
  });
}

function previewCertificate() {
  const preview = document.getElementById("certPreview");
  if (!preview) return "";

  const templates = state.cache.certificate_templates || [];
  const students = state.cache.students || [];

  const tId = document.getElementById("certTemplate")?.value || "";
  const sId = document.getElementById("certStudent")?.value || "";
  const diagnosis = (document.getElementById("certDiagnosis")?.value || "").trim();
  const treatmentProvided = (document.getElementById("certTreatment")?.value || "").trim();
  const restDays = String(document.getElementById("certRestDays")?.value || "0").trim();
  const consultRaw = String(document.getElementById("certConsultDate")?.value || "").trim();
  const monitoringOthersRaw = (document.getElementById("certMonitoringOthers")?.value || "").trim();
  const monitoringRemarksRaw = (document.getElementById("certMonitoringRemarks")?.value || "").trim();
  const nurseName = (document.getElementById("certNurseName")?.value || "").trim();
  const needApproval = Boolean(document.getElementById("certNeedApproval")?.checked);
  const referralBirthdateRaw = String(document.getElementById("certReferralBirthdate")?.value || "").trim();
  const referralSexRaw = String(document.getElementById("certReferralSex")?.value || "").trim();
  const referralAddressRaw = (document.getElementById("certReferralAddress")?.value || "").trim();
  const referralManagementRaw = (document.getElementById("certReferralManagement")?.value || "").trim();
  const referralReasonRaw = (document.getElementById("certReferralReason")?.value || "").trim();

  const t = templates.find((x) => String(x.id) === String(tId));
  const s = students.find((x) => String(x.id) === String(sId));

  if (!tId) {
    preview.classList.add("is-empty");
    preview.innerHTML = `
      <div class="cert-preview-empty">
        <strong>Certificate Preview</strong>
        <p>Select form type to preview certificate.</p>
      </div>
    `;
    preview.dataset.exportContent = "";
    scheduleCertificatePreviewFit();
    return "";
  }

  preview.classList.remove("is-empty");

  const consultDate = consultRaw ? new Date(`${consultRaw}T00:00:00`) : new Date();
  const formattedDate = consultDate.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const monitoringDateLine = consultDate.toLocaleDateString("en-US", { year: "numeric", month: "2-digit", day: "2-digit" });
  const formattedTime = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  const studentName = s ? s.full_name : "[Patient Name]";
  const studentId = s ? s.student_id : "[Patient ID]";
  const certType = t ? t.template_name : "Medical Slip";
  const templateKey = normalizeFormType(certType);
  const latestAdmission = s ? getLatestAdmissionForStudentPk(s.id) : null;
  const pulseRate = String(latestAdmission?.heart_rate || "").trim() || "____";
  const respiratoryRate = String(latestAdmission?.respiratory_rate || "").trim() || "____";
  const bloodPressure = String(latestAdmission?.blood_pressure || "").trim() || "____";
  const temperatureValue = String(latestAdmission?.temperature || "").trim() || "____";
  const oxygenSaturation = String(latestAdmission?.oxygen_saturation || "").trim() || "____";
  const gradeLevel = s ? String(s.grade_level || "").trim() : "";
  const section = s ? String(s.section || "").trim() : "";
  const normalizeCourseToken = (value) => String(value || "").toLowerCase().replace(/[\s/-]+/g, "");
  const courseParts = [];
  if (gradeLevel) courseParts.push(gradeLevel);
  if (section) {
    const sectionKey = normalizeCourseToken(section);
    const duplicate = courseParts.some((part) => normalizeCourseToken(part) === sectionKey);
    if (!duplicate) courseParts.push(section);
  }
  const courseYearSection = courseParts.length ? courseParts.join(" / ") : "[Course / Year / Section]";
  const patientAge = s && s.age ? String(s.age) : "[Age]";
  const contactNo = s && s.contact_no ? String(s.contact_no) : "[Contact Number]";
  const diagnosisLine = diagnosis || "[Diagnosis]";
  const treatmentLine = treatmentProvided || "";
  const monitoringRemarksLine = monitoringRemarksRaw || "__________________";
  const monitoringOthersLine = monitoringOthersRaw || "__________________";
  const restLine = /^\d+$/.test(restDays) ? restDays : "0";
  const signerLine = nurseName || "[Nurse Name]";
  const drawAllowed = templateKey === "medical_slip" || templateKey === "excuse_slip";
  const signatureMode = drawAllowed ? getSignatureMode() : "typed";
  const drawnSignature = drawAllowed && signatureMode === "draw" ? getSignatureImage() : "";
  const signatureMarkup = drawnSignature
    ? `<img class="cert-signature-image" src="${drawnSignature}" alt="Nurse signature" />`
    : signatureMode === "draw"
      ? `<span class="cert-signature-blank"></span>`
      : `<span class="cert-signature-typed">${esc(signerLine)}</span>`;
  const referralBirthdateLine = referralBirthdateRaw
    ? new Date(`${referralBirthdateRaw}T00:00:00`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
    : "__________________";
  const referralSexLine = referralSexRaw || "______";
  const referralAddressLine = referralAddressRaw || "__________________";
  const referralManagementLine = referralManagementRaw || "__________________";
  const referralReasonLine = referralReasonRaw || "__________________";

  const bodyHtml = buildClinicFormBody(templateKey, {
    certType,
    formattedDate,
    formattedTime,
    studentName,
    studentId,
    courseYearSection,
    patientAge,
    contactNo,
    diagnosisLine,
    treatmentLine,
    restLine,
    signerLine,
    signatureMarkup,
    signatureMode,
    referralBirthdateLine,
    referralSexLine,
    referralAddressLine,
    referralManagementLine,
    referralReasonLine,
    pulseRate,
    respiratoryRate,
    bloodPressure,
    temperatureValue,
    oxygenSaturation,
    monitoringDateLine,
    monitoringRemarksLine,
    monitoringOthersLine
  });

  preview.innerHTML = `
    <div class="cert-form-paper">
      ${buildClinicFormHeader()}
      ${bodyHtml}
      ${needApproval ? `<p class="cert-form-approval-note">Requires admin approval before release.</p>` : ""}
    </div>
  `;
  scheduleCertificatePreviewFit();

  const exportContent = [
    "Colegio de Montalban - Medical Unit",
    certType,
    "",
    `Date: ${formattedDate}`,
    `Time: ${formattedTime}`,
    "",
    `Patient: ${studentName}`,
    `Patient ID: ${studentId}`,
    `Course/Year/Section: ${courseYearSection}`,
    `Age: ${patientAge}`,
    `Complaint/Diagnosis: ${diagnosisLine}`,
    `Treatment Provided: ${treatmentLine}`,
    `Birthdate: ${referralBirthdateLine}`,
    `Sex: ${referralSexLine}`,
    `Address: ${referralAddressLine}`,
    `Management: ${referralManagementLine}`,
    `Reason for Referral: ${referralReasonLine}`,
    `Monitoring Date: ${monitoringDateLine}`,
    `Monitoring Others: ${monitoringOthersLine}`,
    `Monitoring Remarks: ${monitoringRemarksLine}`,
    `Pulse Rate: ${pulseRate} bpm`,
    `Respiratory Rate: ${respiratoryRate} cpm`,
    `Suggested Rest Days: ${restLine}`,
    `Require Admin Approval: ${needApproval ? "Yes" : "No"}`,
    `Signature Mode: ${signatureMode === "draw" ? "Draw" : "Type"}`,
    "",
    `Nurse Name: ${signerLine}`,
    "Nurse on Duty"
  ].join("\n");

  preview.dataset.exportContent = exportContent;
  return exportContent;
}

function normalizeFormType(templateName) {
  const key = String(templateName || "").toLowerCase().trim();
  if (key.includes("excuse")) return "excuse_slip";
  if (key.includes("monitor")) return "monitoring_sheet";
  if (key.includes("referral")) return "referral_form";
  if (key.includes("request")) return "request_form";
  return "medical_slip";
}

function getLatestAdmissionForStudentPk(studentPk) {
  const active = Array.isArray(state.cache.admissions) ? state.cache.admissions : [];
  const history = Array.isArray(state.cache.vital_signs) ? state.cache.vital_signs : [];
  const matches = [...active, ...history].filter((a) => String(a.student_pk) === String(studentPk));
  if (!matches.length) return null;
  matches.sort((a, b) => {
    const ta = parseDate(a.updated_at || a.discharge_time || a.admission_time).getTime() || 0;
    const tb = parseDate(b.updated_at || b.discharge_time || b.admission_time).getTime() || 0;
    return tb - ta;
  });
  return matches[0] || null;
}

function syncCertificateVitalsFromPatient() {
  const studentId = document.getElementById("certStudent")?.value;
  const templateSelect = document.getElementById("certTemplate");
  const selectedOption = templateSelect?.options?.[templateSelect.selectedIndex];
  const type = normalizeFormType(selectedOption ? selectedOption.textContent : "");
  const consultInput = document.getElementById("certConsultDate");

  if (studentId && consultInput && type === "monitoring_sheet") {
    const latest = getLatestAdmissionForStudentPk(studentId);
    const rawDate = String(latest?.updated_at || latest?.admission_time || latest?.created_at || "").trim();
    if (rawDate) {
      const parsed = parseDate(rawDate);
      if (!Number.isNaN(parsed.getTime())) {
        consultInput.value = parsed.toISOString().slice(0, 10);
      }
    }
  }
  previewCertificate();
}

function updateCertificateTypeForm() {
  const templateSelect = document.getElementById("certTemplate");
  if (!templateSelect) return;
  const selectedOption = templateSelect.options?.[templateSelect.selectedIndex];
  const templateText = selectedOption ? selectedOption.textContent : "";
  const type = normalizeFormType(templateText);

  const diagnosisLabel = document.getElementById("certDiagnosisLabel");
  const diagnosisInput = document.getElementById("certDiagnosis");
  const treatmentGroup = document.getElementById("certTreatmentGroup");
  const consultLabel = document.getElementById("certConsultLabel");
  const restGroup = document.getElementById("certRestGroup");
  const restRow = document.getElementById("certRestRow");
  const restInput = document.getElementById("certRestDays");
  const signerGroup = document.getElementById("certSignerGroup");
  const monitoringExtraGroup = document.getElementById("certMonitoringExtraGroup");
  const referralExtraGroup = document.getElementById("certReferralExtraGroup");
  const signatureTypeGroup = document.getElementById("certSignatureTypeGroup");
  const signatureTyped = document.getElementById("certSignatureTyped");

  let labelText = "Diagnosis / Reason / Complaint";
  let placeholderText = "Enter diagnosis, reason, or complaint...";
  let showRestDays = false;
  let showTreatment = true;
  let showMonitoringDetails = false;
  let showReferralDetails = false;
  let showDrawSignature = false;

  if (!type) {
    labelText = "Diagnosis / Reason / Complaint";
    placeholderText = "Enter diagnosis, reason, or complaint...";
    showTreatment = true;
    showDrawSignature = false;
  } else if (type === "excuse_slip") {
    labelText = "Diagnosis / Reason";
    placeholderText = "Enter diagnosis for excuse slip...";
    showRestDays = true;
    showTreatment = true;
    showDrawSignature = true;
  } else if (type === "monitoring_sheet") {
    labelText = "Complaint";
    placeholderText = "Enter complaint for monitoring sheet...";
    showTreatment = false;
    showMonitoringDetails = true;
  } else if (type === "referral_form") {
    labelText = "Working Diagnosis / Complaint";
    placeholderText = "Enter diagnosis or reason for referral...";
    showTreatment = false;
    showReferralDetails = true;
  } else {
    labelText = "Diagnosis";
    placeholderText = "Enter diagnosis details for medical slip...";
    showTreatment = true;
    showDrawSignature = true;
  }

  if (diagnosisLabel) diagnosisLabel.textContent = labelText;
  if (diagnosisInput) diagnosisInput.placeholder = placeholderText;
  if (consultLabel) consultLabel.textContent = type === "monitoring_sheet" ? "Monitoring Date" : "Date of Consultation";
  if (treatmentGroup) treatmentGroup.classList.toggle("hidden", !showTreatment);
  if (restGroup) restGroup.classList.toggle("hidden", !showRestDays);
  if (restRow) restRow.classList.toggle("one-col", !showRestDays);
  if (monitoringExtraGroup) monitoringExtraGroup.classList.toggle("hidden", !showMonitoringDetails);
  if (referralExtraGroup) referralExtraGroup.classList.toggle("hidden", !showReferralDetails);
  if (signerGroup) signerGroup.classList.remove("hidden");
  if (signatureTypeGroup) signatureTypeGroup.classList.toggle("hidden", !showDrawSignature);
  if (!showDrawSignature && signatureTyped instanceof HTMLInputElement) {
    signatureTyped.checked = true;
  }
  updateSignatureMode();
  if (restInput && !showRestDays) restInput.value = "0";
  if (restInput && showRestDays && String(restInput.value || "").trim() === "") restInput.value = "3";
}

function buildClinicFormHeader() {
  return `
    <div class="cert-form-header">
      <img class="cert-form-logo cert-form-logo-left" src="./montalbanlogo.jpg" alt="Montalban Seal" />
      <div class="cert-form-header-center">
        <p>Republic of the Philippines</p>
        <p>Province of Rizal</p>
        <p>Municipality of Montalban</p>
        <p class="cert-form-school">Colegio de Montalban</p>
        <p>Kasiglahan Village, San Jose, Montalban, Rizal</p>
        <p class="cert-form-email">colegiodemontalban.official@gmail.com</p>
        <p>Contact # 8-296-8667</p>
        <p class="cert-form-unit">Medical Unit</p>
      </div>
      <img class="cert-form-logo cert-form-logo-right" src="./cdmlogo.jpg" alt="Colegio de Montalban Logo" />
    </div>
    <div class="cert-form-divider"></div>
  `;
}

function buildClinicFormBody(type, ctx) {
  const {
    certType,
    formattedDate,
    formattedTime,
    studentName,
    studentId,
    courseYearSection,
    patientAge,
    contactNo,
    diagnosisLine,
    treatmentLine,
    restLine,
    signerLine,
    signatureMarkup,
    signatureMode,
    referralBirthdateLine,
    referralSexLine,
    referralAddressLine,
    referralManagementLine,
    referralReasonLine,
    pulseRate,
    respiratoryRate,
    bloodPressure,
    temperatureValue,
    oxygenSaturation,
    monitoringDateLine,
    monitoringRemarksLine,
    monitoringOthersLine
  } = ctx;
  const nurseNameMarkup =
    signatureMode === "draw" ? `<div class="cert-signature-nurse-name">${esc(signerLine)}</div>` : "";

  if (type === "excuse_slip") {
    return `
      <div class="med-slip-top-row">
        <span class="cert-form-code">CDM/MEDICAL/FORM-02</span>
        <h3 class="cert-form-title med-slip-title">EXCUSE SLIP</h3>
        <div class="med-slip-datetime">
          <p>Date: <span class="cert-line-fill cert-line-mid">${esc(formattedDate)}</span></p>
          <p>Time: <span class="cert-line-fill cert-line-mid">${esc(formattedTime)}</span></p>
        </div>
      </div>
      <div class="med-slip-body">
        <p class="cert-form-paragraph">Sir/Ma'am;</p>
        <p class="cert-form-paragraph">We would like to inform you that Mr./Ms. <span class="cert-line-fill">${esc(studentName)}</span> (age) <span class="cert-line-fill cert-line-short">${esc(patientAge)}</span></p>
        <p class="cert-form-paragraph">(SN) <span class="cert-line-fill cert-line-short">${esc(studentId)}</span> (course, year and section) <span class="cert-line-fill">${esc(courseYearSection)}</span> is having <span class="cert-line-fill">${esc(diagnosisLine)}</span></p>
        <div class="med-slip-rule"></div>
        <div class="cert-form-paragraph med-slip-vitals-line">
          <span class="med-slip-vitals-label">Vital Signs:</span>
          <span class="med-slip-vital-inline">BP: <span class="med-slip-blank">${esc(bloodPressure)}</span> mmHg</span>
          <span class="med-slip-vital-inline">RR: <span class="med-slip-blank">${esc(respiratoryRate)}</span> cpm</span>
          <span class="med-slip-vital-inline">PR: <span class="med-slip-blank">${esc(pulseRate)}</span> bpm</span>
          <span class="med-slip-vital-inline">Temp: <span class="med-slip-blank">${esc(temperatureValue)}</span> &deg;C</span>
          <span class="med-slip-vital-inline">SpO2: <span class="med-slip-blank">${esc(oxygenSaturation)}</span> %</span>
        </div>
        <p class="cert-form-paragraph">Treatment Provided: <span class="cert-line-fill">${esc(treatmentLine)}</span></p>
        <div class="med-slip-rule"></div>
        <p class="cert-form-paragraph cert-recommendation">
          <strong>Recommendation:</strong><br/>
          Advised to go home, take a rest and consult a physician for further care.<br/>
          Suggested rest days: ${esc(restLine)} day(s). Thank you for your kind consideration.
        </p>
        <div class="cert-form-signature-wrap med-slip-signature">
          <div class="cert-signature-name-line">${signatureMarkup}</div>
          ${nurseNameMarkup}
          <div class="cert-form-sign-caption">Name and Signature of Nurse on Duty</div>
        </div>
      </div>
    `;
  }

  if (type === "monitoring_sheet") {
    const monitorBp = bloodPressure !== "____" ? bloodPressure : "";
    const monitorTemp = temperatureValue !== "____" ? temperatureValue : "";
    const monitorRr = respiratoryRate !== "____" ? respiratoryRate : "";
    const monitorPr = pulseRate !== "____" ? pulseRate : "";
    const monitorSpo2 = oxygenSaturation !== "____" ? oxygenSaturation : "";
    const firstRow = `<tr>
      <td>${esc(monitoringDateLine)}</td>
      <td>${esc(monitorBp)}</td>
      <td>${esc(monitorTemp)}</td>
      <td>${esc(monitorRr)}</td>
      <td>${esc(monitorPr)}</td>
      <td>${esc(monitorSpo2)}</td>
      <td>${esc(monitoringOthersLine)}</td>
      <td>${esc(monitoringRemarksLine)}</td>
    </tr>`;
    const blankRows = Array.from({ length: 11 })
      .map(() => `<tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>`)
      .join("");
    return `
      <h3 class="cert-form-title">MONITORING SHEET</h3>
      <div class="cert-monitor-head">
        <p><strong>Name:</strong> <span class="cert-line-fill">${esc(studentName)}</span></p>
        <p><strong>SN#:</strong> <span class="cert-line-fill cert-line-mid">${esc(studentId)}</span></p>
        <p><strong>Course/Year/Sec:</strong> <span class="cert-line-fill">${esc(courseYearSection)}</span></p>
        <p><strong>Complaint:</strong> <span class="cert-line-fill">${esc(diagnosisLine)}</span></p>
        <p><strong>Date:</strong> <span class="cert-line-fill cert-line-mid">${esc(monitoringDateLine)}</span></p>
      </div>
      <table class="cert-monitor-table">
        <thead>
          <tr><th>DATE</th><th>BP</th><th>TEMP.</th><th>RR</th><th>PR</th><th>SpO2</th><th>Others</th><th>REMARKS</th></tr>
        </thead>
        <tbody>${firstRow}${blankRows}</tbody>
      </table>
      <div class="cert-form-code-bottom">CDMMEDICAL/MC01</div>
    `;
  }

  if (type === "referral_form") {
    return `
      <div class="med-slip-top-row">
        <span class="cert-form-code">CDM/MEDICAL/FORM-04</span>
        <h3 class="cert-form-title med-slip-title">REFERRAL FORM</h3>
        <span></span>
      </div>
      <div class="med-slip-body">
        <p class="cert-form-paragraph"><strong>DATE/TIME:</strong> <span class="cert-line-fill cert-line-mid">${esc(formattedDate)} ${esc(formattedTime)}</span></p>
        <p class="cert-form-paragraph"><strong>NAME OF PATIENT:</strong> <span class="cert-line-fill cert-line-wide">${esc(studentName)}</span></p>
        <p class="cert-form-paragraph"><strong>AGE:</strong> <span class="cert-line-fill cert-line-short">${esc(patientAge)}</span> <strong>BIRTHDATE:</strong> <span class="cert-line-fill cert-line-mid">${esc(referralBirthdateLine)}</span> <strong>SEX:</strong> <span class="cert-line-fill cert-line-short">${esc(referralSexLine)}</span></p>
        <p class="cert-form-paragraph"><strong>ADDRESS:</strong> <span class="cert-line-fill cert-line-wide">${esc(referralAddressLine)}</span></p>
        <div class="med-slip-rule"></div>
        <p class="cert-form-paragraph"><strong>GUARDIAN:</strong> <span class="cert-line-fill cert-line-wide"></span></p>
        <p class="cert-form-paragraph"><strong>CONTACT NUMBER:</strong> <span class="cert-line-fill cert-line-mid">${esc(contactNo)}</span></p>
        <p class="cert-form-paragraph"><strong>WORKING DIAGNOSIS / COMPLAINT:</strong> <span class="cert-line-fill cert-line-wide">${esc(diagnosisLine)}</span></p>
        <div class="med-slip-rule"></div>
        <p class="cert-form-paragraph"><strong>MANAGEMENT:</strong> <span class="cert-line-fill cert-line-wide">${esc(referralManagementLine)}</span></p>
        <div class="med-slip-rule"></div>
        <p class="cert-form-paragraph"><strong>REASON FOR REFERRAL:</strong> <span class="cert-line-fill cert-line-wide">${esc(referralReasonLine)}</span></p>
        <div class="med-slip-rule"></div>
        <div class="cert-referral-footer">
          <p class="cert-form-paragraph"><strong>NURSE ON DUTY:</strong> <span class="cert-line-fill cert-line-mid">${esc(signerLine)}</span></p>
          <span></span>
        </div>
      </div>
    `;
  }

  if (type === "request_form") {
    return `
      <h3 class="cert-form-title">REQUEST FORM</h3>
      <div class="cert-request-head">
        <p><strong>DATE:</strong> <span class="cert-line-fill cert-line-mid">${esc(formattedDate)}</span></p>
        <p><strong>AGE:</strong> <span class="cert-line-fill cert-line-short">${esc(patientAge)}</span> <strong>SEX:</strong> <span class="cert-line-fill cert-line-short">____</span></p>
      </div>
      <p class="cert-form-paragraph"><strong>NAME:</strong> <span class="cert-line-fill">${esc(studentName)}</span></p>
      <div class="cert-request-space"></div>
      <p class="cert-form-paragraph"><strong>Requested by:</strong> <span class="cert-line-fill cert-line-mid">${esc(ctx.signerLine)}</span></p>
      <p class="cert-form-paragraph"><strong>Lic. #:</strong> <span class="cert-line-fill cert-line-mid">____________________</span></p>
      <div class="cert-form-code-bottom">CDMCLINICR01</div>
    `;
  }

  return `
    <div class="med-slip-top-row">
      <span class="cert-form-code">CDM/MEDICAL/FORM-03</span>
      <h3 class="cert-form-title med-slip-title">MEDICAL SLIP</h3>
      <div class="med-slip-datetime">
        <p>Date: <span class="cert-line-fill cert-line-mid">${esc(formattedDate)}</span></p>
        <p>Time: <span class="cert-line-fill cert-line-mid">${esc(formattedTime)}</span></p>
      </div>
    </div>
    <div class="med-slip-body">
      <p class="cert-form-paragraph">Sir/Ma'am;</p>
      <p class="cert-form-paragraph">We would like to inform you that Mr./Ms. <span class="cert-line-fill">${esc(studentName)}</span></p>
      <p class="cert-form-paragraph">(SN) <span class="cert-line-fill cert-line-short">${esc(studentId)}</span> (course, year and section) <span class="cert-line-fill">${esc(courseYearSection)}</span> is having <span class="cert-line-fill">${esc(diagnosisLine)}</span></p>
      <div class="med-slip-rule"></div>
      <div class="cert-form-paragraph med-slip-vitals-line">
        <span class="med-slip-vitals-label">Vital Signs:</span>
        <span class="med-slip-vital-inline">BP: <span class="med-slip-blank">${esc(bloodPressure)}</span> mmHg</span>
        <span class="med-slip-vital-inline">RR: <span class="med-slip-blank">${esc(respiratoryRate)}</span> cpm</span>
        <span class="med-slip-vital-inline">PR: <span class="med-slip-blank">${esc(pulseRate)}</span> bpm</span>
        <span class="med-slip-vital-inline">Temp: <span class="med-slip-blank">${esc(temperatureValue)}</span> &deg;C</span>
        <span class="med-slip-vital-inline">SpO2: <span class="med-slip-blank">${esc(oxygenSaturation)}</span> %</span>
      </div>
      <p class="cert-form-paragraph">Treatment Provided: <span class="cert-line-fill">${esc(treatmentLine)}</span></p>
      <div class="med-slip-rule"></div>
      <div class="cert-form-signature-wrap med-slip-signature">
        <div class="cert-signature-name-line">${signatureMarkup}</div>
        ${nurseNameMarkup}
        <div class="cert-form-sign-caption">Name and Signature of Nurse on Duty</div>
      </div>
    </div>
  `;
}

async function generateCertificate() {
  const template_id = document.getElementById("certTemplate")?.value;
  const student_id = document.getElementById("certStudent")?.value;
  if (!template_id || !student_id) {
    toast("Select form type and patient first.", "warning");
    return;
  }

  const diagnosis = (document.getElementById("certDiagnosis")?.value || "").trim();
  const restDays = String(document.getElementById("certRestDays")?.value || "0").trim();
  const consultDate = String(document.getElementById("certConsultDate")?.value || "").trim();
  const monitoringOthers = (document.getElementById("certMonitoringOthers")?.value || "").trim();
  const monitoringRemarks = (document.getElementById("certMonitoringRemarks")?.value || "").trim();
  const nurseName = (document.getElementById("certNurseName")?.value || "").trim();
  const referralBirthdate = String(document.getElementById("certReferralBirthdate")?.value || "").trim();
  const referralSex = String(document.getElementById("certReferralSex")?.value || "").trim();
  const referralAddress = (document.getElementById("certReferralAddress")?.value || "").trim();
  const referralManagement = (document.getElementById("certReferralManagement")?.value || "").trim();
  const referralReason = (document.getElementById("certReferralReason")?.value || "").trim();
  const needApproval = Boolean(document.getElementById("certNeedApproval")?.checked);
  const latestAdmission = getLatestAdmissionForStudentPk(student_id);
  const pulseRate = String(latestAdmission?.heart_rate || "").trim();
  const respiratoryRate = String(latestAdmission?.respiratory_rate || "").trim();

  const notes = [
    `Diagnosis: ${diagnosis || "N/A"}`,
    `Pulse Rate: ${pulseRate || "N/A"}`,
    `Respiratory Rate: ${respiratoryRate || "N/A"}`,
    `Recommended Rest Days: ${restDays || "0"}`,
    `Consultation Date: ${consultDate || "N/A"}`,
    `Monitoring Others: ${monitoringOthers || "N/A"}`,
    `Monitoring Remarks: ${monitoringRemarks || "N/A"}`,
    `Nurse Name: ${nurseName || "N/A"}`,
    `Birthdate: ${referralBirthdate || "N/A"}`,
    `Sex: ${referralSex || "N/A"}`,
    `Address: ${referralAddress || "N/A"}`,
    `Management: ${referralManagement || "N/A"}`,
    `Reason for Referral: ${referralReason || "N/A"}`,
    `Require Admin Approval: ${needApproval ? "Yes" : "No"}`
  ].join("\n");

  const content = previewCertificate() || document.getElementById("certPreview")?.dataset.exportContent || "";
  if (!content) {
    toast("Unable to build certificate preview.", "error");
    return;
  }

  await api("generate_certificate", {
    method: "POST",
    body: { template_id, student_id, notes, content, need_approval: needApproval }
  });
  drop("certificates");
  await renderPage();
  toast("Medical form generated.", "success");
}

async function downloadCertificatePreview() {
  const preview = document.getElementById("certPreview");
  if (!preview) {
    toast("No certificate preview to download.", "warning");
    return;
  }
  previewCertificate();
  try {
    const { dataUrl, width, height } = await renderCertificateToImage(preview.innerHTML);
    const pdfBlob = buildPdfFromJpeg(dataUrl, width, height);
    downloadBlob(pdfBlob, `certificate-${Date.now()}.pdf`);
    toast("PDF downloaded.", "success");
  } catch (err) {
    openCertificatePrintWindow(preview.innerHTML, { autoPrint: false });
    toast("PDF export failed. Opened print preview instead.", "warning");
  }
}

function printCertificatePreview() {
  const preview = document.getElementById("certPreview");
  if (!preview) {
    toast("No certificate preview to print.", "warning");
    return;
  }
  previewCertificate();
  openCertificatePrintWindow(preview.innerHTML, { autoPrint: true });
}

function openCertificatePrintWindow(content, opts = {}) {
  const { autoPrint = false } = opts;
  const w = window.open("", "_blank", "width=900,height=700");
  if (!w) {
    toast("Popup blocked. Please allow popups to print.", "warning");
    return;
  }
  w.document.open();
  const sharedCertCss = certificateStyles();
  w.document.write(`<!doctype html>
  <html>
    <head>
      <meta charset="utf-8" />
      <title>Clinic Medical Slip</title>
      <style>
        ${sharedCertCss}
        body {
          margin: 0;
          padding: 24px 14px;
          font-family: "Manrope", Arial, sans-serif;
          background: #ffffff;
          color: #111827;
        }
        .print-sheet-wrap {
          max-width: 860px;
          margin: 0 auto;
          display: flex;
          justify-content: center;
          align-items: flex-start;
        }
        .certificate-preview-sheet {
          transform-origin: top center;
          transition: transform 0.12s ease-out;
        }
        .print-toolbar {
          max-width: 860px;
          margin: 0 auto 16px;
          display: flex;
          justify-content: flex-end;
        }
        .print-btn {
          border: 0;
          border-radius: 999px;
          padding: 8px 16px;
          font-weight: 600;
          cursor: pointer;
          background: linear-gradient(135deg, #38bdf8, #22d3ee);
          color: #04211a;
          box-shadow: 0 10px 18px rgba(2, 20, 14, 0.28);
        }
        @page {
          size: A4 portrait;
          margin: 6mm;
        }
        @media print {
          html, body { width: 210mm; height: 297mm; }
          body { margin: 0 !important; padding: 0 !important; background: #ffffff !important; }
          .print-toolbar { display: none !important; }
          .print-sheet-wrap { margin: 0 !important; max-width: none !important; display: block !important; }
          .certificate-preview-sheet {
            box-shadow: none !important;
            border: 0 !important;
            border-radius: 0 !important;
            margin: 0 auto !important;
            min-height: 0 !important;
            page-break-inside: avoid !important;
            break-inside: avoid-page !important;
          }
          .cert-form-paper {
            page-break-inside: avoid !important;
            break-inside: avoid-page !important;
          }
          * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      </style>
    </head>
    <body>
      <div class="print-toolbar">
        <button class="print-btn" onclick="window.print()">Print</button>
      </div>
      <div class="print-sheet-wrap">
        <div class="certificate-preview-sheet">${content}</div>
      </div>
      <script>
        const mmToPx = 96 / 25.4;
        const printAreaWidthPx = (210 - 12) * mmToPx;
        const printAreaHeightPx = (297 - 12) * mmToPx;

        function fitCertificateToSinglePage() {
          const sheet = document.querySelector(".certificate-preview-sheet");
          const wrap = document.querySelector(".print-sheet-wrap");
          if (!sheet || !wrap) return;

          sheet.style.transform = "none";
          sheet.style.width = "860px";

          const naturalWidth = sheet.scrollWidth || 860;
          const naturalHeight = sheet.scrollHeight || 1180;
          const scale = Math.min(1, printAreaWidthPx / naturalWidth, printAreaHeightPx / naturalHeight);

          sheet.style.transform = "scale(" + scale + ")";
          wrap.style.height = Math.ceil(naturalHeight * scale) + "px";
        }

        window.onload = () => {
          fitCertificateToSinglePage();
          setTimeout(fitCertificateToSinglePage, 80);
          ${autoPrint ? "setTimeout(() => window.print(), 280);" : ""}
        };
        window.addEventListener("resize", fitCertificateToSinglePage);
      </script>
    </body>
  </html>`);
  w.document.close();
  w.focus();
  toast("Print preview opened.", "success");
}

async function renderCertificateToImage(contentHtml) {
  try {
    return await renderCertificateWithHtml2Canvas(contentHtml);
  } catch {
    return await renderCertificateToImageSvg(contentHtml);
  }
}

async function renderCertificateWithHtml2Canvas(contentHtml) {
  await ensureHtml2Canvas();
  if (typeof window.html2canvas !== "function") {
    throw new Error("html2canvas not available");
  }
  const wrapper = document.createElement("div");
  wrapper.style.position = "fixed";
  wrapper.style.left = "-9999px";
  wrapper.style.top = "0";
  wrapper.style.width = "860px";
  wrapper.style.padding = "20px";
  wrapper.style.background = "#ffffff";
  wrapper.innerHTML = `<div class="certificate-preview-sheet">${contentHtml}</div>`;
  document.body.appendChild(wrapper);
  const target = wrapper.querySelector(".certificate-preview-sheet");
  const canvas = await window.html2canvas(target, {
    backgroundColor: "#ffffff",
    scale: 2,
    useCORS: true
  });
  document.body.removeChild(wrapper);
  const dataUrl = canvas.toDataURL("image/jpeg", 0.95);
  return { dataUrl, width: canvas.width, height: canvas.height };
}

async function renderCertificateToImageSvg(contentHtml) {
  const logoUrl = await getLogoDataUrl();
  const logo2Url = await getLogo2DataUrl();
  const width = 860;
  const height = 1216;
  const safeContent = contentHtml
    .replaceAll("./cdmlogo.jpg", logoUrl)
    .replaceAll("./montalbanlogo.jpg", logo2Url);
  const styles = certificateStyles();
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
      <foreignObject width="100%" height="100%">
        <div xmlns="http://www.w3.org/1999/xhtml">
          <style>${styles}</style>
          <div class="certificate-preview-sheet">${safeContent}</div>
        </div>
      </foreignObject>
    </svg>`;
  const svgUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  const img = await loadImage(svgUrl);
  const ratio = window.devicePixelRatio || 1;
  const canvas = document.createElement("canvas");
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  const ctx = canvas.getContext("2d");
  ctx.scale(ratio, ratio);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);
  const dataUrl = canvas.toDataURL("image/jpeg", 0.95);
  return { dataUrl, width, height };
}

function certificateStyles() {
  return `
    * { box-sizing: border-box; }
    body { margin: 0; font-family: "Manrope", Arial, sans-serif; color: #111827; }
    .certificate-preview-sheet {
      width: 860px;
      max-width: 100%;
      min-height: 1180px;
      margin: 24px auto 0;
      border: 1px solid #d1d5db;
      border-radius: 10px;
      background: #ffffff;
      color: #111827;
      padding: 18px 22px 22px;
      line-height: 1.46;
      box-shadow: 0 8px 20px rgba(15, 23, 42, 0.08);
    }
    .cert-form-paper { display: grid; gap: 8px; }
    .cert-form-header {
      display: grid;
      grid-template-columns: 96px 1fr 96px;
      gap: 10px;
      align-items: start;
    }
    .cert-form-logo {
      width: 84px;
      height: 84px;
      object-fit: contain;
      display: block;
      margin: 0 auto;
    }
    .cert-form-logo-left,
    .cert-form-logo-right {
      width: 84px;
      height: 84px;
    }
    .cert-form-logo-left,
    .cert-form-logo-right {
      object-fit: contain;
      object-position: center;
    }
    .cert-form-header-center { text-align: center; font-size: 13px; line-height: 1.25; }
    .cert-form-header-center p { margin: 0; }
    .cert-form-header-center .cert-form-school { font-size: 20px; font-family: "Old English Text MT", "Times New Roman", serif; line-height: 1.05; }
    .cert-form-header-center .cert-form-email { text-decoration: underline; }
    .cert-form-header-center .cert-form-unit { font-size: 22px; font-family: "Old English Text MT", "Times New Roman", serif; margin-top: 2px; }
    .cert-form-divider { border-top: 2px solid #1f2937; margin: 6px 0 4px; }
    .cert-form-top-row { display: flex; justify-content: space-between; gap: 10px; font-weight: 700; font-size: 12px; }
    .cert-form-code { font-size: 12px; letter-spacing: 0.02em; }
    .cert-form-date { text-align: right; font-weight: 600; }
    .cert-form-title { text-align: center; margin: 4px 0 8px; font-size: 20px; font-weight: 800; letter-spacing: 0.03em; }
    .cert-form-paragraph { margin: 8px 0; font-size: 13px; line-height: 1.48; }
    .med-slip-top-row { display: grid; grid-template-columns: 1fr 1fr 1fr; align-items: start; gap: 8px; margin-top: 2px; }
    .med-slip-title { margin: 0; text-align: center; align-self: center; }
    .med-slip-datetime { justify-self: end; text-align: left; display: grid; gap: 4px; }
    .med-slip-datetime p { margin: 0; font-size: 13px; font-weight: 600; }
    .med-slip-datetime .cert-line-fill { min-width: 120px; }
    .med-slip-body { margin-top: 14px; }
    .med-slip-rule { border-bottom: 1px solid #111827; margin: 8px 0; min-height: 14px; }
    .med-slip-vitals-line { display: flex; flex-wrap: nowrap; align-items: flex-end; gap: 6px; margin-top: 2px; }
    .med-slip-vitals-label { font-weight: 700; margin-right: 2px; }
    .med-slip-vital-inline { display: inline-flex; align-items: flex-end; gap: 3px; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .med-slip-blank { display: inline-block; border-bottom: 1px solid #111827; min-width: 56px; height: 14px; vertical-align: baseline; text-align: center; padding: 0 2px 1px; line-height: 1; font-variant-numeric: tabular-nums; }
    .med-slip-blank.short { min-width: 42px; }
    .med-slip-signature { margin-top: 120px; width: min(340px, 56%); margin-left: auto; display: grid; justify-items: stretch; text-align: center; }
    .cert-line-fill {
      display: inline-block;
      border-bottom: 1px solid #111827;
      min-width: 220px;
      padding: 0 3px 2px;
      line-height: 1.2;
      font-weight: 600;
    }
    .cert-line-short { min-width: 60px; }
    .cert-line-mid { min-width: 140px; }
    .cert-line-wide { min-width: 420px; }
    .cert-recommendation { margin-top: 10px; line-height: 1.55; }
    .cert-form-signature-wrap { margin-top: 22px; text-align: right; }
    .cert-form-signature-wrap.med-slip-signature { text-align: center; }
    .cert-signature-image { display: block; max-width: 230px; max-height: 70px; margin-left: auto; margin-bottom: 3px; object-fit: contain; }
    .cert-signature-typed { display: block; font-family: "Segoe Script", "Lucida Handwriting", "Brush Script MT", cursive; font-size: 24px; line-height: 1.2; }
    .cert-signature-blank { display: block; width: 220px; height: 42px; border-bottom: 1px dashed #475569; margin-left: auto; }
    .cert-signature-name { display: block; font-weight: 700; font-size: 13px; margin-top: 2px; }
    .cert-signature-name-line {
      display: flex;
      align-items: flex-end;
      justify-content: center;
      width: 100%;
      min-height: 30px;
      margin: 4px 0 0;
      border-bottom: 1px solid #111827;
      text-align: center;
      line-height: 1.2;
      padding-bottom: 2px;
    }
    .cert-signature-name-line .cert-signature-typed { display: inline-block; margin: 0 auto; font-size: 22px; line-height: 1; }
    .cert-signature-name-line .cert-signature-image { display: block; margin: 0 auto; max-height: 46px; max-width: 86%; }
    .cert-signature-name-line .cert-signature-blank { display: block; width: 86%; height: 24px; margin: 0 auto; border: 0; }
    .cert-signature-nurse-name { margin-top: 6px; font-weight: 700; font-size: 13px; text-align: center; color: #111827; }
    .cert-form-sign-caption { margin-top: 8px; border-top: 1px solid #111827; display: inline-block; min-width: 290px; padding-top: 4px; font-size: 13px; text-align: center; }
    .med-slip-signature .cert-signature-image { margin: 0 auto 4px; max-width: 86%; }
    .med-slip-signature .cert-signature-typed { text-align: center; }
    .med-slip-signature .cert-signature-blank { margin: 0 auto 4px; width: 86%; }
    .med-slip-signature .cert-form-sign-caption { display: block; width: 100%; min-width: 0; margin: 4px 0 0; border-top: 0; }
    .cert-form-approval-note { margin: 8px 0 0; color: #b45309; font-size: 12px; font-weight: 700; }
    .cert-monitor-head { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 16px; margin-bottom: 8px; }
    .cert-monitor-head p { margin: 0; font-size: 13px; }
    .cert-monitor-table { width: 100%; border-collapse: collapse; font-size: 12px; }
    .cert-monitor-table th,
    .cert-monitor-table td { border: 1px solid #374151; padding: 5px; text-align: center; height: 30px; color: #111827; background: #ffffff; }
    .cert-request-head { display: flex; justify-content: flex-end; gap: 12px; flex-wrap: wrap; margin-bottom: 8px; }
    .cert-request-head p { margin: 0; font-size: 13px; font-weight: 700; }
    .cert-request-space { min-height: 250px; border-bottom: 1px solid #111827; margin: 8px 0 18px; }
    .cert-form-code-bottom { text-align: right; margin-top: 10px; font-weight: 700; font-size: 13px; }
    .cert-referral-footer {
      margin-top: 12px;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 12px;
    }
    .cert-referral-footer .cert-form-paragraph { margin: 0; }
  `;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function ensureHtml2Canvas() {
  if (window.html2canvas) return Promise.resolve();
  if (state.html2canvasLoading) return state.html2canvasLoading;
  state.html2canvasLoading = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load html2canvas"));
    document.head.appendChild(script);
  });
  return state.html2canvasLoading;
}

async function getLogoDataUrl() {
  if (state.logoDataUrl) return state.logoDataUrl;
  const resp = await fetch("./cdmlogo.jpg");
  const blob = await resp.blob();
  const dataUrl = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.readAsDataURL(blob);
  });
  state.logoDataUrl = dataUrl;
  return dataUrl;
}

async function getLogo2DataUrl() {
  if (state.logo2DataUrl) return state.logo2DataUrl;
  const resp = await fetch("./montalbanlogo.jpg");
  const blob = await resp.blob();
  const dataUrl = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.readAsDataURL(blob);
  });
  state.logo2DataUrl = dataUrl;
  return dataUrl;
}

function buildPdfFromJpeg(dataUrl, pageWidth, pageHeight) {
  const jpegBytes = dataUrlToUint8(dataUrl);
  const ptsPerPx = 0.75;
  const pageW = Math.round(pageWidth * ptsPerPx);
  const pageH = Math.round(pageHeight * ptsPerPx);
  const imgW = pageWidth;
  const imgH = pageHeight;

  const encoder = new TextEncoder();
  const parts = [];
  const offsets = [];
  let length = 0;

  const pushText = (text) => {
    const bytes = encoder.encode(text);
    parts.push(bytes);
    length += bytes.length;
  };
  const pushBytes = (bytes) => {
    parts.push(bytes);
    length += bytes.length;
  };

  pushText("%PDF-1.4\n");
  offsets[1] = length;
  pushText("1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
  offsets[2] = length;
  pushText("2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");
  offsets[3] = length;
  pushText(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /Resources << /XObject << /Im0 4 0 R >> /ProcSet [/PDF /ImageC] >> /MediaBox [0 0 ${pageW} ${pageH}] /Contents 5 0 R >>\nendobj\n`
  );
  offsets[4] = length;
  pushText(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushText("\nendstream\nendobj\n");
  const contentStream = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
  const contentBytes = encoder.encode(contentStream);
  offsets[5] = length;
  pushText(`5 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`);
  pushBytes(contentBytes);
  pushText("\nendstream\nendobj\n");
  const xrefStart = length;
  pushText("xref\n0 6\n0000000000 65535 f \n");
  for (let i = 1; i <= 5; i += 1) {
    const off = String(offsets[i]).padStart(10, "0");
    pushText(`${off} 00000 n \n`);
  }
  pushText(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`);

  return new Blob(parts, { type: "application/pdf" });
}

function dataUrlToUint8(dataUrl) {
  const base64 = dataUrl.split(",")[1] || "";
  const raw = atob(base64);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) {
    bytes[i] = raw.charCodeAt(i);
  }
  return bytes;
}

function downloadBlob(blob, filename) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  setTimeout(() => {
    URL.revokeObjectURL(link.href);
    link.remove();
  }, 500);
}

function addStaff() {
  formDialog("Add Staff Member", "Create", `
    <div class="field-inline two-col"><div class="field-group"><label>Staff ID</label><input name="staff_id" /></div><div class="field-group"><label>Name</label><input name="name" required /></div></div>
    <div class="field-inline two-col"><div class="field-group"><label>Role</label><select name="role"><option value="staff">Staff</option><option value="admin">Admin</option></select></div><div class="field-group"><label>Contact</label><input name="contact_no" required /></div></div>
    <div class="field-inline two-col"><div class="field-group"><label>Email</label><input type="email" name="email" required /></div><div class="field-group"><label>Schedule</label><input name="schedule" required /></div></div>
    <div class="field-group"><label>Password</label><input type="password" name="password" required /></div>
  `, async (v) => {
    const result = await api("save_staff", { method: "POST", body: v });
    drop("staff");
    await renderPage();
    if (result?.email_sent) {
      toast("Staff member added. Notification email sent.", "success");
    } else if (result?.email_error) {
      toast(`Staff member added. Email not sent: ${result.email_error}`, "warning");
    } else {
      toast("Staff member added.", "success");
    }
  });
}

function editStaff(id) {
  const s = find("staff", id);
  if (!s) return;
  formDialog("Edit Staff", "Save", `
    <div class="field-group"><label>Name</label><input name="name" value="${esc(s.name)}" required /></div>
    <div class="field-inline two-col"><div class="field-group"><label>Contact</label><input name="contact_no" value="${esc(s.contact_no)}" required /></div><div class="field-group"><label>Schedule</label><input name="schedule" value="${esc(s.schedule)}" required /></div></div>
    <div class="field-group"><label>Email</label><input type="email" name="email" value="${esc(s.email)}" required /></div>
  `, async (v) => {
    await api("save_staff", { method: "POST", body: { id, ...v } });
    drop("staff");
    await renderPage();
    toast("Staff updated.", "success");
  });
}

function toggleStaff(id) {
  confirmDialog("Update Staff Status", "Do you want to update this staff account status?", "Confirm", "btn-primary", async () => {
    await api("toggle_staff_status", { method: "POST", body: { id } });
    drop("staff");
    await renderPage();
    toast("Staff status updated.", "success");
  });
}

function deleteStaffAccount(id) {
  confirmDialog("Delete Staff Account", "This staff account will be permanently deleted. Continue?", "Delete", "btn-danger", async () => {
    await api("delete_staff", {
      method: "POST",
      body: { id, actor_id: state.user?.id || 0 }
    });
    drop("staff");
    await renderPage();
    toast("Staff account deleted.", "success");
  });
}

function saveSystem() {
  promptAdminActionAuth("Authenticate to Save Settings", "Save", async (authCode) => {
    await api("save_settings", {
      method: "POST",
      body: {
        actor_id: state.user.id,
        auth_code: authCode,
        clinic_hours: document.getElementById("setHours")?.value || "",
        bed_capacity: document.getElementById("setBeds")?.value || "5",
        notifications: document.getElementById("setNotif")?.value || "enabled",
        password_code_email_to: document.getElementById("setPassCodeEmail")?.value || ""
      }
    });
    drop("settings", "beds");
    await renderSettings();
    toast("System settings saved.", "success");
  });
}

function runSystemBackup() {
  if (state.user?.role !== "admin") {
    toast("Only admin can create a system backup.", "error");
    return;
  }

  api("backup_system", {
    method: "POST",
    body: {
      actor_id: state.user.id
    }
  })
    .then((result) => {
      const snapshot = result?.snapshot || {};
      const filename =
        String(result?.filename || "").trim() ||
        `clinic-system-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
      downloadText(filename, JSON.stringify(snapshot, null, 2), "application/json;charset=utf-8");
      const total = Number(result?.total_records || 0);
      toast(`Backup downloaded successfully (${total} records).`, "success");
    })
    .catch((e) => toast(e.message, "error"));
}

function openSystemRestorePicker() {
  if (state.user?.role !== "admin") {
    toast("Only admin can restore a backup.", "error");
    return;
  }

  const fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = ".json,application/json";
  fileInput.style.position = "fixed";
  fileInput.style.left = "-9999px";

  fileInput.addEventListener("change", () => {
    const file = fileInput.files?.[0] || null;
    fileInput.remove();
    if (!file) return;

    confirmDialog(
      "Restore Backup",
      "This will replace all current system data. Continue?",
      "Restore",
      "btn-danger",
      async () => {
        await restoreSystemFromFile(file);
      }
    );
  });

  document.body.appendChild(fileInput);
  fileInput.click();
}

async function restoreSystemFromFile(file) {
  const raw = await file.text();
  let snapshot;
  try {
    snapshot = JSON.parse(raw);
  } catch {
    throw new Error("Invalid backup file. Please choose a valid JSON backup.");
  }

  const result = await api("restore_system", {
    method: "POST",
    body: {
      actor_id: state.user.id,
      snapshot
    }
  });

  const restoredCount = Number(result?.restored_records || 0);

  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  closeProfileMenu();
  resetLoginForm();
  state.user = null;
  state.passwordVerification = null;
  state.cache = {};
  clearCharts();
  showLoginScreen();
  toast(`Restore completed (${restoredCount} records). Please sign in again.`, "success");
}

function changeAdminAuthCode() {
  if (state.user?.role !== "admin") {
    toast("Only admin can change authentication code.", "error");
    return;
  }

  const currentCode = (document.getElementById("adminAuthCurrent")?.value || "").trim();
  const newCode = (document.getElementById("adminAuthNew")?.value || "").trim();
  const confirmCode = (document.getElementById("adminAuthConfirm")?.value || "").trim();

  if (!currentCode || !newCode || !confirmCode) {
    toast("Current, new, and confirm codes are required.", "warning");
    return;
  }
  if (!/^\d{6}$/.test(currentCode) || !/^\d{6}$/.test(newCode) || !/^\d{6}$/.test(confirmCode)) {
    toast("Authentication code must be exactly 6 digits.", "warning");
    return;
  }

  api("change_admin_auth_code", {
    method: "POST",
    body: {
      actor_id: state.user.id,
      current_code: currentCode,
      new_code: newCode,
      confirm_code: confirmCode
    }
  })
    .then(() => {
      const currentEl = document.getElementById("adminAuthCurrent");
      const newEl = document.getElementById("adminAuthNew");
      const confirmEl = document.getElementById("adminAuthConfirm");
      if (currentEl) currentEl.value = "";
      if (newEl) newEl.value = "";
      if (confirmEl) confirmEl.value = "";
      toast("Admin authentication code updated.", "success");
    })
    .catch((e) => toast(e.message, "error"));
}

function hasValidPasswordVerification() {
  const v = state.passwordVerification;
  if (!v || Number(v.userId) !== Number(state.user?.id || 0) || !v.token) return false;
  let expiryTs = Number(v.expiresAtUnix || 0);
  if (!Number.isFinite(expiryTs) || expiryTs <= 0) {
    const parsed = Date.parse(v.expiresAt || "");
    expiryTs = Number.isFinite(parsed) ? parsed : 0;
  }
  if (!Number.isFinite(expiryTs) || expiryTs <= 0 || Date.now() >= expiryTs) {
    state.passwordVerification = null;
    return false;
  }
  return true;
}

function getPasswordCodeCooldownRemainingMs() {
  const until = Number(state.passwordCodeCooldownUntil || 0);
  return Math.max(0, until - Date.now());
}

function isPasswordCodeCooldownActive() {
  return getPasswordCodeCooldownRemainingMs() > 0;
}

function clearPasswordCodeCooldownTimer() {
  if (state.passwordCodeCooldownTimer) {
    clearInterval(state.passwordCodeCooldownTimer);
    state.passwordCodeCooldownTimer = null;
  }
}

function updatePasswordCodeCooldownButton() {
  const btn = document.querySelector('[data-action="send-password-code"]');
  if (!(btn instanceof HTMLButtonElement)) return;

  const remainingMs = getPasswordCodeCooldownRemainingMs();
  if (remainingMs > 0) {
    const seconds = Math.max(1, Math.ceil(remainingMs / 1000));
    btn.disabled = true;
    btn.setAttribute("aria-disabled", "true");
    btn.textContent = `Send Code (${seconds}s)`;
    return;
  }

  btn.disabled = false;
  btn.removeAttribute("aria-disabled");
  btn.textContent = "Send Code";
}

function startPasswordCodeCooldown(seconds = 60) {
  const durationSec = Number(seconds);
  if (!Number.isFinite(durationSec) || durationSec <= 0) return;

  state.passwordCodeCooldownUntil = Date.now() + Math.round(durationSec * 1000);
  clearPasswordCodeCooldownTimer();
  updatePasswordCodeCooldownButton();

  state.passwordCodeCooldownTimer = setInterval(() => {
    if (!isPasswordCodeCooldownActive()) {
      state.passwordCodeCooldownUntil = 0;
      clearPasswordCodeCooldownTimer();
    }
    updatePasswordCodeCooldownButton();
  }, 250);
}

function refreshPasswordVerificationHint() {
  const hintEl = document.getElementById("passCodeStatus");
  if (!hintEl) return;
  const verified = hasValidPasswordVerification();
  hintEl.classList.toggle("is-verified", verified);
  hintEl.textContent = verified
    ? "Code verified successfully. You can change your password now."
    : "Send code to Gmail, enter code, then click Verify Code.";
}

function saveProfile() {
  const newPassword = (document.getElementById("profilePass")?.value || "").trim();
  const verificationCode = (document.getElementById("profilePassCode")?.value || "").trim();
  const verified = hasValidPasswordVerification();
  if (newPassword && !verified) {
    if (!verificationCode) {
      toast("Enter verification code and click Verify Code first.", "warning");
    } else {
      toast("Verification required. Click Verify Code first.", "warning");
    }
    return;
  }

  api("save_profile", {
    method: "POST",
    body: {
      id: state.user.id,
      name: document.getElementById("profileName")?.value || "",
      email: document.getElementById("profileEmail")?.value || "",
      password: newPassword,
      verification_code: verificationCode,
      verification_token: verified ? state.passwordVerification.token : ""
    }
  })
    .then((user) => {
      state.user = { ...state.user, ...user };
      saveSession(state.user, Boolean(localStorage.getItem(SESSION_KEY)));
      if (el.currentUserName) el.currentUserName.textContent = state.user.name;
      if (el.currentUserRole) el.currentUserRole.textContent = roleLabel(state.user.role);
      if (el.profileMenuName) el.profileMenuName.textContent = state.user.name;
      if (el.profileMenuRole) el.profileMenuRole.textContent = roleLabel(state.user.role);
      const passEl = document.getElementById("profilePass");
      const codeEl = document.getElementById("profilePassCode");
      if (passEl) passEl.value = "";
      if (codeEl) codeEl.value = "";
      state.passwordVerification = null;
      refreshPasswordVerificationHint();
      toast("Profile updated.", "success");
    })
    .catch((e) => toast(e.message, "error"));
}

function requestPasswordCode() {
  const pendingPassword = (document.getElementById("profilePass")?.value || "").trim();
  if (!pendingPassword) {
    toast("Enter your new password first, then request a code.", "warning");
    return;
  }
  if (isPasswordCodeCooldownActive()) {
    const waitSeconds = Math.max(1, Math.ceil(getPasswordCodeCooldownRemainingMs() / 1000));
    toast(`Please wait ${waitSeconds}s before sending another code.`, "warning");
    updatePasswordCodeCooldownButton();
    return;
  }

  startPasswordCodeCooldown(60);

  api("request_password_code", {
    method: "POST",
    body: {
      id: state.user.id
    }
  })
    .then((result) => {
      state.passwordVerification = null;
      refreshPasswordVerificationHint();
      if (result?.debug_code) {
        const serverWarning = String(result?.warning || "").trim();
        const localMsg = serverWarning
          ? `${serverWarning} Use this code:`
          : "Mail not available on localhost. Use this code:";
        toast(`${localMsg} ${result.debug_code}`, "warning");
        return;
      }
      toast("Verification code sent to your gmail.", "success");
    })
    .catch((e) => toast(e.message, "error"));
}

function verifyPasswordCode() {
  const code = (document.getElementById("profilePassCode")?.value || "").trim();
  if (!code) {
    toast("Enter the verification code first.", "warning");
    return;
  }

  api("verify_password_code", {
    method: "POST",
    body: {
      id: state.user.id,
      verification_code: code
    }
  })
    .then((result) => {
      const serverExpirySeconds = Number(result?.verified_until_unix || 0);
      const safeExpiryMs = serverExpirySeconds > 0 ? serverExpirySeconds * 1000 : Date.now() + 9 * 60 * 1000;
      state.passwordVerification = {
        userId: state.user.id,
        token: String(result?.verification_token || ""),
        expiresAt: String(result?.verified_until || ""),
        expiresAtUnix: safeExpiryMs
      };
      refreshPasswordVerificationHint();
      toast("Code verified successfully. You can now change password.", "success");
    })
    .catch((e) => {
      state.passwordVerification = null;
      refreshPasswordVerificationHint();
      toast(e.message, "error");
    });
}

async function exportData(source, type) {
  const data = source === "reports" ? await api("reports") : await collection(source);
  const rows = Array.isArray(data) ? data : flattenReport(data);
  if (!rows.length) {
    toast("No data to export.", "warning");
    return;
  }
  if (type === "excel") downloadText(`${source}-export.csv`, toCsv(rows));
  else downloadText(`${source}-export.txt`, JSON.stringify(data, null, 2));
  toast(`Exported ${source} (${type.toUpperCase()})`, "success");
}

function toCsv(rows) {
  const keys = Object.keys(rows[0]);
  return [keys.join(","), ...rows.map((r) => keys.map((k) => `"${String(r[k] ?? "").replaceAll('"', '""')}"`).join(","))].join("\n");
}

function flattenReport(r) {
  const out = [];
  (r.summary || []).forEach((x) => out.push({ section: "summary", ...x }));
  (r.bedUtilization || []).forEach((x) => out.push({ section: "bed_utilization", ...x }));
  (r.medicineUsage || []).forEach((x) => out.push({ section: "medicine_usage", ...x }));
  return out;
}

function statCard(s) {
  const tone = s.color || "blue";
  const iconMarkup = statIconSvg(s);
  return `<article class="card stat-card"><div class="card-content"><div class="stat-head"><div class="stat-icon ${esc(
    tone
  )}" aria-hidden="true">${iconMarkup}</div>${s.trend ? `<span class="stat-trend">${esc(s.trend)}</span>` : ""}</div><div class="stat-value">${esc(
    s.value
  )}</div><div class="stat-label">${esc(s.title)}</div>${s.description ? `<div class="stat-label">${esc(s.description)}</div>` : ""}</div></article>`;
}

function statIconSvg(s) {
  const key = `${String(s.icon || "")} ${String(s.title || "")} ${String(s.description || "")}`.toLowerCase();

  if (/(obs|observation|under observation|eye)/.test(key)) {
    return '<svg viewBox="0 0 24 24" role="img" aria-label="Observation"><path d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6-10-6-10-6Z"></path><circle cx="12" cy="12" r="3"></circle></svg>';
  }
  if (/(patient|intake|visit|pt)/.test(key)) {
    return '<svg viewBox="0 0 24 24" role="img" aria-label="Patient"><circle cx="10" cy="8" r="3.5"></circle><path d="M3.5 20a6.5 6.5 0 0 1 13 0"></path><path d="M19 8v6M16 11h6"></path></svg>';
  }
  if (/(slip|certificate|report|file)/.test(key)) {
    return '<svg viewBox="0 0 24 24" role="img" aria-label="Slip"><path d="M14 2H7a2 2 0 0 0-2 2v16l3-1.5L11 20l3-1.5L17 20V5l-3-3Z"></path><path d="M9 10h4M9 14h4"></path></svg>';
  }
  if (/(transfer|referred|xfer|escalat)/.test(key)) {
    return '<svg viewBox="0 0 24 24" role="img" aria-label="Transfer"><path d="M7 7h11"></path><path d="m14 4 4 3-4 3"></path><path d="M17 17H6"></path><path d="m10 14-4 3 4 3"></path></svg>';
  }
  if (/(staff|nurse|stf)/.test(key)) {
    return '<svg viewBox="0 0 24 24" role="img" aria-label="Staff"><circle cx="12" cy="8" r="3.5"></circle><path d="M4 20a8 8 0 0 1 16 0"></path><path d="M18 4v4M16 6h4"></path></svg>';
  }
  if (/(low|warning|alert)/.test(key)) {
    return '<svg viewBox="0 0 24 24" role="img" aria-label="Warning"><path d="M12 3 2.8 19a1.2 1.2 0 0 0 1.04 1.8h16.32a1.2 1.2 0 0 0 1.04-1.8L12 3Z"></path><path d="M12 9v5M12 17h.01"></path></svg>';
  }
  if (/(exp|expired|overdue|clock)/.test(key)) {
    return '<svg viewBox="0 0 24 24" role="img" aria-label="Expired"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>';
  }
  if (/(in stock|available|active|ok|success|fit)/.test(key)) {
    return '<svg viewBox="0 0 24 24" role="img" aria-label="In stock"><circle cx="12" cy="12" r="9"></circle><path d="m8.8 12.2 2.2 2.2 4.3-4.4"></path></svg>';
  }
  if (/(medicine|med)/.test(key)) {
    return '<svg viewBox="0 0 24 24" role="img" aria-label="Medicine"><path d="M7.5 7.5a3.5 3.5 0 0 1 5 0l4 4a3.5 3.5 0 0 1-5 5l-4-4a3.5 3.5 0 0 1 0-5Z"></path><path d="m9 9 6 6"></path></svg>';
  }
  if (/(bed)/.test(key)) {
    return '<svg viewBox="0 0 24 24" role="img" aria-label="Bed"><path d="M3 18V8"></path><path d="M3 14h18v4"></path><path d="M7 14V9h5a2 2 0 0 1 2 2v3"></path></svg>';
  }
  return '<svg viewBox="0 0 24 24" role="img" aria-label="Dashboard"><path d="M4 20h16"></path><path d="M7 16v-4M12 16V8M17 16v-6"></path></svg>';
}

function badge(v) {
  const n = String(v || "").toLowerCase().replace(/\s+/g, "_");
  const label = n.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return `<span class="badge ${colorClass(n)}">${esc(label)}</span>`;
}

function asObservationStatus(v) {
  const n = String(v || "").toLowerCase().replace(/\s+/g, "_");
  return n === "admitted" ? "observation" : n;
}

function roleLabel(role) {
  return role === "admin" ? "Clinic Admin" : "Nurse/Staff";
}

function colorClass(v) {
  const n = String(v).toLowerCase();
  if (["available", "fit_for_duty", "active", "in_stock"].includes(n)) return "green";
  if (["under_observation", "low_stock", "warning", "paused", "unread", "inventory"].includes(n)) return "orange";
  if (["critical", "expired", "inactive", "discharged", "overdue"].includes(n)) return "red";
  if (["transferred", "admin", "staff", "patients"].includes(n)) return "purple";
  if (["referred", "stock_in", "stock_out", "running", "observation", "slips"].includes(n)) return "cyan";
  if (["completed", "read"].includes(n)) return "green";
  return "blue";
}

function pager(group, total, page, per = PAGE_SIZE) {
  const pages = Math.max(1, Math.ceil(total / per));
  const p = Math.min(page, pages);
  return `<div class="pagination"><span>Page ${p} of ${pages}</span><button class="btn btn-outline" data-action="paginate" data-group="${group}" data-page="${p - 1}" ${
    p <= 1 ? "disabled" : ""
  }>Prev</button><button class="btn btn-outline" data-action="paginate" data-group="${group}" data-page="${p + 1}" ${
    p >= pages ? "disabled" : ""
  }>Next</button></div>`;
}

function slicePage(rows, page, per = PAGE_SIZE) {
  const p = Math.max(1, Number(page) || 1);
  const start = (p - 1) * per;
  return { items: rows.slice(start, start + per), total: rows.length };
}

function duration(start) {
  const s = parseDate(start);
  const diff = Math.max(0, Date.now() - s.getTime());
  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  return `${h}h ${m}m`;
}

function updateDurationLabels() {
  document.querySelectorAll(".duration-cell[data-start-time]").forEach((x) => (x.textContent = duration(x.dataset.startTime)));
}

function parseDate(v) {
  return new Date(String(v || "").replace(" ", "T"));
}

function dt(v) {
  const x = parseDate(v);
  return x.toLocaleString("en-US", { year: "numeric", month: "short", day: "2-digit", hour: "2-digit", minute: "2-digit" });
}

function d(v) {
  const x = new Date(v);
  return x.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "2-digit" });
}

function timeOnly(v) {
  return parseDate(v).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
}

function ago(v) {
  const diff = Date.now() - parseDate(v).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m} mins ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hour${h > 1 ? "s" : ""} ago`;
  const d = Math.floor(h / 24);
  return `${d} day${d > 1 ? "s" : ""} ago`;
}

function esc(v) {
  return String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function loading(text) {
  el.pageContent.innerHTML = `<div class="loading-state">${esc(text || "Loading...")}</div>`;
}

function toast(text, type = "info") {
  const n = document.createElement("div");
  n.className = `toast ${type}`;
  n.textContent = text;
  if (typeof text === "string") {
    const msg = text.trim();
    if (/^welcome[, ]/i.test(msg)) n.classList.add("welcome-toast");
    if (/^logged out/i.test(msg)) n.classList.add("logout-toast");
  }
  el.toastRoot.appendChild(n);
  setTimeout(() => n.remove(), 3600);
}

function closeModal() {
  el.modalRoot.classList.add("hidden");
  el.modalRoot.innerHTML = "";
}

function bindModalClose() {
  [...el.modalRoot.querySelectorAll("[data-modal-close]")].forEach((x) => x.addEventListener("click", closeModal));
}

function infoDialog(title, bodyHtml) {
  el.modalRoot.classList.remove("hidden");
  el.modalRoot.innerHTML = `<div class="modal"><div class="modal-header"><h3>${esc(title)}</h3><button class="icon-btn" data-modal-close>&#10006;</button></div><div class="modal-body">${bodyHtml}</div><div class="modal-footer"><button class="btn btn-primary" data-modal-close>Close</button></div></div>`;
  bindModalClose();
}

function confirmDialog(title, msg, confirmText, confirmClass, onConfirm) {
  el.modalRoot.classList.remove("hidden");
  el.modalRoot.innerHTML = `<div class="modal"><div class="modal-header"><h3>${esc(title)}</h3><button class="icon-btn" data-modal-close>&#10006;</button></div><div class="modal-body"><p>${esc(msg)}</p></div><div class="modal-footer"><button class="btn btn-outline" data-modal-close>Cancel</button><button class="btn ${confirmClass || "btn-primary"}" id="modalYes">${esc(confirmText || "Confirm")}</button></div></div>`;
  bindModalClose();
  document.getElementById("modalYes").addEventListener("click", async () => {
    try {
      await onConfirm?.();
      closeModal();
    } catch (e) {
      toast(e.message || "Action failed.", "error");
    }
  });
}

function formDialog(title, confirmText, bodyHtml, onSubmit) {
  el.modalRoot.classList.remove("hidden");
  el.modalRoot.innerHTML = `<div class="modal"><div class="modal-header"><h3>${esc(title)}</h3><button class="icon-btn" data-modal-close>&#10006;</button></div><form id="modalForm" novalidate><div class="modal-body">${bodyHtml}</div><div class="modal-footer"><button type="button" class="btn btn-outline" data-modal-close>Cancel</button><button type="submit" class="btn btn-primary">${esc(confirmText || "Save")}</button></div></form></div>`;
  bindModalClose();
  document.getElementById("modalForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    try {
      await onSubmit(payload);
      closeModal();
    } catch (err) {
      toast(err.message || "Save failed.", "error");
    }
  });
}

function barChart(id, rows) {
  if (typeof Chart === "undefined") return;
  const c = document.getElementById(id);
  if (!c) return;
  killChart(id);
  state.charts[id] = new Chart(c, {
    type: "bar",
    data: {
      labels: rows.map((r) => r.label || r.month_label),
      datasets: [{ data: rows.map((r) => Number(r.value || r.total_cases || r.utilization_rate || 0)), backgroundColor: "rgba(59,130,246,0.75)", borderRadius: 8 }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: "rgba(15, 23, 42, 0.96)",
          titleColor: "#e2e8f0",
          bodyColor: "#cbd5e1",
          borderColor: "rgba(148, 163, 184, 0.34)",
          borderWidth: 1
        }
      },
      scales: {
        x: {
          ticks: { color: "#4a6475", font: { weight: 600 } },
          grid: { color: "rgba(148, 163, 184, 0.24)" }
        },
        y: {
          beginAtZero: true,
          ticks: { color: "#4a6475", font: { weight: 600 } },
          grid: { color: "rgba(148, 163, 184, 0.24)" }
        }
      }
    }
  });
}

function pieChart(id, rows) {
  if (typeof Chart === "undefined") return;
  const c = document.getElementById(id);
  if (!c) return;
  killChart(id);
  state.charts[id] = new Chart(c, {
    type: "pie",
    data: {
      labels: rows.map((r) => r.label),
      datasets: [{ data: rows.map((r) => Number(r.value)), backgroundColor: ["#3b82f6", "#38bdf8", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"] }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      aspectRatio: 1,
      plugins: {
        legend: {
          labels: {
            color: "#324d5d",
            font: { weight: 700 }
          }
        },
        tooltip: {
          backgroundColor: "rgba(15, 23, 42, 0.96)",
          titleColor: "#e2e8f0",
          bodyColor: "#cbd5e1",
          borderColor: "rgba(148, 163, 184, 0.34)",
          borderWidth: 1
        }
      }
    }
  });
}

function killChart(id) {
  if (state.charts[id]) {
    state.charts[id].destroy();
    delete state.charts[id];
  }
}

function clearCharts() {
  Object.keys(state.charts).forEach(killChart);
}

async function collection(key) {
  if (state.cache[key]) return state.cache[key];
  const data = await api(key);
  state.cache[key] = data;
  return data;
}

function find(key, id) {
  return (state.cache[key] || []).find((x) => String(x.id) === String(id));
}

function drop(...keys) {
  keys.forEach((k) => delete state.cache[k]);
}

function downloadText(filename, content, mime = "text/plain;charset=utf-8") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function api(action, opt = {}) {
  const url = new URL(API_BASE, location.href);
  url.searchParams.set("action", action);
  if (opt.query) Object.entries(opt.query).forEach(([k, v]) => url.searchParams.set(k, v));

  const cfg = { method: opt.method || "GET", headers: { "Content-Type": "application/json" } };
  if (cfg.method !== "GET") cfg.body = JSON.stringify(opt.body || {});

  const res = await fetch(url.toString(), cfg);
  const data = await res.json().catch(() => ({ success: false, message: "Invalid server response." }));
  if (!res.ok || !data.success) throw new Error(data.message || "Request failed.");
  return data.data;
}

