/* ==========================================================================
   ComplainCare Core Application Logic & API Integration
   ========================================================================== */

const API_URL =
  window.location.port === "3000"
    ? "/api/complaints"
    : "http://localhost:3000/api/complaints";

let complaints = [];
let activeFilter = "All";
let searchQuery = "";

const VALID_STATUSES = ["Pending", "In Progress", "Resolved"];

function getStatusClass(status) {
  if (status === "In Progress") return "in-progress";
  if (status === "Resolved") return "resolved";
  return "pending";
}

function createStatusBadge(status) {
  const badge = document.createElement("span");
  badge.className = `status-badge ${getStatusClass(status)}`;
  badge.textContent = status;
  return badge;
}

function getFilteredComplaints() {
  return complaints.filter((item) => {
    const matchesStatus =
      activeFilter === "All" || item.status === activeFilter;

    if (!searchQuery) return matchesStatus;

    const q = searchQuery.toLowerCase();
    const matchesQuery =
      (item.id || "").toLowerCase().includes(q) ||
      (item.title || "").toLowerCase().includes(q) ||
      (item.name || "").toLowerCase().includes(q) ||
      (item.description || "").toLowerCase().includes(q) ||
      (item.category || "").toLowerCase().includes(q);

    return matchesStatus && matchesQuery;
  });
}

function buildComplaintCard(complaint, { isAdmin = false } = {}) {
  const card = document.createElement("article");
  card.className = "complaint-card";

  const top = document.createElement("div");
  top.className = "card-top";

  const idBadge = document.createElement("span");
  idBadge.className = "complaint-id";
  idBadge.textContent = complaint.id;

  top.append(idBadge, createStatusBadge(complaint.status));

  const body = document.createElement("div");

  const title = document.createElement("h4");
  title.className = "card-title";
  title.textContent = complaint.title;

  const desc = document.createElement("p");
  desc.className = "card-desc";
  desc.textContent = complaint.description;

  body.append(title, desc);

  const meta = document.createElement("div");
  meta.className = "card-meta";

  const reporter = document.createElement("span");
  reporter.textContent = `By ${complaint.name}`;

  const chips = document.createElement("div");
  chips.style.display = "flex";
  chips.style.gap = "6px";

  const catChip = document.createElement("span");
  catChip.className = "tag-chip";
  catChip.textContent = complaint.category || "General";
  chips.appendChild(catChip);

  if (complaint.priority) {
    const priChip = document.createElement("span");
    priChip.className = "tag-chip";
    priChip.textContent = complaint.priority;
    chips.appendChild(priChip);
  }

  meta.append(reporter, chips);
  card.append(top, body, meta);

  if (isAdmin) {
    const handlerInfo = document.createElement("p");
    handlerInfo.className = "card-desc";
    handlerInfo.textContent = complaint.handlerName
      ? `Handled by: ${complaint.handlerName} (${complaint.handlerEmail || "no email"})`
      : "Handled by: Not assigned";
    card.appendChild(handlerInfo);

    const controls = document.createElement("div");
    controls.className = "admin-controls";

    const select = document.createElement("select");
    select.className = "form-control";
    select.setAttribute("aria-label", `Status for ${complaint.title}`);

    VALID_STATUSES.forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      option.selected = value === complaint.status;
      select.appendChild(option);
    });

    const handlerNameInput = document.createElement("input");
    handlerNameInput.type = "text";
    handlerNameInput.className = "form-control";
    handlerNameInput.placeholder = "Handler name";
    handlerNameInput.value = complaint.handlerName || "";
    handlerNameInput.setAttribute("aria-label", `Handler name for ${complaint.title}`);

    const handlerEmailInput = document.createElement("input");
    handlerEmailInput.type = "email";
    handlerEmailInput.className = "form-control";
    handlerEmailInput.placeholder = "Handler email";
    handlerEmailInput.value = complaint.handlerEmail || "";
    handlerEmailInput.setAttribute("aria-label", `Handler email for ${complaint.title}`);

    const updateBtn = document.createElement("button");
    updateBtn.type = "button";
    updateBtn.className = "btn btn-primary";
    updateBtn.textContent = "Update";
    updateBtn.addEventListener("click", () =>
      updateComplaint(complaint.id, {
        status: select.value,
        handlerName: handlerNameInput.value.trim(),
        handlerEmail: handlerEmailInput.value.trim(),
      })
    );

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-danger-ghost";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteComplaint(complaint.id));

    controls.append(select, handlerNameInput, handlerEmailInput, updateBtn, deleteBtn);
    card.appendChild(controls);
  }

  return card;
}

function displayComplaints() {
  const list = document.getElementById("complaintList");
  const countChip = document.getElementById("visibleCountChip");
  if (!list) return;

  const filtered = getFilteredComplaints();
  if (countChip) {
    countChip.textContent = `${filtered.length} showing`;
  }

  list.replaceChildren();

  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent =
      complaints.length === 0
        ? "No complaints submitted yet. Use the form above to file the first report."
        : "No complaints match your current filter or search query.";
    list.appendChild(empty);
    return;
  }

  filtered.forEach((complaint) => {
    list.appendChild(buildComplaintCard(complaint, { isAdmin: false }));
  });
}

function displayAdminComplaints() {
  const admin = document.getElementById("adminComplaints");
  if (!admin) return;

  admin.replaceChildren();

  if (complaints.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "No complaints available for admin review.";
    admin.appendChild(empty);
    return;
  }

  complaints.forEach((complaint) => {
    admin.appendChild(buildComplaintCard(complaint, { isAdmin: true }));
  });
}

function renderAllViews() {
  displayComplaints();
  displayAdminComplaints();
  if (window.ComplainDashboard) {
    window.ComplainDashboard.updateAnalytics(complaints);
  }
}

async function loadComplaints() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error("Unable to load complaints.");
    }

    complaints = await response.json();
    renderAllViews();

    if (window.ComplainDashboard) {
      window.ComplainDashboard.setServerStatus(true, "API Connected");
    }
  } catch (error) {
    console.error(error);
    if (window.ComplainDashboard) {
      window.ComplainDashboard.setServerStatus(false, "Server Offline");
      window.ComplainDashboard.showToast(
        "Cannot connect to backend. Start server with: npm start",
        "error"
      );
    }
  }
}

async function updateComplaint(id, payload) {
  const { status, handlerName = "", handlerEmail = "" } = payload;

  if ((handlerName || handlerEmail) && (!handlerName || !handlerEmail)) {
    if (window.ComplainDashboard) {
      window.ComplainDashboard.showToast(
        "Please enter both handler name and email, or leave both empty.",
        "error"
      );
    }
    return;
  }

  try {
    const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, handlerName, handlerEmail }),
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Update failed.");
    }

    await loadComplaints();
    if (window.ComplainDashboard) {
      window.ComplainDashboard.showToast(
        `Updated ${id} successfully`,
        "success"
      );
    }
  } catch (error) {
    if (window.ComplainDashboard) {
      window.ComplainDashboard.showToast(error.message, "error");
    }
  }
}

async function deleteComplaint(id) {
  try {
    const response = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.message || "Delete failed.");
    }

    await loadComplaints();
    if (window.ComplainDashboard) {
      window.ComplainDashboard.showToast(`Removed complaint ${id}`, "info");
    }
  } catch (error) {
    if (window.ComplainDashboard) {
      window.ComplainDashboard.showToast(error.message, "error");
    }
  }
}

function setupComplaintForm() {
  const form =
    document.getElementById("complaintForm") ||
    document.querySelector("#contact form");

  if (!form) {
    console.error("Complaint form not found.");
    return;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const titleEl = document.getElementById("complaintTitle");
    const nameEl = document.getElementById("reporterName");
    const descEl = document.getElementById("complaintDescription");
    const categoryEl = document.getElementById("complaintCategory");
    const priorityEl = document.getElementById("complaintPriority");

    const title = titleEl ? titleEl.value.trim() : "";
    const name = nameEl ? nameEl.value.trim() : "";
    const description = descEl ? descEl.value.trim() : "";
    const category = categoryEl ? categoryEl.value : "General";
    const priority = priorityEl ? priorityEl.value : "Medium";

    if (!title || !name || !description) {
      if (window.ComplainDashboard) {
        window.ComplainDashboard.showToast(
          "Please fill in title, name, and description.",
          "error"
        );
      }
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, name, description, category, priority }),
      });

      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.message || "Submission failed.");
      }

      await loadComplaints();
      form.reset();

      const searchBox = document.getElementById("searchComplaint");
      if (searchBox && result.complaint && result.complaint.id) {
        searchBox.value = result.complaint.id;
        window.trackComplaint();
      }

      if (window.ComplainDashboard) {
        window.ComplainDashboard.showToast(
          `Complaint submitted! ID: ${result.complaint.id}`,
          "success"
        );
      }
    } catch (error) {
      if (window.ComplainDashboard) {
        window.ComplainDashboard.showToast(error.message, "error");
      }
    }
  });
}

function setupFiltersAndSearch() {
  const filterContainer = document.getElementById("statusFilters");
  if (filterContainer) {
    filterContainer.addEventListener("click", (event) => {
      const btn = event.target.closest(".filter-pill");
      if (!btn) return;

      filterContainer
        .querySelectorAll(".filter-pill")
        .forEach((pill) => pill.classList.remove("active"));
      btn.classList.add("active");

      activeFilter = btn.dataset.filter || "All";
      displayComplaints();
    });
  }

  const globalSearch = document.getElementById("globalSearch");
  if (globalSearch) {
    globalSearch.addEventListener("input", (event) => {
      searchQuery = event.target.value.trim();
      displayComplaints();
    });

    document.addEventListener("keydown", (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        globalSearch.focus();
      }
    });
  }

  const refreshBtn = document.getElementById("refreshBtn");
  if (refreshBtn) {
    refreshBtn.addEventListener("click", async () => {
      await loadComplaints();
      if (window.ComplainDashboard) {
        window.ComplainDashboard.showToast("Complaints refreshed", "info");
      }
    });
  }

  const trackInput = document.getElementById("searchComplaint");
  if (trackInput) {
    trackInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        window.trackComplaint();
      }
    });
  }
}

window.trackComplaint = function () {
  const searchBox = document.getElementById("searchComplaint");
  const result = document.getElementById("trackResult");
  if (!searchBox || !result) return;

  const enteredID = searchBox.value.trim().toUpperCase();
  result.replaceChildren();

  if (!enteredID) {
    const msg = document.createElement("div");
    msg.className = "track-empty";
    msg.textContent = "Please enter a Complaint ID to search.";
    result.appendChild(msg);
    return;
  }

  const complaint = complaints.find(
    (item) => (item.id || "").toUpperCase() === enteredID
  );

  if (!complaint) {
    const msg = document.createElement("div");
    msg.className = "track-empty";
    msg.textContent = `No complaint found with ID "${enteredID}".`;
    result.appendChild(msg);
    return;
  }

  const header = document.createElement("div");
  header.className = "card-top";

  const idSpan = document.createElement("span");
  idSpan.className = "complaint-id";
  idSpan.textContent = complaint.id;

  header.append(idSpan, createStatusBadge(complaint.status));

  const title = document.createElement("h4");
  title.className = "card-title";
  title.style.marginTop = "12px";
  title.textContent = complaint.title;

  const desc = document.createElement("p");
  desc.className = "card-desc";
  desc.textContent = complaint.description;

  const stepper = document.createElement("div");
  stepper.className = "stepper";

  const currentIdx = Math.max(0, VALID_STATUSES.indexOf(complaint.status));
  VALID_STATUSES.forEach((stepName, index) => {
    const pill = document.createElement("div");
    pill.className = "step-pill";
    if (index < currentIdx || complaint.status === "Resolved") {
      pill.classList.add("done");
    } else if (index === currentIdx) {
      pill.classList.add("current");
    }
    pill.textContent = stepName;
    stepper.appendChild(pill);
  });

  const reporter = document.createElement("p");
  reporter.className = "panel-subtitle";
  reporter.textContent = `Submitted by ${complaint.name} • Category: ${
    complaint.category || "General"
  }`;

  result.append(header, title, desc, stepper, reporter);
};

document.addEventListener("DOMContentLoaded", async () => {
  if (window.ComplainDashboard) {
    window.ComplainDashboard.initThemeToggle();
    window.ComplainDashboard.initNavigation();
  }

  setupComplaintForm();
  setupFiltersAndSearch();
  await loadComplaints();
});
